from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from schemas import UtilisateurOut
from schemas_boutique import (EntrepriseCreate, EntrepriseRead, EntrepriseUpdate)
from utils import (
    create_entreprise, get_user_entreprise,
    update_entreprise, delete_entreprise
)
from security import (
    get_current_active_user, 
    get_current_active_entreprise
)
from typing import Optional

router = APIRouter(
    prefix="/entreprise",
    tags=["entreprise"]
)

# ========== ENDPOINT ACCESSIBLE À TOUS LES UTILISATEURS ACTIFS ==========

@router.post("/create", response_model=EntrepriseRead)
async def create_user_entreprise(
    entreprise_data: EntrepriseCreate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Crée une nouvelle entreprise pour l'utilisateur actif.
    L'utilisateur doit être authentifié et actif.
    """
    try:
        new_entreprise = create_entreprise(
            db,
            current_user.id,
            entreprise_data.model_dump()
        )
        return new_entreprise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la création de l'entreprise : {str(e)}"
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


@router.delete("/my-entreprise", status_code=status.HTTP_204_NO_CONTENT)
async def delete_current_user_entreprise(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    Supprime l'entreprise de l'utilisateur et définit is_entreprise=False.
    L'utilisateur doit avoir le statut de gérant d'entreprise (is_entreprise=True).
    """
    success = delete_entreprise(db, current_user.id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Entreprise non trouvée"
        )
    
    return None
