from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from models import Utilisateur
from database import get_db
from schemas import UtilisateurOut
from security import get_current_admin
from typing import List

router = APIRouter(
    prefix="/admin",
    tags=["admin"]
)

@router.get("/livreurs", response_model=List[UtilisateurOut])
def get_livreurs(
    db: Session = Depends(get_db),
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """
    Récupère la liste de tous les utilisateurs marqués comme livreurs.
    UTILISATION : Pour assigner des commandes aux livreurs disponibles
    """
    try:
        livreurs = db.query(Utilisateur).filter(
            Utilisateur.is_livreur == True,
            Utilisateur.is_active == True
        ).all()
        return livreurs if livreurs else []
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la récupération des livreurs"
        )

@router.get("/me", response_model=UtilisateurOut)
def get_admin_profile(
    current_user: UtilisateurOut = Depends(get_current_admin)
):
    """
    Retourne le profil de l'administrateur connecté.
    """
    return current_user


