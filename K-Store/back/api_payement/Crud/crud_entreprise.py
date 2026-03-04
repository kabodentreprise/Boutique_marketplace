from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import datetime
from decimal import Decimal
import secrets

from models import (
    Orders,
    Entreprise,
    EntrepriseWallet,
    EntrepriseWalletLedger,
    EntrepriseWithdrawals,
)
from schemas import OrderStatus


# helpers pour identifiants uniques

def _generate_unique_wallet_ledger_id(db: Session) -> str:
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(EntrepriseWalletLedger).filter(EntrepriseWalletLedger.id == new_id).first()
        if not exists:
            return new_id


def _generate_unique_withdrawal_id(db: Session) -> str:
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(EntrepriseWithdrawals).filter(EntrepriseWithdrawals.id == new_id).first()
        if not exists:
            return new_id


# solde et transactions

def get_entreprise_id_by_user_id(db: Session, user_id: str) -> Optional[str]:
    entreprise = db.query(Entreprise).filter(Entreprise.id_utilisateur == user_id).first()
    return entreprise.id if entreprise else None

def get_enterprise_wallet_balance(db: Session, entreprise_id: str) -> dict:
    wallet = db.query(EntrepriseWallet).filter(EntrepriseWallet.id_entreprise == entreprise_id).first()
    if wallet:
        return {
            "pending_balance": float(wallet.pending_balance),
            "available_balance": float(wallet.available_balance),
            "total_balance": float(wallet.pending_balance + wallet.available_balance),
        }
    return {"pending_balance": 0.0, "available_balance": 0.0, "total_balance": 0.0}


def get_enterprise_wallet_transactions(db: Session, entreprise_id: str, limit: int = 50) -> List[dict]:
    ledgers = (
        db.query(EntrepriseWalletLedger)
        .filter(EntrepriseWalletLedger.id_entreprise == entreprise_id)
        .order_by(EntrepriseWalletLedger.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": l.id,
            "movement_type": l.movement_type,
            "amount": float(l.amount),
            "description": l.description,
            "created_at": l.created_at.isoformat() if l.created_at else None,
            "order_reference": l.id_order_entreprise,
            "withdrawal_id": l.id_withdrawal,
        }
        for l in ledgers
    ]


# demandes de retrait

def request_withdrawal(db: Session, entreprise_id: str, gross_amount: Decimal, fee_rate: float) -> EntrepriseWithdrawals:
    wallet = db.query(EntrepriseWallet).filter(EntrepriseWallet.id_entreprise == entreprise_id).first()
    if not wallet or wallet.available_balance < gross_amount:
        raise ValueError("Solde disponible insuffisant pour retrait")
    fee_amount = float(gross_amount) * fee_rate / 100.0
    net_amount = float(gross_amount) - fee_amount
    withdrawal = EntrepriseWithdrawals(
        id=_generate_unique_withdrawal_id(db),
        id_entreprise=entreprise_id,
        requested_gross_amount=float(gross_amount),
        fee_rate_snapshot=fee_rate,
        fee_amount=fee_amount,
        net_paid_amount=net_amount,
        status="pending",
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    wallet.available_balance = max(Decimal("0.00"), wallet.available_balance - gross_amount)
    wallet.updated_at = datetime.utcnow()
    ledger = EntrepriseWalletLedger(
        id=_generate_unique_wallet_ledger_id(db),
        id_entreprise=entreprise_id,
        id_withdrawal=withdrawal.id,
        movement_type="debit",
        amount=float(gross_amount),
        description=f"Retrait demandé {withdrawal.id}",
        created_at=datetime.utcnow(),
    )
    db.add(withdrawal)
    db.add(ledger)
    db.commit()
    db.refresh(withdrawal)
    return withdrawal

def get_withdrawals_for_entreprise(db: Session, entreprise_id: str) -> List[EntrepriseWithdrawals]:
    return (
        db.query(EntrepriseWithdrawals)
        .filter(EntrepriseWithdrawals.id_entreprise == entreprise_id)
        .order_by(EntrepriseWithdrawals.created_at.desc())
        .all()
    )

def update_order_status(db: Session, order_id: str, new_status: OrderStatus, actor_email: Optional[str] = None, role: Optional[str] = None, actor_id: Optional[str] = None) -> Optional[Orders]:
    order = db.query(Orders).filter(Orders.id == order_id).first()
    if not order:
        return None
    order.status = new_status.value
    order.updated_at = datetime.utcnow()
    order.updated_by = actor_email
    db.commit()
    db.refresh(order)
    return order
