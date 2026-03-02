from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from models import OrdersEntreprise
from crud.crud_entreprise import (
    get_orders_for_entreprise,
    get_order_entreprise,
    get_order_items_for_entreprise,
    update_order_status,
    deposit_order,
)
from database import get_db
from security import get_current_active_entreprise
from schemas import UtilisateurOut

router = APIRouter(tags=["Entreprise - Commandes"], prefix="/orders")

@router.get("/", response_model=List[dict])
def get_entreprise_orders(
    db: Session = Depends(get_db),
    current_entreprise: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    Récupère toutes les commandes (lignes OrdersEntreprise) pour l'entreprise connectée.
    """
    oe_list = get_orders_for_entreprise(db, current_entreprise.id)
    return [
        {
            "id": oe.id,
            "order_id": oe.order_id,
            "status": oe.status,
            "subtotal_products": float(oe.subtotal_products) if oe.subtotal_products else 0,
            "created_at": oe.created_at,
            "updated_at": oe.updated_at,
            "items_count": len(oe.order_items) if oe.order_items else 0,
        }
        for oe in oe_list
    ]

@router.get("/{order_id}", response_model=dict)
def get_entreprise_order_details(
    order_id: str,
    db: Session = Depends(get_db),
    current_entreprise: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    Récupère les détails d'une commande spécifique pour l'entreprise.
    """
    oe = get_order_entreprise(db, order_id, current_entreprise.id)
    if not oe:
        raise HTTPException(status_code=404, detail="Commande non trouvée pour cette entreprise")
    
    # Récupérer les items associés
    items = get_order_items_for_entreprise(db, order_id, current_entreprise.id)
    
    return {
        "id": oe.id,
        "order_id": oe.order_id,
        "status": oe.status,
        "subtotal_products": float(oe.subtotal_products) if oe.subtotal_products else 0,
        "created_at": oe.created_at,
        "updated_at": oe.updated_at,
        "items": [
            {
                "id": item.id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "prix_unitaire": float(item.prix_unitaire) if item.prix_unitaire else 0,
                "total_price": float(item.total_price) if item.total_price else 0,
            }
            for item in items
        ],
    }

@router.put("/{order_id}/status", response_model=dict)
def update_entreprise_order_status(
    order_id: str,
    new_status: str,
    db: Session = Depends(get_db),
    current_entreprise: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    Met à jour le statut de la portion de commande de l'entreprise.
    """
    # Valider les statuts possibles
    valid_statuses = ["pending", "preparing", "ready", "cancelled"]
    if new_status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Statut invalide. Acceptés: {', '.join(valid_statuses)}"
        )
    
    updated_oe = update_order_status(
        db,
        order_id,
        current_entreprise.id,
        new_status,
        current_entreprise
    )
    
    if not updated_oe:
        raise HTTPException(status_code=404, detail="Commande non trouvée pour cette entreprise")
    
    return {
        "id": updated_oe.id,
        "order_id": updated_oe.order_id,
        "status": updated_oe.status,
        "message": f"Statut mis à jour à '{new_status}'",
    }

@router.post("/{order_id}/deposit", response_model=dict)
def deposit_entreprise_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_entreprise: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    Marque la portion de commande comme déposée à l'entrepôt admin.
    Cela enclenche le processus de livraison et enregistre un débit dans le portefeuille.
    """
    deposited_oe = deposit_order(db, order_id, current_entreprise.id, current_entreprise)
    
    if not deposited_oe:
        raise HTTPException(status_code=404, detail="Commande non trouvée pour cette entreprise")
    
    return {
        "id": deposited_oe.id,
        "order_id": deposited_oe.order_id,
        "status": deposited_oe.status,
        "message": "Commande déposée à l'entrepôt. Livraison en cours de préparation.",
    }
