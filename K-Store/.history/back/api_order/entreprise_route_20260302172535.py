from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_user
from models import Utilisateur
from schemas import OrderOut
from crud import (
    get_orders_for_entreprise,
    get_order_entreprise,
    update_order_status,
    deposit_order,
    get_enterprise_wallet_balance,
    get_enterprise_wallet_transactions,
    get_orders_by_status_for_entreprise,
    get_total_orders_for_entreprise,
    get_pending_orders_for_entreprise,
    cancel_order_entreprise,
)

router = APIRouter()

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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    orders_entreprise = get_orders_for_entreprise(db, current_user.id_entreprise)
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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    order_entreprise = get_order_entreprise(db, order_id, current_user.id_entreprise)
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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    updated_order = update_order_status(db, order_id, current_user.id_entreprise, new_status, current_user)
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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    deposited_order = deposit_order(db, order_id, current_user.id_entreprise, current_user)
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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    cancelled_order = cancel_order_entreprise(db, order_id, current_user.id_entreprise, current_user)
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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    orders_entreprise = get_orders_by_status_for_entreprise(db, current_user.id_entreprise, status)
    return [oe.order for oe in orders_entreprise]


@router.get("/entreprise/orders/pending")
def get_entreprise_pending_orders(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_user)
):
    """
    Récupère les commandes en attente pour l'entreprise.
    """
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    pending_orders = get_pending_orders_for_entreprise(db, current_user.id_entreprise)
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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    total_orders = get_total_orders_for_entreprise(db, current_user.id_entreprise)
    pending_orders = get_pending_orders_for_entreprise(db, current_user.id_entreprise)
    
    return {
        "total_orders": total_orders,
        "pending_orders": len(pending_orders),
        "ready_orders": get_orders_by_status_for_entreprise(db, current_user.id_entreprise, "ready").__len__()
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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    balance = get_enterprise_wallet_balance(db, current_user.id_entreprise)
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
    if not current_user.id_entreprise:
        raise HTTPException(status_code=403, detail="Utilisateur n'appartient pas à une entreprise")
    
    transactions = get_enterprise_wallet_transactions(db, current_user.id_entreprise, limit)
    return {"transactions": transactions}
