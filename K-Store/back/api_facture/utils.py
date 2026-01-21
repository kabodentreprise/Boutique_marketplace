import os
import io
from datetime import datetime
from decimal import Decimal
from typing import List, Optional, Union

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer

from sqlalchemy.orm import Session, joinedload
from models import Orders, Donation, CartItems, Products, Utilisateur

# --- CONFIGURATION ---
COMPANY_NAME = "K-Store (By Kabod)"
COMPANY_ADDRESS = "Cotonou, Bénin"
COMPANY_EMAIL = "contact@kstore.com"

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
    data = [
        [Paragraph(f"<b>Émis par :</b><br/>{COMPANY_NAME}<br/>{COMPANY_ADDRESS}<br/>{COMPANY_EMAIL}", styles['Normal']),
         Paragraph(f"<b>Facturé à :</b><br/>{order.utilisateur.prenoms} {order.utilisateur.nom}<br/>{order.delivery_address}<br/>{order.utilisateur.email}", styles['Normal'])]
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
        row = [
            product_name,
            str(item.quantity),
            f"{float(item.produit_prix_au_moment if hasattr(item, 'produit_prix_au_moment') else item.products.price):,.0f} FCFA",
            f"{float(item.quantity * (item.produit_prix_au_moment if hasattr(item, 'produit_prix_au_moment') else item.products.price)):,.0f} FCFA"
        ]
        table_data.append(row)

    # Shipping Line
    if hasattr(order, 'shipping_cost') and order.shipping_cost:
        table_data.append(["Frais de livraison", "-", "-", f"{float(order.shipping_cost):,.0f} FCFA"])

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

def generate_donation_pdf(donation: Donation) -> io.BytesIO:
    """Génère un reçu PDF pour un don."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    styles = getSampleStyleSheet()
    
    elements = []

    # Title
    elements.append(Paragraph("REÇU DE DON", styles['Title']))
    elements.append(Spacer(1, 12))

    # Content
    content = f"""
    Ce reçu confirme que <b>{donation.utilisateur.prenoms} {donation.utilisateur.nom}</b> a effectué un don d'un montant de :
    <br/><br/>
    <font size="16"><b>{float(donation.montant):,.0f} FCFA</b></font>
    <br/><br/>
    Date du don : {donation.date_creation.strftime('%d/%m/%Y')}
    <br/><br/>
    Kabod Entreprise vous remercie chaleureusement pour votre générosité. Votre contribution aide à soutenir nos initiatives.
    """
    elements.append(Paragraph(content, styles['Normal']))
    
    elements.append(Spacer(1, 48))
    elements.append(Paragraph(f"Fait à Cotonou, le {datetime.now().strftime('%d/%m/%Y')}", styles['Normal']))
    elements.append(Paragraph("La Direction de Kabod", styles['Normal']))

    doc.build(elements)
    buffer.seek(0)
    return buffer

def get_order_with_relations(db: Session, order_id: str) -> Optional[Orders]:
    """Récupère une commande avec ses relations pour le PDF."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.cart_items).joinedload(CartItems.products)
    ).filter(Orders.id == order_id).first()

def get_donation_with_relations(db: Session, donation_id: str) -> Optional[Donation]:
    """Récupère un don avec son utilisateur."""
    return db.query(Donation).options(
        joinedload(Donation.utilisateur)
    ).filter(Donation.id == donation_id).first()
