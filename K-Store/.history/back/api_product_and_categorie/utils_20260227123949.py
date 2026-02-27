from fastapi import HTTPException, Request
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload
from models import Products, Categories
from typing import List, Optional
from schemas import CategoryBase, ProductBase, UtilisateurOut
from security import get_password_hash
import secrets

# ========================================
# 🔐 UTILITAIRES AVEC SYSTÈME 3 ACTEURS
# ========================================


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


# CRUD modules are split per actor; see `crud` package for details

from crud.crud_admin import (
    generate_unique_category_id, create_category, get_categories,
    get_category_by_name, update_category, delete_category, count_categories
)
from crud.crud_entreprise import (
    generate_unique_id_product, get_products, get_product, create_product,
    update_product, update_product_fields, delete_products,
    get_product_details, get_products_by_category, search_products
)
from crud.crud_user import (
    create_review, update_review, delete_review, get_product_reviews,
    add_to_favorites, remove_from_favorites, get_user_favorites, is_favorite
)






