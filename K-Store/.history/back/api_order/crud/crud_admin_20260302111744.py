from typing import List, Optional
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models import Orders, OrdersEntreprise, Utilisateur
from .crud_user import get_orders_by_user, get_order_by_id
from .crud_entreprise import get_orders_for_entreprise


def get_all_orders(db: Session) -> List[Orders]:
    return db.query(Orders).all()


def get_order(db: Session, order_id: str) -> Optional[Orders]:
    return db.query(Orders).filter(Orders.id == order_id).first()


def assign_livreur(db: Session, order_id: str, livreur_id: str, current_user: Utilisateur) -> Optional[Orders]:
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Accès refusé")
    order = get_order(db, order_id)
    if not order:
        return None
    order.assigned_livreur_id = livreur_id
    db.commit()
    return order


def update_order_status(db: Session, order_id: str, status: str, current_user: Utilisateur) -> Optional[Orders]:
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Accès refusé")
    order = get_order(db, order_id)
    if not order:
        return None
    order.status = status
    db.commit()
    return order


def get_enterprise_deposits(db: Session, entreprise_id: str) -> List[OrdersEntreprise]:
    """Vue admin des dépôts d'une entreprise (statuts déposée / prêt)."""
    return db.query(OrdersEntreprise).filter(OrdersEntreprise.id_entreprise == entreprise_id).all()


def cancel_any_order(db: Session, order_id: str, current_user: Utilisateur) -> Optional[Orders]:
    """Annulation globale par un administrateur."""
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Accès refusé")
    order = get_order(db, order_id)
    if not order:
        return None
    order.status = "annulée"
    db.commit()
    return order
