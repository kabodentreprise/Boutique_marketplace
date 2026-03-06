from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_user
from models import Utilisateur
from schemas import OrderOut
from crud.crud_entreprise import (
    get_entreprise_id_by_user_id,
    get_orders_for_entreprise,
    get_order_entreprise,
    update_order_status,
    deposit_order,
    cancel_order_entreprise,
    get_orders_by_status_for_entreprise,
    get_pending_orders_for_entreprise,
    get_total_orders_for_entreprise,
    get_enterprise_wallet_balance,
    get_enterprise_wallet_transactions
)

router = APIRouter()


def _resolve_entreprise_id(db: Session, current_user: Utilisateur) -> str:
    if not current_user.is_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    entreprise_id = get_entreprise_id_by_user_id(db, current_user.id)
    if not entreprise_id:
        raise HTTPException(status_code=404, detail="Entreprise introuvable pour cet utilisateur")
    return entreprise_id

# ==============================================================================
# ENDPOINTS POUR LES COMMANDES ENTREPRISE
# ==============================================================================

@router.get("/entreprise/orders", response_model=List[OrderOut])
def get_entreprise_orders(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère toutes les commandes pour l'entreprise du utilisateur connecté.
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    orders_entreprise = get_orders_for_entreprise(db, entreprise_id)
    return [oe.order for oe in orders_entreprise]


@router.get("/entreprise/orders/{order_id}", response_model=OrderOut)
def get_entreprise_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère une commande spécifique de l'entreprise.
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    order_entreprise = get_order_entreprise(db, order_id, entreprise_id)
    if not order_entreprise:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    return order_entreprise.order


@router.put("/entreprise/orders/{order_id}/status")
def update_entreprise_order_status(
    order_id: str,
    new_status: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Change le statut de la portion de commande de l'entreprise.
    Statuts valides: pending, preparing, ready, cancelled
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    updated_order = update_order_status(db, order_id, entreprise_id, new_status, current_user)
    if not updated_order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    return {"status": "success", "message": f"Statut mise à jour à {new_status}"}


@router.post("/entreprise/orders/{order_id}/deposit")
def deposit_entreprise_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Marque la portion de commande comme déposée à l'entrepôt.
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    deposited_order = deposit_order(db, order_id, entreprise_id, current_user)
    if not deposited_order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    return {"status": "success", "message": "Commande déposée avec succès"}


@router.post("/entreprise/orders/{order_id}/cancel")
def cancel_entreprise_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Annule la portion de commande de l'entreprise.
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    cancelled_order = cancel_order_entreprise(db, order_id, entreprise_id, current_user)
    if not cancelled_order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    return {"status": "success", "message": "Commande annulée"}


@router.get("/entreprise/orders/status/{status}", response_model=List[OrderOut])
def get_entreprise_orders_by_status(
    status: str,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère les commandes de l'entreprise filtrées par statut.
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    orders_entreprise = get_orders_by_status_for_entreprise(db, entreprise_id, status)
    return [oe.order for oe in orders_entreprise]


@router.get("/entreprise/orders/pending")
def get_entreprise_pending_orders(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère les commandes en attente pour l'entreprise.
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    pending_orders = get_pending_orders_for_entreprise(db, entreprise_id)
    return {
        "count": len(pending_orders),
        "orders": [oe.order for oe in pending_orders]
    }


@router.get("/entreprise/orders/stats")
def get_entreprise_orders_stats(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère les statistiques des commandes de l'entreprise.
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    total_orders = get_total_orders_for_entreprise(db, entreprise_id)
    pending_orders = get_pending_orders_for_entreprise(db, entreprise_id)
    
    return {
        "total_orders": total_orders,
        "pending_orders": len(pending_orders),
        "ready_orders": get_orders_by_status_for_entreprise(db, entreprise_id, "ready").__len__()
    }


# ==============================================================================
# ENDPOINTS POUR LE PORTEFEUILLE ENTREPRISE
# ==============================================================================

@router.get("/entreprise/wallet/balance")
def get_wallet_balance(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère le solde du portefeuille de l'entreprise.
    Retourne pending_balance (argent en attente de livraison) et available_balance (argent disponible).
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    balance = get_enterprise_wallet_balance(db, entreprise_id)
    return {
        "pending_balance": balance["pending_balance"],
        "available_balance": balance["available_balance"],
        "total_balance": balance["total_balance"]
    }


@router.get("/entreprise/wallet/transactions")
def get_wallet_transactions(
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère l'historique des transactions du portefeuille.
    """
    entreprise_id = _resolve_entreprise_id(db, current_user)
    transactions = get_enterprise_wallet_transactions(db, entreprise_id, limit)
    return {"transactions": transactions}
