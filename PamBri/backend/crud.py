from typing import Optional, List
from sqlalchemy.orm import Session
import models, schemas, auth
from fastapi import HTTPException

# --- Fonctions CRUD pour les Utilisateurs ---

def get_user_by_email(db: Session, email: str) -> Optional[models.Utilisateur]:
    return db.query(models.Utilisateur).filter(models.Utilisateur.email == email).first()

def get_user_by_username(db: Session, username: str) -> Optional[models.Utilisateur]:
    return db.query(models.Utilisateur).filter(models.Utilisateur.username == username).first()

def create_user(db: Session, user: schemas.UserCreate, role: str = "user") -> models.Utilisateur:
    username_to_use = user.username or user.email
    if get_user_by_email(db, email=user.email):
        raise HTTPException(status_code=400, detail="Email déjà enregistré")
    if get_user_by_username(db, username=username_to_use):
        raise HTTPException(status_code=400, detail="Nom d'utilisateur déjà pris")

    hashed_password = auth.get_password_hash(user.password)
    db_user = models.Utilisateur(
        username=username_to_use,
        email=user.email,
        mot_de_passe=hashed_password,
        nom=user.nom,
        prenoms=user.prenoms,
        role=role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[models.Utilisateur]:
    return db.query(models.Utilisateur).offset(skip).limit(limit).all()

def get_user(db: Session, user_id: str) -> Optional[models.Utilisateur]:
    return db.query(models.Utilisateur).filter(models.Utilisateur.id == user_id).first()

# --- Fonctions CRUD pour le Panier (CartItems) ---

def get_cart_items(db: Session, user_id: str) -> List[models.CartItems]:
    return db.query(models.CartItems).filter(models.CartItems.id_utilisateur == user_id).all()

def add_item_to_cart(db: Session, user_id: str, product_id: str, quantity: int) -> models.CartItems:
    db_cart_item = db.query(models.CartItems).filter(
        models.CartItems.id_utilisateur == user_id, 
        models.CartItems.id_product == product_id
    ).first()

    if db_cart_item:
        db_cart_item.quantity += quantity
    else:
        db_cart_item = models.CartItems(id_utilisateur=user_id, id_product=product_id, quantity=quantity)
        db.add(db_cart_item)
    db.commit()
    db.refresh(db_cart_item)
    return db_cart_item

def remove_item_from_cart(db: Session, user_id: str, product_id: str) -> Optional[models.CartItems]:
    db_cart_item = db.query(models.CartItems).filter(
        models.CartItems.id_utilisateur == user_id, 
        models.CartItems.id_product == product_id
    ).first()

    if db_cart_item:
        db.delete(db_cart_item)
        db.commit()
    return db_cart_item

# --- Fonctions CRUD pour les Produits ---

def get_products(db: Session, skip: int = 0, limit: int = 100) -> List[models.Products]:
    return db.query(models.Products).offset(skip).limit(limit).all()

def get_product(db: Session, product_id: str) -> Optional[models.Products]:
    return db.query(models.Products).filter(models.Products.id == product_id).first()

def create_product(db: Session, product: schemas.ProductCreate, user_id: str) -> models.Products:
    # Vérifier si la boutique existe
    db_boutique = db.query(models.Boutiques).filter(models.Boutiques.id == product.id_boutique).first()
    if not db_boutique:
        raise ValueError(f"La boutique avec l'ID {product.id_boutique} n'existe pas.")

    product_data = product.model_dump()
    category_id = product_data.pop('category_id', None)

    # Crée le produit. id_boutique est déjà dans product_data
    db_product = models.Products(**product_data, id_utilisateur=user_id)

    # Si une catégorie est fournie, on la récupère et on l'associe via la relation
    if category_id:
        db_category = db.query(models.Categories).filter(models.Categories.id == category_id).first()
        if db_category:
            # Le nom de la relation est 'categories'
            db_product.categories = db_category

    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: str) -> Optional[models.Products]:
    db_product = db.query(models.Products).filter(models.Products.id == product_id).first()
    if not db_product:
        return None
    
    # Supprimer les dépendances (Avis, Articles de panier)
    # Note: La suppression des 'Reviews' est incluse, mais le modèle doit exister.
    if hasattr(models, 'Reviews'):
        db.query(models.Reviews).filter(models.Reviews.id_product == product_id).delete(synchronize_session=False)
    
    db.query(models.CartItems).filter(models.CartItems.id_product == product_id).delete(synchronize_session=False)
    
    db.delete(db_product)
    db.commit()
    return db_product

# --- Fonctions CRUD pour les Boutiques ---

def get_boutique_by_name(db: Session, name: str) -> models.Boutiques | None:
    return db.query(models.Boutiques).filter(models.Boutiques.name == name).first()

def get_boutiques(db: Session, skip: int = 0, limit: int = 100) -> list[models.Boutiques]:
    return db.query(models.Boutiques).offset(skip).limit(limit).all()

def create_boutique(db: Session, boutique: schemas.BoutiqueCreate, user_id: str) -> models.Boutiques:
    db_boutique = models.Boutiques(**boutique.model_dump(), id_utilisateur=user_id)
    db.add(db_boutique)
    db.commit()
    db.refresh(db_boutique)
    return db_boutique

# --- Fonctions CRUD pour les Catégories ---

def get_categories(db: Session, skip: int = 0, limit: int = 100) -> List[models.Categories]:
    return db.query(models.Categories).offset(skip).limit(limit).all()

def get_category_by_name(db: Session, name: str) -> Optional[models.Categories]:
    return db.query(models.Categories).filter(models.Categories.name == name).first()

def create_category(db: Session, category: schemas.CategoryCreate, user_id: str) -> models.Categories:
    # Utiliser model_dump() pour les modèles Pydantic v2
    category_data = category.model_dump()
    db_category = models.Categories(**category_data, id_utilisateur=user_id)
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category