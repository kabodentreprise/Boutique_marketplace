from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta

from utils import (
    get_reviews_with_user_info,
    remove_deleted_product_reviews,
    get_user_reviews,
    get_all_reviews_with_details
)
from models import Favorites, Products, Reviews, Utilisateur, CartItems, Categories
from database import get_db
from security import get_current_super_admin

router = APIRouter()

# =============================================================================
# ENDPOINTS SUPER ADMIN - ANALYTIQUES PRODUITS
# =============================================================================

@router.get("/super-admin/product/{product_id}/reviews")
def get_product_reviews_super_admin(
    product_id: str,
    current_user: Utilisateur = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    """
    🔍 SUPER ADMIN: Récupère tous les avis détaillés d'un produit spécifique
    avec informations utilisateur complètes
    """
    try:
        # Vérifier que le produit existe
        product = db.query(Products).filter(Products.id == product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Produit non trouvé"
            )
        
        # Récupérer les avis avec informations utilisateur
        reviews = get_reviews_with_user_info(db, product_id)
        
        # Calculer les statistiques
        total_reviews = len(reviews)
        average_rating = 0
        rating_distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
        
        if total_reviews > 0:
            total_rating = sum(review["rating"] for review in reviews)
            average_rating = round(total_rating / total_reviews, 1)
            
            for review in reviews:
                rating_distribution[review["rating"]] += 1
        
        return {
            "product_id": product_id,
            "product_name": product.name,
            "reviews": reviews,
            "statistics": {
                "total_reviews": total_reviews,
                "average_rating": average_rating,
                "rating_distribution": rating_distribution
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des avis: {str(e)}"
        )

@router.get("/reviews/all")
def get_all_reviews_global(
    current_user: Utilisateur = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    """
    🔍 SUPER ADMIN: Récupère tous les avis de la plateforme
    """
    try:
        return get_all_reviews_with_details(db)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération de tous les avis: {str(e)}"
        )




# Export du router
__all__ = ['router']