from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException
from models import Orders, OrderHistory, Utilisateur, Livreur
from schemas import OrderStatus
import secrets


def _generate_unique_order_history_id(db: Session) -> str:
    """Génère un ID unique pour un enregistrement d'historique."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(OrderHistory).filter(OrderHistory.id == new_id).first()
        if not exists:
            return new_id


def get_livreur_assigned_orders(db: Session, livreur_id: str) -> List[Orders]:
    """Récupère toutes les commandes assignées à un livreur."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.order_items)
    ).filter(
        Orders.id_livreur == livreur_id
    ).order_by(Orders.created_at.desc()).all()


def get_livreur_ready_orders(db: Session, livreur_id: str) -> List[Orders]:
    """Récupère les commandes prêtes à être livrées par un livreur."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.order_items)
    ).filter(
        Orders.id_livreur == livreur_id,
        Orders.status == OrderStatus.PRET.value
    ).order_by(Orders.created_at.asc()).all()


def update_order_status_to_en_chemin(db: Session, order_id: str, livreur_id: str, livreur_user: Utilisateur) -> Optional[Orders]:
    """Le livreur marque une commande comme étant en chemin."""
    order = db.query(Orders).filter(
        Orders.id == order_id,
        Orders.id_livreur == livreur_id
    ).first()
    
    if not order:
        return None
    
    if order.status != OrderStatus.PRET.value:
        raise HTTPException(status_code=400, detail=f"Commande ne peut passer en chemin depuis {order.status}")
    
    old_status = order.status
    order.status = OrderStatus.EN_CHEMIN.value
    order.updated_at = datetime.utcnow()
    order.updated_by = livreur_user.id
    
    history = OrderHistory(
        id=_generate_unique_order_history_id(db),
        order_id=order.id,
        ancien_statut=old_status,
        nouveau_statut=OrderStatus.EN_CHEMIN.value,
        modifie_par=livreur_user.id,
        role="livreur",
        created_at=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return order


def get_livreur_historique_livraisons(db: Session, livreur_id: str) -> List[dict]:
    """Récupère l'historique des livraisons d'un livreur."""
    orders = db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.order_items)
    ).filter(
        Orders.id_livreur == livreur_id,
        Orders.status.in_([
            OrderStatus.LIVRE.value,
            OrderStatus.ANNULEE.value
        ])
    ).order_by(Orders.updated_at.desc()).all()
    
    result = []
    for order in orders:
        result.append({
            "id": order.id,
            "client": f"{order.utilisateur.prenoms} {order.utilisateur.nom}" if order.utilisateur else "N/A",
            "telephone": order.utilisateur.telephone if order.utilisateur else "",
            "total": float(order.total or 0),
            "status": order.status,
            "delivery_address": order.delivery_address,
            "updated_at": order.updated_at.isoformat() if order.updated_at else None,
        })
    return result


def user_marque_commande_livree(db: Session, order_id: str, livreur_id: str, livreur_user: Utilisateur) -> Optional[Orders]:
    """Le livreur confirme que la commande a été livrée."""
    # Note : Cette fonction est généralement appelée par l'utilisateur (client)
    # mais le livreur peut aussi confirmer. Ici on vérifie juste les droits du livreur.
    order = db.query(Orders).filter(
        Orders.id == order_id,
        Orders.id_livreur == livreur_id
    ).first()
    
    if not order:
        return None
    
    if order.status != OrderStatus.EN_CHEMIN.value:
        raise HTTPException(status_code=400, detail="Commande n'est pas en chemin")
    
    old_status = order.status
    order.status = OrderStatus.LIVRE.value
    order.updated_at = datetime.utcnow()
    order.updated_by = livreur_user.id
    
    history = OrderHistory(
        id=_generate_unique_order_history_id(db),
        order_id=order.id,
        ancien_statut=old_status,
        nouveau_statut=OrderStatus.LIVRE.value,
        modifie_par=livreur_user.id,
        role="livreur",
        notes="Livraison confirmée par le livreur",
        created_at=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return order


def get_available_orders_for_assignment(db: Session) -> List[Orders]:
    """Récupère les commandes disponibles pour un livreur (prêtes mais non assignées)."""
    return db.query(Orders).filter(
        Orders.status == OrderStatus.PRET.value,
        Orders.id_livreur.is_(None)
    ).order_by(Orders.created_at.asc()).all()
