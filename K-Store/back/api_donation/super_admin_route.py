from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_super_admin
from models import Utilisateur, Donation
from schemas import DonationRead
from fastapi.responses import StreamingResponse
from utils import get_all_donation, get_donation_with_relations, generate_donation_pdf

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

@router.get("/don/{donation_id}/receipt")
def admin_download_donation_receipt(
    donation_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_super_admin)
):
    """
    [Super Admin] Télécharge le reçu PDF d'un don.
    """
    donation = get_donation_with_relations(db, donation_id)
    
    if not donation:
        raise HTTPException(status_code=404, detail="Don non trouvé")
        
    pdf_buffer = generate_donation_pdf(donation)
    
    filename = f"recu_don_{donation.id[:8]}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
