from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from schemas import OrderStatus, OrderOut, UtilisateurOut
from crud import (
    get_livreur_assigned_orders,
    get_available_orders_for_assignment,
    get_livreur_historique_livraisons,
)
from crud.crud_admin import get_order
from crud.crud_livreur import update_order_status_to_en_chemin, user_marque_commande_livree
from database import get_db
from security import get_current_active_livreur

router = APIRouter(tags=["Livreur"])

@router.get("/orders/available", response_model=List[OrderOut])
def get_available_orders_for_livreur(
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Récupère les commandes qui sont au statut 'prêt' et ne sont pas encore assignées à un livreur.
    Ces commandes sont disponibles pour qu'un livreur les prenne en charge.
    """
    orders = get_available_orders_for_assignment(db)
    return [OrderOut.model_validate(order) for order in orders]

@router.get("/orders/my-current", response_model=List[OrderOut])
def get_my_current_orders(
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Récupère les commandes actuellement assignées au livreur connecté et qui sont :
    - 'prêt' (disponibles pour être prises en charge, mais déjà assignées)
    - 'en_chemin' (en cours de livraison)
    """
    assigned_orders = get_livreur_assigned_orders(db, current_livreur.id)
    # Filtrer pour les statuts PRET et EN_CHEMIN
    current_orders = [
        o for o in assigned_orders 
        if o.status in [OrderStatus.PRET.value, OrderStatus.EN_CHEMIN.value]
    ]
    return [OrderOut.model_validate(order) for order in current_orders]

@router.get("/orders/history", response_model=List[dict])
def get_livreur_delivery_history(
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Récupère l'historique des commandes livrées par le livreur connecté.
    """
    history = get_livreur_historique_livraisons(db, current_livreur.id)
    return history

@router.put("/orders/{order_id}/take", response_model=OrderOut)
def take_order_as_livreur(
    order_id: str,
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Permet au livreur de prendre une commande disponible ('prêt') et de la marquer EN_CHEMIN.
    """
    order = get_order(db, order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Commande non trouvée."
        )

    # Une commande peut être prise si elle est 'prêt'
    if order.status != OrderStatus.PRET.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cette commande n'est pas au statut 'prêt' (actuel: '{order.status}') et ne peut pas être prise."
        )

    # S'assurer que la commande n'est pas déjà assignée à quelqu'un d'autre
    if order.id_livreur is not None and order.id_livreur != current_livreur.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette commande est déjà assignée à un autre livreur."
        )

    updated_order = update_order_status_to_en_chemin(
        db,
        order_id,
        current_livreur.id,
        current_livreur
    )

    if not updated_order:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Échec du passage en chemin de la commande."
        )
    return OrderOut.model_validate(updated_order)

@router.put("/orders/{order_id}/confirm-delivered", response_model=OrderOut)
def confirm_order_delivered(
    order_id: str,
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Le livreur confirme que la commande a été livrée.
    La commande doit être assignée au livreur et au statut EN_CHEMIN.
    """
    order = get_order(db, order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Commande non trouvée."
        )

    if order.id_livreur != current_livreur.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à modifier le statut de cette commande (non assignée à vous)."
        )

    # Doit être EN_CHEMIN pour être confirmée livrée
    if order.status != OrderStatus.EN_CHEMIN.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"La commande doit être 'en chemin' pour être confirmée livrée. Statut actuel: '{order.status}'"
        )

    updated_order = user_marque_commande_livree(db, order_id, current_livreur.id, current_livreur)

    if not updated_order:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Échec de la confirmation de livraison."
        )
    return OrderOut.model_validate(updated_order)

@router.get("/profile", response_model=UtilisateurOut)
def get_livreur_profile(current_livreur: UtilisateurOut = Depends(get_current_active_livreur)):
    """
    Récupère le profil du livreur connecté.
    """
    return current_livreur
