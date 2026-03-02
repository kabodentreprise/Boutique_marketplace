from fastapi import HTTPException
from sqlalchemy.orm import Session
from models import Utilisateur
from .crud_cart import (
    get_cart_by_user_id as _get_cart,
    clear_cart_items as _clear_items,
    remove_item_from_cart as _remove_item
)


def get_user_cart(db: Session, user_id: str, current_user: Utilisateur):
    """Permet à un admin de voir le panier de n'importe quel utilisateur."""
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Accès refusé")
    return _get_cart(db, user_id)


def clear_user_cart(db: Session, user_id: str, current_user: Utilisateur):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Accès refusé")
    return _clear_items(db, user_id)


def remove_cart_item(db: Session, cart_item_id: str, current_user: Utilisateur):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Accès refusé")
    return _remove_item(db, cart_item_id)
