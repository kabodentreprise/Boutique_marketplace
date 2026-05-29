from datetime import datetime
import logging
from fastapi import HTTPException, Request
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from models import Utilisateur, Products, Donation, Facture, CartItems, Orders, Payments, Prixlivraison
from typing import List, Optional
from schemas import DonationCreate, VillePrixOut, PrixLivraisonCreate, PrixLivraisonUpdate, OrderCreate, OrderItemOut
import re, os
import io
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from sqlalchemy.orm import joinedload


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


def get_donation_with_relations(db: Session, donation_id: str) -> Optional[Donation]:
    """Récupère un don avec son utilisateur."""
    return db.query(Donation).options(
        joinedload(Donation.utilisateur)
    ).filter(Donation.id == donation_id).first()


def generate_donation_pdf(donation: Donation) -> io.BytesIO:
    """Génère un reçu PDF pour un don."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    styles = getSampleStyleSheet()
    
    elements = []

    # Title
    elements.append(Paragraph("REÇU DE DON", styles['Title']))
    elements.append(Spacer(1, 12))

    # Content
    # On gère le cas où l'utilisateur n'est pas chargé ou nom/prénom manquants
    prenoms = donation.utilisateur.prenoms if donation.utilisateur else "Donateur"
    nom = donation.utilisateur.nom if donation.utilisateur else "Inconnu"
    
    content = f"""
    Ce reçu confirme que <b>{prenoms} {nom}</b> a effectué un don d'un montant de :
    <br/><br/>
    <font size="16"><b>{float(donation.montant):,.0f} FCFA</b></font>
    <br/><br/>
    Date du don : {donation.date_creation.strftime('%d/%m/%Y')}
    <br/><br/>
    Kabod Entreprise vous remercie chaleureusement pour votre générosité. Votre contribution aide à soutenir nos initiatives.
    """
    elements.append(Paragraph(content, styles['Normal']))
    
    elements.append(Spacer(1, 48))
    elements.append(Paragraph(f"Fait à Cotonou, le {datetime.now().strftime('%d/%m/%Y')}", styles['Normal']))
    elements.append(Paragraph("La Direction de Kabod", styles['Normal']))

    doc.build(elements)
    buffer.seek(0)
    return buffer
