from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta

from utils import (
    get_user_favorites,
    is_product_in_favorites
)
from models import Favorites, Products, Reviews, Utilisateur, CartItems, Categories
from database import get_db
from security import get_current_super_admin

router = APIRouter()

# =============================================================================
# ENDPOINTS SUPER ADMIN - ANALYTIQUES PRODUITS
# =============================================================================

@router.get("/super-admin/product/{product_id}/favorites-count")
def get_product_favorites_count(
    product_id: str,
    current_user: Utilisateur = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    """
    🔍 SUPER ADMIN: Récupère le nombre de favoris et les statistiques détaillées d'un produit
    """
    try:
        # Vérifier que le produit existe
        product = db.query(Products).filter(Products.id == product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Produit non trouvé"
            )
        
        # Compter le nombre total de favoris
        total_favorites = db.query(Favorites).filter(Favorites.id_product == product_id).count()
        
        # Récupérer les utilisateurs qui ont ce produit en favoris
        favorite_users = (
            db.query(Favorites, Utilisateur)
            .join(Utilisateur, Favorites.id_utilisateur == Utilisateur.id)
            .filter(Favorites.id_product == product_id)
            .all()
        )
        
        users_list = []
        for favorite, user in favorite_users:
            users_list.append({
                "user_id": user.id,
                "username": user.username,
                "email": user.email,
                "added_at": favorite.created_at
            })
        
        return {
            "product_id": product_id,
            "product_name": product.name,
            "favorites_count": total_favorites,
            "favorite_users": users_list
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des statistiques favoris: {str(e)}"
        )

# =============================================================================
# ENDPOINTS SUPER ADMIN - STATISTIQUES GLOBALES
# =============================================================================

@router.get("/super-admin/products/popular")
def get_most_popular_products(
    current_user: Utilisateur = Depends(get_current_super_admin),
    db: Session = Depends(get_db),
    limit: int = Query(10, ge=1, le=50)
):
    """
    📊 SUPER ADMIN: Récupère les produits les plus populaires
    basés sur les favoris, avis et paniers
    """
    try:
        # Produits avec le plus de favoris
        popular_by_favorites = (
            db.query(
                Products,
                func.count(Favorites.id).label('favorites_count')
            )
            .outerjoin(Favorites, Products.id == Favorites.id_product)
            .group_by(Products.id)
            .order_by(desc('favorites_count'))
            .limit(limit)
            .all()
        )
        
        # Produits avec le plus d'avis
        popular_by_reviews = (
            db.query(
                Products,
                func.count(Reviews.id).label('reviews_count'),
                func.avg(Reviews.rating).label('average_rating')
            )
            .outerjoin(Reviews, Products.id == Reviews.id_product)
            .group_by(Products.id)
            .order_by(desc('reviews_count'))
            .limit(limit)
            .all()
        )
        
        # Produits les plus ajoutés aux paniers
        popular_by_carts = (
            db.query(
                Products,
                func.sum(CartItems.quantity).label('cart_quantity')
            )
            .outerjoin(CartItems, Products.id == CartItems.id_product)
            .group_by(Products.id)
            .order_by(desc('cart_quantity'))
            .limit(limit)
            .all()
        )
        
        # Formater les résultats
        favorites_data = []
        for product, count in popular_by_favorites:
            favorites_data.append({
                "product_id": product.id,
                "name": product.name,
                "favorites_count": count,
                "price": float(product.price),
                "stock": product.quantity
            })
        
        reviews_data = []
        for product, count, avg_rating in popular_by_reviews:
            reviews_data.append({
                "product_id": product.id,
                "name": product.name,
                "reviews_count": count,
                "average_rating": float(avg_rating) if avg_rating else 0,
                "price": float(product.price)
            })
        
        carts_data = []
        for product, quantity in popular_by_carts:
            carts_data.append({
                "product_id": product.id,
                "name": product.name,
                "cart_quantity": quantity or 0,
                "price": float(product.price),
                "stock": product.quantity
            })
        
        return {
            "most_favorited": favorites_data,
            "most_reviewed": reviews_data,
            "most_added_to_cart": carts_data
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des produits populaires: {str(e)}"
        )

@router.get("/super-admin/products/analytics")
def get_products_analytics(
    current_user: Utilisateur = Depends(get_current_super_admin),
    db: Session = Depends(get_db),
    days: int = Query(30, ge=1, le=365)
):
    """
    📈 SUPER ADMIN: Statistiques analytiques complètes sur les produits
    """
    try:
        # Date de début pour la période analysée
        start_date = datetime.utcnow() - timedelta(days=days)
        
        # Statistiques générales
        total_products = db.query(Products).count()
        out_of_stock_products = db.query(Products).filter(Products.quantity == 0).count()
        low_stock_products = db.query(Products).filter(Products.quantity < 10).count()
        
        # Produits récemment ajoutés
        recent_products = (
            db.query(Products)
            .filter(Products.created_at >= start_date)
            .count()
        )
        
        # Statistiques des avis
        total_reviews = db.query(Reviews).count()
        recent_reviews = (
            db.query(Reviews)
            .filter(Reviews.created_at >= start_date)
            .count()
        )
        
        # Moyenne des notes globale
        avg_rating_result = db.query(func.avg(Reviews.rating)).scalar()
        average_rating = round(float(avg_rating_result or 0), 1)
        
        # Statistiques des favoris
        total_favorites = db.query(Favorites).count()
        
        # Produits les mieux notés
        best_rated_products = (
            db.query(
                Products,
                func.avg(Reviews.rating).label('avg_rating'),
                func.count(Reviews.id).label('reviews_count')
            )
            .outerjoin(Reviews, Products.id == Reviews.id_product)
            .group_by(Products.id)
            .having(func.count(Reviews.id) >= 3)  # Au moins 3 avis
            .order_by(desc('avg_rating'))
            .limit(10)
            .all()
        )
        
        best_rated_data = []
        for product, avg_rating, reviews_count in best_rated_products:
            if avg_rating:  # S'assurer qu'il y a une note moyenne
                best_rated_data.append({
                    "product_id": product.id,
                    "name": product.name,
                    "average_rating": round(float(avg_rating), 1),
                    "reviews_count": reviews_count,
                    "price": float(product.price)
                })
        
        return {
            "period_days": days,
            "general_statistics": {
                "total_products": total_products,
                "out_of_stock_products": out_of_stock_products,
                "low_stock_products": low_stock_products,
                "recently_added_products": recent_products
            },
            "reviews_statistics": {
                "total_reviews": total_reviews,
                "recent_reviews": recent_reviews,
                "average_rating": average_rating
            },
            "favorites_statistics": {
                "total_favorites": total_favorites
            },
            "best_rated_products": best_rated_data
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des analytiques: {str(e)}"
        )


# =============================================================================
# ENDPOINTS SUPER ADMIN - TABLEAU DE BORD
# =============================================================================

@router.get("/super-admin/dashboard/stats")
def get_super_admin_dashboard_stats(
    current_user: Utilisateur = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    """
    🎯 SUPER ADMIN: Statistiques globales pour le tableau de bord
    """
    try:
        # Statistiques produits
        total_products = db.query(Products).count()
        out_of_stock = db.query(Products).filter(Products.quantity == 0).count()
        low_stock = db.query(Products).filter(Products.quantity < 10).count()
        
        # Statistiques utilisateurs
        total_users = db.query(Utilisateur).count()
        recent_users = (
            db.query(Utilisateur)
            .filter(Utilisateur.date_creation >= (datetime.utcnow() - timedelta(days=30)))
            .count()
        )
        
        # Statistiques contenu
        total_reviews = db.query(Reviews).count()
        total_favorites = db.query(Favorites).count()
        active_carts = db.query(CartItems).distinct(CartItems.id_utilisateur).count()
        
        # Produits populaires du moment
        trending_products = (
            db.query(
                Products,
                (func.count(Favorites.id) + func.count(Reviews.id)).label('engagement')
            )
            .outerjoin(Favorites, Products.id == Favorites.id_product)
            .outerjoin(Reviews, Products.id == Reviews.id_product)
            .group_by(Products.id)
            .order_by(desc('engagement'))
            .limit(5)
            .all()
        )
        
        trending_data = []
        for product, engagement in trending_products:
            trending_data.append({
                "id": product.id,
                "name": product.name,
                "price": float(product.price),
                "stock": product.quantity,
                "engagement_score": engagement or 0
            })
        
        return {
            "products": {
                "total": total_products,
                "out_of_stock": out_of_stock,
                "low_stock": low_stock
            },
            "users": {
                "total": total_users,
                "new_30d": recent_users
            },
            "engagement": {
                "total_reviews": total_reviews,
                "total_favorites": total_favorites,
                "active_carts": active_carts
            },
            "trending_products": trending_data,
            "last_updated": datetime.utcnow()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des statistiques du dashboard: {str(e)}"
        )

# =============================================================================
# ENDPOINTS SUPER ADMIN - GESTION UTILISATEURS
# =============================================================================

@router.get("/super-admin/users/stats")
def get_users_stats(
    current_user: Utilisateur = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    """
    👥 SUPER ADMIN: Statistiques détaillées sur les utilisateurs
    """
    try:
        # Statistiques générales
        total_users = db.query(Utilisateur).count()
        active_users = db.query(Utilisateur).filter(Utilisateur.is_active == True).count()
        verified_users = db.query(Utilisateur).filter(Utilisateur.is_utilisateur_verifie == True).count()
        
        # Répartition par rôle
        super_admins = db.query(Utilisateur).filter(Utilisateur.is_super_admin == True).count()
        admins = db.query(Utilisateur).filter(Utilisateur.is_admin == True).count()
        livreurs = db.query(Utilisateur).filter(Utilisateur.is_livreur == True).count()
        regular_users = db.query(Utilisateur).filter(
            Utilisateur.is_super_admin == False,
            Utilisateur.is_admin == False,
            Utilisateur.is_livreur == False
        ).count()
        
        # Utilisateurs récents (30 derniers jours)
        recent_users = (
            db.query(Utilisateur)
            .filter(Utilisateur.date_creation >= (datetime.utcnow() - timedelta(days=30)))
            .count()
        )
        
        # Top utilisateurs les plus actifs (par nombre d'avis et favoris)
        active_users_stats = (
            db.query(
                Utilisateur,
                func.count(Reviews.id).label('reviews_count'),
                func.count(Favorites.id).label('favorites_count')
            )
            .outerjoin(Reviews, Utilisateur.id == Reviews.id_utilisateur)
            .outerjoin(Favorites, Utilisateur.id == Favorites.id_utilisateur)
            .group_by(Utilisateur.id)
            .order_by(desc('reviews_count'))
            .limit(10)
            .all()
        )
        
        top_active_users = []
        for user, reviews_count, favorites_count in active_users_stats:
            top_active_users.append({
                "user_id": user.id,
                "username": user.username,
                "email": user.email,
                "reviews_count": reviews_count,
                "favorites_count": favorites_count,
                "registration_date": user.date_creation
            })
        
        return {
            "general_stats": {
                "total_users": total_users,
                "active_users": active_users,
                "verified_users": verified_users,
                "recent_users_30d": recent_users
            },
            "role_distribution": {
                "super_admins": super_admins,
                "admins": admins,
                "livreurs": livreurs,
                "regular_users": regular_users
            },
            "top_active_users": top_active_users
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des statistiques utilisateurs: {str(e)}"
        )

# =============================================================================
# ENDPOINTS SUPER ADMIN - SANTÉ SYSTÈME
# =============================================================================

@router.get("/super-admin/system/health")
def get_system_health(
    current_user: Utilisateur = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    """
    🏥 SUPER ADMIN: État de santé du système
    """
    try:
        # Vérifications de base
        database_ok = True
        try:
            db.execute("SELECT 1")
        except:
            database_ok = False
        
        # Statistiques de performance
        total_products = db.query(Products).count()
        total_users = db.query(Utilisateur).count()
        total_reviews = db.query(Reviews).count()
        total_favorites = db.query(Favorites).count()
        
        # Dernière activité
        latest_review = db.query(Reviews).order_by(Reviews.created_at.desc()).first()
        latest_user = db.query(Utilisateur).order_by(Utilisateur.date_creation.desc()).first()
        
        return {
            "status": "healthy" if database_ok else "degraded",
            "database": "connected" if database_ok else "disconnected",
            "statistics": {
                "total_products": total_products,
                "total_users": total_users,
                "total_reviews": total_reviews,
                "total_favorites": total_favorites
            },
            "last_activity": {
                "latest_review": latest_review.created_at.isoformat() if latest_review else None,
                "latest_user_registration": latest_user.date_creation.isoformat() if latest_user else None
            },
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la vérification de l'état du système: {str(e)}"
        )

# Export du router
__all__ = ['router']