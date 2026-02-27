from fastapi import APIRouter, Depends, HTTPException, Body, status, Form, File, UploadFile, Request
from sqlalchemy.orm import Session
from crud.crud_admin import (
    create_category, get_categories, get_category_by_name,
    update_category, delete_category, count_categories,
    get_products_by_category, get_products_by_entreprise,
    get_products_by_category_and_entreprise, delete_product_non_conforming,
    get_reviews_by_category, get_reviews_by_entreprise,
    get_reviews_by_category_and_entreprise, get_products_statistics,
    get_reviews_statistics, get_favorites_statistics,
    get_products, delete_products, delete_review, get_all_reviews_for_moderation,
    get_all_favorites, delete_favorite
)
from typing import List, Optional
from schemas import CategoryBase, CategoryOut, ProductOut, UtilisateurOut, ProductStats, MonthlyStat
from database import get_db
from security import get_current_admin
from models import Categories, Products
from sqlalchemy import func

# ========================================
# 🔴 ROUTES ADMINISTRATEUR - GESTION PRODUITS & CATÉGORIES
# ========================================

admin_router = APIRouter(prefix="/admin", tags=["admin"])
router = APIRouter()  # Compatibilité avec les routes existantes

@router.get("/stats", response_model=ProductStats, tags=["📊 Statistiques Admin"])
def get_dashboard_stats(
    db: Session = Depends(get_db), 
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Récupère les statistiques pour le dashboard
    """
    # 1. Totaux
    total_products = db.query(Products).count()
    total_categories = db.query(Categories).count()

    # 2. Évolution des produits (par mois de création)
    stats_query = (
        db.query(
            func.to_char(Products.created_at, 'YYYY-MM').label('month'),
            func.count(Products.id).label('count')
        )
        .group_by('month')
        .order_by('month')
        .all()
    )

    evolution = [
        MonthlyStat(name=row.month, value=row.count) 
        for row in stats_query if row.month
    ]

    # 3. Évolution des catégories (par mois de création)
    stats_categories_query = (
        db.query(
            func.to_char(Categories.created_at, 'YYYY-MM').label('month'),
            func.count(Categories.id).label('count')
        )
        .group_by('month')
        .order_by('month')
        .all()
    )

    evolution_categories = [
        MonthlyStat(name=row.month, value=row.count) 
        for row in stats_categories_query if row.month
    ]

    return {
        "total_products": total_products,
        "total_categories": total_categories,
        "evolution": evolution,
        "evolution_categories": evolution_categories
    }


# ========================================
# 📚 CATÉGORIES - ADMINISTRATEUR
# ========================================

@router.get("/categories/count", response_model=int, tags=["📚 Catégories Admin"])
def count_categories_api(db: Session = Depends(get_db)):
    """
    🔵 ADMIN - Compte le nombre total de catégories
    """
    return count_categories(db)


@router.get("/categories", response_model=List[CategoryOut], tags=["📚 Catégories Admin"])
def list_categories_api(db: Session = Depends(get_db)):
    """
    🔵 ADMIN - Récupère toutes les catégories
    """
    return get_categories(db)

@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED, tags=["📚 Catégories Admin"])
def create_category_api(
    category_data: CategoryBase,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Crée une nouvelle catégorie
    """
    db_category = get_category_by_name(db, name=category_data.name)
    if db_category:
        raise HTTPException(status_code=400, detail="Une catégorie avec ce nom existe déjà.")
    
    new_category = create_category(db=db, category_data=category_data, current_user=current_admin)
    if not new_category:
        raise HTTPException(status_code=500, detail="Erreur lors de la création de la catégorie.")
    
    return new_category


@router.put("/categories/{category_id}", response_model=CategoryOut, tags=["📚 Catégories Admin"])
def update_category_api(
    category_id: str,
    category_data: CategoryBase,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Met à jour une catégorie
    """
    updated_category = update_category(db, category_id, category_data.name, current_admin)
    if not updated_category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée.")
    
    return updated_category


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["📚 Catégories Admin"])
def delete_category_api(
    category_id: str,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Supprime une catégorie
    """
    deleted = delete_category(db, category_id, current_admin)
    if not deleted:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée.")
    
    return


# ========================================
# 🛍️ GESTION PRODUITS - ADMINISTRATEUR
# ========================================
# ℹ️ NOTES IMPORTANTES:
# - Admin ne PEUT PAS créer de produits (réservé aux entreprises)
# - Admin ne PEUT PAS modifier les informations des produits (réservé aux entreprises)
# - Admin PEUT supprimer un produit non conforme
# - La mise à jour du stock est réservée aux ENTREPRISES
# ========================================

@router.get("/products", response_model=List[ProductOut], tags=["🛍️ Produits Admin"])
def list_products_api(
    db: Session = Depends(get_db), 
    search: Optional[str] = None,
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère tous les produits (lecture seule)
    """
    return get_products(db, search=search)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["🛍️ Produits Admin"])
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Supprime un produit
    
    Les administrateurs peuvent supprimer n'importe quel produit.
    """
    deleted = delete_products(db, product_id, current_admin)
    if not deleted:
        raise HTTPException(status_code=500, detail="Erreur lors de la suppression.")
    
    return


@router.delete("/products/{product_id}/non-conforming", status_code=status.HTTP_204_NO_CONTENT, tags=["🛍️ Produits Admin"])
def delete_non_conforming_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Supprime un produit non conforme aux standards
    
    Les administrateurs peuvent supprimer un produit si celui-ci
    ne respecte pas les standards de la plateforme.
    """
    deleted = delete_product_non_conforming(db, product_id, current_admin)
    if not deleted:
        raise HTTPException(status_code=500, detail="Erreur lors de la suppression.")
    
    return {
        "message": "Produit supprimé (non conforme)",
        "product_id": product_id
    }


# ========================================
# 📊 STATISTIQUES IMPORTANTES - ADMIN
# ========================================

@router.get("/statistics/products", tags=["📊 Statistiques Admin"])
def get_products_stats(
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Statistiques importantes sur les produits
    
    Retourne:
    - Total produits
    - Produits par entreprise
    - Stock critique (< 10 unités)
    - Produits par catégorie
    """
    return get_products_statistics(db)


@router.get("/statistics/reviews", tags=["📊 Statistiques Admin"])
def get_reviews_stats(
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Statistiques importantes sur les avis
    
    Retourne:
    - Total avis
    - Moyenne rating global
    - Avis et rating par entreprise
    - Avis et rating par catégorie
    """
    return get_reviews_statistics(db)


@router.get("/statistics/favorites", tags=["📊 Statistiques Admin"])
def get_favorites_stats(
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Statistiques importantes sur les favoris
    
    Retourne:
    - Top 10 produits les plus favorisés
    - Favoris par entreprise
    - Favoris par catégorie
    """
    return get_favorites_statistics(db)


# ========================================
# 🔍 FILTRAGE AVANCÉ - PRODUITS
# ========================================

@router.get("/products/by-category/{category_id}", response_model=List[ProductOut], tags=["🔍 Filtrage Avancé Admin"])
def list_products_by_category(
    category_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère tous les produits d'une catégorie
    """
    return get_products_by_category(db, category_id, skip, limit)


@router.get("/products/by-entreprise/{entreprise_id}", response_model=List[ProductOut], tags=["🔍 Filtrage Avancé Admin"])
def list_products_by_entreprise(
    entreprise_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère tous les produits d'une entreprise
    """
    return get_products_by_entreprise(db, entreprise_id, skip, limit)


@router.get("/products/by-category/{category_id}/by-entreprise/{entreprise_id}", response_model=List[ProductOut], tags=["🔍 Filtrage Avancé Admin"])
def list_products_by_category_and_entreprise(
    category_id: str,
    entreprise_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère les produits d'une catégorie ET d'une entreprise
    """
    return get_products_by_category_and_entreprise(db, category_id, entreprise_id, skip, limit)


# ========================================
# 🔍 FILTRAGE AVANCÉ - AVIS/REVIEWS
# ========================================

@router.get("/reviews/by-category/{category_id}", tags=["🔍 Filtrage Avancé Admin"])
def list_reviews_by_category(
    category_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère tous les avis pour une catégorie
    """
    return get_reviews_by_category(db, category_id, skip, limit)


@router.get("/reviews/by-entreprise/{entreprise_id}", tags=["🔍 Filtrage Avancé Admin"])
def list_reviews_by_entreprise(
    entreprise_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère tous les avis pour une entreprise
    """
    return get_reviews_by_entreprise(db, entreprise_id, skip, limit)


@router.get("/reviews/by-category/{category_id}/by-entreprise/{entreprise_id}", tags=["🔍 Filtrage Avancé Admin"])
def list_reviews_by_category_and_entreprise(
    category_id: str,
    entreprise_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère les avis pour une catégorie ET une entreprise
    """
    return get_reviews_by_category_and_entreprise(db, category_id, entreprise_id, skip, limit)

# ========================================
# 🔍 MODÉRATION - AVIS & FAVORIS
# ========================================

@router.get("/reviews/moderation/all", tags=["🔍 Modération Admin"])
def list_all_reviews_moderation(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère tous les avis pour modération
    
    Liste complète de tous les avis avec détails utilisateur,
    pour permettre la modération et suppression d'avis abusifs.
    """
    return get_all_reviews_for_moderation(db, skip, limit)


@router.delete("/reviews/{review_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["🔍 Modération Admin"])
def remove_review(
    review_id: str,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Supprime un avis abusif/problématique
    
    Les administrateurs peuvent supprimer un avis qui ne respecte
    pas les standards ou qui est abusif.
    """
    deleted = delete_review(db, review_id, current_admin)
    if not deleted:
        raise HTTPException(status_code=500, detail="Erreur lors de la suppression.")
    
    return


@router.get("/favorites/all", tags=["🔍 Modération Admin"])
def list_all_favorites(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Récupère tous les favoris utilisateurs
    
    Liste complète de tous les favoris pour suivi et modération.
    Utile pour identifier les produits/entreprises problématiques.
    """
    return get_all_favorites(db, skip, limit)


@router.delete("/favorites/{favorite_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["🔍 Modération Admin"])
def remove_favorite(
    favorite_id: str,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ADMIN - Supprime un favori problématique
    
    Les administrateurs peuvent supprimer un favori si le produit/entreprise
    est suspendu ou problématique.
    """
    deleted = delete_favorite(db, favorite_id, current_admin)
    if not deleted:
        raise HTTPException(status_code=500, detail="Erreur lors de la suppression.")
    
    return