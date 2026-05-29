from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from typing import List
from schemas import (
    PolitiqueUtilisationCreate,
    PolitiqueUtilisationOut,
    AboutContentOut,
    UtilisateurOut,
    FooterContactUpdate,
    AboutContentUpdate,
    FooterSettingsOut,
)
from utils import (
    create_politique,
    get_about_content,
    initialize_footer_and_about_settings,
    update_about_content,
    get_footer_settings,
    update_footer_settings,
    get_all_politiques,
    get_active_politique,
    deactivate_politique,
    ensure_default_politique
)
from security import get_current_super_admin
from models import Utilisateur

router = APIRouter()

# --- Endpoints de gestion des paramètres de l'application (Super Admin) ---

@router.get("/about", response_model=AboutContentOut)
def get_about_content_sa(
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Récupère le contenu de la page "À propos".
    Initialise les paramètres si non existants.
    Accès : Super Admin seulement
    """
    try:
        initialize_footer_and_about_settings(db)
        app_settings = get_about_content(db)
        if not app_settings:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Contenu 'À propos' non trouvé ou non initialisé."
            )
        return app_settings
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération du contenu 'À propos': {str(e)}"
        )

@router.put("/about", response_model=AboutContentOut)
def update_about_content_sa(
    about_update: AboutContentUpdate,
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Met à jour le contenu de la page "À propos".
    Accès : Super Admin seulement
    """
    try:
        initialize_footer_and_about_settings(db)
        updated_settings = update_about_content(db, about_update)
        if not updated_settings:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Échec de la mise à jour du contenu 'À propos'."
            )
        return updated_settings
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la mise à jour du contenu 'À propos': {str(e)}"
        )

@router.get("/footer-contact", response_model=FooterSettingsOut)
def get_footer_contact_sa(
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Récupère les informations de contact du footer.
    Initialise les paramètres si non existants.
    Accès : Super Admin seulement
    """
    try:
        initialize_footer_and_about_settings(db)
        app_settings = get_footer_settings(db)
        if not app_settings:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Informations de contact du footer non trouvées ou non initialisées."
            )
        return app_settings
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des informations du footer: {str(e)}"
        )

@router.put("/footer-contact", response_model=FooterSettingsOut)
def update_footer_contact_sa(
    footer_update: FooterContactUpdate,
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Met à jour les informations de contact du footer.
    Accès : Super Admin seulement
    """
    try:
        initialize_footer_and_about_settings(db)
        updated_settings = update_footer_settings(db, footer_update)
        if not updated_settings:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Échec de la mise à jour des informations de contact du footer."
            )
        return updated_settings
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la mise à jour des informations du footer: {str(e)}"
        )

# --- Endpoints pour la gestion de la politique de confidentialité (Super Admin Uniquement) ---

@router.get("/politiques-confidentialite", response_model=List[PolitiqueUtilisationOut])
def get_all_politiques_sa(
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Récupère toutes les versions de la politique de confidentialité.
    Accès : Super Admin seulement
    """
    try:
        politiques = get_all_politiques(db)
        return politiques
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des politiques: {str(e)}"
        )

@router.get("/politiques-confidentialite/active", response_model=PolitiqueUtilisationOut)
def get_active_politique_sa(
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Récupère la politique de confidentialité active.
    Accès : Super Admin seulement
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
            detail=f"Erreur lors de la récupération de la politique active: {str(e)}"
        )

@router.post("/politiques-confidentialite", response_model=PolitiqueUtilisationOut, status_code=status.HTTP_201_CREATED)
def create_politique_sa(
    politique_in: PolitiqueUtilisationCreate,
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Crée une nouvelle version de la politique de confidentialité et la rend active.
    Les versions précédentes sont automatiquement désactivées.
    Accès : Super Admin seulement
    """
    try:
        nouvelle_politique = create_politique(db, politique_in, super_admin.id)
        if not nouvelle_politique:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Échec de la création de la nouvelle politique."
            )
        return nouvelle_politique
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la création de la politique: {str(e)}"
        )

@router.put("/politiques-confidentialite/{politique_id}/desactivate", response_model=PolitiqueUtilisationOut)
def desactivate_politique_sa(
    politique_id: str,
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Désactive une politique de confidentialité spécifique par son ID.
    Accès : Super Admin seulement
    """
    try:
        politique = deactivate_politique(db, politique_id)
        if not politique:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Politique de confidentialité non trouvée."
            )
        return politique
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la désactivation de la politique: {str(e)}"
        )

@router.post("/initialize-default-politique", status_code=status.HTTP_201_CREATED)
def initialize_default_politique_sa(
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Initialise la politique de confidentialité par défaut si aucune n'existe.
    Accès : Super Admin seulement
    """
    try:
        ensure_default_politique(db, super_admin.id)
        return {"message": "Politique de confidentialité par défaut initialisée avec succès."}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de l'initialisation de la politique par défaut: {str(e)}"
        )

@router.get("/settings/health-check")
def health_check_settings(
    db: Session = Depends(get_db),
    super_admin: UtilisateurOut = Depends(get_current_super_admin)
):
    """
    Vérifie l'état des paramètres de l'application.
    Accès : Super Admin seulement
    """
    try:
        # Vérifier les paramètres footer/about
        initialize_footer_and_about_settings(db)
        footer_settings = get_footer_settings(db)
        about_content = get_about_content(db)
        
        # Vérifier les politiques
        active_politique = get_active_politique(db)
        all_politiques = get_all_politiques(db)
        
        return {
            "status": "healthy",
            "footer_settings": bool(footer_settings),
            "about_content": bool(about_content),
            "active_politique": bool(active_politique),
            "total_politiques": len(all_politiques),
            "details": {
                "footer_initialized": bool(footer_settings),
                "about_initialized": bool(about_content),
                "has_active_politique": bool(active_politique),
                "politiques_count": len(all_politiques)
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la vérification de santé: {str(e)}"
        )