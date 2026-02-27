# ========================================
# ❤️ ROUTES FAVORIS / FAVORITES - SYSTÈME 3 ACTEURS
# ========================================
# ✅ UTILISATEURS: Peuvent ajouter/retirer des produits de leurs favoris
# ✅ ADMINISTRATEUR: Peut voir les statistiques sur les favoris
# ✅ ENTREPRISE: Peut voir quels utilisateurs ont ses produits en favoris

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_active_user, get_current_admin, get_current_active_entreprise
from schemas import UtilisateurOut, FavoriteOut, ProductOut
from crud.crud_user import (
    add_to_favorites, remove_from_favorites, get_user_favorites, is_favorite
)
from models import Products, Favorites
from typing import List, Optional

favorites_router = APIRouter(prefix="/favorites", tags=["favorites"])


# ========================================
# ❤️ ROUTES FAVORIS - UTILISATEUR
# ========================================

@favorites_router.post("/{product_id}")
async def add_favorite(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    ❤️ UTILISATEUR - Ajouter un produit aux favoris
    """
    # Vérifier que le produit existe
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    favorite = add_to_favorites(db, product_id, current_user)
    return {
        "message": "Produit ajouté aux favoris",
        "product_id": product_id
    }


@favorites_router.delete("/{product_id}")
async def remove_favorite(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    ❤️ UTILISATEUR - Retirer un produit des favoris
    """
    # Vérifier que le produit existe
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    remove_from_favorites(db, product_id, current_user)
    return {
        "message": "Produit retiré des favoris",
        "product_id": product_id
    }


@favorites_router.get("/user/me")
async def get_my_favorites(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    ❤️ UTILISATEUR - Récupérer ses propres favoris
    """
    favorites = get_user_favorites(db, current_user)
    
    # Récupérer les détails des produits
    products = []
    for fav in favorites[skip:skip+limit]:
        product = db.query(Products).filter(Products.id == fav.id_product).first()
        if product:
            products.append(product)
    
    return {
        "total": len(favorites),
        "favorites": products
    }


@favorites_router.get("/{product_id}/is-favorite")
async def check_is_favorite(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    ❤️ UTILISATEUR - Vérifier si un produit est dans ses favoris
    """
    # Vérifier que le produit existe
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    favorited = is_favorite(db, product_id, current_user)
    return {
        "product_id": product_id,
        "is_favorite": favorited
    }


# ========================================
# ❤️ ROUTES ADMIN - STATISTIQUES
# ========================================

@favorites_router.get("/admin/stats/popular-products")
async def get_popular_products(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_admin)
):
    """
    ❤️ ADMIN - Obtenir les produits les plus favoritisés
    """
    from sqlalchemy import func
    
    results = db.query(
        Favorites.id_product,
        func.count(Favorites.id).label("favorite_count")
    ).group_by(Favorites.id_product).order_by(
        func.count(Favorites.id).desc()
    ).limit(limit).all()
    
    products_with_counts = []
    for product_id, count in results:
        product = db.query(Products).filter(Products.id == product_id).first()
        if product:
            products_with_counts.append({
                "product": product,
                "favorite_count": count
            })
    
    return products_with_counts


@favorites_router.get("/admin/stats/user-favorites")
async def get_user_favorites_count(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_admin)
):
    """
    ❤️ ADMIN - Obtenir le nombre de favoris par utilisateur
    """
    from sqlalchemy import func
    
    results = db.query(
        Favorites.id_utilisateur,
        func.count(Favorites.id).label("favorite_count")
    ).group_by(Favorites.id_utilisateur).offset(skip).limit(limit).all()
    
    return [
        {
            "utilisateur_id": r[0],
            "favorite_count": r[1]
        }
        for r in results
    ]


# ========================================
# ❤️ ROUTES ENTREPRISE - VOIR SES FAVORITEURS
# ========================================

@favorites_router.get("/entreprise/my-product-favoriters")
async def get_my_product_favoriters(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    ❤️ ENTREPRISE - Voir qui a aimé ses produits
    
    Retourne les favoris UNIQUEMENT pour les produits de cette entreprise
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
            "data": []
        }
    
    # Compter les favoris par produit
    results = db.query(
        Favorites.id_product,
        func.count(Favorites.id).label("favorite_count")
    ).filter(
        Favorites.id_product.in_(product_ids)
    ).group_by(Favorites.id_product).offset(skip).limit(limit).all()
    
    data = []
    for product_id, count in results:
        product = db.query(Products).filter(Products.id == product_id).first()
        data.append({
            "product": product,
            "favorite_count": count
        })
    
    return {
        "total": len(results),
        "data": data
    }


@favorites_router.get("/entreprise/product/{product_id}/favoriters")
async def get_product_favoriters(
    product_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    ❤️ ENTREPRISE - Voir qui a mis en favori un produit spécifique
    
    Vérification: le produit doit appartenir à l'entreprise
    """
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérifier que le produit appartient à l'entreprise
    if product.id_entreprise != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit d'accéder aux données de ce produit"
        )
    
    from sqlalchemy import func
    
    # Récupérer les favoris pour ce produit
    favorites = db.query(Favorites).filter(
        Favorites.id_product == product_id
    ).offset(skip).limit(limit).all()
    
    return {
        "product_id": product_id,
        "total": len(favorites),
        "favorites": favorites
    }
