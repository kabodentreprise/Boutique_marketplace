from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models import Utilisateur
from security import get_current_user
from crud.crud_user import (
    get_cart_by_user_id,
    get_cart_summary,
    move_cart_to_order,
    add_item_to_cart,
    set_cart_item_quantity,
    remove_item_from_cart,
    increment_cart_item,
    decrement_cart_item,
    clear_cart_items
)
from database import get_db
from schemas import ReviewCreate

# NOTE: la logique métier a été déplacée dans crud/crud_cart.py ; utils.py reste pour compatibilité éventuelle


router = APIRouter()

# ----------------------------------------------------------
#  Récupérer le panier de l'utilisateur connecté
# ----------------------------------------------------------
@router.get("/cart/")
def get_user_cart(
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        cart_data = get_cart_by_user_id(db, current_user.id)
        return cart_data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Erreur lors de la récupération du panier: {e}"
        )


@router.get("/cart/summary")
def get_cart_summary_api(
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retourne un dictionnaire des totaux par entreprise pour le panier."""
    try:
        summary = get_cart_summary(db, current_user.id)
        return {"summary": summary}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/cart/checkout/{order_id}")
def checkout_cart(
    order_id: str,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Transfère les items du panier vers la commande spécifiée.
    Utile pour le service de commande après création d'un ordre.
    """
    try:
        totals = move_cart_to_order(db, current_user.id, order_id)
        return {"totals_by_entreprise": totals}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


from schemas import CartItemCreate, CartItemBase

# ----------------------------------------------------------
#  Ajouter un produit au panier
# ----------------------------------------------------------
@router.post("/cart/add")
def add_to_cart(
    item: CartItemCreate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        cart_item = add_item_to_cart(
            db,
            current_user.id,
            item.product_id,
            item.entreprise_id,
            item.quantity
        )
        if not cart_item:
            raise HTTPException(status_code=400, detail="Impossible d'ajouter le produit (Stock suffisant ?) or entreprise invalide")
        return {"message": "Produit ajouté au panier", "item": cart_item}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur ajout panier: {str(e)}")


# ----------------------------------------------------------
# Mettre à jour la quantité
# ----------------------------------------------------------
@router.put("/cart/update")
def update_cart_quantity(
    item: CartItemBase,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        cart_item = set_cart_item_quantity(
            db,
            current_user.id,
            item.product_id,
            item.quantity,
            item.entreprise_id
        )
        if not cart_item:
           # Si null, soit produit pas trouvé, soit stock insuffisant, soit item supprimé (qte<=0)
           # On renvoie un message générique ou succès si suppression
           if item.quantity <= 0:
               return {"message": "Produit retiré du panier"}
           raise HTTPException(status_code=400, detail="Impossible de mettre à jour (Stock insuffisant ?) ou entreprise incorrecte")
        
        return {"message": "Quantité mise à jour", "item": cart_item}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur mise à jour: {str(e)}")


# ----------------------------------------------------------
#  Supprimer un item spécifique
# ----------------------------------------------------------
@router.delete("/cart/item/{cart_item_id}")
def remove_from_cart(
    cart_item_id: str,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # On pourrait vérifier que l'item appartient bien au user, 
        # mais remove_item_from_cart prend juste l'ID.
        # Idéalement il faudrait vérifier l'appartenance.
        item = remove_item_from_cart(db, cart_item_id)
        if not item:
            raise HTTPException(status_code=404, detail="Item non trouvé")
        return {"message": "Produit retiré du panier"}
    except HTTPException:
        raise


# ----------------------------------------------------------
# Incrémenter (+1)
# ----------------------------------------------------------
@router.post("/cart/increment")
def increment_item(
    item: CartItemBase,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        cart_item = increment_cart_item(db, current_user.id, item.product_id, item.entreprise_id)
        if not cart_item:
             # Peut-être stock insuffisant ou entreprise manquante
             raise HTTPException(status_code=400, detail="Impossible d'ajouter (Stock ? ou entreprise incorrecte)")
        return {"message": "Quantité augmentée", "item": cart_item}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ----------------------------------------------------------
# Décrémenter (-1)
# ----------------------------------------------------------
@router.post("/cart/decrement")
def decrement_item(
    item: CartItemBase,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        result = decrement_cart_item(db, current_user.id, item.product_id, item.entreprise_id)
        if not result:
             # Peut arriver si item n'existe pas
             raise HTTPException(status_code=404, detail="Item non trouvé")
        return {"message": "Quantité réduite", "result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



# ----------------------------------------------------------
# Vider le panier
# ----------------------------------------------------------
@router.delete("/cart/clear")
def clear_cart(
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        clear_cart_items(db, current_user.id)
        return {"message": "Panier vidé avec succès"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur vidage panier: {str(e)}")
