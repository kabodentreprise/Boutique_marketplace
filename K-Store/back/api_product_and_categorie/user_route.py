from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from utils import ( 
    _build_absolute_image_url,
    get_products_by_category, 
    search_products, 
    get_categories,
    get_products, 
    get_product
)
from typing import List, Optional
from schemas import CategoryOut, ProductOut
from database import get_db

router = APIRouter()

# === ENDPOINTS PUBLICS - UTILISATEURS ===

@router.get("/categories", response_model=List[CategoryOut], tags=["📚 Catégories Utilisateurs"])
def list_categories(db: Session = Depends(get_db)):
    """
    🟢 ENDPOINT USER - Récupère toutes les catégories
    """
    print("🟢 [USER] Requête categories reçue")
    categories = get_categories(db)
    print(f"🟢 [USER] {len(categories)} catégories retournées")
    return categories

@router.get("/products", response_model=List[ProductOut], tags=["🛍️ Produits Utilisateurs"])
def list_products_api(
    db: Session = Depends(get_db), 
    search: Optional[str] = None,
    category_id: Optional[str] = None,
    request: Request = None
):
    """
    🟢 ENDPOINT USER - Récupère tous les produits avec recherche et filtrage par catégorie optionnels
    """
    print(f"🟢 [USER] Requête produits reçue - Recherche: {search}, Catégorie: {category_id}")
    
    products = get_products(db, search=search, category_id=category_id)
    
    # Construire les URLs absolues pour les images
    products_with_absolute_urls = []
    for product in products:
        product_dict = {**product.__dict__}
        if hasattr(product, 'image_url') and product.image_url:
            product_dict['image_url'] = _build_absolute_image_url(request, product.image_url)
        products_with_absolute_urls.append(product_dict)
    
    print(f"🟢 [USER] {len(products)} produits retournés")
    return products_with_absolute_urls

@router.get("/products/{product_id}", response_model=ProductOut, tags=["🛍️ Produits Utilisateurs"])
def get_product_api(product_id: str, db: Session = Depends(get_db), request: Request = None):
    """
    🟢 ENDPOINT USER - Récupère les détails d'un produit spécifique
    """
    print(f"🟢 [USER] Requête détail produit {product_id}")
    
    product = get_product(db, product_id)
    if not product:
        print(f"🔴 [USER] Produit {product_id} non trouvé")
        raise HTTPException(status_code=404, detail="Produit non trouvé.")
    
    # Construire l'URL absolue pour l'image
    if hasattr(product, 'image_url') and product.image_url:
        product.image_url = _build_absolute_image_url(request, product.image_url)
    
    print(f"🟢 [USER] Produit {product_id} retourné: {product.name}")
    return product

@router.get("/products/category/{category_id}", response_model=List[ProductOut], tags=["🛍️ Produits Utilisateurs"])
def list_products_by_category_api(
    category_id: str, 
    db: Session = Depends(get_db),
    request: Request = None
):
    """
    🟢 ENDPOINT USER - Récupère tous les produits d'une catégorie spécifique
    """
    print(f"🟢 [USER] Requête produits par catégorie {category_id}")
    
    products = get_products_by_category(db, category_id)
    
    # Construire les URLs absolues pour les images
    products_with_absolute_urls = []
    for product in products:
        product_dict = {**product.__dict__}
        if hasattr(product, 'image_url') and product.image_url:
            product_dict['image_url'] = _build_absolute_image_url(request, product.image_url)
        products_with_absolute_urls.append(product_dict)
    
    print(f"🟢 [USER] {len(products)} produits trouvés pour catégorie {category_id}")
    return products_with_absolute_urls

@router.get("/products/search/{query}", response_model=List[ProductOut], tags=["🛍️ Produits Utilisateurs"])
def search_products_api(
    query: str, 
    db: Session = Depends(get_db),
    request: Request = None
):
    """
    🟢 ENDPOINT USER - Recherche des produits par nom ou description
    """
    print(f"🟢 [USER] Recherche produits: '{query}'")
    
    products = search_products(db, query)
    
    # Construire les URLs absolues pour les images
    products_with_absolute_urls = []
    for product in products:
        product_dict = {**product.__dict__}
        if hasattr(product, 'image_url') and product.image_url:
            product_dict['image_url'] = _build_absolute_image_url(request, product.image_url)
        products_with_absolute_urls.append(product_dict)
    
    print(f"🟢 [USER] {len(products)} résultats pour '{query}'")
    return products_with_absolute_urls

