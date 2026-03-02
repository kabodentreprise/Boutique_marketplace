from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException
from models import Orders, OrdersEntreprise, OrderItems, CartItems, Products, OrderHistory, Utilisateur, Facture, Paiement
from schemas import OrderCreate, OrderStatus
import secrets
import json
from os import getenv


def _generate_unique_order_id(db: Session) -> str:
    """Génère un ID unique pour une commande."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Orders).filter(Orders.id == new_id).first()
        if not exists:
            return new_id


def _generate_unique_order_item_id(db: Session) -> str:
    """Génère un ID unique pour un item de commande."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(OrderItems).filter(OrderItems.id == new_id).first()
        if not exists:
            return new_id


def _generate_unique_order_history_id(db: Session) -> str:
    """Génère un ID unique pour un enregistrement d'historique."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(OrderHistory).filter(OrderHistory.id == new_id).first()
        if not exists:
            return new_id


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
    """Vérifie si tous les produits du panier sont disponibles en stock."""
    for item in cart_items:
        product = db.query(Products).filter(Products.id == item.id_product).first()
        if not product:
            raise HTTPException(status_code=400, detail=f"Produit non trouvé: {item.id_product}")
        if product.quantity < item.quantity:
            raise HTTPException(
                status_code=400, 
                detail=f"Stock insuffisant pour {product.name}. Disponible: {product.quantity}, Demandé: {item.quantity}"
            )


def _reduce_order_stock(db: Session, order: Orders):
    """Réduit le stock des produits d'une commande."""
    stock_history = db.query(OrderHistory).filter(
        OrderHistory.order_id == order.id,
        OrderHistory.nouveau_statut == "STOCK_REDUIT"
    ).first()
    
    if stock_history:
        return  # Déjà réduit

    for item in order.order_items:
        product = db.query(Products).filter(Products.id == item.product_id).first()
        if product:
            product.quantity = max(0, product.quantity - item.quantity)
    
    try:
        new_history = OrderHistory(
            id=_generate_unique_order_history_id(db),
            order_id=order.id,
            ancien_statut=order.status,
            nouveau_statut="STOCK_REDUIT",
            modifie_par="system",
            role="system",
            created_at=datetime.utcnow()
        )
        db.add(new_history)
    except Exception as e:
        print(f"Erreur ajout historique stock: {e}")


def _create_payment_record(db: Session, order: Orders, transaction_id: str, amount: Decimal):
    """Crée un enregistrement de paiement."""
    try:
        payment = Paiement(
            id_order=order.id,
            id_utilisateur=order.id_utilisateur,
            montant=amount,
            statut="confirmed",
            numero_transaction=transaction_id,
            date_paiement=datetime.utcnow(),
            methode="fedapay"
        )
        db.add(payment)
        db.commit()
    except Exception as e:
        print(f"Erreur création paiement: {e}")
        db.rollback()


def _create_invoice(db: Session, order: Orders, transaction_id: str, cart_items: List[CartItems]):
    """Crée une facture pour la commande."""
    try:
        items_data = [
            {
                "produit_id": item.id_product,
                "nom": item.products.name if item.products else "",
                "quantite": item.quantity,
                "prix_unitaire": float(item.products.price) if item.products else 0.0,
                "sous_total": float(item.quantity * item.products.price) if item.products else 0.0
            }
            for item in cart_items
        ]
        
        invoice = Facture(
            id=_generate_unique_order_id(db),
            order_id=order.id,
            id_utilisateur=order.id_utilisateur,
            montant_total=order.total,
            montant_tva=order.tva_amount,
            montant_livraison=order.shipping_cost,
            numero_transaction=transaction_id,
            date_emission=datetime.utcnow(),
            statut="emise",
            details=json.dumps(items_data)
        )
        db.add(invoice)
        db.commit()
    except Exception as e:
        print(f"Erreur création facture: {e}")
        db.rollback()


def _get_current_tva_rate(db: Session) -> Decimal:
    """Récupère le taux de TVA actuel."""
    return Decimal("20")  # Voir models pour ConfigSystem


def _verify_fedapay_transaction(transaction_id: str) -> dict:
    """Vérifie une transaction FedaPay."""
    # Mode DEV : accepter certains ID de test
    if transaction_id in ("test_success", "123456"):
        return {"status": "approved", "amount": 100000}
    
    try:
        import requests
        # Appel réel à FedaPay API
        api_url = f"https://api.fedapay.com/v1/transactions/{transaction_id}"
        headers = {"Authorization": f"Bearer {getenv('FEDAPAY_API_KEY')}"}
        response = requests.get(api_url, headers=headers, timeout=5)
        if response.status_code == 200:
            data = response.json().get("transaction", {})
            return {
                "status": "approved" if data.get("status") == "approved" else "declined",
                "amount": data.get("amount"),
            }
    except Exception as e:
        print(f"Erreur vérification FedaPay: {e}")
    
    return {"status": "declined", "message": "Transaction non trouvée"}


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
