from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from datetime import datetime, timedelta
from models import Favorites, Products, Reviews, Utilisateur, CartItems
from database import get_db
from security import get_current_admin


router = APIRouter()

# =============================================================================
# ENDPOINTS ADMIN - GESTION DES PRODUITS
# =============================================================================

@router.get("/admin/product/{product_id}/reviews")
def get_product_reviews_admin(
    product_id: str,
    current_user: Utilisateur = Depends(get_current_admin),
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1, description="Numéro de page"),
    limit: int = Query(10, ge=1, le=100, description="Nombre d'avis par page")
):
    """
    🔍 ADMIN: Récupère les avis d'un produit avec pagination
    """
    try:
        # Vérifier que le produit existe
        product = db.query(Products).filter(Products.id == product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Produit non trouvé"
            )
        
        # Calculer l'offset pour la pagination
        offset = (page - 1) * limit
        
        # Récupérer les avis avec pagination
        reviews_query = (
            db.query(Reviews, Utilisateur)
            .join(Utilisateur, Reviews.id_utilisateur == Utilisateur.id)
            .filter(Reviews.id_product == product_id)
            .order_by(Reviews.created_at.desc())
        )
        
        total_reviews = reviews_query.count()
        reviews = reviews_query.offset(offset).limit(limit).all()
        
        # Formater les résultats
        reviews_data = []
        for review, user in reviews:
            reviews_data.append({
                "id": review.id,
                "user_id": user.id,
                "user_name": f"{user.prenoms or ''} {user.nom or ''}".strip() or user.username,
                "user_email": user.email,
                "rating": review.rating,
                "comment": review.comment,
                "created_at": review.created_at,
                "is_verified": user.is_utilisateur_verifie
            })
        
        # Calculer les statistiques
        average_rating = db.query(func.avg(Reviews.rating)).filter(Reviews.id_product == product_id).scalar()
        rating_distribution = db.query(
            Reviews.rating,
            func.count(Reviews.id)
        ).filter(Reviews.id_product == product_id).group_by(Reviews.rating).all()
        
        return {
            "product_id": product_id,
            "product_name": product.name,
            "reviews": reviews_data,
            "pagination": {
                "page": page,
                "limit": limit,
                "total_reviews": total_reviews,
                "total_pages": (total_reviews + limit - 1) // limit,
                "has_next": (page * limit) < total_reviews,
                "has_prev": page > 1
            },
            "statistics": {
                "average_rating": round(float(average_rating or 0), 1),
                "total_reviews": total_reviews,
                "rating_distribution": {rating: count for rating, count in rating_distribution}
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des avis: {str(e)}"
        )


# =============================================================================
# ENDPOINTS ADMIN - GESTION DU CONTENU
# =============================================================================

@router.delete("/admin/review/{review_id}")
def delete_review_admin(
    review_id: str,
    current_user: Utilisateur = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    🗑️ ADMIN: Supprime un avis utilisateur (modération)
    """
    try:
        # Vérifier que l'avis existe
        review = db.query(Reviews).filter(Reviews.id == review_id).first()
        if not review:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Avis non trouvé"
            )
        
        # Sauvegarder les informations pour l'audit
        review_info = {
            "id": review.id,
            "user_id": review.id_utilisateur,
            "product_id": review.id_product,
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at,
            "deleted_by": current_user.id,
            "deleted_at": datetime.utcnow()
        }
        
        # Supprimer l'avis
        db.delete(review)
        db.commit()
        
        # TODO: Logger l'action pour l'audit
        
        return {
            "message": "Avis supprimé avec succès",
            "deleted_review": review_info,
            "action": "review_deletion",
            "performed_by": current_user.username
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la suppression de l'avis: {str(e)}"
        )

@router.get("/admin/reviews/moderation")
def get_reviews_moderation_queue(
    current_user: Utilisateur = Depends(get_current_admin),
    db: Session = Depends(get_db),
    rating_max: int = Query(2, ge=1, le=5, description="Note maximale pour la modération"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100)
):
    """
    ⚠️ ADMIN: File d'attente de modération des avis
    """
    try:
        offset = (page - 1) * limit
        
        # Récupérer les avis nécessitant une modération
        reviews_query = (
            db.query(Reviews, Products, Utilisateur)
            .join(Products, Reviews.id_product == Products.id)
            .join(Utilisateur, Reviews.id_utilisateur == Utilisateur.id)
            .filter(Reviews.rating <= rating_max)
            .order_by(Reviews.created_at.desc())
        )
        
        total_reviews = reviews_query.count()
        reviews = reviews_query.offset(offset).limit(limit).all()
        
        # Formater les résultats
        moderation_queue = []
        for review, product, user in reviews:
            moderation_queue.append({
                "review_id": review.id,
                "product": {
                    "id": product.id,
                    "name": product.name
                },
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email
                },
                "rating": review.rating,
                "comment": review.comment,
                "created_at": review.created_at,
                "requires_attention": review.rating <= 1  # Avis très négatifs
            })
        
        return {
            "moderation_queue": moderation_queue,
            "pagination": {
                "page": page,
                "limit": limit,
                "total_reviews": total_reviews,
                "total_pages": (total_reviews + limit - 1) // limit
            },
            "statistics": {
                "total_negative_reviews": total_reviews,
                "critical_reviews": len([r for r in moderation_queue if r['requires_attention']])
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération de la file de modération: {str(e)}"
        )

