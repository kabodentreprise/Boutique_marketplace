from datetime import datetime
import logging
from fastapi import HTTPException, Request
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload
from models import Utilisateur, Products, CartItems, Orders, OrderHistory, Payments, Facture, TvaSettings
from typing import List, Optional
from schemas import OrderStatus, OrderCreate
from decimal import Decimal
import re, os, secrets, httpx
from typing import Dict, Union, List as TypeList
from dotenv import load_dotenv

load_dotenv(override=True)

import io
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer

# --- CONFIGURATION FACTURE ---
COMPANY_NAME = "K-Store (By Kabod)"
COMPANY_ADDRESS = "Cotonou, Bénin"
COMPANY_EMAIL = "contact@kstore.com"

# FedaPay Configuration
FEDAPAY_SECRET_KEY = os.getenv("FEDAPAY_SECRET_KEY")
print(f"DEBUG: Loaded FEDAPAY_SECRET_KEY: {FEDAPAY_SECRET_KEY[:10]}..." if FEDAPAY_SECRET_KEY else "DEBUG: FEDAPAY_SECRET_KEY is None")
FEDAPAY_API_BASE_URL = os.getenv("FEDAPAY_API_BASE_URL", "https://api.fedapay.com")

def get_current_tva_rate(db: Session) -> Decimal:
    """Récupère le taux de TVA actif depuis la base de données (en pourcentage, ex: 18.0)."""
    try:
        setting = db.query(TvaSettings).filter(TvaSettings.is_active == True).first()
        if setting:
            return Decimal(str(setting.tva_rate))
        return Decimal("0.0")
    except Exception as e:
        print(f"Erreur récupération TVA: {e}")
        return Decimal("0.0")

VALID_SALES_STATUSES = [
    OrderStatus.PAYE.value,
    OrderStatus.PRET.value,
    OrderStatus.EN_CHEMIN.value,
    OrderStatus.LIVRE.value
]

async def verify_fedapay_transaction(transaction_id: str) -> dict:
    """Vérifie le statut d'une transaction via l'API FedaPay."""
    env_mode = os.getenv("ENV", "Prd")
    
    if not FEDAPAY_SECRET_KEY:
        print("WARNING: FEDAPAY_SECRET_KEY not set in api_order!")
        # BYPASS DEV: Si pas de clé en Dev, on valide pour tester le flux
        if env_mode == "Dev":
            print(f"DEBUG: DEV MODE - Siulation succès pour transaction {transaction_id}")
            return {"status": "approved", "id": transaction_id}
        return {"status": "error", "message": "Configuration error"}

    url = f"{FEDAPAY_API_BASE_URL}/v1/transactions/{transaction_id}"
    headers = {
        "Authorization": f"Bearer {FEDAPAY_SECRET_KEY}",
        "Content-Type": "application/json"
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print(f"DEBUG: FedaPay Response: {data}")
            trx = data.get("v1/transaction", {})
            
            # BYPASS DEV: Si pending en dev, on valide pour avancer
            if env_mode == "Dev" and trx.get("status") == "pending":
                 print(f"⚠️ WARNING: DEV MODE - Status 'pending' transformé en 'approved' pour transaction {transaction_id}")
                 trx["status"] = "approved"
            
            return trx
        elif response.status_code == 401:
            print("ERROR: FedaPay 401 Unauthorized. Key is invalid.")
            # BYPASS DEV: Si erreur 401 en Dev, on valide pour ne pas bloquer
            if env_mode == "Dev":
                print(f"⚠️ WARNING: DEV MODE - Erreur 401 ignorée. Validation forcée pour {transaction_id}")
                return {"status": "approved", "id": transaction_id}
            
            return {"status": "error_auth", "message": "Clé API FedaPay invalide"}
        else:
            print(f"FedaPay Error: {response.status_code} - {response.text}")
            return {"status": "error", "message": f"FedaPay Error {response.status_code}"}
    except Exception as e:
        print(f"FedaPay Exception: {e}")
        return {"status": "error_network", "message": str(e)}

def create_payment_record(db: Session, order: Orders, transaction_id: str, amount: Decimal, customer_phone: str = ""):
    """Crée un enregistrement de paiement."""
    payment_id = secrets.token_hex(6)
    new_payment = Payments(
        id=payment_id,
        order_id=order.id,
        status="approved",
        transaction_id=transaction_id,
        amount=amount,
        customer_phone=customer_phone,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(new_payment)
    return new_payment

def create_invoice(db: Session, order: Orders, transaction_id: str, items: List[CartItems] = None):
    """Crée une facture pour une commande payée."""
    facture_id = secrets.token_hex(6)
    
    description = f"Facture pour la commande {order.id}"
    if items:
        # Construction de la description détaillée: "Produit A (x2) : 1000, Produit B (x1) : 500"
        desc_parts = []
        for item in items:
            product_name = item.products.name if item.products else "Article"
            product_price = item.products.price if item.products else 0
            desc_parts.append(f"{product_name} (x{item.quantity}) : {product_price}")
        description = ", ".join(desc_parts)
    
    new_facture = Facture(
        id=facture_id,
        id_utilisateur=order.user_id,
        order_id=order.id,
        date_creation=datetime.utcnow(),
        date_modif=datetime.utcnow(),
        total=order.total,
        reference=f"INV-{datetime.now().strftime('%Y%m%d')}-{order.id[:4].upper()}",
        description=description[:255], # Limite de 255 caractères selon le modèle souvent utilisé
        id_transaction=transaction_id
    )
    db.add(new_facture)
    return new_facture  

# --- Fonctions CRUD pour les Commandes (Orders) ---
def _build_absolute_image_url(request: Request, image_url: Optional[str]) -> Optional[str]:
    """
    Construit une URL absolue pour une image à partir de son chemin relatif.
    """
    if image_url and not image_url.startswith(('http://', 'https://')):
        clean_image_url = image_url.lstrip('/')
        # Si le chemin commence déjà par 'static/', ne pas doubler le préfixe
        if clean_image_url.startswith('static/'):
            return f"{str(request.base_url).rstrip('/')}/{clean_image_url}"
        # Si c'est juste un nom de fichier (pas de sous-dossier), le placer sous 'images/'
        if '/' not in clean_image_url:
            clean_image_url = f"images/{clean_image_url}"
        return f"{str(request.base_url).rstrip('/')}/static/{clean_image_url}"
    return image_url

def check_stock_availability(db: Session, cart_items: List[CartItems]):
    """Vérifie si tous les produits du panier sont disponibles en stock."""
    for item in cart_items:
        product = db.query(Products).filter(Products.id == item.id_product).first()
        if not product:
            raise HTTPException(status_code=400, detail=f"Produit non trouvé: {item.id_product}")
        if product.quantity < item.quantity:
            raise HTTPException(
                status_code=400, 
                detail=f"Stock insuffisant pour {product.name}. Disponible: {product.quantity}, Demandé: {item.quantity}"
            )

def reduce_order_stock(db: Session, order: Orders):
    """Réduit le stock des produits d'une commande s'il n'a pas déjà été réduit (idempotence via OrderHistory)."""
    # Vérifier dans l'historique si le stock a déjà été réduit
    stock_history = db.query(OrderHistory).filter(
        OrderHistory.order_id == order.id,
        OrderHistory.nouveau_statut == "STOCK_REDUIT"
    ).first()
    
    if stock_history:
        print(f"DEBUG: Stock already reduced for order {order.id} (found in history)")
        return

    print(f"DEBUG: Reducing stock for order {order.id}")
    for item in order.cart_items:
        product = db.query(Products).filter(Products.id == item.id_product).first()
        if product:
            if product.quantity < item.quantity:
                print(f"WARNING: Stock lower than required for {product.name} ({product.quantity} < {item.quantity})")
            
            product.quantity -= item.quantity
            print(f"DEBUG: Product {product.name} stock reduced to {product.quantity}")
    
    # Marquer dans l'historique que le stock est réduit pour cette commande
    try:
        new_history = OrderHistory(
            id=generate_unique_order_history_id(db),
            order_id=order.id,
            ancien_statut=order.status,
            nouveau_statut="STOCK_REDUIT",
            modifie_par="system",
            role="system",
            created_at=datetime.utcnow()
        )
        db.add(new_history)
    except Exception as e:
        print(f"DEBUG: Error adding stock reduction history: {e}")


def generate_unique_order_id(db: Session) -> str:
    """Génère un ID unique pour une commande."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Orders).filter(Orders.id == new_id).first()
        if not exists:
            return new_id

def generate_unique_order_item_id(db: Session) -> str:
    """Génère un ID unique pour un article de commande."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(CartItems).filter(CartItems.id == new_id).first()
        if not exists:
            return new_id

def generate_unique_order_history_id(db: Session) -> str:
    """Génère un ID unique pour un enregistrement d'historique de commande."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(OrderHistory).filter(OrderHistory.id == new_id).first()
        if not exists:
            return new_id


async def create_order(
    db: Session,
    user_id: str,
    order_data: OrderCreate,
    status: Optional[OrderStatus] = OrderStatus.EN_ATTENTE,
    assigned_livreur_id: Optional[str] = None
) -> Orders:
    """
    Crée une nouvelle commande en adoptant les items du panier existants (orphelins).
    Ignore order_data.items pour la création, se fie à la base de données (CartItems sans order_id).
    """
    # 1. Récupérer les items actuellement dans le panier de l'utilisateur
    # (dans le nouveau modèle, on ne stocke plus order_id dans CartItems).
    cart_items = db.query(CartItems).filter(
        CartItems.id_utilisateur == user_id
    ).all()
    
    # Vérification de la disponibilité du stock avant d'aller plus loin
    check_stock_availability(db, cart_items)

    if not cart_items:
        # Fallback: Si le panier est vide en BDD, peut-être que l'appel vient d'un contexte où on devrait utiliser order_data.items ?
        # Mais dans le flow "K-Store", le panier DOIT être rempli avant.
        # On lève une erreur pour l'instant.
        raise HTTPException(status_code=400, detail="Votre panier est vide ou expiré.")

    total_before_tva = Decimal("0.00")
    
    # 2. Calculer le total à partir des items BDD
    for item in cart_items:
        # Assurez-vous que product est chargé
        if not item.products:
             product = db.query(Products).filter(Products.id == item.id_product).first()
             item.products = product

        if item.products:
            price = Decimal(str(item.products.price))
            total_before_tva += price * item.quantity

    # Récupération dynamique de la TVA
    tva_rate_percent = get_current_tva_rate(db)
    tva_amount = total_before_tva * (tva_rate_percent / Decimal("100"))
    
    # 3. Gestion adresse
    delivery_addr = order_data.delivery_address
    if order_data.shipping_city and order_data.delivery_address:
         delivery_addr = f"{order_data.delivery_address}, {order_data.shipping_city}"
    
    # 4. Ajout frais livraison
    shipping_cost = Decimal(str(order_data.shipping_cost)) if order_data.shipping_cost else Decimal("0.00")

    # 5. Calcul Total Final 
    # Total = (Prix Produits) + (TVA sur produits) + (Livraison)
    total_with_tva = total_before_tva + tva_amount + shipping_cost

    # 5. Création de la commande
    new_order_id = generate_unique_order_id(db)

    # VERIFICATION FEDAPAY (SI TRANSACTION ID OFFRE)
    # VERIFICATION FEDAPAY (SI TRANSACTION ID OFFRE)
    fedapay_info = None
    if order_data.transaction_id:
        fedapay_info = await verify_fedapay_transaction(order_data.transaction_id)
        if fedapay_info.get("status") == "approved":
            status = OrderStatus.PAYE
        else:
            # Si transaction invalide
            error_status = fedapay_info.get('status')
            error_msg = fedapay_info.get('message', 'Validation échouée')
            print(f"DEBUG: Transaction failed validation. Status: {error_status}, Msg: {error_msg}")
            
            if error_status == "error_auth":
                 # On laisse passer en DEV si la clé est invalide pour ne pas bloquer le dev ?
                 # Non, on signale clairement l'erreur de configuration
                 raise HTTPException(status_code=500, detail="Erreur Configuration FedaPay: Clé API invalide (401).")
            
            raise HTTPException(status_code=400, detail=f"Échec Paiement FedaPay: {error_msg} (Status: {error_status})")
    else:
        # Pas de transaction ID -> Statut par défaut EN_ATTENTE
        status = OrderStatus.EN_ATTENTE
    
    db_order = Orders(
        id=new_order_id,
        id_utilisateur=user_id,
        delivery_address=delivery_addr,
        status=status.value,
        tva_amount=tva_amount,
        shipping_cost=Decimal(str(order_data.shipping_cost)) if order_data.shipping_cost else 0,
        total=total_with_tva,
        assigned_livreur_id=assigned_livreur_id,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
        updated_by="system"
    )
    
    # Si le paiement est déjà approuvé, réduire le stock immédiatement
    if db_order.status == OrderStatus.PAYE.value:
        reduce_order_stock(db, db_order)

    db.add(db_order)
    db.flush() 

    # 6. Adopter les items
    for item in cart_items:
        item.order_id = db_order.id
        # Note: on ne change pas les IDs des items, on garde ceux du panier.
    
    # 7. Création Paiement & Facture après validation
    if status == OrderStatus.PAYE and fedapay_info:
        # Créer paiement
        customer_phone = fedapay_info.get("customer", {}).get("phone_number", {}).get("number", order_data.phone_number or "")
        create_payment_record(db, db_order, order_data.transaction_id, total_with_tva, customer_phone)
        
        # Créer facture
        create_invoice(db, db_order, order_data.transaction_id, items=cart_items)

    db.commit()
    db.refresh(db_order)
    return db_order

def get_order_by_id(db: Session, order_id: str) -> Optional[Orders]:
    """Récupère une commande par son ID, avec toutes les relations nécessaires."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.cart_items).joinedload(CartItems.products).joinedload(Products.categories),
    ).filter(Orders.id == order_id).first()

def get_order(db: Session, order_id: str) -> Optional[Orders]:
    """Récupère une commande par son ID (alias pour get_order_by_id)."""
    return get_order_by_id(db, order_id)


def get_orders_by_user(db: Session, user_id: str) -> List[Orders]:
    """Récupère toutes les commandes d'un utilisateur donné."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.cart_items).joinedload(CartItems.products).joinedload(Products.categories),
    ).filter(
        Orders.id_utilisateur == user_id,
        Orders.status != "cart"
    ).order_by(Orders.created_at.desc()).all()

def update_order_status(db: Session, order_id: str, new_status: OrderStatus, actor_email: Optional[str] = None, role: Optional[str] = None, actor_id: Optional[str] = None) -> Optional[Orders]:
    """
    Met à jour le statut d'une commande et enregistre l'historique des changements.
    Prend en compte l'ID de l'acteur si nécessaire.
    """
    print(f"DEBUG: update_order_status called for {order_id} with status {new_status} (Type: {type(new_status)})")
    
    order = db.query(Orders).filter(Orders.id == order_id).first()
    if not order:
        print("DEBUG: Order not found")
        return None

    ancien_statut = order.status
    try:
        # Check if new_status is enum or string
        status_val = new_status.value if hasattr(new_status, 'value') else new_status
        print(f"DEBUG: status_val to write: {status_val}")
        
        order.status = status_val
        order.updated_at = datetime.utcnow()
        order.updated_by = actor_email

        # Mise à jour : Enregistrer l'admin qui met la commande en préparation
        # if new_status == OrderStatus.EN_PREPARATION and actor_id:
        #     order.admin_id_prepa = actor_id

        order_history_entry = OrderHistory(
            id=generate_unique_order_history_id(db),
            order_id=order.id,
            ancien_statut=ancien_statut,
            nouveau_statut=status_val,
            modifie_par=actor_email,
            role=role,
            created_at=datetime.utcnow()
        )
        db.add(order_history_entry)

        # SI LE NOUVEAU STATUT EST 'PAYE' OU 'PRET', ET QUE LE STOCK N'A PAS ETE REDUIT
        # On réduit le stock.
        if status_val in [OrderStatus.PAYE.value, OrderStatus.PRET.value]:
            reduce_order_stock(db, order)

        db.commit()
        db.refresh(order)
        return order
    except Exception as e:
        print(f"DEBUG: Error in update_order_status: {e}")
        db.rollback()
        raise e

def avancer_statut_commande(db: Session, order_id: str, actor_email: str, role: str) -> Optional[Orders]:
    """Fait avancer le statut d'une commande à l'étape suivante prédéfinie."""
    order = get_order(db, order_id)
    if not order:
        return None

    current_status = OrderStatus(order.status)
    next_status = {
        OrderStatus.EN_ATTENTE: OrderStatus.PAYE,
        OrderStatus.PAYE: OrderStatus.PRET, # Skip EN_PREPARATION
        # OrderStatus.EN_PREPARATION: OrderStatus.PRET,
        OrderStatus.PRET: OrderStatus.EN_CHEMIN,
        OrderStatus.EN_CHEMIN: OrderStatus.LIVRE,
    }.get(current_status)

    if next_status:
        return update_order_status(db, order_id, next_status, actor_email=actor_email, role=role)
    return order

def annuler_commande(db: Session, order_id: str, actor_email: str, role: str) -> Optional[Orders]:
    """Annule une commande si son statut le permet."""
    order = get_order(db, order_id)
    if not order:
        return None

    # Utilisez .value pour les comparaisons avec les statuts de la base de données
    if order.status in [OrderStatus.LIVRE.value, OrderStatus.ANNULEE.value]:
        raise ValueError("Impossible d'annuler une commande déjà livrée ou annulée.")

    return update_order_status(db, order_id, OrderStatus.ANNULEE, actor_email=actor_email, role=role)


def get_total_paid_orders_count(db: Session) -> int:
    """Retourne le nombre total de commandes avec un statut valide."""
    count = db.query(func.count(Orders.id)).filter(
        Orders.status.in_(VALID_SALES_STATUSES)
    ).scalar() or 0
    return int(count)

def get_total_revenue(db: Session) -> float:
    """Retourne le chiffre d'affaires total de toutes les commandes avec un statut valide."""
    total = db.query(func.sum(Orders.total)).filter(
        Orders.status.in_(VALID_SALES_STATUSES)
    ).scalar() or Decimal('0.00') # Utiliser Decimal pour le 0.00 initial
    return float(total)

def get_monthly_revenue(db: Session, year: int, month: int) -> float:
    """Retourne le chiffre d'affaires mensuel des commandes avec un statut valide."""
    start = datetime(year, month, 1)
    end = datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1)
    total = db.query(func.sum(Orders.total)).filter(
        Orders.status.in_(VALID_SALES_STATUSES),
        Orders.created_at >= start,
        Orders.created_at < end
    ).scalar() or Decimal('0.00') # Utiliser Decimal
    return float(total)

# --- Fonctions de gestion des livreurs ---

def assign_livreur_to_order(db: Session, order_id: str, livreur_id: str, new_status: Optional[OrderStatus] = None, actor_email: Optional[str] = None, role: Optional[str] = None) -> Optional[Orders]:
    """Assigne un livreur à une commande."""
    order = db.query(Orders).filter(Orders.id == order_id).first()
    if not order:
        return None

    if order.assigned_livreur_id and order.assigned_livreur_id != livreur_id:
        raise ValueError("La commande est déjà assignée à un autre livreur.")

    livreur = db.query(Utilisateur).filter(Utilisateur.id == livreur_id, Utilisateur.is_livreur == True).first()
    if not livreur:
        raise ValueError("Livreur non trouvé ou non valide.")

    order.assigned_livreur_id = livreur_id
    if new_status:
        order.status = new_status.value # Utilisez .value
    order.updated_at = datetime.utcnow()
    order.updated_by = actor_email

    # L'historique n'est ajouté que si le statut change réellement
    if new_status and OrderStatus(order.status) != new_status: # Comparer avec l'enum
        order_history_entry = OrderHistory(
            id=generate_unique_order_history_id(db),
            order_id=order.id,
            ancien_statut=order.status,
            nouveau_statut=new_status.value, # Utilisez .value
            modifie_par=actor_email,
            role=role,
            created_at=datetime.utcnow()
        )
        db.add(order_history_entry)

    db.commit()
    db.refresh(order)
    return order

def get_available_orders_for_assignment(db: Session) -> List[Orders]:
    """Récupère les commandes disponibles pour l'assignation à un livreur."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.cart_items).joinedload(CartItems.products).joinedload(Products.categories),
    ).filter(
        Orders.assigned_livreur_id.is_(None),
        # Utiliser .value pour les comparaisons de statuts
        Orders.status.in_([OrderStatus.PAYE.value, OrderStatus.PRET.value])
    ).order_by(Orders.created_at).all()

def get_orders_by_statuses_for_admin(db: Session, statuses: Optional[List[OrderStatus]] = None) -> List[Orders]:
    """Récupère les commandes filtrées par statut pour les administrateurs."""
    query = db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.cart_items).joinedload(CartItems.products).joinedload(Products.categories),
    )
    if statuses:
        status_values = [s.value for s in statuses] # Convertir les enums en valeurs
        query = query.filter(Orders.status.in_(status_values))
    return query.order_by(Orders.created_at.desc()).all()

def get_livreur_assigned_orders(db: Session, livreur_id: str, statuses: Optional[List[str]] = None) -> List[Orders]:
    """Récupère les commandes assignées à un livreur spécifique."""
    query = db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.cart_items).joinedload(CartItems.products).joinedload(Products.categories),
    ).filter(
        Orders.assigned_livreur_id == livreur_id
    )
    if statuses:
        # Les statuts passés sont déjà des chaînes ici, pas besoin de .value
        query = query.filter(Orders.status.in_(statuses))
    return query.order_by(Orders.created_at.desc()).all()

def update_order_status_to_en_chemin(db: Session, order_id: str, livreur_id: str) -> Optional[Orders]:
    """Met à jour le statut d'une commande à 'en_chemin' par un livreur."""
    order = db.query(Orders).filter(Orders.id == order_id, Orders.assigned_livreur_id == livreur_id).first()
    if not order:
        return None

    # Utilisez .value pour les comparaisons
    if order.status != OrderStatus.PRET.value: # Removed EN_PREPARATION
        raise ValueError("La commande n'est pas dans un état permettant le statut 'en chemin'.")

    user_obj = db.query(Utilisateur).filter(Utilisateur.id == livreur_id).first()
    actor_email = user_obj.email if user_obj else f"Livreur (ID: {livreur_id})"

    updated_order = update_order_status(db, order_id, OrderStatus.EN_CHEMIN, actor_email=actor_email, role="livreur")
    return updated_order

def update_order_status_to_delivered(db: Session, order_id: str, user_id: str) -> Optional[Orders]:
    """Met à jour le statut d'une commande à 'livré' par le client."""
    order = db.query(Orders).filter(Orders.id == order_id, Orders.id_utilisateur == user_id).first()
    if not order:
        return None

    # On ne peut livrer que si la commande est en chemin
    if order.status != OrderStatus.PRET.value and order.status != OrderStatus.EN_CHEMIN.value:
         raise ValueError(f"La commande n'est pas dans un état livrable (statut actuel: {order.status})")

    user_obj = db.query(Utilisateur).filter(Utilisateur.id == user_id).first()
    actor_email = user_obj.email if user_obj else f"Client (ID: {user_id})"

    updated_order = update_order_status(db, order_id, OrderStatus.LIVRE, actor_email=actor_email, role="client")
    return updated_order

def delete_order_by_id(db: Session, order_id: str, actor_email: str, role: str) -> Optional[Orders]:
    """
    Supprime une commande et ses articles associés, avec des vérifications d'autorisation.
    """
    order = db.query(Orders).options(joinedload(Orders.utilisateur)).filter(Orders.id == order_id).first()

    if not order:
        return None

    is_admin_or_super_admin = (role == "admin" or role == "super_admin")
    is_owner_of_pending_order = (order.utilisateur and order.utilisateur.email == actor_email and order.status == OrderStatus.EN_ATTENTE.value)

    if not (is_admin_or_super_admin or is_owner_of_pending_order):

        return None

    if role == "client" and order.status != OrderStatus.EN_ATTENTE.value:
        return None

    try:
        # Plus besoin de nettoyer CartItems : ils sont vidés au moment de la
        # conversion du panier en commande. L'appel ci-dessous n'a donc plus
        # d'effet, mais on garde la ligne pour compatibilité si jamais des
        # entrées anciennes traînent encore.
        db.query(CartItems).filter(CartItems.order_id == order_id).delete(synchronize_session=False)
        db.query(OrderHistory).filter(OrderHistory.order_id == order_id).delete(synchronize_session=False)
        db.delete(order)
        db.commit()
        return order
    except Exception as e:
        db.rollback()
        print(f"Erreur lors de la suppression de la commande {order_id}: {e}")
        return None

# --- Fonctions pour le dashboard utilisateur et les cadeaux ---

def get_paid_orders_details_for_user(db: Session, user_id: str) -> dict:
    """
    Retourne toutes les commandes payées d'un utilisateur donné (statuts valides)
    avec toutes les infos nécessaires pour le dashboard frontend.
    """
    paid_orders = db.query(Orders).options(
        joinedload(Orders.cart_items).joinedload(CartItems.products).joinedload(Products.categories),
        joinedload(Orders.livreur),
        joinedload(Orders.utilisateur),
    ).filter(
        Orders.user_id == user_id,
        # Utiliser .value pour les comparaisons de statuts
        Orders.status.in_(VALID_SALES_STATUSES)
    ).order_by(Orders.created_at.desc()).all()

    # Assurez-vous que les calculs de somme utilisent Decimal pour la précision
    total_paid_orders_amount = sum(order.total or Decimal('0.00') for order in paid_orders)
    user = paid_orders[0].user if paid_orders else db.query(Utilisateur).filter(Utilisateur.id == user_id).first()
    user_info = {
        "id": user.id,
        "first_name": user.prenoms,
        "last_name": user.nom,
        "email": user.email,
        "phone_number": user.telephone
    } if user else {}

    return {
        "user": user_info,
        "orders": [
            {
                "id": order.id,
                "total": float(order.total or 0), # Convertir en float pour la sortie si nécessaire
                "status": order.status,
                "livreur_user": {
                    "prenoms": order.livreur.prenoms if order.livreur else "",
                    "nom": order.livreur.nom if order.livreur else "",
                } if order.livreur else None,
                "delivery_address": order.delivery_address,
                "created_at": order.created_at,
                "items": [
                    {
                        "quantity": item.quantity,
                        "menu": {
                            "name": item.products.name if item.products else "",
                            "price": float(item.products.price or 0) if item.products else 0 # Convertir en float
                        } if item.products else None
                    } for item in order.cart_items
                ]
            }
            for order in paid_orders
        ],
        "totalPaidOrdersAmount": float(total_paid_orders_amount) # Convertir en float pour la sortie
    }


def get_order_with_items(db: Session, order_id: str, user_id: str):
    order = db.query(Orders).filter(Orders.id == order_id, Orders.user_id == user_id).first()
    return order

def get_pret_orders_count_for_admin(db: Session, admin_id: str) -> int:
    """
    Retourne le nombre de commandes au statut 'pret' prises en charge par l'admin connecté.
    """
    count = db.query(func.count(Orders.id)).filter(
        Orders.status == OrderStatus.PRET.value,
        Orders.admin_id_prepa == admin_id
    ).scalar() or 0
    return int(count)

def get_all_orders(db: Session) -> List[Orders]:
    """Récupère toutes les commandes pour l'admin."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.cart_items).joinedload(CartItems.products).joinedload(Products.categories),
    ).order_by(Orders.created_at.desc()).all()

def get_livreur_ready_orders(db: Session, livreur_id: str) -> List[Orders]:
    """
    Retourne les commandes au statut 'prêt' assignées à ce livreur.
    """
    # Utilisation de db.execute en mode synchrone (pas d'await)
    result = db.execute(
        select(Orders).where(
            Orders.assigned_livreur_id == livreur_id,
            Orders.status == "prêt"
        )
    )
    return list(result.scalars().all())

def get_livreur_historique_livraisons(db: Session, livreur_id: str) -> List[Orders]:
    """
    Retourne la liste des commandes livrées par ce livreur.
    """
    result = db.execute(
        select(Orders).where(
            Orders.assigned_livreur_id == livreur_id,
            Orders.status == "livré"
        )
    )
    return list(result.scalars().all())

def user_marque_commande_livree(db: Session, order_id: str, livreur_id: str) -> Optional[Orders]:
    """
    Permet au Utilisateur de marquer une commande comme 'livrée' leur commande si elle est assignée au livreur aui lui livre.
    """
    result = db.execute(
        select(Orders).where(
            Orders.id == order_id,
            Orders.assigned_livreur_id == livreur_id,
            Orders.status == "prêt"
        )
    )
    Orders_obj = result.scalars().first()

    if not Orders_obj:
        return None
    Orders_obj.status = "livré"
    db.commit()
    db.refresh(Orders_obj)
    Orders_obj.status = "livré"
    db.commit()
    db.refresh(Orders_obj)
    return Orders_obj

def generate_order_pdf(order: Orders) -> io.BytesIO:
    """Génère un PDF professionnel pour une commande."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=2*cm, leftMargin=2*cm, topMargin=2*cm, bottomMargin=2*cm)
    styles = getSampleStyleSheet()
    
    elements = []

    # Title
    elements.append(Paragraph(f"FACTURE - Commande #{order.id[:8].upper()}", styles['Title']))
    elements.append(Spacer(1, 12))

    # Company Info & Customer Info
    # Note: order.utilisateur est chargé par get_order_by_id
    user_name = f"{order.utilisateur.prenoms} {order.utilisateur.nom}" if order.utilisateur else "Client inconnu"
    user_email = order.utilisateur.email if order.utilisateur else ""
    
    data = [
        [Paragraph(f"<b>Émis par :</b><br/>{COMPANY_NAME}<br/>{COMPANY_ADDRESS}<br/>{COMPANY_EMAIL}", styles['Normal']),
         Paragraph(f"<b>Facturé à :</b><br/>{user_name}<br/>{order.delivery_address}<br/>{user_email}", styles['Normal'])]
    ]
    t = Table(data, colWidths=[9*cm, 9*cm])
    elements.append(t)
    elements.append(Spacer(1, 24))

    # Order Info
    elements.append(Paragraph(f"Date de commande : {order.created_at.strftime('%d/%m/%Y %H:%M')}", styles['Normal']))
    elements.append(Paragraph(f"Statut : {order.status.upper()}", styles['Normal']))
    elements.append(Spacer(1, 12))

    # Items Table
    table_data = [["Produit", "Quantité", "Prix Unit.", "Total"]]
    for item in order.cart_items:
        product_name = item.products.name if item.products else "Produit inconnu"
        # Gestion du prix historique si disponible, sinon prix actuel
        price = item.products.price if item.products else 0
        if hasattr(item, 'produit_prix_au_moment') and item.produit_prix_au_moment:
             price = item.produit_prix_au_moment

        row = [
            product_name,
            str(item.quantity),
            f"{float(price):,.0f} FCFA",
            f"{float(item.quantity * price):,.0f} FCFA"
        ]
        table_data.append(row)

    # Subtotal, Shipping, TVA
    subtotal = sum(item.quantity * (item.produit_prix_au_moment if hasattr(item, 'produit_prix_au_moment') and item.produit_prix_au_moment else (item.products.price if item.products else 0)) for item in order.cart_items)
    
    table_data.append(["", "", "SOUS-TOTAL", f"{float(subtotal):,.0f} FCFA"])
    
    if hasattr(order, 'shipping_cost') and order.shipping_cost:
        table_data.append(["", "", "LIVRAISON", f"{float(order.shipping_cost):,.0f} FCFA"])

    if hasattr(order, 'tva_amount') and order.tva_amount:
        table_data.append(["", "", "TVA", f"{float(order.tva_amount):,.0f} FCFA"])

    # Total Line
    table_data.append(["", "", "TOTAL PAYÉ", f"{float(order.total):,.0f} FCFA"])

    t = Table(table_data, colWidths=[8*cm, 2*cm, 4*cm, 4*cm])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#264A67")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('GRID', (0, 0), (-1, -2), 0.5, colors.grey),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor("#f0f0f0")),
        ('FONTNAME', (2, -1), (3, -1), 'Helvetica-Bold'),
        ('ALIGN', (0, 1), (0, -1), 'LEFT'),
        ('ALIGN', (3, 1), (3, -1), 'RIGHT'),
    ]))
    elements.append(t)
    
    elements.append(Spacer(1, 48))
    elements.append(Paragraph("Merci de votre confiance !", styles['Italic']))

    doc.build(elements)
    buffer.seek(0)
    return buffer
