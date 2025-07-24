from typing import Optional, List
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, case
import os
import models, schemas, auth
from typing import Optional
from passlib.context import CryptContext
from fastapi import HTTPException, status, Request

# Configuration de Passlib pour le hachage des mots de passe
pwd_context = CryptContext(schemes=["bcrypt"], default="bcrypt")

# --- Fonctions CRUD pour les Utilisateurs ---

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_user_by_username(db: Session, username: str) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.username == username).first()

def authenticate_user(db: Session, username: str, password: str) -> Optional[models.User]:
    """
    Authentifie un utilisateur. Tente de trouver l'utilisateur par nom d'utilisateur, puis par email.
    Retourne l'utilisateur si l'authentification réussit, sinon None.
    """
    # Essayer de trouver l'utilisateur par nom d'utilisateur d'abord
    user = get_user_by_username(db, username=username)
    
    # Si non trouvé, essayer par email (car le frontend envoie souvent l'email comme username)
    if not user:
        user = get_user_by_email(db, email=username)

    # Si toujours pas trouvé, ou si le mot de passe est incorrect, échouer
    if not user or not auth.verify_password(password, user.hashed_password):
        return None
        
    return user

def create_user(db: Session, user: schemas.UserCreate):
    """Crée un nouvel utilisateur dans la base de données."""
    # Utiliser l'email comme nom d'utilisateur si celui-ci n'est pas fourni
    username_to_use = user.username or user.email

    # Vérifier si l'email ou le nom d'utilisateur existe déjà
    db_user_by_email = get_user_by_email(db, email=user.email)
    if db_user_by_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un utilisateur avec cet email existe déjà.",
        )
    
    db_user_by_username = get_user_by_username(db, username=username_to_use)
    if db_user_by_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce nom d'utilisateur est déjà pris.",
        )

    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(
        username=username_to_use, 
        email=user.email, 
        hashed_password=hashed_password,
        role=user.role,
        first_name=user.first_name,
        last_name=user.last_name
    )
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

def get_users(db: Session, skip: int = 0, limit: int = 100, role: Optional[str] = None):
    """Récupère une liste d'utilisateurs, avec un filtre optionnel par rôle."""
    query = db.query(models.User)
    if role:
        query = query.filter(models.User.role == role)
    return query.offset(skip).limit(limit).all()

def get_user(db: Session, user_id: int):
    """Récupère un utilisateur par son ID."""
    return db.query(models.User).filter(models.User.id == user_id).first()

def update_user_role(db: Session, user_id: int, role: str):
    """Met à jour le rôle d'un utilisateur."""
    db_user = get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if role not in ["admin", "user", "livreur"]:
        raise HTTPException(status_code=400, detail="Invalid role specified")

    db_user.role = role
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

def update_user(db: Session, user_id: int, user_update: schemas.ProfileUpdate):
    """
    Met à jour un utilisateur existant (username, email) et gère la mise à jour du mot de passe.
    """
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        return None

    update_data = user_update.model_dump(exclude_unset=True)

    # Mise à jour des champs simples (username, email)
    if 'username' in update_data:
        db_user.username = update_data['username']
    
    if 'email' in update_data:
        existing_user = get_user_by_email(db, email=update_data['email'])
        if existing_user and existing_user.id != user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cet email est déjà utilisé par un autre compte."
            )
        db_user.email = update_data['email']

    # Gestion de la mise à jour du mot de passe
    if 'new_password' in update_data and 'current_password' in update_data:
        if not auth.verify_password(update_data['current_password'], db_user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Le mot de passe actuel est incorrect."
            )
        db_user.hashed_password = auth.get_password_hash(update_data['new_password'])
    
    db.commit()
    db.refresh(db_user)
    return db_user

def get_user_orders(db: Session, user_id: int):
    """Récupère toutes les commandes pour un utilisateur donné."""
    return db.query(models.Order).filter(models.Order.user_id == user_id).all()

# --- Fonctions CRUD pour les Produits ---

def get_product(db: Session, product_id: int):
    return db.query(models.Product).options(joinedload(models.Product.category)).filter(models.Product.id == product_id).first()

def get_product_by_name(db: Session, name: str):
    return db.query(models.Product).filter(models.Product.name == name).first()

def _build_absolute_image_url(request: Request, image_url: str) -> Optional[str]:
    if not image_url:
        return None

    # Si l'URL est déjà une URL complète, la retourner telle quelle.
    if image_url.startswith("http://") or image_url.startswith("https/"):
        return image_url

    # Normaliser le chemin de l'image pour gérer les anciens et les nouveaux formats.
    # 1. Extraire le nom de fichier de base.
    clean_image_path = image_url
    if 'static/' in clean_image_path:
        clean_image_path = clean_image_path.split('static/', 1)[-1]
    elif 'images/' in clean_image_path:
        clean_image_path = clean_image_path.split('images/', 1)[-1]
    
    # 2. Reconstruire le chemin relatif correct.
    final_relative_path = f"static/images/{clean_image_path}"

    # 3. Construire l'URL absolue si l'objet request est disponible.
    if request:
        base_url = str(request.base_url).rstrip('/')
        return f"{base_url}/{final_relative_path}"
    
    # 4. En fallback, retourner le chemin relatif normalisé.
    return final_relative_path

def get_products(db: Session, skip: int = 0, limit: int = 10, category_id: int = None, search: str = None, category_name: str = None):
    """
    Récupère une liste de produits paginée et le nombre total de produits, 
    avec des filtres optionnels pour la catégorie et la recherche.
    """
    # Requête de base avec chargement anticipé (eager loading) de la catégorie pour éviter le problème N+1.
    query = db.query(models.Product).options(joinedload(models.Product.category))

    # Appliquer les filtres
    if category_id is not None:
        query = query.filter(models.Product.category_id == category_id)
    elif category_name is not None and category_name.strip():
        # Utiliser une jointure pour filtrer par le nom de la catégorie
        query = query.join(models.Category).filter(models.Category.name == category_name)

    if search is not None and search.strip():
        search_term = f"%{search.strip()}%"
        query = query.filter(
            models.Product.name.ilike(search_term) |
            models.Product.description.ilike(search_term)
        )

    # Compter le nombre total de résultats après avoir appliqué les filtres.
    total_products = query.count()

    # Appliquer l'ordre, la pagination et récupérer les résultats.
    products_from_db = query.order_by(models.Product.id.desc()).offset(skip).limit(limit).all()

    return products_from_db, total_products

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
    # Normaliser l'URL de l'image
    if product.image_url and not product.image_url.startswith(('http', 'images/')):
        product.image_url = f"images/{product.image_url}"
    elif not product.image_url and product.name:
        # Générer une URL d'image si elle n'est pas fournie
        image_filename = f"{product.name.replace(' ', '_')}.jpg"
        product.image_url = f"images/{image_filename}"

    # Vérifier si la catégorie existe
    db_category = db.query(models.Category).filter(models.Category.id == product.category_id).first()
    if not db_category:
        raise ValueError(f"Category with id {product.category_id} not found")

    db_product = models.Product(**product.dict())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product_update: schemas.ProductUpdate):
    """Met à jour un produit existant."""
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        return None

    update_data = product_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_product, key, value)

    db.commit()
    db.refresh(db_product)
    return db_product

# --- Fonctions CRUD pour les Catégories ---

def get_category(db: Session, category_id: int):
    return db.query(models.Category).filter(models.Category.id == category_id).first()

def delete_product(db: Session, product_id: int):
    # Utiliser joinedload pour charger la catégorie en même temps que le produit (Eager Loading)
    # Cela évite l'erreur DetachedInstanceError lors de la sérialisation de la réponse.
    db_product = db.query(models.Product).options(joinedload(models.Product.category)).filter(models.Product.id == product_id).first()
    if not db_product:
        # Le produit n'existe pas, on peut retourner None. La route API gérera le 404.
        return None

    try:
        # Supprimer les dépendances avant de supprimer le produit
        # 1. Supprimer les OrderItems associés
        db.query(models.OrderItem).filter(models.OrderItem.product_id == product_id).delete(synchronize_session=False)

        # 2. Supprimer les Favoris associés
        db.query(models.Favorite).filter(models.Favorite.product_id == product_id).delete(synchronize_session=False)

        # 3. Supprimer les CartItems associés
        db.query(models.CartItem).filter(models.CartItem.product_id == product_id).delete(synchronize_session=False)

        # 4. Supprimer les Avis associés
        db.query(models.Review).filter(models.Review.product_id == product_id).delete(synchronize_session=False)

        # Maintenant, on peut supprimer le produit en toute sécurité
        db.delete(db_product)
        
        db.commit()

    except Exception as e:
        db.rollback()
        # Log de l'erreur pour le débogage côté serveur
        print(f"Error during product deletion process: {e}")
        # Lever une exception HTTP pour informer le client qu'une erreur interne est survenue
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Impossible de supprimer le produit en raison d'une erreur interne."
        )

    return db_product

def get_category_by_name(db: Session, name: str):
    return db.query(models.Category).filter(models.Category.name == name).first()

def get_all_categories(db: Session):
    """Récupère toutes les catégories de la base de données."""
    return db.query(models.Category).all()

def get_categories(db: Session, skip: int = 0, limit: int = 100):
    """
    Récupère les catégories avec le nombre de produits associés à chacune.
    """
    results = (
        db.query(
            models.Category,
            func.count(models.Product.id).label("product_count")
        )
        .outerjoin(models.Product, models.Product.category_id == models.Category.id)
        .group_by(models.Category.id)
        .order_by(models.Category.name)
        .offset(skip)
        .limit(limit)
        .all()
    )

    # Mapper les résultats pour correspondre au schéma Pydantic
    categories_with_count = []
    for category, count in results:
        category_with_count = schemas.CategoryWithProductCount(
            id=category.id,
            name=category.name,
            description=category.description,
            image_url=category.image_url,
            product_count=count
        )
        categories_with_count.append(category_with_count)

    return categories_with_count

def update_order_status(db: Session, order_id: int, status: str):
    """Met à jour le statut d'une commande spécifique."""
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if db_order:
        db_order.status = status
        db.commit()
        db.refresh(db_order)
    return db_order

def get_all_orders(db: Session, skip: int = 0, limit: int = 100):
    """Récupère une liste paginée de toutes les commandes, avec les détails du propriétaire et du livreur."""
    query = db.query(models.Order).options(
        joinedload(models.Order.owner),
        joinedload(models.Order.livreur),
        joinedload(models.Order.items).joinedload(models.OrderItem.product)
    ).order_by(models.Order.created_at.desc())
    
    total_orders = query.count()
    orders = query.offset(skip).limit(limit).all()
    
    return orders, total_orders

def get_order_by_id(db: Session, order_id: int):
    """Récupère une commande par son ID avec les détails du propriétaire et du livreur."""
    return db.query(models.Order).options(
        joinedload(models.Order.owner),
        joinedload(models.Order.livreur)
    ).filter(models.Order.id == order_id).first()

def update_order_by_admin(db: Session, order_id: int, order_update: schemas.OrderUpdateByAdmin):
    """Met à jour une commande par un admin (assignation livreur, N° de suivi, statut)."""
    db_order = get_order_by_id(db, order_id=order_id)
    if not db_order:
        return None

    update_data = order_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_order, key, value)
    
    db.commit()
    db.refresh(db_order)
    return db_order

def get_orders_for_livreur(db: Session, livreur_id: int):
    """Récupère toutes les commandes assignées à un livreur spécifique."""
    return db.query(models.Order).filter(models.Order.livreur_id == livreur_id).order_by(models.Order.created_at.desc()).all()

def update_order_status_by_livreur(db: Session, order_id: int, livreur_id: int, new_status: str):
    """Permet à un livreur de mettre à jour le statut d'une de ses commandes."""
    db_order = db.query(models.Order).filter(
        models.Order.id == order_id,
        models.Order.livreur_id == livreur_id
    ).first()

    if not db_order:
        return None # Soit la commande n'existe pas, soit elle n'appartient pas à ce livreur

    db_order.status = new_status
    db.commit()
    db.refresh(db_order)
    return db_order

def create_order(db: Session, order: schemas.OrderCreate, user_id: int):
    # Calculer le montant total des articles
    total_items_amount = 0
    for item_data in order.items:
        product = get_product(db, item_data.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product with id {item_data.product_id} not found")
        total_items_amount += product.price * item_data.quantity

    # Ajouter le coût de la livraison au montant total
    total_amount = total_items_amount + order.shipping_cost

    # Créer l'objet Order
    db_order = models.Order(
        user_id=user_id, 
        total_amount=total_amount,
        shipping_address=order.shipping_address,
        shipping_method=order.shipping_method,
        shipping_cost=order.shipping_cost
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)

    # Créer les objets OrderItem associés
    for item_data in order.items:
        db_item = models.OrderItem(
            order_id=db_order.id,
            product_id=item_data.product_id,
            quantity=item_data.quantity,
            price=get_product(db, item_data.product_id).price
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_order)

    return db_order

def get_orders_by_user(db: Session, user_id: int):
    """Récupère toutes les commandes d'un utilisateur, triées par date de création."""
    return db.query(models.Order).filter(models.Order.user_id == user_id).order_by(models.Order.created_at.desc()).all()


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

# ==============================================================================
# FONCTIONS CRUD POUR LES FAVORIS
# ==============================================================================

def get_favorite(db: Session, user_id: int, product_id: int):
    """Vérifie si un produit est déjà dans les favoris d'un utilisateur."""
    return db.query(models.Favorite).filter(
        models.Favorite.user_id == user_id,
        models.Favorite.product_id == product_id
    ).first()

def add_favorite(db: Session, user_id: int, product_id: int):
    """Ajoute un produit aux favoris d'un utilisateur."""
    # Vérifier si le favori existe déjà pour éviter les doublons
    db_favorite_exists = get_favorite(db, user_id, product_id)
    if db_favorite_exists:
        return db_favorite_exists # Retourner le favori existant

    db_favorite = models.Favorite(user_id=user_id, product_id=product_id)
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

def get_user_favorites(db: Session, user_id: int):
    """Récupère tous les produits favoris d'un utilisateur."""
    return db.query(models.Product).join(models.Favorite).filter(models.Favorite.user_id == user_id).all()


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
