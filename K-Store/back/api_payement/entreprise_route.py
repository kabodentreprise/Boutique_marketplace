from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from decimal import Decimal
from typing import List

from database import get_db
from security import get_current_active_entreprise
from schemas import WithdrawalRequest, WithdrawalResponse
from Crud.crud_entreprise import (
    get_entreprise_id_by_user_id,
    get_enterprise_wallet_balance,
    get_enterprise_wallet_transactions,
    request_withdrawal,
    get_withdrawals_for_entreprise,
)

router = APIRouter(tags=["entreprise"])


@router.get("/wallet/balance")
def wallet_balance(db: Session = Depends(get_db), current_entreprise=Depends(get_current_active_entreprise)):
    entreprise_id = get_entreprise_id_by_user_id(db, current_entreprise.id)
    if not entreprise_id:
        raise HTTPException(status_code=404, detail="Aucune entreprise liée à cet utilisateur.")
    return get_enterprise_wallet_balance(db, entreprise_id)


@router.get("/wallet/transactions", response_model=List[dict])
def wallet_transactions(db: Session = Depends(get_db), current_entreprise=Depends(get_current_active_entreprise)):
    entreprise_id = get_entreprise_id_by_user_id(db, current_entreprise.id)
    if not entreprise_id:
        raise HTTPException(status_code=404, detail="Aucune entreprise liée à cet utilisateur.")
    return get_enterprise_wallet_transactions(db, entreprise_id)


@router.post("/withdrawals", response_model=WithdrawalResponse)
def create_withdrawal(request: WithdrawalRequest, db: Session = Depends(get_db), current_entreprise=Depends(get_current_active_entreprise)):
    entreprise_id = get_entreprise_id_by_user_id(db, current_entreprise.id)
    if not entreprise_id:
        raise HTTPException(status_code=404, detail="Aucune entreprise liée à cet utilisateur.")
    try:
        withdrawal = request_withdrawal(db, entreprise_id, Decimal(request.gross_amount), request.fee_rate)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return WithdrawalResponse.model_validate(withdrawal)


@router.get("/withdrawals", response_model=List[WithdrawalResponse])
def list_withdrawals(db: Session = Depends(get_db), current_entreprise=Depends(get_current_active_entreprise)):
    entreprise_id = get_entreprise_id_by_user_id(db, current_entreprise.id)
    if not entreprise_id:
        raise HTTPException(status_code=404, detail="Aucune entreprise liée à cet utilisateur.")
    return get_withdrawals_for_entreprise(db, entreprise_id)
