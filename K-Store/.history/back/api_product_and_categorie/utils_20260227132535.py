from fastapi import HTTPException, Request
from sqlalchemy.orm import Session
from typing import List, Optional

# ré-export des fonctions CRUD existantes dans les modules dédiés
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
    add_to_favorites, remove_from_favorites, get_user_favorites,
    is_favorite
)


def _build_absolute_image_url(request: Request, image_url: Optional[str]) -> Optional[str]:
    """Transforme un chemin d'image relatif en URL absolue.

    Ce helper était autrefois utilisé dans plusieurs routes pour que les
    URL d'image renvoyées aux clients soient entièrement qualifiées. Il
    n'appartient pas strictement au domaine métier, mais c'est pratique
    de l'avoir ici.
    """
    if image_url and not image_url.startswith(('http://', 'https://')):
        base_url = str(request.base_url).rstrip('/')
        if 'static_images_products' in image_url:
            filename = image_url.split('static_images_products/')[-1]
            return f"{base_url}/static_images_products/{filename}"
        else:
            return f"{base_url}/static_images_products/{image_url}"
    return image_url



