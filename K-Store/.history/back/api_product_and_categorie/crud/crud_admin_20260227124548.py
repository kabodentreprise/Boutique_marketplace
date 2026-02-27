from fastapi import HTTPException, Request
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from models import Categories
from schemas import CategoryBase, UtilisateurOut
from typing import List, Optional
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

# === Catégorie (admin) ===

def generate_unique_category_id(db: Session) -> str:
    """
    Génère un ID hexadécimal unique de 12 caractères pour la table Categories.
    Vérifie l'unicité dans la base de données.
    """
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Categories).filter(Categories.id == new_id).first()
        if not exists:
            return new_id

def create_category(db: Session, category_data: CategoryBase, current_user: UtilisateurOut) -> Optional[Categories]:
    """
    Crée une nouvelle catégorie.
    ✅ ADMIN ONLY - Les administrateurs peuvent créer des catégories
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent créer des catégories"
        )
    
    try:
        new_category_id = generate_unique_category_id(db)
        db_category = Categories(
            id=new_category_id,
            name=category_data.name
        )
        db.add(db_category)
        db.commit()
        db.refresh(db_category)
        return db_category
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Catégorie déjà existante")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la création : {str(e)}")

def get_categories(db):
    """Récupère toutes les catégories (lecture publique)."""
    return db.query(Categories).all()

def delete_category(db: Session, category_id: str, current_user: UtilisateurOut) -> bool:
    """
    Supprime une catégorie par son ID.
    ✅ ADMIN ONLY - Seuls les administrateurs peuvent supprimer
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent supprimer des catégories"
        )
    
    category = db.query(Categories).filter(Categories.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    db.delete(category)
    db.commit()
    return True

def get_category_by_name(db: Session, name: str) -> Optional[Categories]:
    """Récupère une catégorie par son nom."""
    return db.query(Categories).filter(Categories.name == name).first()

def update_category(db: Session, category_id: str, name: str, current_user: UtilisateurOut) -> Optional[Categories]:
    """
    Met à jour une catégorie.
    ✅ ADMIN ONLY - Seuls les administrateurs peuvent modifier
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Seuls les administrateurs peuvent modifier les catégories"
        )
    
    db_category = db.query(Categories).filter(Categories.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    
    db_category.name = name
    db.commit()
    db.refresh(db_category)
    return db_category

def count_categories(db: Session) -> int:
    """Compte le nombre total de catégories."""
    from sqlalchemy import func
    return db.query(func.count(Categories.id)).scalar()
