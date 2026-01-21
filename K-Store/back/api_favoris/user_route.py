from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from models import Utilisateur, Products, Favorites
from security import get_current_user
from utils import get_user_favorites, add_favorite, remove_favorite, is_product_in_favorites
from database import get_db
import traceback
from schemas import FavoritesResponse, ProductOut
import secrets

router = APIRouter()

@router.get("/favorites/", response_model=FavoritesResponse)
def get_user_favorites_endpoint(
    current_user: Utilisateur = Depends(get_current_user), 
    db: Session = Depends(get_db),
    request: Request = None  # Ajoute le paramètre Request
):
    """
    Récupère les favoris de l'utilisateur connecté
    """
    try:
        print(f"🔍 [FAVORITES] Récupération des favoris pour user_id: {current_user.id}")
        
        # Passe la requête à la fonction pour construire les URLs
        favorites = get_user_favorites(db, current_user.id, request)
        
        print(f"✅ [FAVORITES] {len(favorites)} favoris trouvés")
        
        return {
            "id_utilisateur": current_user.id,
            "favorites": favorites,
            "count": len(favorites)
        }
    except Exception as e:
        print(f"❌ [FAVORITES] Erreur: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des favoris: {str(e)}"
        )


@router.post("/favorites/add/{product_id}")
def add_product_to_favorites(
    product_id: str, 
    current_user: Utilisateur = Depends(get_current_user), 
    db: Session = Depends(get_db),
    request: Request = None
):
    """
    Ajoute un produit aux favoris de l'utilisateur connecté
    """
    try:
        print(f"➕ [FAVORITES] Ajout favori - User: {current_user.id}, Produit: {product_id}")
        
        # Vérifier si le produit est déjà dans les favoris
        if is_product_in_favorites(db, current_user.id, product_id):
            print(f"⚠️ [FAVORITES] Produit {product_id} déjà dans les favoris")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ce produit est déjà dans vos favoris"
            )
        
        fav = add_favorite(db, current_user.id, product_id)
        if not fav:
            print(f"❌ [FAVORITES] Produit {product_id} non trouvé dans la base")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Impossible d'ajouter le produit aux favoris. Produit non trouvé."
            )
        
        print(f"✅ [FAVORITES] Favori ajouté: {fav.id}")
        return {
            "message": "Produit ajouté aux favoris avec succès",
            "favorite_id": fav.id
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ [FAVORITES] Erreur inattendue: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur serveur: {str(e)}"
        )

@router.delete("/favorites/remove/{product_id}")
def remove_product_from_favorites(
    product_id: str, 
    current_user: Utilisateur = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """
    Retire un produit des favoris de l'utilisateur connecté
    """
    try:
        print(f"➖ [FAVORITES] Suppression favori - User: {current_user.id}, Produit: {product_id}")
        success = remove_favorite(db, current_user.id, product_id)
        if not success:
            print(f"⚠️ [FAVORITES] Produit {product_id} non trouvé dans les favoris")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Produit non trouvé dans vos favoris"
            )
        
        print(f"✅ [FAVORITES] Favori supprimé")
        return {"message": "Produit retiré des favoris avec succès"}
        
    except Exception as e:
        print(f"❌ [FAVORITES] Erreur: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la suppression: {str(e)}"
        )

@router.get("/favorites/check/{product_id}")
def check_product_in_favorites(
    product_id: str,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Vérifie si un produit est dans les favoris de l'utilisateur
    """
    try:
        is_favorite = is_product_in_favorites(db, current_user.id, product_id)
        print(f"🔍 [FAVORITES] Check - User: {current_user.id}, Produit: {product_id}, IsFavorite: {is_favorite}")
        return {
            "product_id": product_id,
            "is_favorite": is_favorite
        }
    except Exception as e:
        print(f"❌ [FAVORITES] Erreur check: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la vérification: {str(e)}"
        )