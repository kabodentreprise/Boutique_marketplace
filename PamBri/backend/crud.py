from typing import Optional, List
from sqlalchemy.orm import joinedload
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func

import models, schemas, auth

# --- Fonctions CRUD pour les Utilisateurs ---

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = auth.get_password_hash(user.password)
    # On ne passe pas full_name car il n'est pas dans le modèle de la base de données User
    db_user = models.User(email=user.email, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user_password(db: Session, user: models.User, new_password: str):
    """Met à jour le mot de passe d'un utilisateur."""
    hashed_password = auth.get_password_hash(new_password)
    user.hashed_password = hashed_password
    db.commit()
    db.refresh(user)
    return user

def get_users(db: Session, skip: int = 0, limit: int = 100):
    """Récupère une liste de tous les utilisateurs."""
    return db.query(models.User).offset(skip).limit(limit).all()

def get_user(db: Session, user_id: int):
    """Récupère un utilisateur par son ID."""
    return db.query(models.User).filter(models.User.id == user_id).first()

def update_user_role(db: Session, user_id: int, is_admin: bool):
    """Met à jour le rôle d'un utilisateur."""
    db_user = get_user(db, user_id)
    if db_user:
        db_user.is_admin = is_admin
        db.commit()
        db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: int):
    """Supprime un utilisateur."""
    db_user = get_user(db, user_id)
    if db_user:
        db.delete(db_user)
        db.commit()
    return db_user

def update_user_active_status(db: Session, user_id: int, is_active: bool):
    """Met à jour le statut d'activité d'un utilisateur."""
    db_user = get_user(db, user_id)
    if db_user:
        db_user.is_active = is_active
        db.commit()
        db.refresh(db_user)
    return db_user

# --- Fonctions CRUD pour les Produits ---

def get_product(db: Session, product_id: int):
    return db.query(models.Product).options(joinedload(models.Product.category)).filter(models.Product.id == product_id).first()

def get_products(db: Session, skip: int = 0, limit: int = 100, category_id: Optional[int] = None, search: Optional[str] = None, category_name: Optional[str] = None):
    """
    Récupère une liste de produits.
    Filtre les produits pour ne retourner que ceux qui ont une catégorie valide.
    Supporte la recherche par nom et description.
    """
    # Utilise join pour s'assurer que seuls les produits avec une catégorie sont retournés (INNER JOIN)
    # Utilise joinedload pour charger la catégorie en même temps et éviter les requêtes N+1
    query = db.query(models.Product).join(models.Product.category).options(joinedload(models.Product.category))
    
    if category_id is not None:
        query = query.filter(models.Product.category_id == category_id)
    elif category_name is not None and category_name.strip():
        query = query.filter(models.Category.name == category_name)

    if search is not None and search.strip():
        search_term = f"%{search.strip()}%"
        query = query.filter(
            models.Product.name.ilike(search_term) |
            models.Product.description.ilike(search_term)
        )
        
    return query.offset(skip).limit(limit).all()

def get_products_count(db: Session, category_id: Optional[int] = None, search: Optional[str] = None, category_name: Optional[str] = None):
    """
    Récupère le nombre total de produits.
    Supporte la recherche par nom et description.
    """
    query = db.query(models.Product).join(models.Product.category)

    if category_id is not None:
        query = query.filter(models.Product.category_id == category_id)
    elif category_name is not None and category_name.strip():
        query = query.filter(models.Category.name == category_name)

    if search is not None and search.strip():
        search_term = f"%{search.strip()}%"
        query = query.filter(
            models.Product.name.ilike(search_term) |
            models.Product.description.ilike(search_term)
        )
        
    return query.count()

def create_product(db: Session, product: schemas.ProductCreate):
    # Vérifier que la catégorie existe avant de créer le produit
    category = get_category(db, product.category_id)
    if not category:
        raise ValueError(f"Category with id {product.category_id} does not exist")
    
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    
    # Recharger le produit avec sa catégorie pour s'assurer que la réponse est complète
    # C'est crucial pour que le `response_model` de FastAPI fonctionne.
    return db.query(models.Product).options(joinedload(models.Product.category)).filter(models.Product.id == db_product.id).first()

def update_product(db: Session, product_id: int, product_update: schemas.ProductCreate):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    
    update_data = product_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_product, key, value)
    
    db.commit()
    db.refresh(db_product)
    
    # Recharger le produit avec sa catégorie pour s'assurer que la réponse est complète
    return db.query(models.Product).options(joinedload(models.Product.category)).filter(models.Product.id == db_product.id).first()

def delete_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    
    db.delete(db_product)
    db.commit()
    return db_product

# --- Fonctions CRUD pour les Catégories ---

def get_category(db: Session, category_id: int):
    return db.query(models.Category).filter(models.Category.id == category_id).first()

def get_categories(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Category).offset(skip).limit(limit).all()

def update_order_status(db: Session, order_id: int, status: str):
    """Met à jour le statut d'une commande spécifique."""
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if db_order:
        db_order.status = status
        db.commit()
        db.refresh(db_order)
    return db_order

def get_all_orders(db: Session):
    """Récupère toutes les commandes, triées par date de création. Pour admin."""
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()

def get_user_orders(db: Session, user_id: int):
    """Récupère toutes les commandes d'un utilisateur spécifique, triées par date de création."""
    return db.query(models.Order).filter(models.Order.user_id == user_id).order_by(models.Order.created_at.desc()).all()

def create_order(db: Session, order: schemas.OrderCreate, user_id: int):
    total_amount = 0
    order_items_to_create = []

    # Calculer le montant total et préparer les articles de la commande
    for item_data in order.items:
        product = get_product(db, item_data.product_id)
        if not product or product.quantity < item_data.quantity:
            # Gérer le cas où le produit n'existe pas ou le stock est insuffisant
            raise ValueError(f"Produit ID {item_data.product_id} non disponible en quantité suffisante.")
        
        total_amount += product.price * item_data.quantity
        order_items_to_create.append(
            models.OrderItem(
                product_id=item_data.product_id,
                quantity=item_data.quantity,
                price_at_purchase=product.price
            )
        )
        # Décrémenter le stock
        product.quantity -= item_data.quantity

    # Créer l'objet commande
    db_order = models.Order(
        user_id=user_id,
        total_amount=total_amount,
        shipping_address=order.shipping_address,
        items=order_items_to_create
    )

    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order

def create_category(db: Session, category: schemas.CategoryCreate):
    db_category = models.Category(**category.model_dump())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category

def update_category(db: Session, category_id: int, category_update: schemas.CategoryCreate):
    db_category = get_category(db, category_id)
    if not db_category:
        return None
    
    update_data = category_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_category, key, value)
    
    db.commit()
    db.refresh(db_category)
    return db_category

def delete_category(db: Session, category_id: int):
    db_category = get_category(db, category_id)
    if not db_category:
        return None
    
    db.delete(db_category)
    db.commit()
    return db_category

# --- Fonctions CRUD pour les Statistiques (Admin) ---

def get_stats(db: Session):
    """Récupère les statistiques globales pour le tableau de bord admin."""
    total_users = db.query(func.count(models.User.id)).scalar()
    total_products = db.query(func.count(models.Product.id)).scalar()
    total_orders = db.query(func.count(models.Order.id)).scalar()
    total_revenue = db.query(func.sum(models.Order.total_amount)).filter(models.Order.status == 'completed').scalar()

    return {
        "total_users": total_users or 0,
        "total_products": total_products or 0,
        "total_orders": total_orders or 0,
        "total_revenue": total_revenue or 0.0
    }

# --- Fonctions CRUD pour le Panier (Cart) ---

def get_cart_items_by_user(db: Session, user_id: int):
    """Récupère tous les articles du panier pour un utilisateur donné."""
    return db.query(models.CartItem).filter(models.CartItem.user_id == user_id).all()

def sync_user_cart(db: Session, user_id: int, cart_items_data: List[schemas.CartItemSync]):
    """
    Synchronise le panier de l'utilisateur dans la base de données avec les données du client.
    """
    # Étape 1: Récupérer le panier actuel de l'utilisateur depuis la BDD
    db_cart_items = db.query(models.CartItem).filter(models.CartItem.user_id == user_id).all()
    db_cart_map = {item.product_id: item for item in db_cart_items}

    # Étape 2: Créer une map du panier envoyé par le client
    client_cart_map = {item.id: item for item in cart_items_data}

    # Étape 3: Parcourir le panier du client pour ajouter ou mettre à jour
    for product_id, client_item in client_cart_map.items():
        db_item = db_cart_map.get(product_id)
        
        if db_item:
            # L'article existe déjà, mettre à jour la quantité si elle a changé
            if db_item.quantity != client_item.quantity:
                db_item.quantity = client_item.quantity
        else:
            # L'article n'existe pas, le créer
            new_item = models.CartItem(
                user_id=user_id,
                product_id=product_id,
                quantity=client_item.quantity
            )
            db.add(new_item)

    # Étape 4: Parcourir le panier de la BDD pour supprimer les articles absents du panier client
    for product_id, db_item in db_cart_map.items():
        if product_id not in client_cart_map:
            db.delete(db_item)

    # Étape 5: Appliquer toutes les modifications
    db.commit()

    # Retourner le panier mis à jour
    return get_cart_items_by_user(db, user_id)


# --- Fonctions CRUD pour les Avis (Reviews) ---

def create_review(db: Session, review: schemas.ReviewCreate, user_id: int):
    """Crée un nouvel avis pour un produit."""
    db_review = models.Review(**review.model_dump(), user_id=user_id)
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    return db_review

def get_reviews_by_product(db: Session, product_id: int, skip: int = 0, limit: int = 100):
    """Récupère les avis pour un produit spécifique avec les informations de l'utilisateur."""
    return db.query(models.Review).options(joinedload(models.Review.user)).filter(models.Review.product_id == product_id).offset(skip).limit(limit).all()

# --- Fonctions CRUD pour les Favoris (Favorites) ---

def get_favorite(db: Session, user_id: int, product_id: int):
    """Vérifie si un produit est déjà dans les favoris d'un utilisateur."""
    return db.query(models.Favorite).filter(
        models.Favorite.user_id == user_id,
        models.Favorite.product_id == product_id
    ).first()

def add_favorite(db: Session, favorite: schemas.FavoriteCreate, user_id: int):
    """Ajoute un produit aux favoris d'un utilisateur."""
    # Vérifier si le favori existe déjà pour éviter les doublons
    db_favorite_exists = get_favorite(db, user_id, favorite.product_id)
    if db_favorite_exists:
        return db_favorite_exists # Retourner le favori existant

    db_favorite = models.Favorite(user_id=user_id, product_id=favorite.product_id)
    db.add(db_favorite)
    db.commit()
    db.refresh(db_favorite)
    return db_favorite

def remove_favorite(db: Session, user_id: int, product_id: int):
    """Supprime un produit des favoris d'un utilisateur."""
    db_favorite = get_favorite(db, user_id, product_id)
    if db_favorite:
        db.delete(db_favorite)
        db.commit()
    return db_favorite

def get_popular_products(db: Session, limit: int = 5):
    """Récupère les produits les plus populaires en fonction du nombre de favoris."""
    return (
        db.query(
            models.Product, 
            func.count(models.Favorite.id).label('favorites_count')
        )
        .join(models.Favorite, models.Product.id == models.Favorite.product_id)
        .group_by(models.Product.id)
        .order_by(func.count(models.Favorite.id).desc())
        .limit(limit)
        .all()
    )

def get_all_favorites(db: Session):
    """[Admin] Récupère tous les favoris de la base de données avec les détails de l'utilisateur et du produit."""
    return db.query(models.Favorite).options(
        joinedload(models.Favorite.user),
        joinedload(models.Favorite.product).joinedload(models.Product.category)
    ).order_by(models.Favorite.created_at.desc()).all()

def get_user_favorites(db: Session, user_id: int):
    """Récupère tous les favoris d'un utilisateur."""
    return db.query(models.Favorite).options(joinedload(models.Favorite.product)).filter(models.Favorite.user_id == user_id).all()

def get_orders(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Order).offset(skip).limit(limit).all()

def get_orders_by_user(db: Session, user_id: int):
    return db.query(models.Order).filter(models.Order.user_id == user_id).all()
