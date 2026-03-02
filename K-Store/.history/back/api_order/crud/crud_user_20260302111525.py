from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException
from models import Orders, OrdersEntreprise, OrderItems, CartItems
from schemas import OrderCreate, OrderStatus


def get_orders_by_user(db: Session, user_id: str) -> List[Orders]:
    """Toutes les commandes passées par un utilisateur."""
    return db.query(Orders).filter(Orders.id_utilisateur == user_id).all()


def get_order_by_id(db: Session, order_id: str, user_id: str) -> Optional[Orders]:
    """Récupère une commande en vérifiant que le client en est le propriétaire."""
    return db.query(Orders).filter(
        Orders.id == order_id,
        Orders.id_utilisateur == user_id
    ).first()


def create_order(db: Session, user_id: str, order_data: OrderCreate) -> Orders:
    """Génère une commande, déplace le panier et crée les lignes.

    * Cet appel suppose que le panier de l'utilisateur a déjà été validé
      (stock, paiement, etc.).
    * Le paramètre ``order_data`` contient la livraison, frais, etc.
    """
    # logique simplifiée : s'appuyer sur utils.create_order si besoin.
    from utils import check_stock_availability, reduce_order_stock

    # 1. vérifier stock
    cart_items = db.query(CartItems).filter(CartItems.id_utilisateur == user_id).all()
    check_stock_availability(db, cart_items)

    # 2. créer ordre principal
    new_order = Orders(
        id_utilisateur=user_id,
        status=order_data.status or OrderStatus.EN_ATTENTE.value,
        delivery_address=order_data.delivery_address,
        total=Decimal('0.0'),
        tva_amount=order_data.shipping_cost or Decimal('0.0'),
        shipping_cost=order_data.shipping_cost or Decimal('0.0'),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
        updated_by=user_id,
    )
    db.add(new_order)
    db.flush()  # obtenir l'ID

    # 3. écrire items et orders_entreprise
    totals = {}
    for item in cart_items:
        price = float(item.products.price) if item.products else 0.0
        line_total = price * item.quantity
        oi = OrderItems(
            order_id=new_order.id,
            id_entreprise=item.id_entreprise,
            product_id=item.id_product,
            product_name_snapshot=item.products.name if item.products else "",
            unit_price_snapshot=price,
            quantity=item.quantity,
            line_total=line_total,
        )
        db.add(oi)
        totals.setdefault(item.id_entreprise, 0.0)
        totals[item.id_entreprise] += line_total
        db.delete(item)

    for ent, subtotal in totals.items():
        oe = OrdersEntreprise(
            order_id=new_order.id,
            id_entreprise=ent,
            subtotal_products=subtotal,
            status="pending",
        )
        db.add(oe)

    # calcul somme totale
    new_order.total = sum(totals.values()) + float(new_order.shipping_cost)
    reduce_order_stock(db, new_order)
    db.commit()
    db.refresh(new_order)
    return new_order


def cancel_order(db: Session, user_id: str, order_id: str) -> Optional[Orders]:
    """Annule une commande si elle n'est pas encore expédiée.

    La vérification de droit se fait ici, rien ne doit être détecté en dehors du
    propriétaire.
    """
    order = get_order_by_id(db, order_id, user_id)
    if not order:
        return None
    if order.status not in (OrderStatus.EN_ATTENTE.value, OrderStatus.PAYE.value):
        raise HTTPException(status_code=400, detail="Commande impossible à annuler")
    order.status = OrderStatus.ANNULEE.value
    order.updated_at = datetime.utcnow()
    db.commit()
    return order
