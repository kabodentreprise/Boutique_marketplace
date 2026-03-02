from typing import List
import logging
from typing import Optional
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from sqlalchemy.orm import Session
from database import get_db
from database import get_db
from crud import (
    get_order_by_id,
    update_order_status_to_delivered,
    create_order,
    get_orders_by_user,
    generate_order_pdf,
    get_paid_orders_details_for_user,
    cancel_order,
)
from security import get_current_user
from models import Products, Utilisateur
from schemas import OrderOut, OrderStatus, OrderCreate
from models import Utilisateur, TvaSettings
from schemas import OrderOut, OrderStatus, OrderCreate, TvaSettingsOut
import os

router = APIRouter()

# ==============================================================================
# ENDPOINTS POUR LES COMMANDES (ORDERS)
# ENDPOINTS POUR LES COMMANDES (ORDERS)
# ==============================================================================

@router.get("/tva", response_model=TvaSettingsOut)
def get_public_tva_settings(db: Session = Depends(get_db)):
    """
    Récupère le taux de TVA actuel (Endpoint public pour le panier/invités).
    """
    setting = db.query(TvaSettings).filter(TvaSettings.is_active == True).order_by(TvaSettings.updated_at.desc()).first()
    if not setting:
         from datetime import datetime
         return TvaSettingsOut(tva_rate=0.0, is_active=False, id="default", updated_at=datetime.utcnow(), updated_by="system")
    return setting

@router.get("/users/orders", response_model=List[OrderOut])
def read_users_orders(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère l'historique des commandes de l'utilisateur connecté.
    """
    orders = get_orders_by_user(db, current_user.id)
    return orders

@router.post("/orders/", response_model=OrderOut)
async def create_new_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    try:
        # On utilise create_order de utils qui gère la création complète
        new_order = await create_order(db, current_user.id, order_data, status=order_data.status or OrderStatus.EN_ATTENTE)
        return new_order
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Erreur création commande: {e}")
        raise HTTPException(status_code=500, detail="Erreur interne lors de la création de la commande")

@router.get("/users/orders/{order_id}/invoice")
async def get_order_invoice(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """Télécharge la facture PDF d'une commande."""
    order = get_order(db, order_id)
    
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    # Vérifier la propriété
    if order.id_utilisateur != current_user.id:
        raise HTTPException(status_code=403, detail="Vous n'êtes pas autorisé à accéder à cette facture")
    
    pdf_buffer = generate_order_pdf(order)
    
    filename = f"facture_{order.id[:8]}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.put("/users/orders/{order_id}/mark-delivered", response_model=OrderOut)
def mark_order_as_delivered(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Marque une commande comme 'livrée'.
    Seul le client propriétaire de la commande peut confirmer la réception.
    """
    print(f"DEBUG BACKEND: [mark_order_as_delivered] Confirmation de livraison pour {order_id} par le client {current_user.id}")
    
    order = get_order(db, order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Commande non trouvée."
        )

    # Vérifier que l'utilisateur est bien le propriétaire
    if order.id_utilisateur != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à modifier le statut de cette commande."
        )

    # La commande doit être 'en chemin' pour pouvoir être confirmée
    if order.status != OrderStatus.EN_CHEMIN.value and order.status != OrderStatus.PRET.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Impossible de confirmer la réception. Statut actuel: '{order.status}' (Doit être 'en_chemin')"
        )

    updated_order = update_order_status_to_delivered(db, order_id, current_user.id)

    if not updated_order:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Échec de la mise à jour du statut de la commande."
        )
    return OrderOut.model_validate(updated_order)
