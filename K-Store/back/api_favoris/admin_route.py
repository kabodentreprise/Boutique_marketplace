from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from models import Utilisateur
from database import get_db
from security import get_current_admin


router = APIRouter()

# =============================================================================
# ENDPOINTS ADMIN - GESTION DES FAVORIS ET ANALYTIQUES
# =============================================================================

# NOTE: Les endpoints de gestion des avis ont été déplacés vers le microservice api_reviews
# pour éviter la duplication et faciliter la maintenance.

@router.get("/admin/health")
def admin_health_check(current_user: Utilisateur = Depends(get_current_admin)):
    return {"status": "ok", "service": "api_favoris_admin"}

