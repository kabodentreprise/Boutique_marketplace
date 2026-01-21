from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_admin
from models import Utilisateur
from utils import generate_order_pdf, generate_donation_pdf, get_order_with_relations, get_donation_with_relations

router = APIRouter()

@router.get("/orders/{order_id}/pdf")
async def admin_get_order_invoice(
    order_id: str,
    db: Session = Depends(get_db),
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """[Admin] Télécharge la facture PDF de n'importe quelle commande."""
    order = get_order_with_relations(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    pdf_buffer = generate_order_pdf(order)
    filename = f"admin_facture_{order.id[:8]}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/donations/{donation_id}/pdf")
async def admin_get_donation_receipt(
    donation_id: str,
    db: Session = Depends(get_db),
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """[Admin] Télécharge le reçu PDF de n'importe quel don."""
    donation = get_donation_with_relations(db, donation_id)
    if not donation:
        raise HTTPException(status_code=404, detail="Don non trouvé")
    
    pdf_buffer = generate_donation_pdf(donation)
    filename = f"admin_recu_don_{donation.id[:8]}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
