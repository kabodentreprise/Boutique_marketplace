from typing import List
import logging
from typing import Optional
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from sqlalchemy.orm import Session
from database import get_db
# from utils import create_donation, get_donations_by_user, get_all_livraison, get_order, update_order_status_to_delivered
from utils import create_donation, get_donations_by_user
from security import get_current_active_user, get_current_user
from models import Products, Utilisateur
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
    print("DONNÉES REÇUES DU FRONTEND POUR LE DON :", don.dict())
    don.id_utilisateur = current_user.id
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
