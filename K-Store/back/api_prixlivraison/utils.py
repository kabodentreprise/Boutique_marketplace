from datetime import datetime
import logging
from fastapi import HTTPException, Request
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from models import Prixlivraison
from typing import List, Optional
from schemas import VillePrixOut, PrixLivraisonCreate, PrixLivraisonUpdate
import re, os


# --- Fonctions pour les Prix de Livraison ---
def create_prix_livraison(db: Session, prix_data: PrixLivraisonCreate) -> Prixlivraison:
    db_prix = Prixlivraison(
        ville=prix_data.ville,
        prix=prix_data.prix,
        id_utilisateur=prix_data.id_utilisateur
    )
    db.add(db_prix)
    db.commit()
    db.refresh(db_prix)
    return db_prix

def update_prix_livraison(db: Session, prixlivraison_id: str, update_data: PrixLivraisonUpdate) -> Prixlivraison:
    db_prix = db.query(Prixlivraison).filter(Prixlivraison.id == prixlivraison_id).first()
    if not db_prix:
        return None

    data = update_data.dict(exclude_unset=True)
    if "prix" in data:
        db_prix.prix = data["prix"]
    if "id_utilisateur" in data:
        db_prix.id_utilisateur = data["id_utilisateur"]

    db.commit()
    db.refresh(db_prix)
    return db_prix

def get_all_livraison(db: Session):
    return db.query(Prixlivraison).all()

def delete_prix_livraison(db: Session, prixlivraison_id: str) -> bool:
    db_prix = db.query(Prixlivraison).filter(Prixlivraison.id == prixlivraison_id).first()
    if not db_prix:
        return False
    db.delete(db_prix)
    db.commit()
    return True
