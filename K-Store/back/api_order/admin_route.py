from typing import Optional, List
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from security import get_current_admin
from models import Utilisateur, Prixlivraison, Donation, Orders
import os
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

from schemas import SalesStats, MonthlyStat, OrderOut, OrderUpdateStatus, OrderAssignLivreur, OrderStatus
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
