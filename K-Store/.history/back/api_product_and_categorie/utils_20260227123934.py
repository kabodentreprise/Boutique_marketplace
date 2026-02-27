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






