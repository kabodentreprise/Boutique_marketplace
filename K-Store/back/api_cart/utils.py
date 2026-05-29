from datetime import datetime
import datetime
from sqlalchemy.orm import Session
from models import CartItems, Products, Orders
from sqlalchemy import desc, func

# ----------------------------------------------------------
# Récupérer le panier (Items orphelins)
# ----------------------------------------------------------
def get_cart_by_user_id(db: Session, user_id: str):
    """
    Récupère tous les cart_items qui n'ont PAS de commande associée (order_id IS NULL).
    C'est le "panier actif".
    """
    items = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None
    ).all()

    cart_items = []
    total = 0.0

    for item in items:
        if item.products:
            # Construction de l'URL complète pour l'image
            image_url = item.products.image_url or ""
            if image_url and not image_url.startswith('http'):
                 image_url = f"http://127.0.0.1:8010/static_images_products/{image_url}"

            item_data = {
                "id": item.id,
                "product_id": item.id_product,
                "name": item.products.name,
                "price": float(item.products.price),
                "quantity": item.quantity,
                "image_url": image_url,
                "stock": item.products.quantity
            }
            cart_items.append(item_data)
            total += float(item.products.price) * item.quantity

    # Calcul TVA (similaire à api_order)
    # On importe TvaSettings pour récupérer le taux
    from models import TvaSettings
    from decimal import Decimal
    
    tva_rate = Decimal("0.0")
    try:
        setting = db.query(TvaSettings).filter(TvaSettings.is_active == True).first()
        if setting:
            tva_rate = Decimal(str(setting.tva_rate))
    except Exception as e:
        print(f"Erreur récupération TVA cart: {e}")

    total_ht = Decimal(str(total))
    tva_amount = total_ht * (tva_rate / Decimal("100"))
    total_ttc = total_ht + tva_amount

    return {
        "user_id": user_id,
        "order_id": None, # Plus d'ID de commande panier
        "items": cart_items,
        "total": float(total_ttc), # Total TTC pour l'affichage
        "subtotal": float(total_ht),
        "tva_amount": float(tva_amount),
        "items_count": len(cart_items)
    }


# ----------------------------------------------------------
# Vider le panier après paiement
# ----------------------------------------------------------
def clear_cart_items(db: Session, user_id: str):
    """
    Supprime tous les items orphelins du panier.
    Utilisé si on veut vider sans créer de commande (ex: bouton Vider).
    """
    db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None
    ).delete(synchronize_session=False)
    db.commit()


# ----------------------------------------------------------
# 🔄 Modifier quantité d’un produit
# ----------------------------------------------------------
def set_cart_item_quantity(db: Session, user_id: str, product_id: str, quantity: int):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        return None

    # Chercher l'item orphelin
    db_cart_item = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None,
        CartItems.id_product == product_id
    ).first()

    # supprimer si quantité <= 0
    if db_cart_item and quantity <= 0:
        db.delete(db_cart_item)
        db.commit()
        return None

    # vérifier stock
    if quantity > product.quantity:
        return None  # Stock insuffisant

    if not db_cart_item:
        # Item non trouvé dans le panier
        return None

    db_cart_item.quantity = quantity
    db.commit()
    db.refresh(db_cart_item)
    return db_cart_item

# ----------------------------------------------------------
def get_cart_items(db: Session, user_id: str):
    return db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None
    ).all()

# Supprimer un item du panier
# ----------------------------------------------------------
def remove_item_from_cart(db: Session, cart_item_id: str):
    # On vérifie juste que c'est un item sans commande (pour sécurité)
    # Idéalement vérifier le user_id aussi si passé
    item = db.query(CartItems).filter(
        CartItems.id == cart_item_id,
        CartItems.order_id == None
    ).first()
    
    if item:
        db.delete(item)
        db.commit()
    return item



# ----------------------------------------------------------
# ➕ Ajouter un produit au panier
# ----------------------------------------------------------
def add_item_to_cart(db: Session, user_id: str, product_id: str, quantity: int = 1):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        print(f"Produit {product_id} non trouvé")
        return None

    if product.quantity < quantity:
        print("Stock insuffisant")
        return None

    # Chercher item existant orphelin
    db_cart_item = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None,
        CartItems.id_product == product_id
    ).first()

    if db_cart_item:
        # augmenter quantité
        new_quantity = db_cart_item.quantity + quantity
        if new_quantity > product.quantity:
            print("Quantité demandée > stock")
            return None

        db_cart_item.quantity = new_quantity
        db.commit()
        db.refresh(db_cart_item)
        return db_cart_item

    # sinon créer un item SANS order_id
    new_item = CartItems(
        id_utilisateur=user_id,
        id_product=product_id,
        quantity=quantity,
        order_id=None # IMPORTANT: Pas de commande liée
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


# ----------------------------------------------------------
# ➕ Incrémenter quantité (+1)
# ----------------------------------------------------------
def increment_cart_item(db: Session, user_id: str, product_id: str):
    return add_item_to_cart(db, user_id, product_id, quantity=1)


# ----------------------------------------------------------
# ➖ Décrémenter quantité (-1)
# ----------------------------------------------------------
def decrement_cart_item(db: Session, user_id: str, product_id: str):
    db_cart_item = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None,
        CartItems.id_product == product_id
    ).first()

    if not db_cart_item:
        return None

    if db_cart_item.quantity > 1:
        db_cart_item.quantity -= 1
        db.commit()
        db.refresh(db_cart_item)
        return db_cart_item
    else:
        # Si quantité atteint 0, on supprime
        db.delete(db_cart_item)
        db.commit()
        return {"message": "Item deleted"}


