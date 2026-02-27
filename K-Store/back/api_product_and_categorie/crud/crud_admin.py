from fastapi import HTTPException, Request
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload
from models import Categories, Products, Reviews, Favorites
from schemas import CategoryBase, UtilisateurOut
from typing import List, Optional
import secrets
from sqlalchemy import func


def _build_absolute_image_url(request: Request, image_url: Optional[str]) -> Optional[str]:
    """
    Construit une URL absolue pour une image
    """
    if image_url and not image_url.startswith(('http://', 'https://')):
        base_url = str(request.base_url).rstrip('/')
        
        # Si l'URL contient déjà le chemin static_images_products, on l'utilise directement
        if 'static_images_products' in image_url:
            # Extraire juste le nom du fichier
            filename = image_url.split('static_images_products/')[-1]
            return f"{base_url}/static_images_products/{filename}"
        else:
            # Sinon, on suppose que c'est juste un nom de fichier
            return f"{base_url}/static_images_products/{image_url}"
    
    return image_url

# === Catégorie (admin) ===

def generate_unique_category_id(db: Session) -> str:
    """
    Génère un ID hexadécimal unique de 12 caractères pour la table Categories.
    Vérifie l'unicité dans la base de données.
    """
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Categories).filter(Categories.id == new_id).first()
        if not exists:
            return new_id

def create_category(db: Session, category_data: CategoryBase, current_user: UtilisateurOut) -> Optional[Categories]:
    """
    Crée une nouvelle catégorie.
    ✅ ADMIN ONLY - Les administrateurs peuvent créer des catégories
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent créer des catégories"
        )
    
    try:
        new_category_id = generate_unique_category_id(db)
        db_category = Categories(
            id=new_category_id,
            name=category_data.name
        )
        db.add(db_category)
        db.commit()
        db.refresh(db_category)
        return db_category
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Catégorie déjà existante")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la création : {str(e)}")

def get_categories(db):
    """Récupère toutes les catégories (lecture publique)."""
    return db.query(Categories).all()

def delete_category(db: Session, category_id: str, current_user: UtilisateurOut) -> bool:
    """
    Supprime une catégorie par son ID.
    ✅ ADMIN ONLY - Seuls les administrateurs peuvent supprimer
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent supprimer des catégories"
        )
    
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    db.delete(category)
    db.commit()
    return True

def get_category_by_name(db: Session, name: str) -> Optional[Categories]:
    """Récupère une catégorie par son nom."""
    return db.query(Categories).filter(Categories.name == name).first()

def update_category(db: Session, category_id: str, name: str, current_user: UtilisateurOut) -> Optional[Categories]:
    """
    Met à jour une catégorie.
    ✅ ADMIN ONLY - Seuls les administrateurs peuvent modifier
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent modifier les catégories"
        )
    
    db_category = db.query(Categories).filter(Categories.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    db_category.name = name
    db.commit()
    db.refresh(db_category)
    return db_category

def count_categories(db: Session) -> int:
    """Compte le nombre total de catégories."""
    return db.query(func.count(Categories.id)).scalar()


# ========================================
# 🛍️ PRODUITS - ADMIN
# ========================================

def get_products(db: Session, skip: int = 0, limit: int = 100, search: Optional[str] = None, category_id: Optional[str] = None) -> List[Products]:
    """
    Récupère une liste de produits avec leurs catégories.
    Supporte la pagination, la recherche par nom/description et le filtrage par catégorie.
    ✅ ADMIN ONLY
    """
    query = db.query(Products).options(joinedload(Products.categories))

    if search:
        query = query.filter(
            (Products.name.ilike(f"%{search}%")) |
            (Products.description.ilike(f"%{search}%"))
        )
    
    if category_id:
        query = query.filter(Products.id_categorie == category_id)

    return query.offset(skip).limit(limit).all()


def delete_products(db: Session, id_product: str, current_user: UtilisateurOut) -> bool:
    """
    Supprime un produit.
    ✅ ADMIN - peut supprimer n'importe quel produit
    ✅ ENTREPRISE - peut supprimer ses propres produits
    """
    product = db.query(Products).filter(Products.id == id_product).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérification des droits
    is_owner = product.id_entreprise == current_user.id
    if not current_user.is_admin and not (current_user.is_entreprise and is_owner):
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de supprimer ce produit"
        )
    
    db.delete(product)
    db.commit()
    return True


# ========================================
# 📊 STATISTIQUES ADMIN - PRODUITS
# ========================================

def get_products_by_category(db: Session, category_id: str, skip: int = 0, limit: int = 100) -> List[Products]:
    """
    🔵 Récupère tous les produits d'une catégorie
    ✅ ADMIN ONLY
    """
    # Vérifier que la catégorie existe
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    return db.query(Products).filter(
        Products.id_categorie == category_id
    ).offset(skip).limit(limit).all()


def get_products_by_entreprise(db: Session, entreprise_id: str, skip: int = 0, limit: int = 100) -> List[Products]:
    """
    🔵 Récupère tous les produits d'une entreprise
    ✅ ADMIN ONLY
    """
    return db.query(Products).filter(
        Products.id_entreprise == entreprise_id
    ).offset(skip).limit(limit).all()


def get_products_by_category_and_entreprise(db: Session, category_id: str, entreprise_id: str, skip: int = 0, limit: int = 100) -> List[Products]:
    """
    🔵 Récupère les produits d'une catégorie ET d'une entreprise
    ✅ ADMIN ONLY
    """
    # Vérifier que la catégorie existe
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    return db.query(Products).filter(
        (Products.id_categorie == category_id) &
        (Products.id_entreprise == entreprise_id)
    ).offset(skip).limit(limit).all()


def delete_product_non_conforming(db: Session, product_id: str, current_user: UtilisateurOut) -> bool:
    """
    🔵 Supprime un produit non conforme aux standards
    ✅ ADMIN ONLY - Admin peut supprimer un produit
    
    Note: Les entreprises suppriment via leurs propres endpoints
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent supprimer des produits"
        )
    
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    try:
        db.delete(product)
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la suppression : {str(e)}")


# ========================================
# 📊 STATISTIQUES ADMIN - REVIEWS
# ========================================

def get_reviews_by_category(db: Session, category_id: str, skip: int = 0, limit: int = 100) -> dict:
    """
    🔵 Récupère tous les avis pour les produits d'une catégorie
    ✅ ADMIN ONLY
    """
    # Vérifier que la catégorie existe
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    # Récupérer les IDs de produits de cette catégorie
    product_ids = db.query(Products.id).filter(
        Products.id_categorie == category_id
    ).all()
    
    product_ids = [p[0] for p in product_ids]
    
    if not product_ids:
        return {
            "category_id": category_id,
            "category_name": category.name,
            "total": 0,
            "reviews": []
        }
    
    # Récupérer les avis pour ces produits
    reviews = db.query(Reviews).filter(
        Reviews.id_product.in_(product_ids)
    ).offset(skip).limit(limit).all()
    
    return {
        "category_id": category_id,
        "category_name": category.name,
        "total": len(reviews),
        "reviews": reviews
    }


def get_reviews_by_entreprise(db: Session, entreprise_id: str, skip: int = 0, limit: int = 100) -> dict:
    """
    🔵 Récupère tous les avis pour les produits d'une entreprise
    ✅ ADMIN ONLY
    """
    # Récupérer les IDs de produits de cette entreprise
    product_ids = db.query(Products.id).filter(
        Products.id_entreprise == entreprise_id
    ).all()
    
    product_ids = [p[0] for p in product_ids]
    
    if not product_ids:
        return {
            "entreprise_id": entreprise_id,
            "total": 0,
            "reviews": []
        }
    
    # Récupérer les avis pour ces produits
    reviews = db.query(Reviews).filter(
        Reviews.id_product.in_(product_ids)
    ).offset(skip).limit(limit).all()
    
    return {
        "entreprise_id": entreprise_id,
        "total": len(reviews),
        "reviews": reviews
    }


def get_reviews_by_category_and_entreprise(db: Session, category_id: str, entreprise_id: str, skip: int = 0, limit: int = 100) -> dict:
    """
    🔵 Récupère les avis pour une catégorie ET une entreprise
    ✅ ADMIN ONLY
    """
    # Vérifier que la catégorie existe
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    # Récupérer les IDs de produits de cette catégorie ET entreprise
    product_ids = db.query(Products.id).filter(
        (Products.id_categorie == category_id) &
        (Products.id_entreprise == entreprise_id)
    ).all()
    
    product_ids = [p[0] for p in product_ids]
    
    if not product_ids:
        return {
            "category_id": category_id,
            "category_name": category.name,
            "entreprise_id": entreprise_id,
            "total": 0,
            "reviews": []
        }
    
    # Récupérer les avis pour ces produits
    reviews = db.query(Reviews).filter(
        Reviews.id_product.in_(product_ids)
    ).offset(skip).limit(limit).all()
    
    return {
        "category_id": category_id,
        "category_name": category.name,
        "entreprise_id": entreprise_id,
        "total": len(reviews),
        "reviews": reviews
    }


# ========================================
# 📊 STATISTIQUES IMPORTANTES - DASHBOARD ADMIN
# ========================================

def get_products_statistics(db: Session) -> dict:
    """
    🔵 Récupère les statistiques importantes sur les produits
    - Total produits par entreprise
    - Stock critique (quantité < 10)
    - Produits par catégorie
    """
    # Total produits
    total_products = db.query(func.count(Products.id)).scalar() or 0
    
    # Produits par entreprise
    products_by_entreprise = db.query(
        Products.id_entreprise,
        func.count(Products.id).label("count")
    ).group_by(Products.id_entreprise).all()
    
    # Stock critique (< 10)
    stock_critique = db.query(
        Products.id,
        Products.name,
        Products.quantity,
        Products.id_entreprise
    ).filter(Products.quantity < 10).all()
    
    # Produits par catégorie
    products_by_category = db.query(
        Products.id_categorie,
        func.count(Products.id).label("count")
    ).group_by(Products.id_categorie).all()
    
    return {
        "total_products": total_products,
        "products_by_entreprise": [
            {"entreprise_id": p[0], "count": p[1]} for p in products_by_entreprise
        ],
        "critical_stock": [
            {
                "product_id": p[0],
                "product_name": p[1],
                "quantity": p[2],
                "entreprise_id": p[3]
            } for p in stock_critique
        ],
        "products_by_category": [
            {"category_id": p[0], "count": p[1]} for p in products_by_category
        ]
    }


def get_reviews_statistics(db: Session) -> dict:
    """
    🔵 Récupère les statistiques importantes sur les avis
    - Total avis
    - Moyenne rating par produit
    - Avis par entreprise
    - Avis par catégorie
    """
    # Total avis
    total_reviews = db.query(func.count(Reviews.id)).scalar() or 0
    
    # Moyenne rating
    avg_rating = db.query(
        func.avg(Reviews.rating).label("avg_rating")
    ).scalar() or 0
    
    # Avis par entreprise
    reviews_by_entreprise = db.query(
        Products.id_entreprise,
        func.count(Reviews.id).label("review_count"),
        func.avg(Reviews.rating).label("avg_rating")
    ).join(Products, Reviews.id_product == Products.id).group_by(
        Products.id_entreprise
    ).all()
    
    # Avis par catégorie
    reviews_by_category = db.query(
        Products.id_categorie,
        func.count(Reviews.id).label("review_count"),
        func.avg(Reviews.rating).label("avg_rating")
    ).join(Products, Reviews.id_product == Products.id).group_by(
        Products.id_categorie
    ).all()
    
    return {
        "total_reviews": total_reviews,
        "average_rating": round(float(avg_rating), 2) if avg_rating else 0,
        "reviews_by_entreprise": [
            {
                "entreprise_id": r[0],
                "review_count": r[1],
                "average_rating": round(float(r[2]), 2) if r[2] else 0
            } for r in reviews_by_entreprise
        ],
        "reviews_by_category": [
            {
                "category_id": r[0],
                "review_count": r[1],
                "average_rating": round(float(r[2]), 2) if r[2] else 0
            } for r in reviews_by_category
        ]
    }


def get_favorites_statistics(db: Session) -> dict:
    """
    🔵 Récupère les statistiques importantes sur les favoris
    - Produits les plus favorisés
    - Favoris par entreprise
    - Favoris par catégorie
    """
    # Produits les plus favorisés
    top_favorites = db.query(
        Products.id,
        Products.name,
        Products.id_entreprise,
        func.count(Favorites.id).label("favorite_count")
    ).join(Favorites, Products.id == Favorites.id_product).group_by(
        Products.id, Products.name, Products.id_entreprise
    ).order_by(func.count(Favorites.id).desc()).limit(10).all()
    
    # Favoris par entreprise
    favorites_by_entreprise = db.query(
        Products.id_entreprise,
        func.count(Favorites.id).label("favorite_count")
    ).join(Products, Favorites.id_product == Products.id).group_by(
        Products.id_entreprise
    ).all()
    
    # Favoris par catégorie
    favorites_by_category = db.query(
        Products.id_categorie,
        func.count(Favorites.id).label("favorite_count")
    ).join(Products, Favorites.id_product == Products.id).group_by(
        Products.id_categorie
    ).all()
    
    return {
        "top_favorites": [
            {
                "product_id": f[0],
                "product_name": f[1],
                "entreprise_id": f[2],
                "favorite_count": f[3]
            } for f in top_favorites
        ],
        "favorites_by_entreprise": [
            {
                "entreprise_id": f[0],
                "favorite_count": f[1]
            } for f in favorites_by_entreprise
        ],
        "favorites_by_category": [
            {
                "category_id": f[0],
                "favorite_count": f[1]
            } for f in favorites_by_category
        ]
    }


# ========================================
# 🔍 MODÉRATION - AVIS & FAVORIS (ADMIN)
# ========================================

def delete_review(db: Session, review_id: str, current_user: UtilisateurOut) -> bool:
    """
    🔵 Admin - Supprime un avis abusif/problématique
    ✅ ADMIN ONLY
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent supprimer des avis"
        )
    
    review = db.query(Reviews).filter(Reviews.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Avis non trouvé")
    
    try:
        db.delete(review)
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la suppression : {str(e)}")


def get_all_reviews_for_moderation(db: Session, skip: int = 0, limit: int = 100) -> List[dict]:
    """
    🔵 Admin - Récupère tous les avis pour modération
    ✅ ADMIN ONLY - Voir tous les avis avec détails utilisateur
    """
    reviews = db.query(Reviews).offset(skip).limit(limit).all()
    
    return [
        {
            "id": r.id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at,
            "utilisateur_id": r.id_utilisateur,
            "product_id": r.id_product,
            "entreprise_id": r.id_entreprise
        } for r in reviews
    ]


def get_all_favorites(db: Session, skip: int = 0, limit: int = 100) -> List[dict]:
    """
    🔵 Admin - Récupère tous les favoris utilisateurs
    ✅ ADMIN ONLY
    """
    favorites = db.query(Favorites).offset(skip).limit(limit).all()
    
    return [
        {
            "id": f.id,
            "utilisateur_id": f.id_utilisateur,
            "product_id": f.id_product,
            "entreprise_id": f.id_entreprise,
            "created_at": f.created_at
        } for f in favorites
    ]


def delete_favorite(db: Session, favorite_id: str, current_user: UtilisateurOut) -> bool:
    """
    🔵 Admin - Supprime un favori problématique
    ✅ ADMIN ONLY
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent supprimer des favoris"
        )
    
    favorite = db.query(Favorites).filter(Favorites.id == favorite_id).first()
    if not favorite:
        raise HTTPException(status_code=404, detail="Favori non trouvé")
    
    try:
        db.delete(favorite)
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la suppression : {str(e)}")