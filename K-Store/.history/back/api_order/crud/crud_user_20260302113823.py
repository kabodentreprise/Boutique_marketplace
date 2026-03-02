from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException
from models import Orders, OrdersEntreprise, OrderItems, CartItems, Products, OrderHistory, Utilisateur, Facture, Paiement
from schemas import OrderCreate, OrderStatus
import secrets
import requests
import json
from os import getenv

from .utils_helpers import (
    generate_unique_order_id,
    generate_unique_order_item_id,
    generate_unique_order_history_id,
    check_stock_availability,
    reduce_order_stock,
    create_payment_record,
    create_invoice,
    get_current_tva_rate,
    verify_fedapay_transaction,
)


def _generate_unique_order_history_id(db: Session) -> str:
    return generate_unique_order_history_id(db)


def get_orders_by_user(db: Session, user_id: str) -> List[Orders]:
    """Toutes les commandes passées par un utilisateur (triées par date desc)."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.order_items)
    ).filter(
        Orders.id_utilisateur == user_id
    ).order_by(Orders.created_at.desc()).all()


def get_order_by_id(db: Session, order_id: str, user_id: str) -> Optional[Orders]:
    """Récupère une commande en vérifiant que le client en est le propriétaire."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.order_items)
    ).filter(
        Orders.id == order_id,
        Orders.id_utilisateur == user_id
    ).first()


def get_order_with_items(db: Session, order_id: str, user_id: str) -> Optional[Orders]:
    """Récupère une commande avec tous ses articles."""
    return get_order_by_id(db, order_id, user_id)


def _check_stock_availability(db: Session, cart_items: List[CartItems]):
    return check_stock_availability(db, cart_items)


def _reduce_order_stock(db: Session, order: Orders):
    return reduce_order_stock(db, order)


def _create_payment_record(db: Session, order: Orders, transaction_id: str, amount: Decimal):
    return create_payment_record(db, order, transaction_id, amount)


def _create_invoice(db: Session, order: Orders, transaction_id: str, cart_items: List[CartItems]):
    return create_invoice(db, order, transaction_id, cart_items)


def _get_current_tva_rate(db: Session) -> Decimal:
    return get_current_tva_rate(db)


def _verify_fedapay_transaction(transaction_id: str) -> dict:
    return verify_fedapay_transaction(transaction_id)


async def create_order(
    db: Session,
    user_id: str,
    order_data: OrderCreate,
    status: Optional[OrderStatus] = None
) -> Orders:
    """Crée une commande à partir du panier de l'utilisateur."""
    
    # 1. Récupérer le panier
    cart_items = db.query(CartItems).options(
        joinedload(CartItems.products)
    ).filter(
        CartItems.id_utilisateur == user_id
    ).all()
    
    _check_stock_availability(db, cart_items)
    if not cart_items:
        raise HTTPException(status_code=400, detail="Votre panier est vide.")

    # 2. Calcul total
    total_before_tva = Decimal("0.00")
    for item in cart_items:
        if item.products:
            price = Decimal(str(item.products.price))
            total_before_tva += price * item.quantity

    tva_rate_percent = _get_current_tva_rate(db)
    tva_amount = total_before_tva * (tva_rate_percent / Decimal("100"))
    shipping_cost = Decimal(str(order_data.shipping_cost)) if order_data.shipping_cost else Decimal("0.00")
    total_with_tva = total_before_tva + tva_amount + shipping_cost

    # 3. Vérification paiement si transaction ID
    final_status = status or OrderStatus.EN_ATTENTE
    if order_data.transaction_id:
        fedapay_info = _verify_fedapay_transaction(order_data.transaction_id)
        if fedapay_info.get("status") == "approved":
            final_status = OrderStatus.PAYE
        else:
            raise HTTPException(status_code=400, detail=f"Paiement échoué: {fedapay_info.get('message')}")

    # 4. Créer la commande
    new_order = Orders(
        id=_generate_unique_order_id(db),
        id_utilisateur=user_id,
        delivery_address=order_data.delivery_address,
        status=final_status.value,
        tva_amount=tva_amount,
        shipping_cost=shipping_cost,
        total=total_with_tva,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
        updated_by=user_id,
    )
    db.add(new_order)
    db.flush()

    # 5. Créer les items et OrdersEntreprise
    totals = {}
    for item in cart_items:
        price = Decimal(str(item.products.price)) if item.products else Decimal("0.0")
        line_total = price * item.quantity
        oi = OrderItems(
            id=_generate_unique_order_item_id(db),
            order_id=new_order.id,
            id_entreprise=item.id_entreprise,
            product_id=item.id_product,
            product_name_snapshot=item.products.name if item.products else "",
            unit_price_snapshot=price,
            quantity=item.quantity,
            line_total=line_total,
        )
        db.add(oi)
        totals.setdefault(item.id_entreprise, Decimal("0.0"))
        totals[item.id_entreprise] += line_total
        db.delete(item)

    for ent_id, subtotal in totals.items():
        oe = OrdersEntreprise(
            order_id=new_order.id,
            id_entreprise=ent_id,
            subtotal_products=subtotal,
            status="pending",
        )
        db.add(oe)

    if final_status == OrderStatus.PAYE:
        _reduce_order_stock(db, new_order)
        if order_data.transaction_id:
            _create_payment_record(db, new_order, order_data.transaction_id, total_with_tva)
            _create_invoice(db, new_order, order_data.transaction_id, cart_items)

    db.commit()
    db.refresh(new_order)
    return new_order


def update_order_status_to_delivered(db: Session, order_id: str, user_id: str) -> Optional[Orders]:
    """Le client confirme la réception de sa commande."""
    order = get_order_by_id(db, order_id, user_id)
    if not order:
        return None
    if order.status not in (OrderStatus.EN_CHEMIN.value, OrderStatus.PRET.value):
        raise HTTPException(status_code=400, detail="Commande non livrée ou déjà livrée")
    
    order.status = OrderStatus.LIVRE.value
    order.updated_at = datetime.utcnow()
    
    history = OrderHistory(
        id=_generate_unique_order_history_id(db),
        order_id=order.id,
        ancien_statut=OrderStatus.EN_CHEMIN.value,
        nouveau_statut=OrderStatus.LIVRE.value,
        modifie_par=user_id,
        role="client",
        created_at=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return order


def cancel_order(db: Session, user_id: str, order_id: str) -> Optional[Orders]:
    """L'utilisateur annule sa commande si elle n'est pas expédiée."""
    order = get_order_by_id(db, order_id, user_id)
    if not order:
        return None
    if order.status not in (OrderStatus.EN_ATTENTE.value, OrderStatus.PAYE.value):
        raise HTTPException(status_code=400, detail="Commande impossible à annuler")
    
    old_status = order.status
    order.status = OrderStatus.ANNULEE.value
    order.updated_at = datetime.utcnow()
    
    history = OrderHistory(
        id=_generate_unique_order_history_id(db),
        order_id=order.id,
        ancien_statut=old_status,
        nouveau_statut=OrderStatus.ANNULEE.value,
        modifie_par=user_id,
        role="client",
        created_at=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return order


def delete_order_by_id(db: Session, order_id: str, user_id: str) -> bool:
    """Supprime une commande si elle appartient à l'utilisateur et est annulée."""
    order = get_order_by_id(db, order_id, user_id)
    if not order:
        return False
    if order.status != OrderStatus.ANNULEE.value:
        raise HTTPException(status_code=400, detail="Seules les commandes annulées peuvent être supprimées")
    
    try:
        db.query(OrderItems).filter(OrderItems.order_id == order_id).delete()
        db.query(OrdersEntreprise).filter(OrdersEntreprise.order_id == order_id).delete()
        db.query(OrderHistory).filter(OrderHistory.order_id == order_id).delete()
        db.delete(order)
        db.commit()
        return True
    except Exception as e:
        print(f"Erreur suppression commande: {e}")
        db.rollback()
        return False


def get_paid_orders_details_for_user(db: Session, user_id: str) -> dict:
    """Récupère les détails des commandes payées pour le dashboard utilisateur."""
    VALID_SALES_STATUSES = [
        OrderStatus.PAYE.value,
        OrderStatus.PRET.value,
        OrderStatus.EN_CHEMIN.value,
        OrderStatus.LIVRE.value
    ]
    
    paid_orders = db.query(Orders).options(
        joinedload(Orders.order_items),
        joinedload(Orders.livreur),
        joinedload(Orders.utilisateur),
    ).filter(
        Orders.id_utilisateur == user_id,
        Orders.status.in_(VALID_SALES_STATUSES)
    ).order_by(Orders.created_at.desc()).all()

    total_amount = sum(order.total or Decimal('0.00') for order in paid_orders)
    user = paid_orders[0].utilisateur if paid_orders else db.query(Utilisateur).filter(Utilisateur.id == user_id).first()
    
    return {
        "user": {
            "id": user.id,
            "prenoms": user.prenoms,
            "nom": user.nom,
            "email": user.email,
            "telephone": user.telephone
        } if user else {},
        "orders": [
            {
                "id": order.id,
                "total": float(order.total or 0),
                "status": order.status,
                "delivery_address": order.delivery_address,
                "created_at": order.created_at.isoformat() if order.created_at else None,
                "livreur": {
                    "prenoms": order.livreur.prenoms,
                    "nom": order.livreur.nom,
                } if order.livreur else None,
            }
            for order in paid_orders
        ],
        "total_amount": float(total_amount)
    }
