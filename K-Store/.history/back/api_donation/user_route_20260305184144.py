from typing import List
import logging
from typing import Optional
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from sqlalchemy.orm import Session
from database import get_db
# from utils import create_donation, get_donations_by_user, get_all_livraison, get_order, update_order_status_to_delivered
from utils import create_donation, get_donations_by_user, generate_donation_pdf, get_donation_with_relations
from security import get_current_active_user, get_current_user
from models import Utilisateur
from schemas import DonationCreate, DonationRead, VillePrixOut, PrixLivraison
from models import Utilisateur
import os

account = APIRouter()
user = APIRouter()
router = APIRouter()

# Faire un don à la plateforme
@router.post("/don", response_model=DonationRead, tags=["Don"])
def create_donation_route(
    don: DonationCreate,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Crée un don pour l'utilisateur connecté.
    """
    don.id_utilisateur = current_user.id
    payload = don.model_dump() if hasattr(don, "model_dump") else don.dict()
    print("DONNÉES REÇUES DU FRONTEND POUR LE DON :", payload)
    db_don = create_donation(db, don)
    return db_don

@router.get("/don/me", response_model=list[DonationRead], tags=["Don"])
def get_my_donations(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère tous les dons de l'utilisateur connecté.
    """
    return get_donations_by_user(db, current_user.id)

@router.get("/don/{donation_id}/receipt")
def download_donation_receipt(
    donation_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Télécharge le reçu PDF d'un don.
    """
    print(f"DEBUG: Request to download receipt for donation {donation_id} by user {current_user.id}")
    donation = get_donation_with_relations(db, donation_id)
    
    if not donation:
        raise HTTPException(status_code=404, detail="Don non trouvé")
        
    print(f"DEBUG: Donation found: {donation.id}, User: {donation.id_utilisateur}")
    
    if donation.id_utilisateur != current_user.id:
        raise HTTPException(status_code=403, detail="Non autorisé")
        
    pdf_buffer = generate_donation_pdf(donation)
    
    filename = f"recu_don_{donation.id[:8]}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
