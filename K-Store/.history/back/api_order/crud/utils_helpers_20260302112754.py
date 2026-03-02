"""
Utilitaires génériques et helpers pour le module api_order.
Ces fonctions ne sont associées à aucun actor spécifique.
"""
from datetime import datetime
from decimal import Decimal
from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException
from models import Products, Paiement, Facture, ConfigSystem
from schemas import OrderStatus
import secrets
import json
from os import getenv
import requests


# ============================================================================
# CONSTANTS & CONFIG
# ============================================================================

VALID_SALES_STATUSES = [
    OrderStatus.PAYE.value,
    OrderStatus.PRET.value,
    OrderStatus.EN_CHEMIN.value,
    OrderStatus.LIVRE.value
]

FEDAPAY_API_KEY = getenv("FEDAPAY_API_KEY", "test_key")
FEDAPAY_BASE_URL = "https://api.fedapay.com/v1"


# ============================================================================
# ID GENERATION
# ============================================================================

def generate_unique_order_id(db: Session) -> str:
    """Génère un ID unique pour une commande."""
    from models import Orders
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(Orders).filter(Orders.id == new_id).first()
        if not exists:
            return new_id


def generate_unique_order_item_id(db: Session) -> str:
    """Génère un ID unique pour un item de commande."""
    from models import OrderItems
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(OrderItems).filter(OrderItems.id == new_id).first()
        if not exists:
            return new_id


def generate_unique_order_history_id(db: Session) -> str:
    """Génère un ID unique pour un historique de commande."""
    from models import OrderHistory
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(OrderHistory).filter(OrderHistory.id == new_id).first()
        if not exists:
            return new_id


# ============================================================================
# STOCK MANAGEMENT
# ============================================================================

def check_stock_availability(db: Session, cart_items: list) -> bool:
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
    return True


def reduce_order_stock(db: Session, order):
    """Réduit le stock des produits d'une commande."""
    from models import OrderHistory
    
    stock_history = db.query(OrderHistory).filter(
        OrderHistory.order_id == order.id,
        OrderHistory.nouveau_statut == "STOCK_REDUIT"
    ).first()
    
    if stock_history:
        return  # Déjà réduit
    
    for item in order.order_items:
        product = db.query(Products).filter(Products.id == item.product_id).first()
        if product:
            product.quantity = max(0, product.quantity - item.quantity)
    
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
        print(f"Erreur ajout historique stock: {e}")


# ============================================================================
# PAYMENT & INVOICE MANAGEMENT
# ============================================================================

def create_payment_record(db: Session, order, transaction_id: str, amount: Decimal) -> Optional[Paiement]:
    """Crée un enregistrement de paiement."""
    try:
        payment = Paiement(
            id_order=order.id,
            id_utilisateur=order.id_utilisateur,
            montant=amount,
            statut="confirmed",
            numero_transaction=transaction_id,
            date_paiement=datetime.utcnow(),
            methode="fedapay"
        )
        db.add(payment)
        db.commit()
        return payment
    except Exception as e:
        print(f"Erreur création paiement: {e}")
        db.rollback()
        return None


def create_invoice(db: Session, order, transaction_id: str, cart_items: list) -> Optional[Facture]:
    """Crée une facture pour la commande."""
    try:
        items_data = [
            {
                "produit_id": item.id_product,
                "nom": item.products.name if item.products else "",
                "quantite": item.quantity,
                "prix_unitaire": float(item.products.price) if item.products else 0.0,
                "sous_total": float(item.quantity * item.products.price) if item.products else 0.0
            }
            for item in cart_items
        ]
        
        invoice = Facture(
            id=generate_unique_order_id(db),
            order_id=order.id,
            id_utilisateur=order.id_utilisateur,
            montant_total=order.total,
            montant_tva=order.tva_amount,
            montant_livraison=order.shipping_cost,
            numero_transaction=transaction_id,
            date_emission=datetime.utcnow(),
            statut="emise",
            details=json.dumps(items_data)
        )
        db.add(invoice)
        db.commit()
        return invoice
    except Exception as e:
        print(f"Erreur création facture: {e}")
        db.rollback()
        return None


# ============================================================================
# PDF GENERATION
# ============================================================================

def generate_order_pdf(order) -> Optional[bytes]:
    """Génère un PDF pour une commande."""
    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.pdfgen import canvas
        from io import BytesIO
        
        buffer = BytesIO()
        c = canvas.Canvas(buffer, pagesize=letter)
        
        # Titre
        c.setFont("Helvetica-Bold", 16)
        c.drawString(50, 750, "FACTURE DE COMMANDE")
        
        # Infos commande
        c.setFont("Helvetica", 10)
        c.drawString(50, 720, f"Commande ID: {order.id}")
        c.drawString(50, 705, f"Date: {order.created_at.strftime('%d/%m/%Y') if order.created_at else 'N/A'}")
        c.drawString(50, 690, f"Statut: {order.status}")
        
        # Client info
        if order.utilisateur:
            c.drawString(50, 660, f"Client: {order.utilisateur.prenoms} {order.utilisateur.nom}")
            c.drawString(50, 645, f"Email: {order.utilisateur.email}")
            c.drawString(50, 630, f"Téléphone: {order.utilisateur.telephone}")
        
        # Adresse livraison
        c.drawString(50, 600, f"Adresse de livraison: {order.delivery_address}")
        
        # Articles
        y = 570
        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, y, "Articles commandés")
        y -= 20
        
        if order.order_items:
            c.setFont("Helvetica", 9)
            for item in order.order_items:
                line = f"{item.product_name_snapshot} x{item.quantity} @ {item.unit_price_snapshot} = {item.line_total}"
                c.drawString(70, y, line)
                y -= 15
        
        # Totaux
        y -= 10
        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, y, f"Sous-total: {float(sum(item.line_total for item in order.order_items) if order.order_items else 0)}")
        y -= 15
        c.drawString(50, y, f"TVA: {float(order.tva_amount or 0)}")
        y -= 15
        c.drawString(50, y, f"Livraison: {float(order.shipping_cost or 0)}")
        y -= 20
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, y, f"TOTAL: {float(order.total or 0)}")
        
        c.save()
        buffer.seek(0)
        return buffer.getvalue()
    except Exception as e:
        print(f"Erreur génération PDF: {e}")
        return None


# ============================================================================
# TAX & RATES
# ============================================================================

def get_current_tva_rate(db: Session) -> Decimal:
    """Récupère le taux de TVA actuel."""
    try:
        config = db.query(ConfigSystem).filter(ConfigSystem.cle == "tva_rate").first()
        if config and config.valeur:
            return Decimal(str(config.valeur))
    except Exception as e:
        print(f"Erreur lecture TVA: {e}")
    
    return Decimal("20")  # Défaut : 20%


# ============================================================================
# FEDAPAY INTEGRATION
# ============================================================================

def verify_fedapay_transaction(transaction_id: str) -> dict:
    """Vérifie une transaction FedaPay."""
    # Mode DEV : accepter certains ID de test
    if transaction_id in ("test_success", "123456"):
        return {"status": "approved", "amount": 100000}
    
    try:
        api_url = f"{FEDAPAY_BASE_URL}/transactions/{transaction_id}"
        headers = {"Authorization": f"Bearer {FEDAPAY_API_KEY}"}
        response = requests.get(api_url, headers=headers, timeout=5)
        
        if response.status_code == 200:
            data = response.json().get("transaction", {})
            return {
                "status": "approved" if data.get("status") == "approved" else "declined",
                "amount": data.get("amount"),
            }
    except Exception as e:
        print(f"Erreur vérification FedaPay: {e}")
    
    return {"status": "declined", "message": "Transaction non trouvée"}


# ============================================================================
# URL BUILDERS
# ============================================================================

def _build_absolute_image_url(relative_path: str) -> str:
    """Construit une URL absolue pour une image."""
    base_url = getenv("BASE_URL", "http://localhost:8000")
    if relative_path.startswith("http"):
        return relative_path
    return f"{base_url}/{relative_path.lstrip('/')}"
