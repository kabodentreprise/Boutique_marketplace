from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_user
from models import Utilisateur
from utils import generate_order_pdf, generate_donation_pdf, get_order_with_relations, get_donation_with_relations
import io

router = APIRouter()

@router.get("/orders/{order_id}/pdf")
async def get_order_invoice(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """Télécharge la facture PDF d'une commande."""
    order = get_order_with_relations(db, order_id)
    
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    # Vérifier la propriété (sauf si admin, mais ici c'est la route user)
    if order.id_utilisateur != current_user.id:
        raise HTTPException(status_code=403, detail="Vous n'êtes pas autorisé à accéder à cette facture")
    
    pdf_buffer = generate_order_pdf(order)
    
    filename = f"facture_{order.id[:8]}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/donations/{donation_id}/pdf")
async def get_donation_receipt(
    donation_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """Télécharge le reçu PDF d'un don."""
    donation = get_donation_with_relations(db, donation_id)
    
    if not donation:
        raise HTTPException(status_code=404, detail="Don non trouvé")
    
    if donation.id_utilisateur != current_user.id:
        raise HTTPException(status_code=403, detail="Vous n'êtes pas autorisé à accéder à ce reçu")
    
    pdf_buffer = generate_donation_pdf(donation)
    
    filename = f"recu_don_{donation.id[:8]}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
