from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_super_admin
from utils import get_all_donation
from models import Utilisateur, Donation
from schemas import DonationRead

router = APIRouter()

@router.get("/don/count")
def get_donation_count(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_super_admin)
):
    """
    [Super Admin] Retourne le nombre total de dons.
    """
    try:
        count = db.query(Donation).count()
        return {"count": count}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/don", response_model=list[DonationRead], tags=["Don"])
def list_donations(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_super_admin)
):
    """
    [Super Admin] Liste tous les dons des utilisateurs.
    """
    return get_all_donation(db)
