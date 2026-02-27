from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from schemas import UtilisateurOut
from schemas_boutique import (EntrepriseRead, EntrepriseUpdate)
from utils import (
    get_user_entreprise,
    update_entreprise
)
from security import (
    get_current_active_entreprise
)
from typing import Optional

router = APIRouter(
    prefix="/entreprise",
    tags=["entreprise"]
)

# ========== ENDPOINTS POUR GÉRANTS D'ENTREPRISE UNIQUEMENT ==========

@router.get("/my-entreprise", response_model=EntrepriseRead)
async def get_current_user_entreprise(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    Récupère les informations de l'entreprise de l'utilisateur.
    L'utilisateur doit avoir le statut de gérant d'entreprise (is_entreprise=True).
    """
    entreprise = get_user_entreprise(db, current_user.id)
    
    if not entreprise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Entreprise non trouvée"
        )
    
    return entreprise


@router.put("/my-entreprise", response_model=EntrepriseRead)
async def update_current_user_entreprise(
    entreprise_update: EntrepriseUpdate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    Met à jour les informations de l'entreprise de l'utilisateur.
    L'utilisateur doit avoir le statut de gérant d'entreprise (is_entreprise=True).
    """
    updated_entreprise = update_entreprise(
        db,
        current_user.id,
        entreprise_update.model_dump(exclude_unset=True)
    )
    
    if not updated_entreprise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Entreprise non trouvée"
        )
    
    return updated_entreprise
