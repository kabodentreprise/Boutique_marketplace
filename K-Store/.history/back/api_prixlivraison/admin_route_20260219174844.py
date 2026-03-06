from typing import Optional, List
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_admin
from utils import update_prix_livraison, delete_prix_livraison, create_prix_livraison
from models import  Prixlivraison
from schemas import  VillePrixOut, PrixLivraisonResponse, PrixLivraisonUpdate, PrixLivraison, PrixLivraisonCreate
import os
account = APIRouter()
admin = APIRouter()
router = APIRouter()

# Configuration pour l'envoi d'emails
load_dotenv()
conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_STARTTLS=os.getenv("MAIL_STARTTLS", 'True').lower() == 'true',
    MAIL_SSL_TLS=os.getenv("MAIL_SSL_TLS", 'False').lower() == 'true',
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)



# ==============================================================================
# ENDPOINTS POUR LA GESTION DES PRIX DE LIVRAISON
# ==============================================================================
# ENDPOINTS POUR LA GESTION DES PRIX DE LIVRAISON
@router.post("/prixlivraison/", response_model=PrixLivraisonResponse)
def create_prixlivraison(prix_data: PrixLivraisonCreate, db: Session = Depends(get_db)):
    prix = create_prix_livraison(db, prix_data)
    return PrixLivraisonResponse(
        ville=prix.ville,
        prix=float(prix.prix),
        id_utilisateur=prix.id_utilisateur
    )

@router.put("/prixlivraison/{prixlivraison_id}", response_model=PrixLivraisonResponse)
def update_prixlivraison(prixlivraison_id: str, update_data: PrixLivraisonUpdate, db: Session = Depends(get_db)):
    prix = update_prix_livraison(db, prixlivraison_id, update_data)
    if not prix:
        raise HTTPException(status_code=404, detail="Prixlivraison non trouvé")
    return PrixLivraisonResponse(
        ville=prix.ville,
        prix=float(prix.prix),
        id_utilisateur=prix.id_utilisateur
    )

@router.get("/prixlivraison/", response_model=list[PrixLivraison])
def get_all_prixlivraison(db: Session = Depends(get_db)):
    prix_list = db.query(Prixlivraison).all()
    return prix_list

@router.delete("/prixlivraison/{prixlivraison_id}", status_code=204)
def delete_prixlivraison_endpoint(prixlivraison_id: str, db: Session = Depends(get_db)):
    success = delete_prix_livraison(db, prixlivraison_id)
    if not success:
        raise HTTPException(status_code=404, detail="Prixlivraison non trouvé")
    return

