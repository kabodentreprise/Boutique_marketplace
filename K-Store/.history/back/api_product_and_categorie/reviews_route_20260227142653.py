# ========================================
# ⭐ ROUTES AVIS / REVIEWS - SYSTÈME 3 ACTEURS
# ========================================
# ✅ UTILISATEURS: Peuvent laisser un avis sur un produit
# ✅ ADMINISTRATEUR: Peut modérer/supprimer les avis
# ✅ ENTREPRISE: Peut voir les avis sur ses produits

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_active_user, get_current_admin, get_current_active_entreprise
from schemas import UtilisateurOut, ReviewCreate, ReviewUpdate, ReviewOut
from crud.crud_user import (
    create_review, update_review, delete_review, get_product_reviews
)
from models import Products, Reviews
from typing import List, Optional

reviews_router = APIRouter(prefix="/reviews", tags=["reviews"])


# ========================================
# ⭐ ROUTES AVIS - OPÉRATIONS
# ========================================

@reviews_router.post("/products/{product_id}/reviews", response_model=ReviewOut)
async def create_product_review(
    product_id: str,
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    ⭐ UTILISATEUR - Laisser un avis sur un produit
    
    L'utilisateur peut laisser un avis (rating 1-5 + commentaire)
    sur n'importe quel produit.
    """
    # Vérifier que le produit existe
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    review_dict = review_data.model_dump()
    review_dict["id_product"] = product_id
    
    new_review = create_review(db, review_dict, current_user)
    return new_review


@reviews_router.get("/products/{product_id}/reviews", response_model=List[ReviewOut])
async def get_product_reviews_list(
    product_id: str,
    db: Session = Depends(get_db)
):
    """
    ⭐ PUBLIC - Récupère tous les avis pour un produit
    
    Lecture publique - n'importe qui peut voir les avis
    """
    # Vérifier que le produit existe
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    reviews = get_product_reviews(db, product_id)
    return reviews


@reviews_router.put("/reviews/{review_id}", response_model=ReviewOut)
async def update_product_review(
    review_id: str,
    review_data: ReviewUpdate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    ⭐ UTILISATEUR - Modifier son avis
    
    L'utilisateur peut modifier son propre avis.
    Les administrateurs peuvent modifier tous les avis.
    """
    review = db.query(Reviews).filter(Reviews.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Avis non trouvé")
    
    # Vérifier les droits
    is_owner = review.id_utilisateur == current_user.id
    if not current_user.is_admin and not is_owner:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier cet avis"
        )
    
    review_dict = review_data.model_dump(exclude_unset=True)
    updated_review = update_review(db, review_id, review_dict, current_user)
    return updated_review


@reviews_router.delete("/reviews/{review_id}")
async def delete_product_review(
    review_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    ⭐ UTILISATEUR - Supprimer son avis
    
    L'utilisateur peut supprimer son propre avis.
    Les administrateurs peuvent supprimer tous les avis.
    """
    review = db.query(Reviews).filter(Reviews.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Avis non trouvé")
    
    # Vérifier les droits
    is_owner = review.id_utilisateur == current_user.id
    if not current_user.is_admin and not is_owner:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de supprimer cet avis"
        )
    
    delete_review(db, review_id, current_user)
    return {
        "message": "Avis supprimé avec succès",
        "review_id": review_id
    }


# ========================================
# ⭐ ROUTES ADMIN - MODÉRATION
# ========================================

@reviews_router.get("/admin/reviews")
async def admin_list_reviews(
    product_id: Optional[str] = None,
    utilisateur_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_admin)
):
    """
    ⭐ ADMIN ONLY - Lister tous les avis avec filtrage
    """
    query = db.query(Reviews)
    
    if product_id:
        query = query.filter(Reviews.id_product == product_id)
    
    if utilisateur_id:
        query = query.filter(Reviews.id_utilisateur == utilisateur_id)
    
    return query.offset(skip).limit(limit).all()


# ========================================
# ⭐ ROUTES ENTREPRISE - MODÉRER SES COMMENTAIRES
# ========================================

@reviews_router.get("/entreprise/my-product-reviews")
async def get_my_product_reviews(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    ⭐ ENTREPRISE - Voir tous les avis sur ses produits
    
    Retourne les avis UNIQUEMENT pour les produits de cette entreprise
    """
    from sqlalchemy import func
    
    # Récupérer les IDs de produits de l'entreprise
    product_ids = db.query(Products.id).filter(
        Products.id_entreprise == current_user.id
    ).all()
    
    product_ids = [p[0] for p in product_ids]
    
    if not product_ids:
        return {
            "total": 0,
            "reviews": []
        }
    
    # Récupérer les avis pour ces produits
    reviews = db.query(Reviews).filter(
        Reviews.id_product.in_(product_ids)
    ).offset(skip).limit(limit).all()
    
    return {
        "total": len(reviews),
        "reviews": reviews
    }


@reviews_router.delete("/entreprise/reviews/{review_id}")
async def delete_product_review_as_entreprise(
    review_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    ⭐ ENTREPRISE - Supprimer un avis sur son propre produit
    
    L'entreprise peut supprimer les avis inappropriés sur ses produits
    Vérification: l'avis doit être sur un produit appartenant à l'entreprise
    """
    review = db.query(Reviews).filter(Reviews.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Avis non trouvé")
    
    # Vérifier que l'avis concerne un produit de l'entreprise
    product = db.query(Products).filter(Products.id == review.id_product).first()
    if not product or product.id_entreprise != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de supprimer cet avis (produit non trouvé ou ne vous appartient pas)"
        )
    
    delete_review(db, review_id, current_user)
    return {
        "message": "Avis supprimé avec succès",
        "review_id": review_id
    }


@reviews_router.get("/entreprise/reviews/product/{product_id}")
async def get_my_product_reviews_by_id(
    product_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    ⭐ ENTREPRISE - Voir les avis d'un produit spécifique de son entreprise
    
    Vérification: le produit doit appartenir à l'entreprise
    """
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérifier que le produit appartient à l'entreprise
    if product.id_entreprise != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit d'accéder aux avis de ce produit"
        )
    
    reviews = db.query(Reviews).filter(
        Reviews.id_product == product_id
    ).offset(skip).limit(limit).all()
    
    return {
        "product_id": product_id,
        "total": len(reviews),
        "reviews": reviews
    }
