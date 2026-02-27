"""
Routes de gestion d'entreprise/boutique pour les utilisateurs
Permet aux utilisateurs de créer et gérer leur propre entreprise
"""

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from database import get_db
from models import Utilisateur, Entreprise
from schemas_boutique import (
    EntrepriseCreate,
    EntrepriseRead,
    EntrepriseUpdate
)
from security import get_current_active_user
from schemas import UtilisateurOut
from typing import List, Optional
from datetime import datetime

router = APIRouter(
    prefix="/users/entreprise",
    tags=["user-entreprise"]
)


@router.post("/create", response_model=EntrepriseRead)
async def create_entreprise(
    entreprise_data: EntrepriseCreate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Créer une nouvelle entreprise pour l'utilisateur connecté
    L'utilisateur ne peut avoir qu'une entreprise
    """
    # Vérifier si l'utilisateur a déjà une entreprise
    existing_entreprise = db.query(Entreprise).filter(
        Entreprise.id_utilisateur == current_user.id
    ).first()
    
    if existing_entreprise:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vous avez déjà une entreprise. Veuillez utiliser la route de mise à jour."
        )
    
    # Créer la nouvelle entreprise
    new_entreprise = Entreprise(
        nom=entreprise_data.nom,
        description=entreprise_data.description,
        statut_juridique=entreprise_data.statut_juridique,
        adresse=entreprise_data.adresse,
        telephone=entreprise_data.telephone,
        email=entreprise_data.email,
        numero_ifu=entreprise_data.numero_ifu,
        numero_rccm=entreprise_data.numero_rccm,
        nom_responsable_entreprise=entreprise_data.nom_responsable_entreprise,
        prenoms_responsable_entreprise=entreprise_data.prenoms_responsable_entreprise,
        telephone_responsable_entreprise=entreprise_data.telephone_responsable_entreprise,
        site_web=entreprise_data.site_web,
        logo=entreprise_data.logo,
        id_utilisateur=current_user.id,
        date_creation=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    
    db.add(new_entreprise)
    
    # Mettre à jour le flag is_entreprise de l'utilisateur
    db_user = db.query(Utilisateur).filter(Utilisateur.id == current_user.id).first()
    db_user.is_entreprise = True
    
    db.commit()
    db.refresh(new_entreprise)
    
    return new_entreprise


@router.get("/my-entreprise", response_model=Optional[EntrepriseRead])
async def get_my_entreprise(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Récupérer l'entreprise de l'utilisateur connecté
    """
    entreprise = db.query(Entreprise).filter(
        Entreprise.id_utilisateur == current_user.id
    ).first()
    
    if not entreprise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vous n'avez pas encore d'entreprise"
        )
    
    return entreprise


@router.put("/my-entreprise", response_model=EntrepriseRead)
async def update_my_entreprise(
    entreprise_update: EntrepriseUpdate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Mettre à jour l'entreprise de l'utilisateur connecté
    """
    entreprise = db.query(Entreprise).filter(
        Entreprise.id_utilisateur == current_user.id
    ).first()
    
    if not entreprise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vous n'avez pas encore d'entreprise"
        )
    
    # Mettre à jour les champs fournis
    update_data = entreprise_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if value is not None:
            setattr(entreprise, field, value)
    
    entreprise.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(entreprise)
    
    return entreprise


@router.delete("/my-entreprise", status_code=status.HTTP_204_NO_CONTENT)
async def delete_my_entreprise(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Supprimer l'entreprise de l'utilisateur connecté
    ATTENTION: Cette action est irréversible et supprimera tous les produits et commandes associés
    """
    entreprise = db.query(Entreprise).filter(
        Entreprise.id_utilisateur == current_user.id
    ).first()
    
    if not entreprise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vous n'avez pas encore d'entreprise"
        )
    
    # Mettre à jour le flag is_entreprise de l'utilisateur
    db_user = db.query(Utilisateur).filter(Utilisateur.id == current_user.id).first()
    db_user.is_entreprise = False
    
    db.delete(entreprise)
    db.commit()
    
    return None


@router.post("/my-entreprise/logo")
async def upload_entreprise_logo(
    logo: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Uploader le logo de l'entreprise de l'utilisateur
    """
    entreprise = db.query(Entreprise).filter(
        Entreprise.id_utilisateur == current_user.id
    ).first()
    
    if not entreprise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vous n'avez pas encore d'entreprise"
        )
    
    try:
        logo_content = await logo.read()
        entreprise.logo = logo_content
        entreprise.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(entreprise)
        
        return {
            "message": "Logo uploadé avec succès",
            "entreprise": EntrepriseRead.model_validate(entreprise)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Erreur lors de l'upload du logo: {str(e)}"
        )
