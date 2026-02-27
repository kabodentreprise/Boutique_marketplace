from fastapi import HTTPException, Request
from sqlalchemy.orm import Session
from models import Reviews, Products, Favorites, Categories
from schemas import UtilisateurOut
from typing import List, Optional
import secrets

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


#####################################
### Function pour les cateegories ###
#####################################

def get_all_categories(db: Session) -> List[dict]:
    """Récupère toutes les catégories."""
    return db.query(Categories).all()


def get_category_by_name(db: Session, name: str) -> Optional[dict]:
    """Recherche une catégorie par son nom exact."""
    return db.query(Categories).filter(Categories.name == name).first()
#####################################
### Function pour les produits    ###
#####################################

def get_all_products(db: Session) -> List[dict]:
    """Récupère tous les produits avec leurs catégories."""
    return db.query(Products).all()

def get_products_by_category(db: Session, category_id: str) -> List[dict]:
    """Récupère tous les produits appartenant à une catégorie donnée."""
    return db.query(Products).filter(Products.id_categorie == category_id).all()


def search_products(db: Session, query: str, limit: int = 10) -> List[dict]:
    """Recherche des produits par nom (ou description) partiel."""
    return db.query(Products).filter(
        (Products.name.ilike(f"%{query}%")) |
        (Products.description.ilike(f"%{query}%"))
    ).limit(limit).all()


def get_product(db: Session, product_id: str) -> Optional[dict]:
    """Récupère un produit unique par son ID."""
    return db.query(Products).filter(Products.id == product_id).first()


# === Avis / Reviews ===

def generate_unique_id_product(db: Session) -> str:
    # réutiliser le générateur de produits car les avis partagent le même schéma d'ID
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Reviews).filter(Reviews.id == new_id).first()
        if not exists:
            return new_id


def create_review(db: Session, review_data: dict, current_user: UtilisateurOut) -> Optional[dict]:
    """
    Crée un nouvel avis.
    ✅ UTILISATEURS: Peuvent laisser un avis sur n'importe quel produit
    """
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
    return db.query(Reviews).filter(Reviews.id_product == product_id).all()


# === Favoris / Favorites ===

def add_to_favorites(db: Session, product_id: str, current_user: UtilisateurOut) -> Optional[dict]:
    """
    Ajoute un produit aux favoris de l'utilisateur.
    ✅ UTILISATEURS: Peuvent ajouter des produits à leurs favoris
    """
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
    return db.query(Favorites).filter(
        Favorites.id_utilisateur == current_user.id
    ).all()


def is_favorite(db: Session, product_id: str, current_user: UtilisateurOut) -> bool:
    """Vérifie si un produit est dans les favoris de l'utilisateur."""
    return db.query(Favorites).filter(
        Favorites.id_product == product_id,
        Favorites.id_utilisateur == current_user.id
    ).first() is not None
