from datetime import datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from models import CartItems, Products


def get_cart_by_user_id(db: Session, user_id: str):
    """
    Retourne le panier actif d'un utilisateur (articles sans order_id).
    """
    items = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None
    ).all()


def get_cart_summary(db: Session, user_id: str):
    """Calcule le sous-total par entreprise pour le panier actif."""
    from decimal import Decimal

    items = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None
    ).all()
    summary = {}
    for item in items:
        price = float(item.products.price) if item.products else 0.0
        subtotal = price * item.quantity
        summary.setdefault(item.id_entreprise, 0.0)
        summary[item.id_entreprise] += subtotal
    return summary

    cart_items = []
    total = Decimal("0.0")

    for item in items:
        if item.products:
            image_url = item.products.image_url or ""
            if image_url and not image_url.startswith(('http://', 'https://')):
                image_url = f"http://127.0.0.1:8010/static_images_products/{image_url}"

            item_data = {
                "id": item.id,
                "product_id": item.id_product,
                "entreprise_id": item.id_entreprise,
                "name": item.products.name,
                "price": float(item.products.price),
                "quantity": item.quantity,
                "image_url": image_url,
                "stock": item.products.quantity
            }
            cart_items.append(item_data)
            total += Decimal(str(item.products.price)) * item.quantity

    # calcul TVA
    from models import TvaSettings
    tva_rate = Decimal("0.0")
    try:
        setting = db.query(TvaSettings).filter(TvaSettings.is_active == True).first()
        if setting:
            tva_rate = Decimal(str(setting.tva_rate))
    except Exception:
        pass

    total_ht = total
    tva_amount = total_ht * (tva_rate / Decimal("100"))
    total_ttc = total_ht + tva_amount

    return {
        "user_id": user_id,
        "order_id": None,
        "items": cart_items,
        "total": float(total_ttc),
        "subtotal": float(total_ht),
        "tva_amount": float(tva_amount),
        "items_count": len(cart_items)
    }


def clear_cart_items(db: Session, user_id: str):
    """Supprime tous les items orphelins pour l'utilisateur."""
    db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None
    ).delete(synchronize_session=False)
    db.commit()


def set_cart_item_quantity(db: Session, user_id: str, product_id: str, quantity: int, entreprise_id: str = None):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        return None

    filters = [
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None,
        CartItems.id_product == product_id
    ]
    if entreprise_id:
        filters.append(CartItems.id_entreprise == entreprise_id)
    db_cart_item = db.query(CartItems).filter(*filters).first()

    if db_cart_item and quantity <= 0:
        db.delete(db_cart_item)
        db.commit()
        return None

    if quantity > product.quantity:
        return None

    if not db_cart_item:
        return None

    db_cart_item.quantity = quantity
    db.commit()
    db.refresh(db_cart_item)
    return db_cart_item


def get_cart_items(db: Session, user_id: str):
    return db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None
    ).all()


def remove_item_from_cart(db: Session, cart_item_id: str):
    item = db.query(CartItems).filter(
        CartItems.id == cart_item_id,
        CartItems.order_id == None
    ).first()
    if item:
        db.delete(item)
        db.commit()
    return item


def add_item_to_cart(db: Session, user_id: str, product_id: str, entreprise_id: str, quantity: int = 1):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        print(f"Produit {product_id} non trouvé")
        return None

    if product.id_entreprise and product.id_entreprise != entreprise_id:
        print("Mauvaise entreprise pour le produit")
        return None

    if product.quantity < quantity:
        print("Stock insuffisant")
        return None

    db_cart_item = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None,
        CartItems.id_product == product_id,
        CartItems.id_entreprise == entreprise_id
    ).first()

    if db_cart_item:
        new_quantity = db_cart_item.quantity + quantity
        if new_quantity > product.quantity:
            print("Quantité demandée > stock")
            return None
        db_cart_item.quantity = new_quantity
        db.commit()
        db.refresh(db_cart_item)
        return db_cart_item

    new_item = CartItems(
        id_utilisateur=user_id,
        id_product=product_id,
        id_entreprise=entreprise_id,
        quantity=quantity,
        order_id=None
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


def increment_cart_item(db: Session, user_id: str, product_id: str, entreprise_id: str):
    return add_item_to_cart(db, user_id, product_id, entreprise_id, quantity=1)


def move_cart_to_order(db: Session, user_id: str, order_id: str):
    """Déplace les items du panier vers des lignes de commande et génère
    les enregistrements OrdersEntreprise.

    Retourne un dict {entreprise_id: subtotal}
    """
    from models import OrderItems, OrdersEntreprise

    items = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None
    ).all()
    if not items:
        return {}

    totals = {}
    for item in items:
        price = float(item.products.price) if item.products else 0.0
        name = item.products.name if item.products else ""
        line_total = price * item.quantity

        # création de la ligne de commande avec l'id_entreprise copié
        oi = OrderItems(
            order_id=order_id,
            id_entreprise=item.id_entreprise,      # ← ici
            product_id=item.id_product,
            product_name_snapshot=name,
            unit_price_snapshot=price,
            quantity=item.quantity,
            line_total=line_total
        )
        db.add(oi)

        # lier le panier à l'ordre pour l'historique
        item.order_id = order_id

        totals.setdefault(item.id_entreprise, 0.0)
        totals[item.id_entreprise] += line_total

    db.commit()

    # créer un enregistrement OrdersEntreprise par entreprise
    for ent_id, subtotal in totals.items():
        oe = OrdersEntreprise(
            order_id=order_id,
            id_entreprise=ent_id,
            subtotal_products=subtotal,
            status="pending"
        )
        db.add(oe)
    db.commit()

    return totals


def decrement_cart_item(db: Session, user_id: str, product_id: str, entreprise_id: str = None):
    filters = [
        CartItems.id_utilisateur == user_id,
        CartItems.order_id == None,
        CartItems.id_product == product_id
    ]
    if entreprise_id:
        filters.append(CartItems.id_entreprise == entreprise_id)
    db_cart_item = db.query(CartItems).filter(*filters).first()

    if not db_cart_item:
        return None

    if db_cart_item.quantity > 1:
        db_cart_item.quantity -= 1
        db.commit()
        db.refresh(db_cart_item)
        return db_cart_item
    else:
        db.delete(db_cart_item)
        db.commit()
        return {"message": "Item deleted"}