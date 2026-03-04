from datetime import datetime, timedelta
from decimal import Decimal
from typing import List, Optional, Dict
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, func
from fastapi import HTTPException
from models import Orders, OrderHistory, Utilisateur, OrdersEntreprise, OrderItems
from schemas import OrderStatus
import secrets


def _generate_unique_order_history_id(db: Session) -> str:
    """Génère un ID unique pour un enregistrement d'historique."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(OrderHistory).filter(OrderHistory.id == new_id).first()
        if not exists:
            return new_id


def get_all_orders(db: Session) -> List[Orders]:
    """Vue admin : Toutes les commandes du système."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.order_items)
    ).order_by(Orders.created_at.desc()).all()


def get_order(db: Session, order_id: str) -> Optional[Orders]:
    """Admin récupère une commande complète."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur),
        joinedload(Orders.order_items)
    ).filter(Orders.id == order_id).first()


def assign_livreur(db: Session, order_id: str, livreur_id: str, current_user: Utilisateur) -> Optional[Orders]:
    """Admin assigne un livreur à une commande."""
    if not (current_user.is_admin or current_user.is_super_admin):
        raise HTTPException(status_code=403, detail="Non autorisé")
    
    order = get_order(db, order_id)
    if not order:
        return None
    
    livreur = db.query(Utilisateur).filter(
        Utilisateur.id == livreur_id,
        Utilisateur.is_livreur == True
    ).first()
    if not livreur:
        raise HTTPException(status_code=404, detail="Livreur non trouvé")
    
    order.assigned_livreur_id = livreur_id
    order.updated_at = datetime.utcnow()
    order.updated_by = current_user.id
    
    history = OrderHistory(
        id=_generate_unique_order_history_id(db),
        order_id=order.id,
        ancien_statut=order.status,
        nouveau_statut=order.status,
        modifie_par=current_user.id,
        role="admin",
        notes=f"Livreur assigné: {livreur.prenoms} {livreur.nom}",
        created_at=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return order


VALID_SALES_STATUSES = [
    OrderStatus.PAYE.value,
    OrderStatus.PRET.value,
    OrderStatus.EN_CHEMIN.value,
    OrderStatus.LIVRE.value
]


def update_order_status(
    db: Session,
    order_id: str,
    new_status: str,
    current_user: Utilisateur,
    notes: Optional[str] = None
) -> Optional[Orders]:
    """Admin change le statut d'une commande."""
    if not (current_user.is_admin or current_user.is_super_admin):
        raise HTTPException(status_code=403, detail="Non autorisé")
    
    order = get_order(db, order_id)
    if not order:
        return None
    
    # Validation statut
    valid_statuses = [s.value for s in OrderStatus]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Statut invalide: {new_status}")
    
    old_status = order.status
    order.status = new_status
    order.updated_at = datetime.utcnow()
    order.updated_by = current_user.id
    
    # Réduire le stock si passage à PAYE
    if old_status != OrderStatus.PAYE.value and new_status == OrderStatus.PAYE.value:
        _reduce_order_stock_admin(db, order)
    
    history = OrderHistory(
        id=_generate_unique_order_history_id(db),
        order_id=order.id,
        ancien_statut=old_status,
        nouveau_statut=new_status,
        modifie_par=current_user.id,
        role="admin",
        notes=notes,
        created_at=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return order


def avancer_statut_commande(db: Session, order_id: str, current_user: Utilisateur) -> Optional[Orders]:
    """Admin avance le statut au stade suivant."""
    if not (current_user.is_admin or current_user.is_super_admin):
        raise HTTPException(status_code=403, detail="Non autorisé")
    
    order = get_order(db, order_id)
    if not order:
        return None
    
    # Progression logique des statuts
    progression = {
        OrderStatus.EN_ATTENTE.value: OrderStatus.PAYE.value,
        OrderStatus.PAYE.value: OrderStatus.PRET.value,
        OrderStatus.PRET.value: OrderStatus.EN_CHEMIN.value,
        OrderStatus.EN_CHEMIN.value: OrderStatus.LIVRE.value,
    }
    
    new_status = progression.get(order.status)
    if not new_status:
        raise HTTPException(status_code=400, detail=f"Commande ne peut avancer depuis {order.status}")
    
    return update_order_status(db, order_id, new_status, current_user, "Progression automatique")


def annuler_commande(db: Session, order_id: str, current_user: Utilisateur) -> Optional[Orders]:
    """Admin annule une commande."""
    if not (current_user.is_admin or current_user.is_super_admin):
        raise HTTPException(status_code=403, detail="Non autorisé")
    
    order = get_order(db, order_id)
    if not order:
        return None
    
    # Peut annuler seulement si pas encore livrée
    if order.status in (OrderStatus.LIVRE.value, OrderStatus.ANNULEE.value):
        raise HTTPException(status_code=400, detail="Commande impossible à annuler")
    
    old_status = order.status
    order.status = OrderStatus.ANNULEE.value
    order.updated_at = datetime.utcnow()
    order.updated_by = current_user.id
    
    history = OrderHistory(
        id=_generate_unique_order_history_id(db),
        order_id=order.id,
        ancien_statut=old_status,
        nouveau_statut=OrderStatus.ANNULEE.value,
        modifie_par=current_user.id,
        role="admin",
        notes="Annulée par admin",
        created_at=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return order


def delete_order_by_id(db: Session, order_id: str, current_user: Utilisateur) -> bool:
    """Admin supprime une commande annulée."""
    if not (current_user.is_admin or current_user.is_super_admin):
        raise HTTPException(status_code=403, detail="Non autorisé")
    
    order = get_order(db, order_id)
    if not order:
        return False
    
    if order.status != OrderStatus.ANNULEE.value:
        raise HTTPException(status_code=400, detail="Seules les commandes annulées peuvent être supprimées")
    
    try:
        from models import OrderItems, OrdersEntreprise
        db.query(OrderItems).filter(OrderItems.order_id == order_id).delete()
        db.query(OrdersEntreprise).filter(OrdersEntreprise.order_id == order_id).delete()
        db.query(OrderHistory).filter(OrderHistory.order_id == order_id).delete()
        db.delete(order)
        db.commit()
        return True
    except Exception as e:
        print(f"Erreur suppression: {e}")
        db.rollback()
        return False


def get_available_orders_for_assignment(db: Session) -> List[Orders]:
    """Admin récupère les commandes prêtes à être assignées (status PRET)."""
    return db.query(Orders).filter(
        Orders.status == OrderStatus.PRET.value,
        Orders.assigned_livreur_id.is_(None)
    ).order_by(Orders.created_at.desc()).all()


def get_orders_by_statuses_for_admin(db: Session, statuses: List[str]) -> List[Orders]:
    """Admin récupère les commandes par statut(s)."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.livreur)
    ).filter(
        Orders.status.in_(statuses)
    ).order_by(Orders.created_at.desc()).all()


def _reduce_order_stock_admin(db: Session, order: Orders):
    """Réduit le stock après paiement (approche admin)."""
    stock_history = db.query(OrderHistory).filter(
        OrderHistory.order_id == order.id,
        OrderHistory.nouveau_statut == "STOCK_REDUIT"
    ).first()
    
    if stock_history:
        return  # Déjà réduit
    
    from models import Products
    for item in order.order_items:
        product = db.query(Products).filter(Products.id == item.product_id).first()
        if product:
            product.quantity = max(0, product.quantity - item.quantity)


def get_total_paid_orders_count(db: Session) -> int:
    """Admin : nombre total de commandes payées."""
    return db.query(Orders).filter(
        Orders.status.in_(VALID_SALES_STATUSES)
    ).count()


def get_total_revenue(db: Session) -> Decimal:
    """Admin : revenu total de toutes les commandes payées."""
    result = db.query(func.sum(Orders.total)).filter(
        Orders.status.in_(VALID_SALES_STATUSES)
    ).scalar()
    return Decimal(str(result)) if result else Decimal("0.00")


def get_monthly_revenue(db: Session, year: int, month: int) -> Decimal:
    """Admin : revenu du mois spécifié."""
    start = datetime(year, month, 1)
    if month == 12:
        end = datetime(year + 1, 1, 1)
    else:
        end = datetime(year, month + 1, 1)
    
    result = db.query(func.sum(Orders.total)).filter(
        Orders.created_at >= start,
        Orders.created_at < end,
        Orders.status.in_(VALID_SALES_STATUSES)
    ).scalar()
    return Decimal(str(result)) if result else Decimal("0.00")


def get_pret_orders_count_for_admin(db: Session) -> int:
    """Admin : nombre de commandes prêtes à être livrées."""
    return db.query(Orders).filter(
        Orders.status == OrderStatus.PRET.value
    ).count()


def get_enterprise_deposits(db: Session, enterprise_id: Optional[str] = None) -> List[OrdersEntreprise]:
    """Admin récupère les dépôts d'une entreprise (ou toutes si None)."""
    query = db.query(OrdersEntreprise).filter(
        OrdersEntreprise.status == "pending"
    )
    if enterprise_id:
        query = query.filter(OrdersEntreprise.id_entreprise == enterprise_id)
    return query.order_by(OrdersEntreprise.created_at.desc()).all()


def get_orders_by_livreur(db: Session, livreur_id: str) -> List[Orders]:
    """Admin récupère les commandes assignées à un livreur."""
    return db.query(Orders).options(
        joinedload(Orders.utilisateur),
        joinedload(Orders.order_items)
    ).filter(
        Orders.assigned_livreur_id == livreur_id
    ).order_by(Orders.created_at.desc()).all()


def get_livreur_assigned_orders(db: Session, livreur_id: str) -> List[Orders]:
    """Alias : commandes assignées à un livreur."""
    return get_orders_by_livreur(db, livreur_id)


def cancel_any_order(db: Session, order_id: str, current_user: Utilisateur) -> Optional[Orders]:
    """Admin annule n'importe quelle commande."""
    return annuler_commande(db, order_id, current_user)
