from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from models import Products, Favorites
from typing import List, Optional
import traceback
from decimal import Decimal
import secrets
from fastapi import Request

def get_user_favorites(db: Session, user_id: str, request: Request = None) -> List[dict]:
    """
    Récupère la liste des produits favoris d'un utilisateur.
    """
    try:
        print(f"🔍 [UTILS] Récupération favoris pour user_id: {user_id}")
        
        # Requête directe pour obtenir les produits favoris
        products = db.query(Products).join(
            Favorites, Products.id == Favorites.id_product
        ).filter(
            Favorites.id_utilisateur == user_id
        ).all()
        
        print(f"📊 [UTILS] {len(products)} produits favoris trouvés")
        
        if not products:
            return []
        
        favorite_products = []
        for product in products:
            # Construire l'URL de l'image
            image_url = get_product_image_url(product.image_url, request)
            
            product_dict = {
                "id": product.id,
                "name": product.name,
                "price": str(product.price) if product.price else "0.00",
                "description": product.description or "",
                "quantity": product.quantity or 0,
                "image_url": image_url,  # URL corrigée
                "category_id": product.id_categorie
            }
            favorite_products.append(product_dict)
        
        return favorite_products
        
    except Exception as e:
        print(f"❌ [UTILS] Erreur get_user_favorites: {str(e)}")
        print(traceback.format_exc())
        raise

def get_product_image_url(image_filename: str, request: Request = None) -> str:
    """
    Construit l'URL complète de l'image du produit.
    """
    if not image_filename:
        return "https://via.placeholder.com/300x200?text=Image+Non+Disponible"
    
    # Si c'est déjà une URL complète
    if image_filename.startswith('http'):
        return image_filename
    
    # Construire l'URL vers le microservice produit
    # Le microservice produit est sur le port 8010
    base_url = "http://127.0.0.1:8010"
    
    # URL de l'image dans le microservice produit
    return f"{base_url}/static_images_products/{image_filename}"




def add_favorite(db: Session, id_utilisateur: str, product_id: str) -> Optional[Favorites]:
    """
    Ajoute un produit aux favoris de l'utilisateur.
    """
    try:
        print(f"🔍 [UTILS] add_favorite - id_utilisateur: {id_utilisateur}, product_id: {product_id}")
        
        # Vérifier si le produit existe
        product = db.query(Products).filter(Products.id == product_id).first()
        if not product:
            print(f"❌ [UTILS] Produit {product_id} non trouvé dans la base")
            return None
        
        print(f"✅ [UTILS] Produit trouvé: {product.id} - {product.name}")
        
        # Vérifier si déjà en favori
        existing_favorite = db.query(Favorites).filter_by(
            id_utilisateur=id_utilisateur, 
            id_product=product_id
        ).first()
        
        if existing_favorite:
            print(f"⚠️ [UTILS] Favori déjà existant: {existing_favorite.id}")
            return existing_favorite
        
        # IMPORTANT: Créer l'ID manuellement ou laisser la DB le faire
        import secrets
        favorite_id = secrets.token_hex(6)  # 12 caractères hexadécimaux
        
        # Créer le nouveau favori
        new_favorite = Favorites(
            id=favorite_id,
            id_utilisateur=id_utilisateur, 
            id_product=product_id,
            created_at=datetime.now()  # Utilise created_at, pas date_ajout
        )
        
        db.add(new_favorite)
        db.commit()
        db.refresh(new_favorite)
        
        print(f"✅ [UTILS] Nouveau favori créé: {new_favorite.id}")
        return new_favorite
        
    except SQLAlchemyError as e:
        db.rollback()
        print(f"❌ [UTILS] Erreur SQLAlchemy: {str(e)}")
        print(traceback.format_exc())
        raise
    except Exception as e:
        print(f"❌ [UTILS] Erreur inattendue: {str(e)}")
        print(traceback.format_exc())
        raise

def remove_favorite(db: Session, id_utilisateur: str, product_id: str) -> bool:
    """
    Retire un produit des favoris de l'utilisateur.
    """
    try:
        print(f"🔍 [UTILS] remove_favorite - id_utilisateur: {id_utilisateur}, product_id: {product_id}")
        
        favorite = db.query(Favorites).filter_by(
            id_utilisateur=id_utilisateur, 
            id_product=product_id
        ).first()
        
        if not favorite:
            print(f"⚠️ [UTILS] Favori non trouvé")
            return False
        
        print(f"✅ [UTILS] Favori trouvé: {favorite.id}")
        db.delete(favorite)
        db.commit()
        
        print(f"✅ [UTILS] Favori supprimé")
        return True
        
    except SQLAlchemyError as e:
        db.rollback()
        print(f"❌ [UTILS] Erreur SQLAlchemy: {str(e)}")
        print(traceback.format_exc())
        raise
    except Exception as e:
        print(f"❌ [UTILS] Erreur inattendue: {str(e)}")
        print(traceback.format_exc())
        raise

def is_product_in_favorites(db: Session, id_utilisateur: str, product_id: str) -> bool:
    """
    Vérifie si un produit est dans les favoris de l'utilisateur.
    """
    try:
        print(f"🔍 [UTILS] is_product_in_favorites - id_utilisateur: {id_utilisateur}, product_id: {product_id}")
        
        favorite = db.query(Favorites).filter(
            Favorites.id_utilisateur == id_utilisateur,
            Favorites.id_product == product_id
        ).first()
        
        result = favorite is not None
        print(f"📊 [UTILS] Résultat: {result}")
        return result
        
    except Exception as e:
        print(f"❌ [UTILS] Erreur is_product_in_favorites: {str(e)}")
        print(traceback.format_exc())
        raise