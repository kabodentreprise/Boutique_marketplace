from fastapi import HTTPException, Request
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload
from models import Products, Categories
from typing import List, Optional
from schemas import CategoryBase, ProductBase, UtilisateurOut
from security import get_password_hash
import secrets

# ========================================
# 🔐 UTILITAIRES AVEC SYSTÈME 3 ACTEURS
# ========================================
# Les fonctions de CRUD suivent le pattern:
# 🟦 UTILISATEURS: Peuvent créer/éditer leurs propres éléments
# 🟩 ENTREPRISES: Peuvent créer/éditer leurs propres produits
# 🔴 ADMINISTRATEURS: Peuvent créer/éditer/supprimer n'importe quel élément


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

#--------Fonction catégories --------#

def generate_unique_category_id(db: Session) -> str:
    """
    Génère un ID hexadécimal unique de 12 caractères pour la table RestaurantCategories.
    Vérifie l'unicité dans la base de données.
    """
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Categories).filter(Categories.id == new_id).first()
        if not exists:
            return new_id

# === Catégories ===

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


# -------- Fonctions Produits -------- #
def generate_unique_id_product(db: Session) -> str:
    """
    Génère un ID hexadécimal unique de 12 caractères pour la table RestaurantCategories.
    Vérifie l'unicité dans la base de données.
    """
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Products).filter(Products.id == new_id).first()
        if not exists:
            return new_id


def get_products(db: Session, skip: int = 0, limit: int = 100, search: Optional[str] = None, category_id: Optional[str] = None) -> List[Products]:
    """
    Récupère une liste de products avec leurs catégories.
    Supporte la pagination, la recherche par nom/description et le filtrage par catégorie.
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

def get_product(db: Session, id_product: str) -> Optional[Products]:
    """Récupère un seul Products par son ID avec sa catégorie."""
    return db.query(Products).options(joinedload(Products.categories)).filter(Products.id == id_product).first()

def create_product(db: Session, product_data: ProductBase, current_user: UtilisateurOut) -> Optional[Products]:
    """
    Crée un nouveau produit.
    ✅ ADMIN: Peut créer des produits pour n'importe quelle entreprise
    ✅ ENTREPRISE (is_entreprise=True): Crée ses propres produits
    """
    try:
        # Vérification des droits
        if not current_user.is_admin and not current_user.is_entreprise:
            raise HTTPException(
                status_code=403,
                detail="Seuls les administrateurs et les entreprises peuvent créer des produits"
            )
        
        new_id_product = generate_unique_id_product(db)
        
        # Pour les entreprises non-admin, assignez automatiquement leur ID
        if not current_user.is_admin and current_user.is_entreprise:
            product_data.id_entreprise = current_user.id
        
        db_product = Products(
            id=new_id_product,
            **product_data.model_dump()
        )
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        return db_product
    except HTTPException:
        raise
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Erreur d'intégrité - Vérifiez les données")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la création : {str(e)}")
# def create_product(db: Session, product_data: ProductBase) -> Products:
#     """Crée un nouveau Products."""
#     try:
#         new_id_product = generate_unique_id_product(db)
#         db_product = Products(
#             id=new_id_product,
#             **product_data.model_dump()
#         )
#         db.add(db_product)
#         db.commit()
#         db.refresh(db_product)
#         _ = db_product.categories  # force the lazy-load
#         return db_product
#     except IntegrityError as e:
#         db.rollback()
#         raise HTTPException(status_code=400, detail=f"Erreur d’intégrité : {e.orig}")
#     except Exception as e:
#         db.rollback()
#         raise HTTPException(status_code=500, detail=f"Erreur interne lors de la création du produit : {e}")




def update_product(db: Session, id_product: str, product_data: ProductBase, current_user: UtilisateurOut) -> Optional[Products]:
    """
    Met à jour un produit existant.
    ✅ ADMIN: Peut modifier n'importe quel produit
    ✅ ENTREPRISE: Peut modifier uniquement ses propres produits
    """
    db_product = db.query(Products).filter(Products.id == id_product).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérification des droits de modification
    is_owner = db_product.id_entreprise == current_user.id
    if not current_user.is_admin and not (current_user.is_entreprise and is_owner):
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier ce produit"
        )
    
    try:
        for key, value in product_data.model_dump(exclude_unset=True).items():
            # Ne permettre de changer id_entreprise que pour les admins
            if key == "id_entreprise" and not current_user.is_admin:
                continue
            setattr(db_product, key, value)
        db.commit()
        db.refresh(db_product)
        return db_product
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la mise à jour : {str(e)}")

def update_product_fields(db: Session, id_product: str, fields: dict, current_user: UtilisateurOut) -> Optional[Products]:
    """
    Met à jour des champs spécifiques d'un produit.
    ✅ ADMIN: Peut modifier n'importe quel produit
    ✅ ENTREPRISE: Peut modifier uniquement ses propres produits
    """
    db_product = db.query(Products).filter(Products.id == id_product).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérification des droits
    is_owner = db_product.id_entreprise == current_user.id
    if not current_user.is_admin and not (current_user.is_entreprise and is_owner):
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier ce produit"
        )
    
    try:
        for key, value in fields.items():
            # Ne permettre de changer id_entreprise que pour les admins
            if key == "id_entreprise" and not current_user.is_admin:
                continue
            setattr(db_product, key, value)
        db.commit()
        db.refresh(db_product)
        return db_product
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la mise à jour : {str(e)}")

def delete_products(db: Session, id_product: str, current_user: UtilisateurOut) -> bool:
    """
    Supprime un produit.
    ✅ ADMIN: Peut supprimer n'importe quel produit
    ✅ ENTREPRISE: Peut supprimer uniquement ses propres produits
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

def get_product_details(db: Session, id_product: str) -> Optional[Products]:
    """
    Récupère les détails complets d'un produit par son ID, avec sa catégorie associée.
    """
    return db.query(Products).options(joinedload(Products.categories)).filter(Products.id == id_product).first()

def get_products_by_category(db: Session, id_categorie: str) -> List[Products]:
    """
    Récupère la liste des produits pour une catégorie donnée.
    """
    try:
        return db.query(Products).filter(Products.id_categorie == id_categorie).all()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération des produits: {str(e)}")
def search_products(db: Session, query: str, limit: int = 10) -> List[Products]:
    """
    Recherche les produits par nom ou description et retourne des suggestions existantes.
    """
    return db.query(Products).filter(
        (Products.name.ilike(f"%{query}%")) |
        (Products.description.ilike(f"%{query}%"))
    ).limit(limit).all()


# ========================================
# ⭐ UTILITAIRES AVIS / REVIEWS
# ========================================

def create_review(db: Session, review_data: dict, current_user: UtilisateurOut) -> Optional[dict]:
    """
    Crée un nouvel avis.
    ✅ UTILISATEURS: Peuvent laisser un avis sur n'importe quel produit
    """
    from models import Reviews
    
    try:
        new_id = generate_unique_id_product(db)  # Réutiliser le générateur d'ID
        
        # Récupérer le produit pour obtenir id_entreprise
        product = db.query(Products).filter(Products.id == review_data["id_product"]).first()
        if not product:
            raise HTTPException(status_code=404, detail="Produit non trouvé")
        
        db_review = Reviews(
            id=new_id,
            id_product=review_data["id_product"],
            id_utilisateur=current_user.id,
            id_entreprise=product.id_entreprise,
            rating=review_data.get("rating"),
            comment=review_data.get("comment")
        )
        db.add(db_review)
        db.commit()
        db.refresh(db_review)
        return db_review
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la création : {str(e)}")

def update_review(db: Session, review_id: str, review_data: dict, current_user: UtilisateurOut) -> Optional[dict]:
    """
    Met à jour un avis.
    ✅ UTILISATEUR: Peut modifier son propre avis
    ✅ ADMIN: Peut modifier tous les avis
    """
    from models import Reviews
    
    db_review = db.query(Reviews).filter(Reviews.id == review_id).first()
    if not db_review:
        raise HTTPException(status_code=404, detail="Avis non trouvé")
    
    # Vérification des droits
    is_owner = db_review.id_utilisateur == current_user.id
    if not current_user.is_admin and not is_owner:
        raise HTTPException(status_code=403, detail="Vous n'avez pas le droit de modifier cet avis")
    
    try:
        if "rating" in review_data:
            db_review.rating = review_data["rating"]
        if "comment" in review_data:
            db_review.comment = review_data["comment"]
        
        db.commit()
        db.refresh(db_review)
        return db_review
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la mise à jour : {str(e)}")

def delete_review(db: Session, review_id: str, current_user: UtilisateurOut) -> bool:
    """
    Supprime un avis.
    ✅ UTILISATEUR: Peut supprimer son propre avis
    ✅ ADMIN: Peut supprimer tous les avis
    """
    from models import Reviews
    
    db_review = db.query(Reviews).filter(Reviews.id == review_id).first()
    if not db_review:
        raise HTTPException(status_code=404, detail="Avis non trouvé")
    
    # Vérification des droits
    is_owner = db_review.id_utilisateur == current_user.id
    if not current_user.is_admin and not is_owner:
        raise HTTPException(status_code=403, detail="Vous n'avez pas le droit de supprimer cet avis")
    
    db.delete(db_review)
    db.commit()
    return True

def get_product_reviews(db: Session, product_id: str) -> List[dict]:
    """Récupère tous les avis pour un produit."""
    from models import Reviews
    return db.query(Reviews).filter(Reviews.id_product == product_id).all()


# ========================================
# ❤️ UTILITAIRES FAVORIS / FAVORITES
# ========================================

def add_to_favorites(db: Session, product_id: str, current_user: UtilisateurOut) -> Optional[dict]:
    """
    Ajoute un produit aux favoris de l'utilisateur.
    ✅ UTILISATEURS: Peuvent ajouter des produits à leurs favoris
    """
    from models import Favorites
    
    try:
        # Vérifier que le produit existe
        product = db.query(Products).filter(Products.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Produit non trouvé")
        
        # Vérifier si le produit est déjà en favoris
        existing = db.query(Favorites).filter(
            Favorites.id_product == product_id,
            Favorites.id_utilisateur == current_user.id
        ).first()
        
        if existing:
            raise HTTPException(status_code=400, detail="Ce produit est déjà dans vos favoris")
        
        new_id = generate_unique_id_product(db)
        db_favorite = Favorites(
            id=new_id,
            id_product=product_id,
            id_utilisateur=current_user.id
        )
        db.add(db_favorite)
        db.commit()
        db.refresh(db_favorite)
        return db_favorite
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'ajout : {str(e)}")

def remove_from_favorites(db: Session, product_id: str, current_user: UtilisateurOut) -> bool:
    """
    Supprime un produit des favoris de l'utilisateur.
    ✅ UTILISATEURS: Peuvent retirer leurs propres favoris
    """
    from models import Favorites
    
    db_favorite = db.query(Favorites).filter(
        Favorites.id_product == product_id,
        Favorites.id_utilisateur == current_user.id
    ).first()
    
    if not db_favorite:
        raise HTTPException(status_code=404, detail="Favori non trouvé")
    
    db.delete(db_favorite)
    db.commit()
    return True

def get_user_favorites(db: Session, current_user: UtilisateurOut) -> List[dict]:
    """Récupère tous les favoris de l'utilisateur connecté."""
    from models import Favorites
    
    return db.query(Favorites).filter(
        Favorites.id_utilisateur == current_user.id
    ).all()

def is_favorite(db: Session, product_id: str, current_user: UtilisateurOut) -> bool:
    """Vérifie si un produit est dans les favoris de l'utilisateur."""
    from models import Favorites
    
    return db.query(Favorites).filter(
        Favorites.id_product == product_id,
        Favorites.id_utilisateur == current_user.id
    ).first() is not None

