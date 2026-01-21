from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from schemas import (
    PolitiqueUtilisationOut,
    AcceptationPolitiqueOut,
    UpdateAcceptationPolitique,
    AboutContentOut,
    FooterSettingsOut,
    UtilisateurOut
)
from utils import (
    get_active_politique,
    get_user_latest_acceptation,
    accept_active_politique,
    has_user_accepted_active_politique,
    initialize_footer_and_about_settings,
    get_about_content,
    get_footer_settings
)
from security import get_current_user
from models import Utilisateur

router = APIRouter()

@router.get("/about-content", response_model=AboutContentOut)
def get_public_about_content(db: Session = Depends(get_db)):
    """
    Récupère le contenu de la page 'À propos' pour le public.
    AUCUNE AUTHENTIFICATION REQUISE.
    """
    try:
        initialize_footer_and_about_settings(db)
        about_content = get_about_content(db)
        if not about_content:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Contenu 'À propos' non trouvé ou non initialisé."
            )
        return about_content
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération du contenu 'À propos': {str(e)}"
        )

@router.get("/user/footer-contact", response_model=FooterSettingsOut)
def get_public_footer_contact(db: Session = Depends(get_db)):
    """
    Récupère les informations de contact du footer pour le public.
    AUCUNE AUTHENTIFICATION REQUISE.
    """
    try:
        initialize_footer_and_about_settings(db)
        footer_settings = get_footer_settings(db)
        if not footer_settings:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Informations de contact du footer non trouvées ou non initialisées."
            )
        return footer_settings
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des informations du footer: {str(e)}"
        )

@router.get("/politique-confidentialite/active", response_model=PolitiqueUtilisationOut)
def read_active_politique(db: Session = Depends(get_db)):
    """
    Récupère la politique de confidentialité actuellement active.
    Cet endpoint est public et ne nécessite pas d'authentification.
    """
    try:
        politique = get_active_politique(db)
        if not politique:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Aucune politique de confidentialité active trouvée."
            )
        return politique
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération de la politique de confidentialité: {str(e)}"
        )

@router.get("/politique-confidentialite/user-acceptation", response_model=AcceptationPolitiqueOut)
def read_user_acceptation(
    current_user: UtilisateurOut = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Récupère la dernière acceptation de la politique de confidentialité par l'utilisateur connecté.
    """
    try:
        acceptation = get_user_latest_acceptation(db, user_id=current_user.id)
        if not acceptation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Aucune acceptation de politique trouvée pour cet utilisateur."
            )
        return acceptation
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération de l'acceptation: {str(e)}"
        )

@router.put("/politique-confidentialite/accept", response_model=AcceptationPolitiqueOut)
def update_acceptation_politique_endpoint(
    acceptation_update: UpdateAcceptationPolitique,
    db: Session = Depends(get_db)
):
    """
    Permet à un utilisateur (même non connecté) d'accepter la politique de confidentialité active.
    """
    try:
        # Vérifier que l'utilisateur existe
        if not acceptation_update.id_utilisateur:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="ID utilisateur requis."
            )

        acceptation = accept_active_politique(
            db,
            user_id=acceptation_update.id_utilisateur,
            lu_et_accepte=getattr(acceptation_update, "lu_et_accepte", True),
            date_acceptation=getattr(acceptation_update, "date_acceptation", None)
        )
        
        if not acceptation:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Impossible d'accepter la politique. Aucune politique active trouvée."
            )
        return acceptation
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de l'acceptation de la politique: {str(e)}"
        )

@router.put("/politique-confidentialite/{politique_id}/desactivate", response_model=PolitiqueUtilisationOut)
def desactivate_politique_user(
    politique_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_user)
):
    """
    Désactive une politique de confidentialité (super admin seulement).
    Cette opération est réservée aux super administrateurs.
    """
    # Vérifier si l'utilisateur est super admin
    if not getattr(current_user, "is_super_admin", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cette opération est réservée aux super administrateurs."
        )
    
    # Si on arrive ici, l'utilisateur est super admin
    # Mais cette fonctionnalité devrait être dans super_admin_route.py
    # Pour l'instant, on retourne une erreur
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Cette fonctionnalité est disponible via l'API super admin. Utilisez /super-admin/politiques-confidentialite/{politique_id}/desactivate"
    )

@router.get("/politique-confidentialite/has-accepted", response_model=bool)
def has_accepted_politique(
    current_user: UtilisateurOut = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Vérifie si l'utilisateur connecté a accepté la politique de confidentialité active.
    Retourne True si accepté, False sinon.
    Les super-admins sont exemptés de cette vérification.
    """
    try:
        # Si l'utilisateur est super admin, il n'est pas obligé d'accepter la politique
        if getattr(current_user, "is_super_admin", False):
            return True
        
        return has_user_accepted_active_politique(db, current_user.id)
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la vérification de l'acceptation: {str(e)}"
        )

@router.get("/user/profile", response_model=UtilisateurOut)
def get_user_profile(
    current_user: UtilisateurOut = Depends(get_current_user)
):
    """
    Récupère le profil de l'utilisateur connecté.
    """
    return current_user