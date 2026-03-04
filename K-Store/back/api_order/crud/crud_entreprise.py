from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException
from models import OrdersEntreprise, Orders, OrderItems, EntrepriseWallet, EntrepriseWalletLedger, Utilisateur, Entreprise
from schemas import OrderStatus
import secrets


def _generate_unique_wallet_ledger_id(db: Session) -> str:
    """Génère un ID unique pour un enregistrement de journal du portefeuille."""
    while True:
        new_id = secrets.token_hex(6)
        exists = db.query(EntrepriseWalletLedger).filter(EntrepriseWalletLedger.id == new_id).first()
        if not exists:
            return new_id


def get_entreprise_id_by_user_id(db: Session, user_id: str) -> Optional[str]:
    entreprise = db.query(Entreprise).filter(Entreprise.id_utilisateur == user_id).first()
    return entreprise.id if entreprise else None


def get_orders_for_entreprise(db: Session, entreprise_id: str) -> List[OrdersEntreprise]:
    """Récupère toutes les lignes OrdersEntreprise pour une entreprise."""
    return db.query(OrdersEntreprise).options(
        joinedload(OrdersEntreprise.order),
        joinedload(OrdersEntreprise.order_items)
    ).filter(
        OrdersEntreprise.id_entreprise == entreprise_id
    ).order_by(OrdersEntreprise.created_at.desc()).all()


def get_order_entreprise(db: Session, order_id: str, entreprise_id: str) -> Optional[OrdersEntreprise]:
    """Récupère une OrdersEntreprise en vérifiant que l'entreprise est propriétaire."""
    return db.query(OrdersEntreprise).options(
        joinedload(OrdersEntreprise.order),
        joinedload(OrdersEntreprise.order_items)
    ).filter(
        OrdersEntreprise.order_id == order_id,
        OrdersEntreprise.id_entreprise == entreprise_id
    ).first()


def get_order_items_for_entreprise(db: Session, order_id: str, entreprise_id: str) -> List[OrderItems]:
    """Récupère les items d'une commande appartenant à une entreprise."""
    return db.query(OrderItems).filter(
        OrderItems.order_id == order_id,
        OrderItems.id_entreprise == entreprise_id
    ).all()


def update_order_status(
    db: Session,
    order_id: str,
    entreprise_id: str,
    new_status: str,
    current_user: Utilisateur
) -> Optional[OrdersEntreprise]:
    """Entreprise change le statut de sa portion de commande."""
    oe = get_order_entreprise(db, order_id, entreprise_id)
    if not oe:
        return None
    
    # Valider la transition de statut (simplifié)
    valid_statuses = ["pending", "preparing", "ready", "cancelled"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Statut invalide: {new_status}")
    
    old_status = oe.status
    oe.status = new_status
    oe.updated_at = datetime.utcnow()
    oe.updated_by = current_user.id
    
    db.commit()
    db.refresh(oe)
    return oe


def deposit_order(
    db: Session,
    order_id: str,
    entreprise_id: str,
    current_user: Utilisateur
) -> Optional[OrdersEntreprise]:
    """Entreprise marque sa portion de commande comme déposée à l'entrepôt admin."""
    oe = get_order_entreprise(db, order_id, entreprise_id)
    if not oe:
        return None
    
    if oe.status != "pending":
        raise HTTPException(status_code=400, detail="Commande n'est pas en attente de dépôt")
    
    oe.status = "ready"
    oe.updated_at = datetime.utcnow()
    oe.updated_by = current_user.id
    
    # Enregistrer le dépôt dans le portefeuille
    _record_wallet_deposit(db, entreprise_id, oe.subtotal_products, order_id)
    
    db.commit()
    db.refresh(oe)
    return oe


def _record_wallet_deposit(
    db: Session,
    entreprise_id: str,
    amount: Decimal,
    order_id: str
):
    """
    Enregistre un dépôt dans le portefeuille de l'entreprise.
    L'argent est mis en pending_balance jusqu'à la livraison de la commande.
    
    Règle métier: Si le statut de la commande ne passe pas à 'livré',
    le solde de l'entreprise ne sera pas mis à jour (empêche paiement sans livraison).
    """
    try:
        # Vérifier ou créer le portefeuille
        wallet = db.query(EntrepriseWallet).filter(
            EntrepriseWallet.id_entreprise == entreprise_id
        ).first()
        
        if not wallet:
            wallet = EntrepriseWallet(
                id_entreprise=entreprise_id,
                pending_balance=Decimal("0.00"),
                available_balance=Decimal("0.00"),
                created_at=datetime.utcnow()
            )
            db.add(wallet)
            db.flush()
        
        # Créditer le pending_balance (l'argent est bloqué jusqu'à livraison)
        wallet.pending_balance += amount
        wallet.updated_at = datetime.utcnow()
        
        # Obtenir l'OrdersEntreprise pour enregistrer le lien
        orders_entreprise = db.query(OrdersEntreprise).filter(
            OrdersEntreprise.order_id == order_id,
            OrdersEntreprise.id_entreprise == entreprise_id
        ).first()
        
        # Enregistrer dans le journal
        ledger = EntrepriseWalletLedger(
            id=_generate_unique_wallet_ledger_id(db),
            id_entreprise=entreprise_id,
            id_order_entreprise=orders_entreprise.id if orders_entreprise else None,
            movement_type="credit",
            amount=amount,
            description=f"Dépôt commande {order_id} - Montant en attente de livraison",
            created_at=datetime.utcnow()
        )
        db.add(ledger)
        db.commit()
    except Exception as e:
        print(f"Erreur enregistrement dépôt portefeuille: {e}")
        db.rollback()


def release_wallet_to_available(
    db: Session,
    order_entreprise_id: str,
    amount: Decimal
):
    """
    Transfère les fonds de pending_balance vers available_balance à la livraison.
    Cette fonction est appelée lorsque le statut de la commande passe à 'LIVRE'.
    
    Règle métier: L'argent ne devient disponible que lorsque la livraison est confirmée.
    """
    try:
        # Récupérer l'OrdersEntreprise pour obtenir l'entreprise
        orders_entreprise = db.query(OrdersEntreprise).filter(
            OrdersEntreprise.id == order_entreprise_id
        ).first()
        
        if not orders_entreprise:
            raise ValueError(f"OrdersEntreprise {order_entreprise_id} non trouvée")
        
        entreprise_id = orders_entreprise.id_entreprise
        
        # Récupérer le portefeuille
        wallet = db.query(EntrepriseWallet).filter(
            EntrepriseWallet.id_entreprise == entreprise_id
        ).first()
        
        if not wallet:
            raise ValueError(f"Portefeuille non trouvé pour l'entreprise {entreprise_id}")
        
        # Transférer de pending_balance vers available_balance
        wallet.pending_balance = max(Decimal("0.00"), wallet.pending_balance - amount)
        wallet.available_balance += amount
        wallet.updated_at = datetime.utcnow()
        
        # Enregistrer le transfert dans le journal
        ledger = EntrepriseWalletLedger(
            id=_generate_unique_wallet_ledger_id(db),
            id_entreprise=entreprise_id,
            id_order_entreprise=order_entreprise_id,
            movement_type="transfer",
            amount=amount,
            description=f"Libération des fonds - Commande livrée",
            created_at=datetime.utcnow()
        )
        db.add(ledger)
        db.commit()
    except Exception as e:
        print(f"Erreur libération portefeuille: {e}")
        db.rollback()
        raise


def get_enterprise_wallet_balance(db: Session, entreprise_id: str) -> dict:
    """
    Récupère le solde du portefeuille de l'entreprise.
    Retourne un dictionnaire avec pending_balance et available_balance.
    """
    wallet = db.query(EntrepriseWallet).filter(
        EntrepriseWallet.id_entreprise == entreprise_id
    ).first()
    
    if wallet:
        return {
            "pending_balance": float(wallet.pending_balance),
            "available_balance": float(wallet.available_balance),
            "total_balance": float(wallet.pending_balance + wallet.available_balance)
        }
    
    return {
        "pending_balance": 0.0,
        "available_balance": 0.0,
        "total_balance": 0.0
    }


def get_enterprise_wallet_transactions(db: Session, entreprise_id: str, limit: int = 50) -> List[dict]:
    """Récupère les transactions du portefeuille de l'entreprise."""
    ledgers = db.query(EntrepriseWalletLedger).filter(
        EntrepriseWalletLedger.id_entreprise == entreprise_id
    ).order_by(EntrepriseWalletLedger.created_at.desc()).limit(limit).all()
    
    return [
        {
            "id": ledger.id,
            "movement_type": ledger.movement_type,
            "amount": float(ledger.amount),
            "description": ledger.description,
            "created_at": ledger.created_at.isoformat() if ledger.created_at else None,
            "order_reference": ledger.id_order_entreprise
        }
        for ledger in ledgers
    ]


def get_orders_by_status_for_entreprise(db: Session, entreprise_id: str, status: str) -> List[OrdersEntreprise]:
    """Récupère les commandes d'une entreprise filtrées par statut."""
    return db.query(OrdersEntreprise).filter(
        OrdersEntreprise.id_entreprise == entreprise_id,
        OrdersEntreprise.status == status
    ).order_by(OrdersEntreprise.created_at.desc()).all()


def get_total_orders_for_entreprise(db: Session, entreprise_id: str) -> int:
    """Compte le nombre total de commandes pour une entreprise."""
    return db.query(OrdersEntreprise).filter(
        OrdersEntreprise.id_entreprise == entreprise_id
    ).count()


def get_pending_orders_for_entreprise(db: Session, entreprise_id: str) -> List[OrdersEntreprise]:
    """Récupère les commandes en attente pour une entreprise."""
    return get_orders_by_status_for_entreprise(db, entreprise_id, "pending")


def cancel_order_entreprise(
    db: Session,
    order_id: str,
    entreprise_id: str,
    current_user: Utilisateur
) -> Optional[OrdersEntreprise]:
    """Entreprise annule sa portion de commande."""
    oe = get_order_entreprise(db, order_id, entreprise_id)
    if not oe:
        return None
    
    if oe.status not in ("pending", "preparing"):
        raise HTTPException(status_code=400, detail="Commande ne peut être annulée dans cet état")
    
    oe.status = "cancelled"
    oe.updated_at = datetime.utcnow()
    oe.updated_by = current_user.id
    
    db.commit()
    db.refresh(oe)
    return oe
