# ========================================
# 🟩 ROUTES ENTREPRISE - GESTION PROPRES PRODUITS
# ========================================
# Routes protégées: is_entreprise=True UNIQUEMENT
# Les entreprises peuvent créer, modifier et supprimer leurs propres produits

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Request, Form
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_active_entreprise
from schemas import (UtilisateurOut, ProductCreate, ProductUpdate, ProductOut, StockUpdate)
from crud.crud_entreprise import (create_product, update_product, delete_products,
    get_product, get_products, update_product_fields, get_entreprise_products, 
    get_entreprise_products_by_category, search_entreprise_products, update_product_image)
from models import Products
import os
import shutil
from typing import List, Optional

entreprise_router = APIRouter(prefix="/entreprise", tags=["entreprise"])


# ========================================
# 🛍️ ROUTES PRODUITS - PROPRIÉTAIRE UNIQUEMENT
# ========================================

@entreprise_router.post("/products", response_model=ProductOut)
async def create_own_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Crée un produit pour l'entreprise
    
    L'ID entreprise est automatiquement défini à partir du profil de l'utilisateur.
    Le produit appartient à l'entreprise (is_entreprise=True).
    """
    # Forcer l'assignation à l'entreprise de l'utilisateur
    product_data.id_entreprise = current_user.id
    
    new_product = create_product(db, product_data, current_user)
    return new_product


@entreprise_router.get("/products", response_model=List[ProductOut])
async def list_own_products(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    category_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Liste les produits de l'entreprise
    
    Retourne uniquement les produits dont id_entreprise = ID de l'utilisateur
    """
    # Récupérer les produits avec filtrage par entreprise
    all_products = get_products(db, skip, limit, search, category_id)
    
    # Filtrer pour retourner uniquement les produits de cette entreprise
    own_products = [p for p in all_products if p.id_entreprise == current_user.id]
    
    return own_products


@entreprise_router.get("/products/search/{query}")
async def search_own_products(
    query: str,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Chercher ses propres produits par nom ou description
    
    Retourne les produits créés par l'entreprise qui correspondent à la recherche
    """
    products = search_entreprise_products(db, current_user.id, query, limit)
    return {
        "query": query,
        "count": len(products),
        "products": products
    }


@entreprise_router.get("/products/category/{category_id}", response_model=List[ProductOut])
async def list_products_by_category(
    category_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Lister ses produits filtrés par catégorie
    
    Retourne uniquement les produits créés par l'entreprise dans cette catégorie
    """
    products = get_entreprise_products_by_category(db, current_user.id, category_id)
    return products


@entreprise_router.get("/products/{product_id}", response_model=ProductOut)
async def get_own_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Récupère un produit de l'entreprise
    """
    product = get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérifier que le produit appartient à l'entreprise
    if product.id_entreprise != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit d'accéder à ce produit"
        )
    
    return product


@entreprise_router.put("/products/{product_id}", response_model=ProductOut)
async def update_own_product(
    product_id: str,
    name: Optional[str] = Form(None),
    price: Optional[float] = Form(None),
    description: Optional[str] = Form(None),
    quantity: Optional[int] = Form(None),
    id_categorie: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Met à jour un produit de l'entreprise
    
    L'entreprise peut modifier tous les champs sauf id_entreprise
    Supports: nom, prix, description, quantité, catégorie, image
    """
    product = get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérifier que le produit appartient à l'entreprise
    if product.id_entreprise != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier ce produit"
        )
    
    # Préparer les données de mise à jour
    update_data = {
        k: v for k, v in {
            "name": name,
            "price": price,
            "description": description,
            "quantity": quantity,
            "id_categorie": id_categorie
        }.items() if v is not None
    }
    
    # Gérer l'image si fournie
    if image:
        # Supprimer l'ancienne image si elle existe
        if product.image_url and "static_images_products/" in product.image_url:
            old_filename = os.path.basename(product.image_url)
            old_path = os.path.join("static_images_products", old_filename)
            if os.path.exists(old_path):
                try:
                    os.remove(old_path)
                except OSError:
                    pass
        
        # Sauvegarder la nouvelle image
        try:
            extension = os.path.splitext(image.filename)[1]
            unique_filename = f"{os.urandom(16).hex()}{extension}"
            file_path = os.path.join("static_images_products", unique_filename)
            
            # Créer le dossier s'il n'existe pas
            os.makedirs("static_images_products", exist_ok=True)
            
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)
            
            update_data["image_url"] = unique_filename
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Erreur de sauvegarde de l'image : {e}")
    
    # Appliquer les mises à jour
    updated_product = update_product_fields(db, product_id, update_data, current_user)
    return updated_product


@entreprise_router.delete("/products/{product_id}")
async def delete_own_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    product = get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérifier que le produit appartient à l'entreprise
    if product.id_entreprise != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de supprimer ce produit"
        )
    
    delete_products(db, product_id, current_user)
    return {
        "message": "Produit supprimé avec succès",
        "product_id": product_id
    }


@entreprise_router.put("/products/{product_id}/stock", response_model=ProductOut)
async def update_own_product_stock(
    product_id: str,
    stock_data: StockUpdate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Met à jour uniquement le stock d'un produit
    """
    product = get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérifier que le produit appartient à l'entreprise
    if product.id_entreprise != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier ce produit"
        )
    
    updated = update_product_fields(
        db,
        product_id,
        {"quantity": stock_data.quantity},
        current_user
    )
    return updated


@entreprise_router.put("/products/{product_id}/image", response_model=ProductOut)
async def update_own_product_image(
    product_id: str,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Met à jour l'image d'un produit
    
    Télécharge une nouvelle image et met à jour le produit
    """
    product = get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérifier que le produit appartient à l'entreprise
    if product.id_entreprise != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier ce produit"
        )
    
    # Supprimer l'ancienne image si elle existe
    if product.image_url and "static_images_products/" in product.image_url:
        old_filename = os.path.basename(product.image_url)
        old_path = os.path.join("static_images_products", old_filename)
        if os.path.exists(old_path):
            try:
                os.remove(old_path)
            except OSError:
                pass
    
    # Sauvegarder la nouvelle image
    try:
        extension = os.path.splitext(image.filename)[1]
        unique_filename = f"{os.urandom(16).hex()}{extension}"
        file_path = os.path.join("static_images_products", unique_filename)
        
        # Créer le dossier s'il n'existe pas
        os.makedirs("static_images_products", exist_ok=True)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        
        image_url = unique_filename
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur de sauvegarde de l'image : {e}")
    
    # Mettre à jour le produit avec la nouvelle image
    updated_product = update_product_image(db, product_id, image_url, current_user)
    return updated_product


# ========================================
# 📊 ROUTES STATISTIQUES ENTREPRISE
# ========================================

@entreprise_router.get("/stats/overview")
async def get_entreprise_stats(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Obtient les statistiques de l'entreprise
    """
    from sqlalchemy import func
    
    # Compter les produits de cette entreprise
    total_products = db.query(func.count(Products.id)).filter(
        Products.id_entreprise == current_user.id
    ).scalar() or 0
    
    return {
        "total_products": total_products,
        "entreprise_id": current_user.id
    }


@entreprise_router.get("/stats/products-by-category")
async def get_products_by_category_stats(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_entreprise)
):
    """
    🟩 ENTREPRISE ONLY - Obtient le nombre de produits par catégorie
    """
    from sqlalchemy import func
    
    results = db.query(
        Products.id_categorie,
        func.count(Products.id).label("product_count")
    ).filter(
        Products.id_entreprise == current_user.id
    ).group_by(Products.id_categorie).all()
    
    return [
        {
            "category_id": r[0],
            "product_count": r[1]
        }
        for r in results
    ]
