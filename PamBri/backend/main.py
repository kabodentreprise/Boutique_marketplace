import os
from datetime import timedelta, datetime, timezone
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request, Response, status, BackgroundTasks
from fastapi.responses import RedirectResponse, JSONResponse
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi_mail import ConnectionConfig, FastMail, MessageSchema
from dotenv import load_dotenv
from pydantic import BaseModel

import crud, models, schemas, auth
from .database import SessionLocal, engine

# Créer les tables de la base de données si elles n'existent pas
models.Base.metadata.create_all(bind=engine)

from auth import get_current_active_user, get_current_admin_user, get_current_livreur_user
from schemas import UserRoleUpdate, UserActiveStatusUpdate, ContactForm
from fastapi.staticfiles import StaticFiles
import traceback

# Synchronisation de la base de données au démarrage
# ATTENTION : Ceci supprime toutes les données existantes et recrée les tables.
# C'est utile en développement pour appliquer les changements de modèles.
# models.Base.metadata.drop_all(bind=engine)
# models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Pam & Bri API",
    description="API pour la boutique en ligne Pam & Bri",
    version="1.0.0"
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Imprimer la trace complète de l'erreur dans la console du serveur
    print("--- GLOBAL EXCEPTION HANDLER CAUGHT AN ERROR ---")
    traceback.print_exc()
    print("-------------------------------------------------")
    # Retourner une réponse JSON standardisée
    return JSONResponse(
        status_code=500,
        content={"message": "An internal server error occurred.", "detail": str(exc)},
    )

# 1. Middleware CORS (DOIT ÊTRE LE PREMIER)
# ==========================================
print("--- Initialisation du Middleware CORS ---")
# Configuration pour autoriser toutes les origines (plus flexible pour le développement)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174", # Ajout pour le port du frontend Vite
    "http://127.0.0.1:5174",  # Ajout pour le port du frontend Vite
    "http://localhost",
    "http://127.0.0.1"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Autorise toutes les méthodes (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Autorise tous les en-têtes
)

# 2. Middleware de Logging (déclaré comme fonction, ajouté après CORS)
# ===================================================================
async def log_requests(request: Request, call_next):
    print(f"Requête reçue: {request.method} {request.url}")
    try:
        response = await call_next(request)
        # Ajout des headers pour vérifier qu'ils sont bien là
        for header, value in response.headers.items():
            print(f"  Header Réponse: {header}: {value}")
        print(f"Réponse envoyée: {response.status_code}")
        return response
    except Exception as e:
        print(f"Erreur durant le traitement de la requête: {e}")
        return JSONResponse(
            status_code=500, 
            content={"message": f"Internal Server Error: {e}"}
        )

# Ajout du middleware de logging APRES le middleware CORS
# app.add_middleware(BaseHTTPMiddleware, dispatch=log_requests)

# --- Connexion à la base de données ---
api_router = APIRouter(prefix="/api")

# --- Dépendance pour la session de base de données ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Servir les fichiers statiques (après le CORS et avant les routes) ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# ==============================================================================
# SEEDING DE LA BASE DE DONNÉES
# ==============================================================================

@app.on_event("startup")
def startup_event():
    # Créer les tables si elles n'existent pas
    print("Vérification et création des tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables prêtes.")
    db = SessionLocal()
    try:
        # --- Purge pour un redémarrage propre (désactivée pour la persistance) ---
        # db.query(models.Products).delete(synchronize_session=False)
        # db.query(models.Category).delete(synchronize_session=False)
        # db.query(models.Utilisateur).filter(models.Utilisateur.role != 'admin').delete(synchronize_session=False)

        # --- Script de réparation unique pour les images manquantes ---
        products_to_fix = db.query(models.Products).filter(models.Products.image_url == None).all()
        if products_to_fix:
            print(f"--- Réparation de {len(products_to_fix)} produits sans URL d'image ---")
            for product in products_to_fix:
                if product.name:
                    image_filename = f"{product.name.replace(' ', '_')}.jpg"
                    product.image_url = f"images/{image_filename}"
                    print(f"  - Correction de '{product.name}': nouvelle URL -> {product.image_url}")
            db.commit()
            print("--- Réparation terminée ---")

        admin_username = "admin"
        admin_email = os.getenv("ADMIN_EMAIL", "admin@pambri.com")
        admin_password = os.getenv("ADMIN_PASSWORD", "Pamela123")

        db_user = crud.get_user_by_username(db, username=admin_username)

        if not db_user:
            # Si l'utilisateur n'existe pas, on le crée
            user_in = schemas.UserCreate(
                email=admin_email,
                password=admin_password,
                username=admin_username,
                nom='Admin',
                prenoms='Super'
            )
            db_user = crud.create_user(db=db, user=user_in, role='admin')
        elif db_user.role != "admin":
            # Si l'utilisateur existe mais n'est pas admin, on le promeut
            db_user.role = "admin"
            db.commit()
            db.refresh(db_user)

        # --- Seed Boutique --- 
        default_boutique_name = "Boutique Principale"
        db_boutique = crud.get_boutique_by_name(db, name=default_boutique_name)
        if not db_boutique:
            boutique_schema = schemas.BoutiqueCreate(name=default_boutique_name)
            db_boutique = crud.create_boutique(db, boutique=boutique_schema, user_id=db_user.id)

        # --- Seed Categories ---
        categories_to_create = [
            {'name': 'Électronique', 'description': 'Gadgets et appareils électroniques.'},
            {'name': 'Vêtements', 'description': 'Vêtements pour hommes, femmes et enfants.'},
            {'name': 'Maison', 'description': 'Articles pour la maison et la décoration.'},
            {'name': 'Beauté', 'description': 'Produits de beauté et de soin personnel.'}
        ]

        for cat_data in categories_to_create:
            db_category = crud.get_category_by_name(db, name=cat_data['name'])
            if not db_category:
                crud.create_category(db, schemas.CategoryCreate(**cat_data))

        # --- Seed Products ---
        products_to_create = [
            {'name': 'Smartphone Galaxy', 'description': 'Un smartphone dernier cri avec un excellent appareil photo.', 'price': 599.99, 'quantity': 50, 'category_name': 'Électronique', 'image_url': 'images/Galaxy.jpg'},
            {'name': 'Accessoires Divers', 'description': 'Ensemble d\'accessoires utiles.', 'price': 19.99, 'quantity': 200, 'category_name': 'Vêtements', 'image_url': 'images/Accessoirs.jpg'},
            {'name': 'Kit de démarrage', 'description': 'Un kit complet pour bien commencer.', 'price': 129.50, 'quantity': 30, 'category_name': 'Maison', 'image_url': 'images/kit.jpg'},
            {'name': 'Casque Audio Pro', 'description': 'Casque audio avec un son de qualité professionnelle.', 'price': 123.00, 'quantity': 15, 'category_name': 'Électronique', 'image_url': 'images/Casque.jpg'}
        ]

        for prod_data in products_to_create:
            db_product = db.query(models.Products).filter(models.Products.name == prod_data['name']).first()
            if not db_product:
                category = crud.get_category_by_name(db, name=prod_data['category_name'])
                if category:
                    product_schema = schemas.ProductCreate(
                        name=prod_data['name'],
                        description=prod_data['description'],
                        price=prod_data['price'],
                        quantity=prod_data['quantity'],
                        category_id=category.id,
                        image_url=prod_data['image_url'],
                        id_boutique=db_boutique.id
                    )
                    crud.create_product(db, product_schema, user_id=db_user.id)
        
        # On commit toutes les modifications à la fin
        db.commit()
    finally:
        db.close()

# --- Routes de l'API ---

@api_router.get("/", response_model=dict)
def read_root():
    return {"message": "Bienvenue sur l'API de Pam & Bri"}

@api_router.get("/test")
def test_route():
    return {"message": "Test route is working!"}



@api_router.get("/categories", response_model=List[schemas.CategoryWithProductCount], tags=["Categories"])
def read_categories_with_product_count(db: Session = Depends(get_db)):
    """
    Récupère toutes les catégories avec le nombre de produits associés.
    """
    return crud.get_categories(db=db, skip=0, limit=100)

@api_router.get("/products/", response_model=schemas.ProductsResponse, tags=["Products"])
def read_products(request: Request, page: int = 1, page_size: int = 12, category_id: int = None, search: str = None, category_name: str = None, db: Session = Depends(get_db)):
    skip = (page - 1) * page_size
    limit = page_size
    products_from_db, total_products = crud.get_products(
        db, skip=skip, limit=limit, category_id=category_id, search=search, category_name=category_name
    )

    # Construire les URLs absolues pour chaque produit
    for product in products_from_db:
        product.image_url = crud._build_absolute_image_url(request, product.image_url)

    # Calculer les informations de pagination (HORS de la boucle)
    total_pages = (total_products + page_size - 1) // page_size
    pagination_info = schemas.PaginationInfo(
        current_page=page,
        total_pages=total_pages,
        total_items=total_products,
        items_per_page=page_size,
        has_next=page < total_pages,
        has_prev=page > 1
    )

    return schemas.ProductsResponse(products=products_from_db, pagination=pagination_info)


@api_router.get("/products/{product_id}/", response_model=schemas.Product, tags=["Products"])
def read_product(request: Request, product_id: int, db: Session = Depends(get_db)):
    """
    Get a single product by its ID.
    """
    db_product = crud.get_product(db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    # Assurer que l'URL de l'image est absolue
    db_product.image_url = crud._build_absolute_image_url(request, db_product.image_url)

    return db_product

@api_router.post("/products/", response_model=schemas.Product, status_code=201)
def create_new_product(
    product: schemas.ProductCreate,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    Create a new product. Admin access required.
    """
    try:
        return crud.create_product(db=db, product=product)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@api_router.patch("/products/{product_id}", response_model=schemas.Product, summary="Mettre à jour un produit (partiel)", tags=["Products"])
def update_existing_product(
    product_id: int,
    product_update: schemas.ProductUpdate, # Utilise le schéma de mise à jour partielle
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    Update an existing product partially. Admin access required.
    """
    db_product = crud.update_product(db=db, product_id=product_id, product_update=product_update)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product

@api_router.delete("/products/{product_id}", response_model=schemas.Product, summary="Supprimer un produit (Admin)", tags=["Products"])
def delete_existing_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    Delete a product. Admin access required.
    """
    db_product = crud.delete_product(db=db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product




@api_router.get("/admin/orders/{order_id}", response_model=schemas.Order)
def get_order_by_id_admin(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    [Admin] Récupère une commande spécifique par son ID.
    """
    order = crud.get_order_by_id(db, order_id=order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@api_router.put("/admin/orders/{order_id}", response_model=schemas.Order, tags=["Admin", "Orders"])
def update_order_by_admin(
    order_id: int,
    order_update: schemas.OrderUpdateByAdmin,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    [Admin] Met à jour une commande (assigne un livreur, statut, etc.).
    """
    updated_order = crud.update_order_by_admin(db, order_id=order_id, order_update=order_update)
    if updated_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return updated_order

@api_router.get("/admin/orders/", response_model=schemas.OrdersResponse, tags=["Admin", "Orders"])
def get_all_orders_for_admin(
    request: Request,
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    [Admin] Récupère toutes les commandes avec pagination.
    """
    skip = (page - 1) * page_size
    
    orders_from_db, total_orders = crud.get_all_orders(db, skip=skip, limit=page_size)

    total_pages = (total_orders + page_size - 1) // page_size if total_orders > 0 else 1

    pagination_info = schemas.PaginationInfo(
        current_page=page,
        total_pages=total_pages,
        total_items=total_orders,
        items_per_page=page_size,
        has_next=page < total_pages,
        has_prev=page > 1,
    )
    
    return schemas.OrdersResponse(orders=orders_from_db, pagination=pagination_info)


@api_router.get("/livreur/orders/available", response_model=List[schemas.Order], tags=["Livreur"])
def get_available_orders(
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_livreur_user)
):
    """
    [Livreur] Récupère les commandes prêtes à être livrées et non assignées.
    """
    orders, _ = crud.get_available_orders_for_delivery(db)
    return orders

@api_router.post("/livreur/orders/{order_id}/take", response_model=schemas.Order, tags=["Livreur"])
def take_order_for_delivery(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_livreur_user)
):
    """
    [Livreur] Permet au livreur de prendre en charge une commande disponible.
    """
    assigned_order = crud.assign_order_to_livreur(db, order_id=order_id, livreur_id=current_user.id)
    if assigned_order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found or it has already been assigned."
        )
    return assigned_order





@api_router.patch("/livreur/orders/{order_id}/status", response_model=schemas.Order, tags=["Livreur"], summary="Mettre à jour le statut d'une commande")
def update_order_status(
    order_id: int,
    status_update: schemas.OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_livreur_user)
):
    """
    [Livreur] Met à jour le statut d'une commande qui lui est assignée.
    """
    order = crud.update_order_status_by_livreur(
        db, order_id=order_id, livreur_id=current_user.id, new_status=status_update.status
    )
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée ou non autorisée.")
    return order

@api_router.get("/livreur/orders/", response_model=List[schemas.Order], tags=["Livreur"])
def get_assigned_orders_for_livreur(
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_livreur_user)
):
    """
    [Livreur] Récupère toutes les commandes assignées au livreur connecté.
    """
    orders = crud.get_orders_for_livreur(db, livreur_id=current_user.id)
    return orders




# --- Routes pour les Options de Livraison ---

@api_router.get("/shipping-options/", response_model=List[schemas.ShippingOption], tags=["Shipping"])
def get_shipping_options():
    """
    Retourne une liste d'options de livraison disponibles.
    """
    # Pour l'instant, ces données sont statiques. Plus tard, elles pourraient venir de la DB.
    options = [
        schemas.ShippingOption(id=1, name="Livraison Standard", price=1500, estimated_delivery="3-5 jours ouvrés"),
        schemas.ShippingOption(id=2, name="Livraison Express", price=3000, estimated_delivery="1-2 jours ouvrés"),
    ]
    return options


# --- Routes pour la Gestion des Utilisateurs (Admin) ---

def _user_to_admin_dict(user: models.Utilisateur):
    """Helper to convert a user model to the dict expected by the admin frontend."""
    return {
        "api_version": "v3_final_fix", # Diagnostic field
        "id": user.id,
        "email": user.email,
        "username": user.username,
        "full_name": user.full_name, # Hybrid property
        "is_active": user.is_active,
        "is_admin": user.is_admin,   # Hybrid property
        "created_at": user.created_at.isoformat() if user.created_at else None
    }






# --- Routes pour le Panier (Cart) ---

@api_router.get("/cart/", response_model=schemas.Cart, tags=["Cart"])
def get_cart(current_user: models.Utilisateur = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """
    Récupère le panier de l'utilisateur connecté.
    """
    cart = crud.get_cart_by_user_id(db, user_id=current_user.id)
    if not cart:
        # Si l'utilisateur n'a pas de panier, on en crée un vide
        return schemas.Cart(items=[])
    return cart

@api_router.post("/cart/sync", response_model=schemas.Cart, tags=["Cart"])
def sync_cart(cart_data: schemas.CartSync, current_user: models.Utilisateur = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """
    Synchronise le panier du frontend avec la base de données.
    """
    cart = crud.sync_cart(db, user_id=current_user.id, cart_data=cart_data)
    return cart


# --- Routes pour l'Authentification et la Création d'Utilisateur ---




# On inclut le routeur qui contient toutes les routes préfixées par /api
app.include_router(api_router)

# --- Routes pour l'Authentification et les Utilisateurs ---

@app.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Tenter de récupérer l'utilisateur par nom d'utilisateur d'abord
    user = crud.get_user_by_username(db, username=form_data.username)
    # Si non trouvé, tenter par e-mail
    if not user:
        user = crud.get_user_by_email(db, email=form_data.username)

    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.post("/users/register", response_model=schemas.User)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_user(db=db, user=user)

@api_router.get("/users/me", response_model=schemas.User)
def read_users_me(current_user: models.Utilisateur = Depends(get_current_active_user)):
    """
    Get current user's profile.
    """
    return current_user

@api_router.put("/users/me", response_model=schemas.User)
def update_current_user(
    user_update: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_active_user)
):
    """
    Met à jour les informations de l'utilisateur actuellement connecté (username, email, mot de passe).
    """
    updated_user = crud.update_user(
        db=db, 
        user_id=current_user.id, 
        user_update=user_update
    )
    if updated_user is None:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    return updated_user



@api_router.post("/categories/", response_model=schemas.Category, status_code=201)
def create_new_category(
    category: schemas.CategoryCreate,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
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
    current_user: models.Utilisateur = Depends(get_current_admin_user)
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
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    Delete a category. Admin access required.
    """
    db_category = crud.delete_category(db=db, category_id=category_id)
    if db_category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return db_category

# ==============================================================================
# ENDPOINTS POUR LES FAVORIS
# ==============================================================================

@api_router.get("/favorites/me", response_model=List[schemas.Product], tags=["Favorites"])
def get_my_favorites(
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_active_user)
):
    """Récupère la liste des produits favoris pour l'utilisateur actuellement connecté."""
    favorite_products = crud.get_user_favorites(db, user_id=current_user.id)
    # Construire les URLs complètes pour les images
    for product in favorite_products:
        if product.image_url:
            product.image_url = str(request.base_url) + f"static/{product.image_url}"
    return favorite_products

@api_router.post("/favorites/{product_id}", response_model=schemas.Favorite, tags=["Favorites"])
def add_product_to_favorites(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_active_user)
):
    """Ajoute un produit aux favoris de l'utilisateur."""
    db_product = crud.get_product(db, product_id=product_id)
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    new_favorite = crud.add_favorite(db=db, user_id=current_user.id, product_id=product_id)
    # La fonction crud gère déjà le cas où le favori existe
    return new_favorite

@api_router.delete("/favorites/{product_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Favorites"])
def remove_product_from_favorites(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_active_user)
):
    """Supprime un produit des favoris de l'utilisateur."""
    crud.remove_favorite(db=db, user_id=current_user.id, product_id=product_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

# ==============================================================================
# ENDPOINT POUR LES STATISTIQUES (ADMIN)
# ==============================================================================

@api_router.get("/stats/", response_model=schemas.Stats, tags=["Admin"])
def read_stats(db: Session = Depends(get_db), current_user: models.Utilisateur = Depends(get_current_admin_user)):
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
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    Retrieve all users. Admin access required.
    """
    users = crud.get_users(db, skip=skip, limit=limit)
    return users

@api_router.put("/admin/users/{user_id}/role", response_model=schemas.User, tags=["Admin"])
def update_user_role_admin(
    user_id: int,
    role_update: schemas.UserRoleUpdate, # Ce schéma attend maintenant {'role': 'new_role'}
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
):
    """
    Met à jour le rôle d'un utilisateur. Accès admin requis.
    """
    # Logique de protection pour empêcher un admin de perdre son statut par erreur
    if current_user.id == user_id and role_update.role != 'admin':
        raise HTTPException(
            status_code=400,
            detail="Les administrateurs ne peuvent pas retirer leur propre statut d'administrateur."
        )
    
    # Appel de la fonction CRUD correcte avec le bon paramètre
    db_user = crud.update_user_role(db=db, user_id=user_id, role=role_update.role)
    
    if db_user is None:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    return db_user

@api_router.delete("/admin/users/{user_id}", response_model=schemas.User, tags=["Admin"])
def delete_user_admin(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_admin_user)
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
    current_user: models.Utilisateur = Depends(get_current_admin_user)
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
                    product = db.query(models.Products).filter(models.Products.id == item.product_id).first()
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

@api_router.post("/users/me/change-password", response_model=dict)
async def change_current_user_password(
    password_data: schemas.UserPasswordChange,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_active_user)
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
    current_user: models.Utilisateur = Depends(get_current_active_user)
):
    """Récupère l'historique des commandes pour l'utilisateur actuellement connecté."""
    return crud.get_user_orders(db, user_id=current_user.id)

@api_router.post("/orders/", response_model=schemas.Order, tags=["Orders"])
def create_order_for_user(order: schemas.OrderCreate, db: Session = Depends(get_db), current_user: models.Utilisateur = Depends(get_current_active_user)):
    try:
        return crud.create_user_order(db=db, order=order, user_id=current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.get("/orders/{order_id}", response_model=schemas.Order, tags=["Orders"])
def read_order(order_id: int, db: Session = Depends(get_db)):
    db_order = crud.get_order(db, order_id=order_id)
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return db_order

@api_router.post("/orders/{order_id}/confirm_payment", response_model=schemas.Order)
def confirm_payment(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_active_user)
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

@api_router.get("/products/popular/", response_model=List[schemas.Product])
def get_popular_products_endpoint(db: Session = Depends(get_db)):
    """Récupère les produits les plus populaires."""
    popular_products_with_count = crud.get_popular_products(db, limit=5)
    # Extraire uniquement les objets produits pour la réponse
    popular_products = [product[0] for product in popular_products_with_count]
    return popular_products

# --- Routes pour les Avis (Reviews) ---

@api_router.post("/reviews/", response_model=schemas.Review, status_code=status.HTTP_201_CREATED)
def create_product_review(
    review: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    current_user: models.Utilisateur = Depends(get_current_active_user)
):
    """
    Permet à un utilisateur connecté de laisser un avis sur un produit.
    """
    return crud.create_review(db=db, review=review, user_id=current_user.id)

@api_router.get("/products/{product_id}/reviews/", response_model=List[schemas.Review])
def get_product_reviews(
    product_id: int,
    db: Session = Depends(get_db)
):
    """
    Récupère tous les avis pour un produit spécifique.
    """
    reviews = crud.get_reviews_by_product(db, product_id=product_id)
    return reviews

# Configuration pour l'envoi d'emails
load_dotenv()
conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_STARTTLS=os.getenv("MAIL_STARTTLS", 'True').lower() == 'true',
    MAIL_SSL_TLS=os.getenv("MAIL_SSL_TLS", 'False').lower() == 'true',
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

# ==============================================================================
# ROUTE POUR LE FORMULAIRE DE CONTACT
# ==============================================================================
@api_router.post("/contact", status_code=status.HTTP_202_ACCEPTED)
async def handle_contact_form(contact_data: schemas.ContactForm):
    """
    Reçoit les données du formulaire de contact et envoie un email.
    """
    html_content = f"""
    <h3>Nouveau message depuis le formulaire de contact Pambri.com</h3>
    <p><strong>Nom:</strong> {contact_data.name}</p>
    <p><strong>Email:</strong> {contact_data.email}</p>
    <hr>
    <p><strong>Sujet:</strong> {contact_data.subject}</p>
    <p><strong>Message:</strong></p>
    <p>{contact_data.message}</p>
    """

    message = MessageSchema(
        subject=f"Pambri.com: {contact_data.subject}",
        recipients=[os.getenv("MAIL_FROM")],  # Envoyer à vous-même
        body=html_content,
        subtype="html"
    )

    try:
        fm = FastMail(conf)
        await fm.send_message(message)
        return {"message": "Votre message a été envoyé avec succès."}
    except Exception as e:
        print(f"Erreur lors de l'envoi de l'email: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Une erreur s'est produite lors de l'envoi de l'email."
        )


# Inclure le routeur de l'API dans l'application principale pour activer toutes les routes



app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
