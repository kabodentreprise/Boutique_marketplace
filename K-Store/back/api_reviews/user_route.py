from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models import Utilisateur
from security import get_current_user
from utils import (
    create_review, get_reviews_with_user_info,
    get_user_reviews, calculate_average_rating
)
from database import get_db
from schemas import ReviewCreate


router = APIRouter()



@router.get("/reviews/product/{product_id}")
def get_product_reviews(
    product_id: str, 
    db: Session = Depends(get_db)
):
    """
    Récupère tous les avis d'un produit avec informations utilisateur
    """
    try:
        reviews = get_reviews_with_user_info(db, product_id)
        return {
            "product_id": product_id,
            "reviews": reviews,
            "count": len(reviews),
            "average_rating": calculate_average_rating(reviews) if reviews else 0
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des avis: {str(e)}"
        )

@router.get("/reviews/user/")
def get_user_reviews_endpoint(
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Récupère tous les avis postés par l'utilisateur connecté
    """
    try:
        reviews = get_user_reviews(db, current_user.id)
        return {
            "user_id": current_user.id,
            "reviews": reviews,
            "count": len(reviews)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération de vos avis: {str(e)}"
        )

@router.post("/reviews/add")
def create_product_review(
    review: ReviewCreate, 
    current_user: Utilisateur = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """
    Crée un nouvel avis sur un produit pour l'utilisateur connecté
    """
    try:
        # Validation supplémentaire du rating
        if review.rating < 1 or review.rating > 5:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La note doit être comprise entre 1 et 5"
            )
        
        new_review = create_review(db, review, current_user.id)
        
        return {
            "message": "Avis créé avec succès",
            "review": {
                "id": new_review.id,
                "user_id": new_review.id_utilisateur,
                "product_id": new_review.id_product,
                "rating": new_review.rating,
                "comment": new_review.comment,
                "created_at": new_review.created_at
            }
        }
    
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la création de l'avis: {str(e)}"
        )

@router.get("/reviews/summary/{product_id}")
def get_reviews_summary(
    product_id: str,
    db: Session = Depends(get_db)
):
    """
    Récupère un résumé des avis d'un produit (moyenne, distribution des notes)
    """
    try:
        reviews = get_reviews_with_user_info(db, product_id)
        
        if not reviews:
            return {
                "product_id": product_id,
                "average_rating": 0,
                "total_reviews": 0,
                "rating_distribution": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
            }
        
        # Calcul de la moyenne
        average_rating = calculate_average_rating(reviews)
        
        # Distribution des notes
        rating_distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
        for review in reviews:
            rating_distribution[review["rating"]] += 1
        
        return {
            "product_id": product_id,
            "average_rating": round(average_rating, 1),
            "total_reviews": len(reviews),
            "rating_distribution": rating_distribution
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération du résumé des avis: {str(e)}"
        )

