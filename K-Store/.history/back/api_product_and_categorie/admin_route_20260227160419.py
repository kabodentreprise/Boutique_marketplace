from fastapi import APIRouter, Depends, HTTPException, Body, status, Form, File, UploadFile, Request
from sqlalchemy.orm import Session
"""Dans ce module, nous n'utilisons plus le fichier `utils.py`.
Chaque opération fait appel directement au module CRUD correspondant.

Cela permet de garder le couplage minimal et d'éviter de propager un
wrapper générique qui brouille la séparation des responsabilités.
"""

# catégories (admin)
from crud.crud_admin import (
    create_category, get_categories, get_category_by_name,
    update_category, delete_category, count_categories
)

# produits (entreprise + admin)
from crud.crud_entreprise import (
    get_products, get_product, create_product,
    update_product_fields, delete_products
)

# helper URL image (générique, conservé ici)
from crud.crud_entreprise import _build_absolute_image_url
from typing import List, Optional
from schemas import (
    CategoryBase, CategoryOut, ProductOut, ProductBase, UtilisateurOut, 
    ProductStats, MonthlyStat, StockUpdate, ProductCreate, ProductUpdate
)
from database import get_db
from security import get_current_admin
import os
import shutil
from models import Categories, Products, Reviews
from sqlalchemy import func, extract
from typing import List

# ========================================
# 🔴 ROUTES ADMINISTRATEUR - GESTION PRODUITS & CATÉGORIES
# ========================================
# Routes protégées: is_admin=True UNIQUEMENT
# Les administrateurs peuvent créer, modifier et supprimer n'importe quel produit/catégorie

admin_router = APIRouter(prefix="/admin", tags=["admin"])
router = APIRouter()  # Compatibilité avec les routes existantes

@router.get("/stats", response_model=ProductStats, tags=["📊 Statistiques Admin"])
def get_dashboard_stats(db: Session = Depends(get_db), current_admin: UtilisateurOut = Depends(get_current_admin)):
    """
    🔵 ENDPOINT ADMIN - Récupère les statistiques pour le dashboard
    """
    # 1. Totaux
    total_products = db.query(Products).count()
    total_categories = db.query(Categories).count()

    # 2. Évolution des produits (par mois de création)
    # Note: On utilise extract('month') et extract('year') pour grouper
    # Pour simplifier, on prend les 12 derniers mois ou tout
    stats_query = (
        db.query(
            func.to_char(Products.created_at, 'YYYY-MM').label('month'),
            func.count(Products.id).label('count')
        )
        .group_by('month')
        .order_by('month')
        .all()
    )

    evolution = [
        MonthlyStat(name=row.month, value=row.count) 
        for row in stats_query if row.month
    ]

    # 3. Évolution des catégories (par mois de création)
    stats_categories_query = (
        db.query(
            func.to_char(Categories.created_at, 'YYYY-MM').label('month'),
            func.count(Categories.id).label('count')
        )
        .group_by('month')
        .order_by('month')
        .all()
    )

    evolution_categories = [
        MonthlyStat(name=row.month, value=row.count) 
        for row in stats_categories_query if row.month
    ]

    return {
        "total_products": total_products,
        "total_categories": total_categories,
        "evolution": evolution,
        "evolution_categories": evolution_categories
    }

# === ENDPOINTS ADMINISTRATION ===

# -----------------------------
#  Endpoints Catégories Admin
# -----------------------------

@router.get("/categories/count", response_model=int, tags=["📊 Statistiques Admin"])
def count_categories_api(db: Session = Depends(get_db)):
    """
    🔵 ENDPOINT ADMIN - Compte le nombre total de catégories
    """
    print("🔵 [ADMIN] Requête comptage catégories")
    count = count_categories(db)
    print(f"🔵 [ADMIN] {count} catégories comptées")
    return count

@router.get("/categories", response_model=List[CategoryOut], tags=["📚 Catégories Admin"])
def list_categories_api(db: Session = Depends(get_db)):
    """
    🔵 ENDPOINT ADMIN - Récupère toutes les catégories
    """
    print("🔵 [ADMIN] Requête liste catégories")
    categories = get_categories(db)
    print(f"🔵 [ADMIN] {len(categories)} catégories retournées")
    return categories

@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED, tags=["📚 Catégories Admin"])
def create_category_api(
    category_data: CategoryBase,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Crée une nouvelle catégorie
    """
    print(f"🔵 [ADMIN] Création catégorie: {category_data.name}")
    
    db_category = get_category_by_name(db, name=category_data.name)
    if db_category:
        print(f"🔴 [ADMIN] Catégorie existe déjà: {category_data.name}")
        raise HTTPException(status_code=400, detail="Une catégorie avec ce nom existe déjà.")
    
    new_category = create_category(db=db, category_data=category_data, current_user=current_admin)
    if not new_category:
        print(f"🔴 [ADMIN] Erreur création catégorie: {category_data.name}")
        raise HTTPException(status_code=500, detail="Erreur lors de la création de la catégorie.")
    
    print(f"🟢 [ADMIN] Catégorie créée: {new_category.name} (ID: {new_category.id})")
    return new_category

@router.put("/categories/{category_id}", response_model=CategoryOut, tags=["📚 Catégories Admin"])
def update_category_api(
    category_id: str,
    category_data: CategoryBase,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Met à jour une catégorie
    """
    print(f"🔵 [ADMIN] Mise à jour catégorie: {category_id}")
    
    updated_category = update_category(db, category_id, category_data.name, current_admin)
    if not updated_category:
        print(f"🔴 [ADMIN] Catégorie non trouvée: {category_id}")
        raise HTTPException(status_code=404, detail="Catégorie non trouvée.")
    
    print(f"🟢 [ADMIN] Catégorie mise à jour: {updated_category.name}")
    return updated_category

@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["📚 Catégories Admin"])
def delete_category_api(
    category_id: str,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Supprime une catégorie
    """
    print(f"🔵 [ADMIN] Suppression catégorie: {category_id}")
    
    deleted = delete_category(db, category_id, current_admin)
    if not deleted:
        print(f"🔴 [ADMIN] Catégorie non trouvée pour suppression: {category_id}")
        raise HTTPException(status_code=404, detail="Catégorie non trouvée.")
    
    print(f"🟢 [ADMIN] Catégorie supprimée: {category_id}")
    return

# -----------------------------
#  Endpoints Produits Admin
# -----------------------------

@router.get("/products", response_model=List[ProductOut], tags=["🛍️ Produits Admin"])
def list_products_api(
    db: Session = Depends(get_db), 
    search: Optional[str] = None,
    request: Request = None
):
    """
    🔵 ENDPOINT ADMIN - Récupère tous les produits
    """
    print(f"🔵 [ADMIN] Requête liste produits - Recherche: {search}")
    
    products = get_products(db, search=search)
    
    # Construire les URLs absolues pour les images
    products_with_absolute_urls = []
    for product in products:
        product_dict = {**product.__dict__}
        if hasattr(product, 'image_url') and product.image_url:
            product_dict['image_url'] = _build_absolute_image_url(request, product.image_url)
        products_with_absolute_urls.append(product_dict)
    
    print(f"🔵 [ADMIN] {len(products)} produits retournés")
    return products_with_absolute_urls

@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED, tags=["🛍️ Produits Admin"])
def create_product_api(
    name: str = Form(...),
    price: float = Form(...),
    description: str = Form(...),
    quantity: int = Form(...),
    category_id: str = Form(...),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin),
    request: Request = None
):
    """
    🔵 ENDPOINT ADMIN - **DÉPRÉCIÉ**
    
    Ce point de terminaison était initialement prévu pour permettre aux
    administrateurs de créer des produits pour n'importe quelle entreprise.
    Le modèle métier a évolué : **seules les entreprises elles‑mêmes créent
    leurs produits** et aucun acteur externe (y compris les admins) ne peut
    assigner un produit à une entreprise. Par conséquent cette route
    renverra désormais systématiquement une erreur 403.
    """
    print(f"🔵 [ADMIN] Tentative de création produit par administrateur : bloquée")
    raise HTTPException(
        status_code=403,
        detail="Les administrateurs ne peuvent plus créer de produits. Seules les entreprises peuvent le faire."
    )
    
    # Valider la catégorie
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        print(f"🔴 [ADMIN] Catégorie non trouvée: {category_id}")
        raise HTTPException(status_code=404, detail="Catégorie non trouvée.")
    
    # Gérer le fichier image
    extension = os.path.splitext(image.filename)[1]
    unique_filename = f"{os.urandom(16).hex()}{extension}"
    file_path = os.path.join("static_images_products", unique_filename)

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
    except Exception as e:
        print(f"🔴 [ADMIN] Erreur sauvegarde image: {e}")
        raise HTTPException(status_code=500, detail=f"Erreur de sauvegarde de l'image : {e}")

    # ✅ Stocker juste le nom du fichier, pas le chemin complet
    image_url = unique_filename

    product_data = ProductBase(
        name=name,
        price=price,
        quantity=quantity,
        description=description,
        id_categorie=category_id,
        image_url=image_url
    )

    db_product = create_product(db=db, product_data=product_data, current_user=current_admin)
    
    if not db_product:
        # Nettoyer le fichier en cas d'erreur
        try:
            os.remove(file_path)
        except OSError:
            pass
        print(f"🔴 [ADMIN] Erreur création produit en base: {name}")
        raise HTTPException(status_code=500, detail="Erreur lors de la création du produit en base de données.")
    
    # Construire l'URL absolue pour la réponse
    if hasattr(db_product, 'image_url') and db_product.image_url:
        db_product.image_url = _build_absolute_image_url(request, db_product.image_url)
    
    print(f"🟢 [ADMIN] Produit créé: {db_product.name} (ID: {db_product.id})")
    return db_product

@router.put("/products/{product_id}", response_model=ProductOut, tags=["🛍️ Produits Admin"])
def update_product_api(
    product_id: str,
    name: Optional[str] = Form(None),
    price: Optional[float] = Form(None),
    description: Optional[str] = Form(None),
    quantity: Optional[int] = Form(None),
    category_id: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin),
    request: Request = None
):
    """
    🔵 ENDPOINT ADMIN - Met à jour un produit existant
    """
    print(f"🔵 [ADMIN] Mise à jour produit: {product_id}")
    
    db_product = get_product(db, product_id)
    if not db_product:
        print(f"🔴 [ADMIN] Produit non trouvé: {product_id}")
        raise HTTPException(status_code=404, detail="Produit non trouvé.")

    update_data = {
        k: v for k, v in {
            "name": name,
            "price": price,
            "description": description,
            "quantity": quantity,
            "id_categorie": category_id
        }.items() if v is not None
    }

    if image:
        # Supprimer l'ancienne image si elle existe
        if db_product.image_url and "static_images_products/" in db_product.image_url:
            old_filename = os.path.basename(db_product.image_url)
            old_path = os.path.join("static_images_products", old_filename)
            if os.path.exists(old_path):
                try:
                    os.remove(old_path)
                except OSError:
                    pass

        # Sauvegarder la nouvelle image
        ext = os.path.splitext(image.filename)[1]
        new_filename = f"{os.urandom(16).hex()}{ext}"
        file_path = os.path.join("static_images_products", new_filename)

        try:
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)
            update_data["image_url"] = f"static_images_products/{new_filename}"
        except Exception as e:
            print(f"🔴 [ADMIN] Erreur sauvegarde nouvelle image: {e}")
            raise HTTPException(status_code=500, detail=f"Erreur de sauvegarde de la nouvelle image : {e}")

    updated_product = update_product_fields(db=db, id_product=product_id, fields=update_data, current_user=current_admin)
    
    # Construire l'URL absolue pour la réponse
    if hasattr(updated_product, 'image_url') and updated_product.image_url:
        updated_product.image_url = _build_absolute_image_url(request, updated_product.image_url)
    
    print(f"🟢 [ADMIN] Produit mis à jour: {updated_product.name}")
    return updated_product

@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["🛍️ Produits Admin"])
def delete_product_api(
    product_id: str,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Supprime un produit
    """
    print(f"🔵 [ADMIN] Suppression produit: {product_id}")
    
    db_product = get_product(db, product_id)
    if not db_product:
        print(f"🔴 [ADMIN] Produit non trouvé pour suppression: {product_id}")
        raise HTTPException(status_code=404, detail="Produit non trouvé.")

    # Supprimer l'image associée
    if db_product.image_url and "static_images_products/" in db_product.image_url:
        image_filename = os.path.basename(db_product.image_url)
        image_path = os.path.join("static_images_products", image_filename)
        if os.path.exists(image_path):
            try:
                os.remove(image_path)
            except OSError:
                pass

    deleted = delete_products(db, product_id, current_admin)
    if not deleted:
        print(f"🔴 [ADMIN] Erreur suppression produit: {product_id}")
        raise HTTPException(status_code=500, detail="Erreur lors de la suppression.")
    
    print(f"🟢 [ADMIN] Produit supprimé: {product_id}")
    return


@router.patch("/products/{product_id}/stock", response_model=ProductOut, tags=["🛍️ Produits Admin"])
def update_product_stock(
    product_id: str,
    stock_data: StockUpdate = Body(...),
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Met à jour uniquement le stock d'un produit
    """
    print(f"🔵 [ADMIN] Mise à jour stock produit: {product_id} -> {stock_data.quantity}")
    
    # Vérifier l'existence du produit
    db_product = get_product(db, product_id)
    if not db_product:
        raise HTTPException(status_code=404, detail="Produit non trouvé.")

    # Mise à jour
    updated_product = update_product_fields(db=db, id_product=product_id, fields={"quantity": stock_data.quantity}, current_user=current_admin)
    
    print(f"🟢 [ADMIN] Stock mis à jour: {updated_product.name}")
    return updated_product


# ========================================
# 🔍 FILTRAGE AVANCÉ - PRODUITS
# ========================================

@router.get("/products/by-category/{category_id}", response_model=List[ProductOut], tags=["🔍 Filtrage Avancé Admin"])
def list_products_by_category(
    category_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Récupère tous les produits d'une catégorie
    """
    print(f"🔵 [ADMIN] Requête produits par catégorie: {category_id}")
    
    # Vérifier que la catégorie existe
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    products = db.query(Products).filter(
        Products.id_categorie == category_id
    ).offset(skip).limit(limit).all()
    
    print(f"🔵 [ADMIN] {len(products)} produits dans la catégorie {category_id}")
    return products


@router.get("/products/by-entreprise/{entreprise_id}", response_model=List[ProductOut], tags=["🔍 Filtrage Avancé Admin"])
def list_products_by_entreprise(
    entreprise_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Récupère tous les produits d'une entreprise
    """
    print(f"🔵 [ADMIN] Requête produits par entreprise: {entreprise_id}")
    
    products = db.query(Products).filter(
        Products.id_entreprise == entreprise_id
    ).offset(skip).limit(limit).all()
    
    print(f"🔵 [ADMIN] {len(products)} produits pour l'entreprise {entreprise_id}")
    return products


@router.get("/products/by-category/{category_id}/by-entreprise/{entreprise_id}", response_model=List[ProductOut], tags=["🔍 Filtrage Avancé Admin"])
def list_products_by_category_and_entreprise(
    category_id: str,
    entreprise_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Récupère les produits d'une catégorie ET d'une entreprise
    
    Combinaison des deux filtres pour une analyse fine
    """
    print(f"🔵 [ADMIN] Requête produits: catégorie {category_id}, entreprise {entreprise_id}")
    
    # Vérifier que la catégorie existe
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    products = db.query(Products).filter(
        (Products.id_categorie == category_id) &
        (Products.id_entreprise == entreprise_id)
    ).offset(skip).limit(limit).all()
    
    print(f"🔵 [ADMIN] {len(products)} produits trouvés")
    return products


# ========================================
# 🔍 FILTRAGE AVANCÉ - AVIS/REVIEWS
# ========================================

@router.get("/reviews/by-category/{category_id}", tags=["🔍 Filtrage Avancé Admin"])
def list_reviews_by_category(
    category_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Récupère tous les avis pour les produits d'une catégorie
    """
    print(f"🔵 [ADMIN] Requête avis par catégorie: {category_id}")
    
    # Vérifier que la catégorie existe
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    # Récupérer les IDs de produits de cette catégorie
    product_ids = db.query(Products.id).filter(
        Products.id_categorie == category_id
    ).all()
    
    product_ids = [p[0] for p in product_ids]
    
    if not product_ids:
        return {
            "category_id": category_id,
            "total": 0,
            "reviews": []
        }
    
    # Récupérer les avis pour ces produits
    reviews = db.query(Reviews).filter(
        Reviews.id_product.in_(product_ids)
    ).offset(skip).limit(limit).all()
    
    print(f"🔵 [ADMIN] {len(reviews)} avis trouvés dans la catégorie {category_id}")
    return {
        "category_id": category_id,
        "total": len(reviews),
        "reviews": reviews
    }


@router.get("/reviews/by-entreprise/{entreprise_id}", tags=["🔍 Filtrage Avancé Admin"])
def list_reviews_by_entreprise(
    entreprise_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Récupère tous les avis pour les produits d'une entreprise
    """
    print(f"🔵 [ADMIN] Requête avis par entreprise: {entreprise_id}")
    
    # Récupérer les IDs de produits de cette entreprise
    product_ids = db.query(Products.id).filter(
        Products.id_entreprise == entreprise_id
    ).all()
    
    product_ids = [p[0] for p in product_ids]
    
    if not product_ids:
        return {
            "entreprise_id": entreprise_id,
            "total": 0,
            "reviews": []
        }
    
    # Récupérer les avis pour ces produits
    reviews = db.query(Reviews).filter(
        Reviews.id_product.in_(product_ids)
    ).offset(skip).limit(limit).all()
    
    print(f"🔵 [ADMIN] {len(reviews)} avis trouvés pour l'entreprise {entreprise_id}")
    return {
        "entreprise_id": entreprise_id,
        "total": len(reviews),
        "reviews": reviews
    }


@router.get("/reviews/by-category/{category_id}/by-entreprise/{entreprise_id}", tags=["🔍 Filtrage Avancé Admin"])
def list_reviews_by_category_and_entreprise(
    category_id: str,
    entreprise_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: UtilisateurOut = Depends(get_current_admin)
):
    """
    🔵 ENDPOINT ADMIN - Récupère les avis pour une catégorie ET une entreprise
    
    Combinaison des deux filtres: avis sur les produits d'une catégorie ET d'une entreprise
    """
    print(f"🔵 [ADMIN] Requête avis: catégorie {category_id}, entreprise {entreprise_id}")
    
    # Vérifier que la catégorie existe
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    # Récupérer les IDs de produits de cette catégorie ET entreprise
    product_ids = db.query(Products.id).filter(
        (Products.id_categorie == category_id) &
        (Products.id_entreprise == entreprise_id)
    ).all()
    
    product_ids = [p[0] for p in product_ids]
    
    if not product_ids:
        return {
            "category_id": category_id,
            "entreprise_id": entreprise_id,
            "total": 0,
            "reviews": []
        }
    
    # Récupérer les avis pour ces produits
    reviews = db.query(Reviews).filter(
        Reviews.id_product.in_(product_ids)
    ).offset(skip).limit(limit).all()
    
    print(f"🔵 [ADMIN] {len(reviews)} avis trouvés")
    return {
        "category_id": category_id,
        "entreprise_id": entreprise_id,
        "total": len(reviews),
        "reviews": reviews
    }
