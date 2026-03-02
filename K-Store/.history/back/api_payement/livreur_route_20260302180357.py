# D:\FIN\backend\app\routers\livreur.py

from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from typing import List, Optional

# Assurez-vous que ces imports sont corrects selon votre structure de projet
from schemas import OrderStatus, OrderOut, UtilisateurOut, UtilisateurUpdate
from Crud.crud_entreprise import update_order_status
from Crud.crud_livreur import (
    get_livreur_assigned_orders,
    get_order_by_id,
    assign_livreur_to_order,
    get_available_orders_for_assignment,
    update_user_details, update_order_status
    
)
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
    - 'prêt' (disponibles pour être prises en charge, mais déjà assignées si elles proviennent d'un admin)
    - 'en_preparation' (en cours de livraison)
    """
    orders = get_livreur_assigned_orders(
        db,
        livreur_id=current_livreur.id,
        # MODIFICATION ICI: Inclure les statuts 'prêt' et 'en_preparation'
        statuses=[OrderStatus.PRET.value, OrderStatus.EN_PREPARATION.value]
    )
    return [OrderOut.model_validate(order) for order in orders]

@router.get("/orders/history", response_model=List[OrderOut])
def get_livreur_delivery_history(
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Récupère l'historique des commandes livrées par le livreur connecté.
    """
    print(f"DEBUG: OrderStatus.LIVRE.value is: {OrderStatus.LIVRE.value}")
    orders = get_livreur_assigned_orders(
        db,
        livreur_id=current_livreur.id,
        statuses=[OrderStatus.LIVRE.value, OrderStatus.ANNULEE.value] # Inclure 'ANNULEE' pour l'historique des échecs
    )
    return [OrderOut.model_validate(order) for order in orders]


@router.put("/orders/{order_id}/take", response_model=OrderOut)
def take_order_as_livreur(
    order_id: int,
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Permet au livreur de prendre une commande disponible ('prêt') et de se l'assigner,
    changeant son statut à 'en_preparation' (qui signifie "en cours de livraison").
    """
    order = get_order_by_id(db, order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Commande non trouvée."
        )

    # Une commande peut être prise si elle est 'prêt'
    if order.status != OrderStatus.PRET:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cette commande n'est pas au statut 'prêt' (actuel: '{order.status.value}') et ne peut pas être prise."
        )

    # S'assurer que la commande n'est pas déjà assignée à quelqu'un d'autre
    if order.assigned_livreur_id is not None and order.assigned_livreur_id != current_livreur.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette commande est déjà assignée à un autre livreur."
        )

    updated_order = assign_livreur_to_order(
        db,
        order_id,
        current_livreur.id,
        new_status=OrderStatus.EN_PREPARATION # Statut après prise en charge
    )

    if not updated_order:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Échec de l'assignation de la commande."
        )
    return OrderOut.model_validate(updated_order)


@router.put("/orders/{order_id}/deliver", response_model=OrderOut)
def mark_order_as_delivered(
    order_id: int,
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Marque une commande comme 'livrée'.
    Le livreur ne peut marquer comme livrée que les commandes qui lui sont assignées
    et qui sont au statut 'en_preparation' (en cours de livraison).
    """
    order = get_order_by_id(db, order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Commande non trouvée."
        )

    if order.assigned_livreur_id != current_livreur.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à modifier le statut de cette commande (non assignée à vous)."
        )

    # Vérifiez si la commande est dans un état qui peut être livrée (doit être 'en_preparation' ou 'prêt' si jamais non prise)
    if order.status not in [OrderStatus.EN_PREPARATION, OrderStatus.PRET]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"La commande n'est pas dans un statut pouvant être marqué comme 'livrée'. Statut actuel: '{order.status.value}'"
        )

    updated_order = update_order_status(db, order_id, OrderStatus.LIVRE)

    if not updated_order:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Échec de la mise à jour du statut de la commande."
        )
    return OrderOut.model_validate(updated_order)


@router.put("/orders/{order_id}/failed-delivery", response_model=OrderOut)
def mark_order_as_failed_delivery(
    order_id: int,
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Marque une commande comme 'tentative de livraison échouée'.
    Le livreur ne peut marquer que les commandes qui lui sont assignées
    et qui sont au statut 'en_preparation'.
    """
    order = get_order_by_id(db, order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Commande non trouvée."
        )

    if order.assigned_livreur_id != current_livreur.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à modifier le statut de cette commande (non assignée à vous)."
        )

    # Vérifiez si la commande est dans un état où la livraison peut échouer (doit être 'en_preparation')
    if order.status not in [OrderStatus.EN_PREPARATION, OrderStatus.PRET]: # Peut échouer si prête mais non prise encore
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"La commande n'est pas au statut 'en cours de livraison' ou 'prête'. Statut actuel: '{order.status.value}'"
        )

    # Idéalement, vous auriez un statut `OrderStatus.ECHEC_LIVRAISON`
    # Pour l'instant, on utilise `ANNULEE` comme convenu, mais c'est moins précis.
    updated_order = update_order_status(db, order_id, OrderStatus.ANNULEE)

    if not updated_order:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Échec de la mise à jour du statut de la commande."
        )
    return OrderOut.model_validate(updated_order)


@router.get("/profile", response_model=UtilisateurOut)
def get_livreur_profile(current_livreur: UtilisateurOut = Depends(get_current_active_livreur)):
    """
    Récupère le profil du livreur connecté.
    """
    return current_livreur

@router.put("/profile", response_model=UtilisateurOut)
def update_livreur_profile(
    user_update: UtilisateurUpdate,
    db: Session = Depends(get_db),
    current_livreur: UtilisateurOut = Depends(get_current_active_livreur)
):
    """
    Met à jour le profil du livreur connecté.
    """
    updated_user = update_user_details(db, current_livreur.id, user_update.model_dump(exclude_unset=True))

    if not updated_user:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Échec de la mise à jour du profil."
        )
    return UtilisateurOut.model_validate(updated_user)
