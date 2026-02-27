from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from typing import List, Optional

# importer directement depuis le module CRUD utilisateur
from crud.crud_user import (
    get_all_categories, get_category_by_name,
    get_all_products, get_product,
    get_products_by_category, search_products
)

# fonction de transformation d'URL d'image (issue précédemment de utils)
def _build_absolute_image_url(request: Request, image_url: Optional[str]) -> Optional[str]:
    """Construit une URL absolue pour une image."""
    if image_url and not image_url.startswith(('http://', 'https://')):
        base_url = str(request.base_url).rstrip('/')
        if 'static_images_products' in image_url:
            filename = image_url.split('static_images_products/')[-1]
            return f"{base_url}/static_images_products/{filename}"
        else:
            return f"{base_url}/static_images_products/{image_url}"
    return image_url
from schemas import CategoryOut, ProductOut
from database import get_db

router = APIRouter()

# === ENDPOINTS PUBLICS - UTILISATEURS ===

@router.get("/categories", response_model=List[CategoryOut], tags=["Catégories Utilisateurs"])
def list_categories(db: Session = Depends(get_db)):
    categories = get_all_categories(db)
    return categories


@router.get("/categories/name/{name}", response_model=CategoryOut, tags=["Catégories Utilisateurs"])
def get_category_by_name_api(name: str, db: Session = Depends(get_db)):
    cat = get_category_by_name(db, name)
    if not cat:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    return cat

@router.get("/products", response_model=List[ProductOut], tags=["Produits Utilisateurs"])
def list_products_api(
    db: Session = Depends(get_db),
    search: Optional[str] = None,
    category_id: Optional[str] = None,
    request: Request = None
):
    products = get_all_products(db)
    # appliquer filtre si nécessaire
    if search:
        products = search_products(db, search)
    if category_id:
        products = get_products_by_category(db, category_id)
    
    # Construire les URLs absolues pour les images
    products_with_absolute_urls = []
    for product in products:
        product_dict = {**product.__dict__}
        if hasattr(product, 'image_url') and product.image_url:
            product_dict['image_url'] = _build_absolute_image_url(request, product.image_url)
        products_with_absolute_urls.append(product_dict)
    return products_with_absolute_urls

@router.get("/products/{product_id}", response_model=ProductOut, tags=["Produits Utilisateurs"])
def get_product_api(product_id: str, db: Session = Depends(get_db), request: Request = None): 
    product = get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé.")
    
    # Construire l'URL absolue pour l'image
    if hasattr(product, 'image_url') and product.image_url:
        product.image_url = _build_absolute_image_url(request, product.image_url)
    return product

@router.get("/products/category/{category_id}", response_model=List[ProductOut], tags=["🛍️ Produits Utilisateurs"])
def list_products_by_category_api(
    category_id: str, 
    db: Session = Depends(get_db),
    request: Request = None
):
    products = get_products_by_category(db, category_id)
    
    # Construire les URLs absolues pour les images
    products_with_absolute_urls = []
    for product in products:
        product_dict = {**product.__dict__}
        if hasattr(product, 'image_url') and product.image_url:
            product_dict['image_url'] = _build_absolute_image_url(request, product.image_url)
        products_with_absolute_urls.append(product_dict)
    return products_with_absolute_urls

@router.get("/products/search/{query}", response_model=List[ProductOut], tags=["Produits Utilisateurs"])
def search_products_api(
    query: str, 
    db: Session = Depends(get_db),
    request: Request = None
):
    
    products = search_products(db, query)
    products_with_absolute_urls = []
    for product in products:
        product_dict = {**product.__dict__}
        if hasattr(product, 'image_url') and product.image_url:
            product_dict['image_url'] = _build_absolute_image_url(request, product.image_url)
        products_with_absolute_urls.append(product_dict)
    return products_with_absolute_urls

