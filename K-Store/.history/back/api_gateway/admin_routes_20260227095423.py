from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from models import Utilisateur
from database import get_db
from schemas import UtilisateurOut
from security import get_current_admin
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from utils import (
    create_user, get_user_by_id, get_all_users,
    update_user_admin_status, update_user_super_admin_status, 
    update_user_livreur_status,
    update_user_active_status, get_user_by_email
)
from schemas import (
    UtilisateurCreate,
    UtilisateurOut
)
from models import Utilisateur
from security import get_current_super_admin

# ✅ CORRECTION : Ajouter les parenthèses ()
router = APIRouter()

# --- Endpoints de gestion des utilisateurs ---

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




@router.get("/users", response_model=List[UtilisateurOut])
def list_all_users_sa(
    db: Session = Depends(get_db), 
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Récupère la liste de tous les utilisateurs.
    Seuls les super-administrateurs peuvent accéder à cette route.
    """
    try:
        users = get_all_users(db)
        return users
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des utilisateurs: {str(e)}"
        )

@router.get("/users/{user_id}", response_model=UtilisateurOut)
def read_user_sa(
    user_id: str, 
    db: Session = Depends(get_db), 
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """Récupère les informations d'un utilisateur par son ID (accès super-admin)."""
    db_user = get_user_by_id(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Utilisateur non trouvé"
        )
    return UtilisateurOut.model_validate(db_user)

@router.post("/users", response_model=UtilisateurOut, status_code=status.HTTP_201_CREATED)
def create_user_sa(
    user_in: UtilisateurCreate, 
    db: Session = Depends(get_db), 
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Crée un nouvel utilisateur. Accessible par les super-administrateurs.
    Permet de définir les statuts is_active, is_admin, is_super_admin, is_livreur lors de la création.
    """
    # Vérification de l'unicité de l'email
    db_user = get_user_by_email(db, email=user_in.email)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="L'email est déjà enregistré."
        )

    try:
        new_user = create_user(
            db,
            user=user_in,
            is_active=user_in.is_active if user_in.is_active is not None else True,
            is_admin=user_in.is_admin if user_in.is_admin is not None else False,
            is_super_admin=user_in.is_super_admin if user_in.is_super_admin is not None else False,
            is_livreur=user_in.is_livreur if user_in.is_livreur is not None else False
        )
        
        if not new_user:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erreur lors de la création de l'utilisateur"
            )
            
        return UtilisateurOut.model_validate(new_user)
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la création de l'utilisateur: {str(e)}"
        )

@router.put("/users/{user_id}/set-admin-status", response_model=UtilisateurOut)
def set_admin_status_sa(
    user_id: str,
    is_admin: bool = Body(..., embed=True),
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Accorde ou retire le privilège d'administrateur à un utilisateur.
    Seuls les super-administrateurs peuvent modifier ce statut.
    """
    # Empêcher un super-admin de se retirer ses propres droits d'admin
    if user_id == super_admin.id and not is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Un super-administrateur ne peut pas retirer ses propres privilèges d'administrateur."
        )

    user_to_update = update_user_admin_status(db, user_id, is_admin)
    if not user_to_update:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Utilisateur non trouvé."
        )
    return user_to_update

@router.put("/users/{user_id}/set-super-admin-status", response_model=UtilisateurOut)
def set_super_admin_status_sa(
    user_id: str,
    is_super_admin: bool = Body(..., embed=True),
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Accorde ou retire le privilège de super-administrateur à un utilisateur.
    Seuls les super-administrateurs peuvent modifier ce statut.
    Attention: Ne pas désactiver votre propre statut de super-administrateur sans créer un autre super-admin.
    """
    if user_id == super_admin.id and not is_super_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Un super-administrateur ne peut pas désactiver son propre statut de super-administrateur."
        )

    user_to_update = update_user_super_admin_status(db, user_id, is_super_admin)
    if not user_to_update:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Utilisateur non trouvé."
        )
    return user_to_update

@router.put("/users/{user_id}/set-livreur-status", response_model=UtilisateurOut)
def set_livreur_status_sa(
    user_id: str,
    is_livreur: bool = Body(..., embed=True),
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Accorde ou retire le privilège de livreur à un utilisateur.
    Seuls les super-administrateurs peuvent modifier ce statut.
    """
    user_to_update = update_user_livreur_status(db, user_id, is_livreur)
    if not user_to_update:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Utilisateur non trouvé."
        )
    return user_to_update

@router.put("/users/{user_id}/set-active-status", response_model=UtilisateurOut)
def set_active_status_sa(
    user_id: str,
    is_active: bool = Body(..., embed=True),
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Active ou désactive le compte d'un utilisateur.
    Seuls les super-administrateurs peuvent modifier ce statut.
    Un super-administrateur ne peut pas désactiver son propre compte.
    """
    if user_id == super_admin.id and not is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Un super administrateur ne peut pas désactiver son propre compte."
        )

    user_to_update = update_user_active_status(db, user_id, is_active)
    if not user_to_update:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Utilisateur non trouvé."
        )
    return user_to_update

# 🔄 Nouvelle route pour mettre à jour plusieurs champs à la fois
@router.put("/users/{user_id}", response_model=UtilisateurOut)
def update_user_sa(
    user_id: str,
    user_update: dict = Body(..., embed=True),
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Met à jour plusieurs champs d'un utilisateur en une seule requête.
    Champs autorisés: is_active, is_admin, is_super_admin, is_livreur, etc.
    """
    # Vérifier que l'utilisateur existe
    db_user = get_user_by_id(db, user_id)
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur non trouvé"
        )

    # Empêcher l'auto-modification critique
    if user_id == super_admin.id:
        if user_update.get('is_active') is False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Un super administrateur ne peut pas désactiver son propre compte."
            )
        if user_update.get('is_super_admin') is False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Un super administrateur ne peut pas désactiver son propre statut de super-administrateur."
            )

    # Mettre à jour les champs autorisés
    allowed_fields = ['is_active', 'is_admin', 'is_super_admin', 'is_livreur']
    update_data = {k: v for k, v in user_update.items() if k in allowed_fields and v is not None}
    
    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Aucun champ valide à mettre à jour"
        )

    try:
        # Appliquer les modifications
        for field, value in update_data.items():
            if field == 'is_active':
                db_user.is_active = value
            elif field == 'is_admin':
                db_user.is_admin = value
            elif field == 'is_super_admin':
                db_user.is_super_admin = value
            elif field == 'is_livreur':
                db_user.is_livreur = value

        db.commit()
        db.refresh(db_user)
        return UtilisateurOut.model_validate(db_user)
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la mise à jour de l'utilisateur: {str(e)}"
        )