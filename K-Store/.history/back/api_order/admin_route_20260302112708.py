from datetime import datetime
from typing import Optional, List
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from security import get_current_admin
from models import Utilisateur, Prixlivraison, Donation, Orders, TvaSettings
import os

from crud import (
    get_all_orders,
    get_order,
    assign_livreur,
    update_order_status,
    avancer_statut_commande,
    annuler_commande,
    get_available_orders_for_assignment,
    get_orders_by_statuses_for_admin,
    get_total_paid_orders_count,
    get_total_revenue,
    get_monthly_revenue,
    get_pret_orders_count_for_admin,
    get_enterprise_deposits,
    get_livreur_assigned_orders,
    VALID_SALES_STATUSES,
)

account = APIRouter()
admin = APIRouter()
router = APIRouter()

# Configuration pour l'envoi d'emails
load_dotenv()
conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_STARTTLS=os.getenv("MAIL_STARTTLS", 'True').lower() == 'true',
    MAIL_SSL_TLS=os.getenv("MAIL_SSL_TLS", 'False').lower() == 'true',
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

from schemas import SalesStats, MonthlyStat, OrderOut, OrderUpdateStatus, OrderAssignLivreur, OrderStatus, TvaSettingsCreate, TvaSettingsOut, TvaSettingsUpdate
from utils import (
    get_order,
    update_order_status,
    get_all_orders,
    VALID_SALES_STATUSES
)

@router.get("/orders", response_model=List[OrderOut])
def get_orders_admin(db: Session = Depends(get_db), current_admin: Utilisateur = Depends(get_current_admin)):
    """
    Récupère toutes les commandes pour l'interface admin.
    """
    return get_all_orders(db)


@router.get("/stats", response_model=SalesStats, tags=["📊 Statistiques Admin"])
def get_sales_stats(db: Session = Depends(get_db), current_admin: Utilisateur = Depends(get_current_admin)):
    """
    🔵 ENDPOINT ADMIN - Récupère les statistiques de ventes
    """
    try:
        # 1. Définition des statuts valides (Importé de utils)
        valid_statuses = VALID_SALES_STATUSES

        # 2. Totaux
        total_sales_decimal = db.query(func.sum(Orders.total)).filter(Orders.status.in_(valid_statuses)).scalar()
        total_sales = float(total_sales_decimal) if total_sales_decimal else 0.0
        
        total_orders = db.query(Orders).filter(Orders.status.in_(valid_statuses)).count()

        # 3. Évolution des ventes (par mois)
        month_col = func.to_char(Orders.created_at, 'YYYY-MM').label('month')
        
        stats_query = (
            db.query(
                month_col,
                func.sum(Orders.total).label('sales')
            )
            .filter(Orders.status.in_(valid_statuses))
            .group_by(month_col)
            .order_by(month_col)
            .all()
        )

        evolution = [
            MonthlyStat(name=row.month, value=float(row.sales or 0)) 
            for row in stats_query if row.month
        ]

        return {
            "total_sales": total_sales,
            "total_orders": total_orders,
            "evolution": evolution
        }
    except Exception as e:
        print(f"🔴 ERROR in /stats: {str(e)}")
        # En cas d'erreur SQL, on renvoie une réponse "vide" mais valide pour ne pas crasher le front
        return {
            "total_sales": 0.0,
            "total_orders": 0,
            "evolution": []
        }

@router.put("/order/{order_id}/assign-livreur")
def assign_livreur_to_order(
    order_id: str,
    assignment_data: OrderAssignLivreur,
    db: Session = Depends(get_db),
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """
    Assigne un livreur spécifié à une commande.
    Le livreur_id est passé dans le corps de la requête.
    """
    order = db.query(Orders).filter(Orders.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    livreur = db.query(Utilisateur).filter(Utilisateur.id == assignment_data.livreur_id, Utilisateur.is_livreur == True).first()
    if not livreur:
        raise HTTPException(status_code=404, detail="Livreur non trouvé ou n'est pas un livreur valide.")
    order.assigned_livreur_id = assignment_data.livreur_id
    db.add(order)
    db.commit()
    db.refresh(order)
    return {"message": f"Livreur {livreur.prenoms} assigné à la commande {order.id}."}

@router.put("/order/{order_id}/status")
def update_order_status_endpoint(
    order_id: str,
    new_status_data: OrderUpdateStatus,
    db: Session = Depends(get_db),
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """
    Met à jour le statut d'une commande.
    Vérifie la contrainte d'assignation du livreur pour le statut "prêt".
    """
    try:
        # Vérification si le nouveau statut est "prêt" et qu'un livreur est assigné
        if new_status_data.status == OrderStatus.PRET:
            order = db.query(Orders).filter(Orders.id == order_id).first()
            if not order:
                raise HTTPException(status_code=404, detail="Commande non trouvée")
            if not order.assigned_livreur_id:
                raise HTTPException(
                    status_code=400,
                    detail="Impossible de mettre le statut à 'prêt' sans assigner un livreur."
                )

        updated_order = update_order_status(
            db=db,
            order_id=order_id,
            new_status=new_status_data.status,
            actor_email=current_admin.email,
            role="admin",
            actor_id=None
        )
        if not updated_order:
            raise HTTPException(status_code=404, detail="Commande non trouvée")

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {"message": f"Statut de la commande {updated_order.id} mis à jour à '{updated_order.status}'."}

@router.get("/tva", response_model=TvaSettingsOut)
def get_tva_settings(db: Session = Depends(get_db), current_admin: Utilisateur = Depends(get_current_admin)):
    """Récupère le taux de TVA actuel."""
    # On récupère le dernier paramètre enregistré, actif ou non
    setting = db.query(TvaSettings).order_by(TvaSettings.updated_at.desc()).first()
    if not setting:
         # Retourne un objet par défaut si rien n'est configuré
         from datetime import datetime
         return TvaSettingsOut(tva_rate=0.0, is_active=False, id="default", updated_at=datetime.utcnow(), updated_by="system")
    return setting

@router.post("/tva", response_model=TvaSettingsOut)
def create_tva_settings(
    settings: TvaSettingsCreate, 
    db: Session = Depends(get_db), 
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """
    Initialise le taux de TVA. Ne peut être appelé que si aucune configuration n'existe.
    """
    existing = db.query(TvaSettings).first()
    if existing:
        raise HTTPException(status_code=400, detail="La TVA est déjà configurée. Utilisez la modification.")
    
    new_setting = TvaSettings(
        tva_rate=settings.tva_rate,
        is_active=settings.is_active,
        updated_by=current_admin.email
    )
    db.add(new_setting)
    db.commit()
    db.refresh(new_setting)
    return new_setting

@router.put("/tva", response_model=TvaSettingsOut)
def update_tva_settings(
    settings: TvaSettingsUpdate, 
    db: Session = Depends(get_db), 
    current_admin: Utilisateur = Depends(get_current_admin)
):
    """
    Met à jour l'enregistrement existant de la TVA (mise à jour directe).
    Seuls les administrateurs peuvent accéder à cette route.
    """
    # 1. Récupérer l'enregistrement existant (le plus récent ou le premier)
    setting = db.query(TvaSettings).order_by(TvaSettings.updated_at.desc()).first()
    if not setting:
        raise HTTPException(status_code=400, detail="Aucune configuration de TVA à modifier. Créez-en une d'abord.")
    
    # 2. Mise à jour des champs
    if settings.tva_rate is not None:
        setting.tva_rate = settings.tva_rate
    if settings.is_active is not None:
        setting.is_active = settings.is_active
    
    setting.updated_at = datetime.utcnow()
    setting.updated_by = current_admin.email
    
    db.commit()
    db.refresh(setting)
    return setting
