from datetime import datetime
import logging
from fastapi import HTTPException, Request
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from models import Utilisateur, Products, Donation, Facture, CartItems, Orders, Payments, Prixlivraison
from typing import List, Optional
from schemas import DonationCreate, VillePrixOut, PrixLivraisonCreate, PrixLivraisonUpdate, OrderCreate, OrderItemOut
import re, os


# --- Fonctions CRUD pour les Dons (Donations) ---
def create_donation(db: Session, payload: DonationCreate) -> Donation:
    """
    Crée un don dans la base de données.
    """
    print("DONNÉES REÇUES POUR LE DON :", payload.dict())  # Correction : utiliser .dict() pour Pydantic v1 ou .model_dump() pour v2
    now = datetime.utcnow()
    data = payload.dict()  # Correction ici aussi
    db_donation = Donation(
        id_utilisateur=data.get("id_utilisateur"),
        montant=data.get("montant"),
        date_creation=now,
        date_modif=now,
        nom=data.get("nom"),
        message=data.get("message")
    )
    db.add(db_donation)
    db.commit()
    db.refresh(db_donation)
    return db_donation

def get_donations_by_user(db: Session, user_id: str):
    """
    Récupère tous les dons effectués par un utilisateur donné.
    Retourne une liste d'objets Donation.
    """
    return db.query(Donation).filter(Donation.id_utilisateur == user_id).order_by(Donation.date_creation.desc()).all()

def get_all_donation(db: Session):
    """
    Récupère tous les dons enregistrés dans la base de données.
    Retourne une liste d'objets Donation.
    """
    return db.query(Donation).order_by(Donation.date_creation.desc()).all()


