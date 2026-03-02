from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException
from models import OrdersEntreprise


def get_orders_for_entreprise(db: Session, entreprise_id: str) -> List[OrdersEntreprise]:
    """Renvoie toutes les lignes d'OrdersEntreprise liées à l'entreprise.

    Les entreprises ne voient jamais la commande entière, uniquement leur part.
    """
    return db.query(OrdersEntreprise).filter(
        OrdersEntreprise.id_entreprise == entreprise_id
    ).all()


def get_order_entreprise(db: Session, entreprise_id: str, order_ent_id: str) -> Optional[OrdersEntreprise]:
    return db.query(OrdersEntreprise).filter(
        OrdersEntreprise.id == order_ent_id,
        OrdersEntreprise.id_entreprise == entreprise_id
    ).first()


def update_order_status(db: Session, entreprise_id: str, order_ent_id: str, status: str) -> Optional[OrdersEntreprise]:
    """Modification de statut par l'entreprise (par ex. dépôt en entrepôt)."""
    oe = get_order_entreprise(db, entreprise_id, order_ent_id)
    if not oe:
        return None
    oe.status = status
    db.commit()
    return oe


def deposit_order(db: Session, entreprise_id: str, order_ent_id: str) -> Optional[OrdersEntreprise]:
    """L'entreprise signale qu'elle a déposé sa commande dans l'entrepôt.

    Le statut libre peut être personnalisé ("deposée", "prête à livrer" ...).
    """
    return update_order_status(db, entreprise_id, order_ent_id, "deposée")
