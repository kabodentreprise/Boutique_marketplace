from fastapi import HTTPException, Request
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload
from models import Products, Entreprise
from typing import List, Optional
from schemas import ProductBase, UtilisateurOut
import secrets


def _build_absolute_image_url(request: Request, image_url: Optional[str]) -> Optional[str]:
    """
    Construit une URL absolue pour une image
    """
    if image_url and not image_url.startswith(('http://', 'https://')):
        base_url = str(request.base_url).rstrip('/')
        
        # Si l'URL contient déjà le chemin static_images_products, on l'utilise directement
        if 'static_images_products' in image_url:
            # Extraire juste le nom du fichier
            filename = image_url.split('static_images_products/')[-1]
            return f"{base_url}/static_images_products/{filename}"
        else:
            # Sinon, on suppose que c'est juste un nom de fichier
            return f"{base_url}/static_images_products/{image_url}"
    
    return image_url

# === Produits (entreprise et admin) ===

def generate_unique_id_product(db: Session) -> str:
    """
    Génère un ID hexadécimal unique de 12 caractères pour la table Products.
    Vérifie l'unicité dans la base de données.
    """
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Products).filter(Products.id == new_id).first()
        if not exists:
            return new_id


def get_products(db: Session, skip: int = 0, limit: int = 100, search: Optional[str] = None, category_id: Optional[str] = None) -> List[Products]:
    """
    Récupère une liste de produits avec leurs catégories.
    Supporte la pagination, la recherche par nom/description et le filtrage par catégorie.
    """
    query = db.query(Products).options(joinedload(Products.categories))

    if search:
        query = query.filter(
            (Products.name.ilike(f"%{search}%")) |
            (Products.description.ilike(f"%{search}%"))
        )
    
    if category_id:
        query = query.filter(Products.id_categorie == category_id)

    return query.offset(skip).limit(limit).all()


def get_product(db: Session, id_product: str) -> Optional[Products]:
    """Récupère un seul produit par son ID avec sa catégorie."""
    return db.query(Products).options(joinedload(Products.categories)).filter(Products.id == id_product).first()


def create_product(db: Session, product_data: ProductBase, current_user: UtilisateurOut) -> Optional[Products]:
    try:
        # Seules les entreprises peuvent créer des produits
        if not current_user.is_entreprise:
            raise HTTPException(
                status_code=403,
                detail="Seules les entreprises peuvent créer des produits"
            )

        # Forcer l'association au compte entreprise courant
        product_data.id_entreprise = current_user.id

        new_id_product = generate_unique_id_product(db)
        db_product = Products(
            id=new_id_product,
            **product_data.model_dump()
        )
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        return db_product
    except HTTPException:
        raise
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Erreur d'intégrité - Vérifiez les données")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la création : {str(e)}")


def update_product(db: Session, id_product: str, product_data: ProductBase, current_user: UtilisateurOut) -> Optional[Products]:
    db_product = db.query(Products).filter(Products.id == id_product).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérification des droits de modification
    is_owner = db_product.id_entreprise == current_user.id
    if not current_user.is_admin and not (current_user.is_entreprise and is_owner):
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier ce produit"
        )
    
    try:
        for key, value in product_data.model_dump(exclude_unset=True).items():
            # Interdire la modification de l'association entreprise via cette route
            if key == "id_entreprise":
                continue
            setattr(db_product, key, value)
        db.commit()
        db.refresh(db_product)
        return db_product
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la mise à jour : {str(e)}")


def update_product_fields(db: Session, id_product: str, fields: dict, current_user: UtilisateurOut) -> Optional[Products]:
    db_product = db.query(Products).filter(Products.id == id_product).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérification des droits
    is_owner = db_product.id_entreprise == current_user.id
    if not current_user.is_admin and not (current_user.is_entreprise and is_owner):
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier ce produit"
        )
    
    try:
        for key, value in fields.items():
            # Ne permettre de changer id_entreprise que pour les admins
            if key == "id_entreprise" and not current_user.is_admin:
                continue
            setattr(db_product, key, value)
        db.commit()
        db.refresh(db_product)
        return db_product
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la mise à jour : {str(e)}")


def delete_products(db: Session, id_product: str, current_user: UtilisateurOut) -> bool:
    product = db.query(Products).filter(Products.id == id_product).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérification des droits
    is_owner = product.id_entreprise == current_user.id
    if not current_user.is_admin and not (current_user.is_entreprise and is_owner):
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de supprimer ce produit"
        )
    
    db.delete(product)
    db.commit()
    return True


def get_product_details(db: Session, id_product: str) -> Optional[Products]:
    return db.query(Products).options(joinedload(Products.categories)).filter(Products.id == id_product).first()


def get_products_by_category(db: Session, id_categorie: str) -> List[Products]:
    try:
        return db.query(Products).filter(Products.id_categorie == id_categorie).all()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération des produits: {str(e)}")

def search_products(db: Session, query: str, limit: int = 10) -> List[Products]:
    """
    Recherche les produits par nom ou description et retourne des suggestions existantes.
    """
    return db.query(Products).filter(
        (Products.name.ilike(f"%{query}%")) |
        (Products.description.ilike(f"%{query}%"))
    ).limit(limit).all()


def get_entreprise_products(db: Session, id_entreprise: str, skip: int = 0, limit: int = 100) -> List[Products]:
    """
    Récupère les produits créés par une entreprise spécifique.
    ✅ ENTREPRISE - Voir ses propres produits
    """
    return db.query(Products).filter(
        Products.id_entreprise == id_entreprise
    ).offset(skip).limit(limit).all()


def get_entreprise_products_by_category(db: Session, id_entreprise: str, id_categorie: str) -> List[Products]:
    """
    Récupère les produits d'une entreprise filtrés par catégorie.
    ✅ ENTREPRISE - Voir ses produits par catégorie
    """
    return db.query(Products).filter(
        (Products.id_entreprise == id_entreprise) &
        (Products.id_categorie == id_categorie)
    ).all()


def search_entreprise_products(db: Session, id_entreprise: str, query: str, limit: int = 10) -> List[Products]:
    """
    Recherche les produits créés par une entreprise par nom ou description.
    ✅ ENTREPRISE - Chercher ses propres produits
    """
    return db.query(Products).filter(
        (Products.id_entreprise == id_entreprise) &
        ((Products.name.ilike(f"%{query}%")) | (Products.description.ilike(f"%{query}%")))
    ).limit(limit).all()


def update_product_image(db: Session, id_product: str, image_url: str, current_user: UtilisateurOut) -> Optional[Products]:
    """
    Met à jour l'image d'un produit.
    ✅ ENTREPRISE - Modifier l'image de ses produits
    ✅ ADMIN - Modifier l'image de n'importe quel produit
    """
    db_product = db.query(Products).filter(Products.id == id_product).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    # Vérification des droits
    is_owner = db_product.id_entreprise == current_user.id
    if not current_user.is_admin and not (current_user.is_entreprise and is_owner):
        raise HTTPException(
            status_code=403,
            detail="Vous n'avez pas le droit de modifier ce produit"
        )
    
    try:
        db_product.image_url = image_url
        db.commit()
        db.refresh(db_product)
        return db_product
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la mise à jour de l'image : {str(e)}")
