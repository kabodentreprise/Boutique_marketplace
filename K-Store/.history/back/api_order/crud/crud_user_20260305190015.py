from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException
from models import Orders, OrdersEntreprise, OrderItems, CartItems, OrderHistory, Utilisateur
from schemas import OrderCreate, OrderStatus
import secrets

from .utils_helpers import (
    generate_unique_order_id,
    generate_unique_order_item_id,
    generate_unique_order_history_id,
    check_stock_availability,
    reduce_order_stock,
    get_current_tva_rate,
)
from .crud_entreprise import release_wallet_to_available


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


def _get_current_tva_rate(db: Session) -> Decimal:
    return get_current_tva_rate(db)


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

    final_status = status or OrderStatus.EN_ATTENTE
    if order_data.transaction_id:
        final_status = OrderStatus.PAYE

    # 4. Créer la commande
    new_order = Orders(
        id=generate_unique_order_id(db),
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
            id=generate_unique_order_item_id(db),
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

    db.commit()
    db.refresh(new_order)
    return new_order


def update_order_status_to_delivered(db: Session, order_id: str, user_id: str) -> Optional[Orders]:
    """
    Le client confirme la réception de sa commande.
    
    Lorsque la commande passe au statut 'LIVRE', libère les fonds en attente 
    (pending_balance → available_balance) pour chaque entreprise ayant contribué.
    """
    order = get_order_by_id(db, order_id, user_id)
    if not order:
        return None
    if order.status not in (OrderStatus.EN_CHEMIN.value, OrderStatus.PRET.value):
        raise HTTPException(status_code=400, detail="Commande non livrée ou déjà livrée")
    
    order.status = OrderStatus.LIVRE.value
    order.updated_at = datetime.utcnow()
    
    # Récupérer toutes les OrdersEntreprise liées à cette commande
    orders_entreprise = db.query(OrdersEntreprise).filter(
        OrdersEntreprise.order_id == order_id
    ).all()
    
    # Libérer le portefeuille pour chaque entreprise
    for oe in orders_entreprise:
        try:
            # Libérer les fonds du montant de la sous-commande
            release_wallet_to_available(db, oe.id, Decimal(str(oe.subtotal_products)))
        except Exception as e:
            print(f"Avertissement: Erreur libération portefeuille pour {oe.id}: {e}")
    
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

def generate_order_pdf(order) -> Optional[bytes]:
    """Génère un PDF pour une commande."""
    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.pdfgen import canvas
        from io import BytesIO
        
        buffer = BytesIO()
        c = canvas.Canvas(buffer, pagesize=letter)
        
        # Titre
        c.setFont("Helvetica-Bold", 16)
        c.drawString(50, 750, "FACTURE DE COMMANDE")
        
        # Infos commande
        c.setFont("Helvetica", 10)
        c.drawString(50, 720, f"Commande ID: {order.id}")
        c.drawString(50, 705, f"Date: {order.created_at.strftime('%d/%m/%Y') if order.created_at else 'N/A'}")
        c.drawString(50, 690, f"Statut: {order.status}")
        
        # Client info
        if order.utilisateur:
            c.drawString(50, 660, f"Client: {order.utilisateur.prenoms} {order.utilisateur.nom}")
            c.drawString(50, 645, f"Email: {order.utilisateur.email}")
            c.drawString(50, 630, f"Téléphone: {order.utilisateur.telephone}")
        
        # Adresse livraison
        c.drawString(50, 600, f"Adresse de livraison: {order.delivery_address}")
        
        # Articles
        y = 570
        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, y, "Articles commandés")
        y -= 20
        
        if order.order_items:
            c.setFont("Helvetica", 9)
            for item in order.order_items:
                line = f"{item.product_name_snapshot} x{item.quantity} @ {item.unit_price_snapshot} = {item.line_total}"
                c.drawString(70, y, line)
                y -= 15
        
        # Totaux
        y -= 10
        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, y, f"Sous-total: {float(sum(item.line_total for item in order.order_items) if order.order_items else 0)}")
        y -= 15
        c.drawString(50, y, f"TVA: {float(order.tva_amount or 0)}")
        y -= 15
        c.drawString(50, y, f"Livraison: {float(order.shipping_cost or 0)}")
        y -= 20
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, y, f"TOTAL: {float(order.total or 0)}")
        
        c.save()
        buffer.seek(0)
        return buffer.getvalue()
    except Exception as e:
        print(f"Erreur génération PDF: {e}")
        return None
