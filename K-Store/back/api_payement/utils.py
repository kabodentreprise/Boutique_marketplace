from sqlalchemy.orm import Session
from models import Prixlivraison, Payments, Orders, Utilisateur
from schemas import PrixLivraisonCreate, PrixLivraisonUpdate, PaymentCreate, PaymentUpdate, OrderStatus
import secrets
from typing import Optional, List
from datetime import datetime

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

from datetime import datetime


# ------------------ PAIEMENTS ------------------
def generate_unique_payment_id(db: Session) -> str:
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Payments).filter(Payments.id == new_id).first()
        if not exists:
            return new_id



def create_payment(db: Session, payment_in: PaymentCreate) -> Payments:
    now = datetime.utcnow()
    payment = Payments(
        id=generate_unique_payment_id(db),
        created_at=now,
        updated_at=now,
        **payment_in.model_dump()
    )
    db.add(payment)
    db.commit()
    db.refresh(payment)

    # Mise à jour du statut de la commande si paiement approuvé
    if payment.status == "approved":
        update_order_status(
            db, 
            payment.order_id, 
            OrderStatus.PAYE, 
            actor_email="SYSTEM_PAYMENT", 
            role="system"
        )
        
    return payment

def get_payment_by_id(db: Session, payment_id: str) -> Optional[Payments]:
    return db.query(Payments).filter(Payments.id == payment_id).first()

def get_all_payments(db: Session, skip: int = 0, limit: int = 100) -> List[Payments]:
    return db.query(Payments).offset(skip).limit(limit).all()

def update_payment(db: Session, payment_id: str, payment_in: PaymentUpdate) -> Optional[Payments]:
    Payments = db.query(Payments).filter(Payments.id == payment_id).first()
    if Payments:
        update_data = payment_in.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(Payments, key, value)
        db.commit()
        db.refresh(Payments)
        return Payments
    return None

def update_payment(db: Session, payment_id: str, payment_in: PaymentUpdate) -> Optional[Payments]:
    payment = db.query(Payments).filter(Payments.id == payment_id).first()
    if payment:
        update_data = payment_in.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(payment, key, value)
        db.commit()
        db.refresh(payment)
        return payment
    return None

def delete_payment(db: Session, payment_id: str) -> bool:
    payment = db.query(Payments).filter(Payments.id == payment_id).first()
    if payment:
        db.delete(payment)
        db.commit()
        return True
    return False

def get_payments_by_user(db: Session, user_id: str):
    return db.query(Payments).join(Orders).filter(Orders.user_id == user_id).all()

def update_order_status(db: Session, order_id: str, new_status: OrderStatus, actor_email: Optional[str] = None, role: Optional[str] = None, actor_id: Optional[str] = None) -> Optional[Orders]:
    """
    Met à jour le statut d'une commande et enregistre l'historique des changements.
    Prend en compte l'ID de l'acteur si le nouveau statut est 'en_preparation'.
    """
    order = db.query(Orders).filter(Orders.id == order_id).first()
    if not order:
        return None

    ancien_statut = order.status
    order.status = new_status.value # Utilisez .value pour l'enum
    order.updated_at = datetime.utcnow()
    order.updated_by = actor_email



    db.commit()
    db.refresh(order)
    return order


# ------------------ DONATIONS ------------------
def get_all_donation(db: Session):
    """
    Récupère tous les dons enregistrés dans la base de données.
    """
    from models import Donation
    return db.query(Donation).all()
