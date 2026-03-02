from sqlalchemy.orm import Session
from datetime import datetime
from typing import List

from models import Prixlivraison, Donation
from schemas import PrixLivraisonCreate, PrixLivraisonUpdate


def create_prix_livraison(db: Session, prix_data: PrixLivraisonCreate) -> Prixlivraison:
    prix = Prixlivraison(
        ville=prix_data.ville,
        prix=prix_data.prix,
        id_utilisateur=prix_data.id_utilisateur,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(prix)
    db.commit()
    db.refresh(prix)
    return prix


def update_prix_livraison(db: Session, prixlivraison_id: str, update_data: PrixLivraisonUpdate) -> Prixlivraison:
    prix = db.query(Prixlivraison).filter(Prixlivraison.id == prixlivraison_id).first()
    if not prix:
        return None
    for key, value in update_data.model_dump(exclude_unset=True).items():
        setattr(prix, key, value)
    prix.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(prix)
    return prix


def delete_prix_livraison(db: Session, prixlivraison_id: str) -> bool:
    prix = db.query(Prixlivraison).filter(Prixlivraison.id == prixlivraison_id).first()
    if not prix:
        return False
    db.delete(prix)
    db.commit()
    return True


def get_all_donation(db: Session) -> List[Donation]:
    return db.query(Donation).all()
