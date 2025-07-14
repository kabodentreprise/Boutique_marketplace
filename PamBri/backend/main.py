from datetime import timedelta
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request, status
from fastapi.responses import RedirectResponse
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import crud, models, schemas, auth
from database import SessionLocal, engine
from auth import get_current_active_user, get_current_admin_user
from schemas import UserRoleUpdate, UserActiveStatusUpdate

# Crée les tables dans la base de données
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="PamBri API")

# ==============================================================================
# MIDDLEWARE CONFIGURATION
# ==============================================================================

# Configuration CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    # Ajoutez ici d'autres origines si nécessaire (ex: votre URL de production)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Autorise toutes les méthodes (GET, POST, etc.)
    allow_headers=["*"],  # Autorise tous les en-têtes
)

# --- Servir les fichiers statiques (images) ---
app.mount("/static", StaticFiles(directory="static"), name="static")

# ==============================================================================
# API ROUTER & DATABASE DEPENDENCY
# ==============================================================================

api_router = APIRouter(prefix="/api")

# --- Dépendance pour la session de base de données ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Seeding de la base de données (pour la démo) ---
@app.on_event("startup")
def startup_event():
    db = SessionLocal()

    # --- Seed Admin User ---
    admin_email = "admin@pambri.com"
    admin_password = "admin123"
    
    # Vérifier si l'utilisateur admin existe déjà
    db_user = crud.get_user_by_email(db, email=admin_email)
    if not db_user:
        # Créer l'utilisateur admin s'il n'existe pas
        hashed_password = auth.get_password_hash(admin_password)
        admin_user = models.User(
            email=admin_email,
            hashed_password=hashed_password,
            is_admin=True,
            is_active=True
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        print(f"Utilisateur admin '{admin_email}' créé avec succès.")
    elif not db_user.is_admin:
        # Si l'utilisateur existe mais n'est pas admin, le promouvoir
        db_user.is_admin = True
        db.commit()
        db.refresh(db_user)
        print(f"L'utilisateur '{admin_email}' a été promu administrateur.")
    # Vérifier si les catégories existent déjà
    if crud.get_categories(db, limit=1):
        db.close()
        return
    
    # Créer des catégories
    cat1 = crud.create_category(db, schemas.CategoryCreate(name='Électronique', description='Gadgets et appareils électroniques.'))
    cat2 = crud.create_category(db, schemas.CategoryCreate(name='Vêtements', description='Vêtements pour hommes, femmes et enfants.'))
    cat3 = crud.create_category(db, schemas.CategoryCreate(name='Maison & Cuisine', description='Articles pour la maison et la cuisine.'))

    # Créer des produits
    crud.create_product(db, schemas.ProductCreate(name='Smartphone XYZ', description='Un smartphone dernier cri avec un excellent appareil photo.', price=599.99, quantity=50, category_id=cat1.id, image_url='https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&h=200&fit=crop'))
    crud.create_product(db, schemas.ProductCreate(name='T-shirt en coton', description='T-shirt confortable 100% coton.', price=19.99, quantity=200, category_id=cat2.id, image_url='https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=200&fit=crop'))
    crud.create_product(db, schemas.ProductCreate(name='Machine à café', description='Machine à café expresso automatique.', price=129.50, quantity=30, category_id=cat3.id, image_url='https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=200&fit=crop'))
    crud.create_product(db, schemas.ProductCreate(name='Casque', description='AZER', price=123.00, quantity=15, category_id=cat1.id, image_url='https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop'))
    crud.create_product(db, schemas.ProductCreate(name='Braséro', description='ERTYUIO', price=456789.00, quantity=3, category_id=cat3.id, image_url='https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=300&h=200&fit=crop'))
    db.close()

# --- Routes de l'API ---

@app.get("/")
def read_root():
    return {"message": "Bienvenue sur l'API de PamBri"}

@api_router.get("/test")
def test_route():
    return {"message": "Test route is working!"}

@api_router.get("/products/")
def read_products(page: int = 1, page_size: int = 8, category_id: int = None, search: str = None, category_name: str = None, db: Session = Depends(get_db)):
    skip = (page - 1) * page_size
    products_from_db = crud.get_products(db, skip=skip, limit=page_size, category_id=category_id, search=search, category_name=category_name)
    total = crud.get_products_count(db, category_id=category_id, search=search, category_name=category_name)
    total_pages = (total + page_size - 1) // page_size

    # Manually construct the product list to ensure all fields are present
    products_list = []
    for p in products_from_db:
        product_dict = {
            "id": p.id,
            "name": p.name,
            "description": p.description,
            "price": p.price,
            "quantity": p.quantity,
            "image_url": p.image_url,
            "category": {
                "id": p.category.id,
                "name": p.category.name
            } if p.category else None
        }
        products_list.append(product_dict)

    return {
        "products": products_list,
        "pagination": {
            "current_page": page,
            "total_pages": total_pages,
            "total_items": total,
                        "items_per_page": page_size,
            "has_next": page < total_pages,
            "has_prev": page > 1
        }
    }


@api_router.post("/products/", response_model=schemas.Product, status_code=201)
def create_new_product(
    product: schemas.ProductCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Create a new product. Admin access required.
    """
    try:
        return crud.create_product(db=db, product=product)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@api_router.get("/products/{product_id}", response_model=schemas.Product)
def read_product(product_id: int, db: Session = Depends(get_db)):
    """
    Get a single product by its ID.
    """
    db_product = crud.get_product(db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product


@api_router.put("/products/{product_id}", response_model=schemas.Product)
def update_existing_product(
    product_id: int,
    product_update: schemas.ProductCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Update an existing product. Admin access required.
    """
    db_product = crud.update_product(db=db, product_id=product_id, product_update=product_update)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product


# --- Routes pour le Panier (Cart) ---

@api_router.get("/cart/", response_model=schemas.Cart)
def get_user_cart(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Récupère le panier de l'utilisateur actuellement connecté."""
    cart_items = crud.get_cart_items_by_user(db, user_id=current_user.id)
    return {"items": cart_items}


@api_router.post("/cart/sync", response_model=schemas.Cart)
def sync_user_cart_endpoint(
    cart_data: schemas.CartSync,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Synchronise le panier de l'utilisateur avec la base de données."""
    updated_cart_items = crud.sync_user_cart(db, user_id=current_user.id, cart_items_data=cart_data.items)
    return {"items": updated_cart_items}


# --- Routes pour l'Authentification et les Utilisateurs ---

@api_router.delete("/products/{product_id}", response_model=schemas.Product)
def delete_existing_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Delete a product. Admin access required.
    """
    db_product = crud.delete_product(db=db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product

@api_router.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = crud.get_user_by_email(db, email=form_data.username)
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.post("/users/register", response_model=schemas.User)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_user(db=db, user=user)

@api_router.get("/users/me", response_model=schemas.User)
def read_users_me(current_user: models.User = Depends(get_current_active_user)):
    """
    Get current user's profile.
    """
    return current_user

@api_router.get("/orders/me", response_model=List[schemas.Order])
def read_user_orders(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """
    Get all orders for the current user.
    """
    return crud.get_orders_by_user(db=db, user_id=current_user.id)

@api_router.get("/categories/", response_model=List[schemas.Category])
def read_categories(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    categories = crud.get_categories(db, skip=skip, limit=limit)
    return categories

@api_router.post("/categories/", response_model=schemas.Category, status_code=201)
def create_new_category(
    category: schemas.CategoryCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Create a new category. Admin access required.
    """
    return crud.create_category(db=db, category=category)

@api_router.get("/categories/{category_id}", response_model=schemas.Category)
def read_category(category_id: int, db: Session = Depends(get_db)):
    """
    Get a single category by its ID.
    """
    db_category = crud.get_category(db, category_id=category_id)
    if db_category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return db_category

@api_router.put("/categories/{category_id}", response_model=schemas.Category)
def update_existing_category(
    category_id: int,
    category_update: schemas.CategoryCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Update an existing category. Admin access required.
    """
    db_category = crud.update_category(db=db, category_id=category_id, category_update=category_update)
    if db_category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return db_category

@api_router.delete("/categories/{category_id}", response_model=schemas.Category)
def delete_existing_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Delete a category. Admin access required.
    """
    db_category = crud.delete_category(db=db, category_id=category_id)
    if db_category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return db_category

# ==============================================================================
# ENDPOINT POUR LES STATISTIQUES (ADMIN)
# ==============================================================================

@api_router.get("/stats/", response_model=schemas.Stats, tags=["Admin"])
def read_stats(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_admin_user)):
    """
    Récupère les statistiques globales pour le tableau de bord de l'administrateur.
    Nécessite des privilèges d'administrateur.
    """
    stats_data = crud.get_stats(db=db)
    return stats_data


# ==============================================================================
# ADMIN ROUTES
# ==============================================================================

# --- User Management ---

@api_router.get("/admin/users", response_model=List[schemas.User], tags=["Admin"])
def read_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Retrieve all users. Admin access required.
    """
    users = crud.get_users(db, skip=skip, limit=limit)
    return users

@api_router.put("/admin/users/{user_id}/role", response_model=schemas.User, tags=["Admin"])
def update_user_role_admin(
    user_id: int,
    role_update: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Update a user's role. Admin access required.
    """
    if current_user.id == user_id and not role_update.is_admin:
        raise HTTPException(
            status_code=400,
            detail="Admins cannot remove their own admin rights."
        )
    
    db_user = crud.update_user_role(db=db, user_id=user_id, is_admin=role_update.is_admin)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@api_router.delete("/admin/users/{user_id}", response_model=schemas.User, tags=["Admin"])
def delete_user_admin(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Delete a user. Admin access required.
    """
    if current_user.id == user_id:
        raise HTTPException(
            status_code=400,
            detail="Admins cannot delete their own account."
        )

    db_user = crud.delete_user(db=db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@api_router.put("/admin/users/{user_id}/status", response_model=schemas.User, tags=["Admin"])
def update_user_status_admin(
    user_id: int,
    status_update: schemas.UserActiveStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """
    Update a user's active status. Admin access required.
    """
    if current_user.id == user_id:
        raise HTTPException(
            status_code=400,
            detail="Admins cannot deactivate their own account."
        )

    db_user = crud.update_user_active_status(db=db, user_id=user_id, is_active=status_update.is_active)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

# --- Order Management ---

@api_router.get("/admin/orders/", response_model=List[schemas.Order], tags=["Admin"])
def get_all_orders_admin(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    """Retrieve all orders. Admin access required."""
    orders = crud.get_all_orders(db)
    return orders

@api_router.get("/payment/callback")
async def payment_callback(request: Request, db: Session = Depends(get_db)):
    transaction_id = request.query_params.get('id')
    transaction_status = request.query_params.get('status')
    order_id = request.query_params.get('order_id')

    print(f"--- Paiement Callback Reçu pour Commande ID: {order_id} ---")
    print(f"ID de la Transaction Fedapay: {transaction_id}")
    print(f"Statut: {transaction_status}")

    if order_id:
        # NOTE POUR LA PRODUCTION:
        # Ici, vous devriez utiliser votre CLÉ SECRÈTE et l'ID de la transaction
        # pour vérifier l'authenticité de la transaction auprès de l'API Fedapay
        # avant de faire confiance au statut et de valider la commande.
        
        order = db.query(models.Order).filter(models.Order.id == int(order_id)).first()
        if order:
            if transaction_status == 'approved':
                order.status = 'completed'
                print(f"Statut de la commande {order_id} mis à jour à 'completed'")

                # --- Déduction des stocks ---
                for item in order.items:
                    product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
                    if product:
                        if product.quantity >= item.quantity:
                            product.quantity -= item.quantity
                            print(f"Stock du produit '{product.name}' (ID: {product.id}) déduit de {item.quantity}. Nouveau stock: {product.quantity}")
                        else:
                            # Gérer le cas peu probable où le stock est insuffisant
                            print(f"ALERTE STOCK: Stock insuffisant pour le produit '{product.name}' (ID: {product.id}). Requis: {item.quantity}, Disponible: {product.quantity}")
                            # Vous pourriez vouloir mettre la commande en attente ou notifier un admin ici
                            order.status = 'pending_stock_issue' # Statut personnalisé
                    else:
                        print(f"ERREUR: Produit ID {item.product_id} de la commande non trouvé.")
            else:
                order.status = 'failed'
                print(f"Statut de la commande {order_id} mis à jour à 'failed'")
            
            db.commit()
        else:
            print(f"ERREUR: Commande ID {order_id} non trouvée.")

    print(f"----------------------------------------------------")
    
    # Rediriger l'utilisateur vers une page de confirmation sur le frontend
    # Le port 5173 est le port par défaut de Vite pour React
    frontend_url = f"http://localhost:5173/order-confirmation?status={transaction_status}&order_id={order_id}"
    return RedirectResponse(url=frontend_url)

@api_router.get("/users/me", response_model=schemas.User)
async def read_users_me(current_user: models.User = Depends(auth.get_current_active_user)):
    """Fetch the current logged-in user."""
    return current_user


@api_router.post("/users/me/change-password", response_model=dict)
async def change_current_user_password(
    password_data: schemas.UserPasswordChange,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """
    Change the current user's password.
    """
    # Vérifier si le mot de passe actuel est correct
    if not auth.verify_password(password_data.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le mot de passe actuel est incorrect.",
        )

    # Vérifier la longueur du nouveau mot de passe
    if len(password_data.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le nouveau mot de passe doit contenir au moins 6 caractères.",
        )

    # Mettre à jour le mot de passe dans la base de données
    crud.update_user_password(db=db, user=current_user, new_password=password_data.new_password)
    
    return {"message": "Votre mot de passe a été mis à jour avec succès."}


@api_router.get("/orders/me", response_model=List[schemas.Order])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Récupère l'historique des commandes pour l'utilisateur actuellement connecté."""
    return crud.get_user_orders(db, user_id=current_user.id)

# Inclure le routeur de l'API dans l'application principale pour activer toutes les routes
# --- Redirections pour la compatibilité ascendante ---
@app.get("/categories/{path:path}")
def redirect_categories(path: str):
    return RedirectResponse(url=f"/api/categories/{path}", status_code=status.HTTP_308_PERMANENT_REDIRECT)

app.include_router(api_router)


@app.post("/api/orders/{order_id}/confirm_payment", response_model=schemas.Order)
def confirm_payment(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Confirme le paiement d'une commande et met à jour son statut."""
    # Ici, il faudrait idéalement vérifier la transaction avec Fedapay
    # Pour l'instant, nous faisons confiance à l'appel et mettons à jour le statut
    updated_order = crud.update_order_status(db, order_id=order_id, status="payée")
    if not updated_order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    # On vérifie que la commande appartient bien à l'utilisateur
    if updated_order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Non autorisé à accéder à cette commande")

    return updated_order


@app.post("/api/orders/", response_model=schemas.Order)
def create_new_order(
    order: schemas.OrderCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    try:
        return crud.create_order(db=db, order=order, user_id=current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# --- Routes pour les Favoris (Favorites) ---

@api_router.get("/me/favorites/", response_model=List[schemas.Favorite], tags=["Favorites"])
def get_my_favorites_me(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_active_user)):
    """Récupère la liste des favoris pour l'utilisateur actuellement connecté (alias pour /favorites/)."""
    return crud.get_user_favorites(db, user_id=current_user.id)


@api_router.get("/favorites/", response_model=List[schemas.Favorite], tags=["Favorites"])
def get_my_favorites(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Récupère la liste des favoris pour l'utilisateur actuellement connecté."""
    return crud.get_user_favorites(db, user_id=current_user.id)

@app.post("/api/favorites/", response_model=schemas.Favorite)
def add_product_to_favorites(
    favorite: schemas.FavoriteCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Ajoute un produit aux favoris de l'utilisateur."""
    # Vérifier que le produit existe
    db_product = crud.get_product(db, product_id=favorite.product_id)
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return crud.add_favorite(db=db, favorite=favorite, user_id=current_user.id)

@app.delete("/api/favorites/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_product_from_favorites(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Supprime un produit des favoris de l'utilisateur."""
    db_favorite = crud.remove_favorite(db=db, user_id=current_user.id, product_id=product_id)
    if db_favorite is None:
        # On ne lève pas d'erreur si le favori n'existe pas, l'opération est idempotente
        pass
    return

@app.get("/api/products/popular/")
def get_popular_products_endpoint(db: Session = Depends(get_db)):
    """Récupère les produits les plus populaires."""
    popular_products_with_count = crud.get_popular_products(db, limit=5)
    # Extraire uniquement les objets produits pour la réponse
    popular_products = [product for product, count in popular_products_with_count]
    return popular_products


# --- Routes pour les Avis (Reviews) ---

@app.post("/api/reviews/", response_model=schemas.Review, status_code=status.HTTP_201_CREATED)
def create_product_review(
    review: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """
    Permet à un utilisateur connecté de laisser un avis sur un produit.
    """
    return crud.create_review(db=db, review=review, user_id=current_user.id)

@app.get("/api/products/{product_id}/reviews/", response_model=List[schemas.Review])
def get_product_reviews(
    product_id: int,
    db: Session = Depends(get_db)
):
    """
    Récupère tous les avis pour un produit spécifique.
    """
    reviews = crud.get_reviews_by_product(db, product_id=product_id)
    return reviews
