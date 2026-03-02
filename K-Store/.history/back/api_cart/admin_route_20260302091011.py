from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_admin
from models import Utilisateur
from crud.crud_admin import (
    get_user_cart,
    clear_user_cart,
    remove_cart_item
)

admin_router = APIRouter(prefix="/admin/cart", tags=["admin cart"])


@admin_router.get("/{user_id}")
def read_user_cart(
    user_id: str,
    db: Session = Depends(get_db),
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """ADMIN - voir le panier d'un utilisateur"""
    try:
        return get_user_cart(db, user_id, current_admin)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@admin_router.delete("/{user_id}/clear")
def admin_clear_cart(
    user_id: str,
    db: Session = Depends(get_db),
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """ADMIN - vider le panier d'un utilisateur"""
    try:
        clear_user_cart(db, user_id, current_admin)
        return {"message": "Panier vidé"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@admin_router.delete("/item/{cart_item_id}")
def admin_remove_item(
    cart_item_id: str,
    db: Session = Depends(get_db),
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """ADMIN - supprimer un article spécifique"""
    try:
        removed = remove_cart_item(db, cart_item_id, current_admin)
        if not removed:
            raise HTTPException(status_code=404, detail="Cart item not found")
        return {"message": "Article supprimé"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
