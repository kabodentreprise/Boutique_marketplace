from sqlalchemy.orm import Session, joinedload
from models import  Payments, Orders, Utilisateur, OrderHistory
from schemas import PaymentCreate, PaymentUpdate, OrderStatus
import secrets
from typing import Optional, List, Dict, Any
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

# mise à jour d'un paiement

def update_payment(db: Session, payment_id: str, payment_in: PaymentUpdate) -> Optional[Payments]:
    """Met à jour un paiement existant en appliquant les champs fournis."""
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
    return db.query(Payments).join(Orders).filter(Orders.id_utilisateur == user_id).all()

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


# ------------------ LIVREUR / ORDRES ------------------

def _generate_unique_order_history_id(db: Session) -> str:
    """Génère un ID unique pour un enregistrement d'historique."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(OrderHistory).filter(OrderHistory.id == new_id).first()
        if not exists:
            return new_id


def get_order_by_id(db: Session, order_id: str) -> Optional[Orders]:
    return db.query(Orders).filter(Orders.id == order_id).first()


def assign_livreur_to_order(
    db: Session,
    order_id: str,
    livreur_id: str,
    new_status: Optional[OrderStatus] = None,
    actor_email: Optional[str] = None,
    role: Optional[str] = None
) -> Optional[Orders]:
    """Assigne un livreur à une commande et met à jour éventuellement son statut."""
    order = db.query(Orders).filter(Orders.id == order_id).first()
    if not order:
        return None

    if order.assigned_livreur_id and order.assigned_livreur_id != livreur_id:
        raise ValueError("La commande est déjà assignée à un autre livreur.")

    livreur = db.query(Utilisateur).filter(
        Utilisateur.id == livreur_id,
        Utilisateur.is_livreur == True
    ).first()
    if not livreur:
        raise ValueError("Livreur non trouvé ou non valide.")

    old_status = order.status
    order.assigned_livreur_id = livreur_id
    if new_status:
        order.status = new_status.value
    order.updated_at = datetime.utcnow()
    order.updated_by = actor_email

    # Ajouter historique si le statut change
    if new_status and old_status != new_status.value:
        order_history_entry = OrderHistory(
            id=_generate_unique_order_history_id(db),
            order_id=order.id,
            ancien_statut=old_status,
            nouveau_statut=new_status.value,
            modifie_par=actor_email or livreur_id,
            role=role or "livreur",
            created_at=datetime.utcnow()
        )
        db.add(order_history_entry)

    db.commit()
    db.refresh(order)
    return order


def get_available_orders_for_assignment(db: Session) -> List[Orders]:
    """Récupère les commandes disponibles pour un livreur (prêtes et non assignées)."""
    return db.query(Orders).filter(
        Orders.status == OrderStatus.PRET.value,
        Orders.assigned_livreur_id.is_(None)
    ).order_by(Orders.created_at.asc()).all()


def get_livreur_assigned_orders(db: Session, livreur_id: str, statuses: Optional[List[str]] = None) -> List[Orders]:
    """Récupère les commandes assignées à un livreur, optionnellement filtrées par statut."""
    query = db.query(Orders).filter(Orders.assigned_livreur_id == livreur_id)
    if statuses:
        query = query.filter(Orders.status.in_(statuses))
    return query.order_by(Orders.created_at.desc()).all()


def update_user_details(db: Session, user_id: str, fields: Dict[str, Any]) -> Optional[Utilisateur]:
    """Met à jour un utilisateur avec les champs fournis."""
    user = db.query(Utilisateur).filter(Utilisateur.id == user_id).first()
    if not user:
        return None
    for key, value in fields.items():
        setattr(user, key, value)
    db.commit()
    db.refresh(user)
    return user


# ------------------ DONATIONS ------------------
def get_all_donation(db: Session):
    """
    Récupère tous les dons enregistrés dans la base de données.
    """
    from models import Donation
    return db.query(Donation).all()
