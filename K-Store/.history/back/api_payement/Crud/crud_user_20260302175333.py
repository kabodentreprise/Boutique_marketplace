from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import datetime
import secrets

from models import Payments, Orders
from schemas import PaymentCreate, PaymentUpdate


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
    return payment


def get_payment_by_id(db: Session, payment_id: str) -> Optional[Payments]:
    return db.query(Payments).filter(Payments.id == payment_id).first()


def get_all_payments(db: Session, skip: int = 0, limit: int = 100) -> List[Payments]:
    return db.query(Payments).offset(skip).limit(limit).all()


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
