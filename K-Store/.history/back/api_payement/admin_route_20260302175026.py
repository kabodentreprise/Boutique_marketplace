from typing import Optional, List
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from sqlalchemy.orm import Session
from database import get_db
from security import get_current_admin
from Crud.crud_admin import get_all_donation, update_prix_livraison, delete_prix_livraison, create_prix_livraison
from models import Utilisateur, Prixlivraison, Donation, Orders
from schemas import  DonationRead, VillePrixOut, PrixLivraisonResponse, PrixLivraisonUpdate, PrixLivraison, PrixLivraisonCreate, OrderAssignLivreur, OrderStatus, OrderUpdateStatus
import os
account = APIRouter()
admin = APIRouter()
router = admin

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



@router.get("/admin/don", response_model=list[DonationRead], tags=["Don"])
def list_donations(
    db: Session = Depends(get_db),
    current_user: Utilisateur = Depends(get_current_admin)
):
    """
    [Admin] Liste tous les dons des utilisateurs.
    """
    return get_all_donation(db)


# ==============================================================================
# ENDPOINTS POUR LA GESTION DES PRIX DE LIVRAISON
@router.post("/admin/prixlivraison/", response_model=PrixLivraisonResponse)
def create_prixlivraison(prix_data: PrixLivraisonCreate, db: Session = Depends(get_db)):
    prix = create_prix_livraison(db, prix_data)
    return PrixLivraisonResponse(
        ville=prix.ville,
        prix=float(prix.prix),
        id_utilisateur=prix.id_utilisateur
    )

@router.put("/admin/prixlivraison/{prixlivraison_id}", response_model=PrixLivraisonResponse)
def update_prixlivraison(prixlivraison_id: str, update_data: PrixLivraisonUpdate, db: Session = Depends(get_db)):
    prix = update_prix_livraison(db, prixlivraison_id, update_data)
    if not prix:
        raise HTTPException(status_code=404, detail="Prixlivraison non trouvé")
    return PrixLivraisonResponse(
        ville=prix.ville,
        prix=float(prix.prix),
        id_utilisateur=prix.id_utilisateur
    )

@router.get("/admin/prixlivraison/", response_model=list[PrixLivraison])
def get_all_prixlivraison(db: Session = Depends(get_db)):
    prix_list = db.query(Prixlivraison).all()
    return prix_list

@router.delete("/admin/prixlivraison/{prixlivraison_id}", status_code=204)
def delete_prixlivraison_endpoint(prixlivraison_id: str, db: Session = Depends(get_db)):
    success = delete_prix_livraison(db, prixlivraison_id)
    if not success:
        raise HTTPException(status_code=404, detail="Prixlivraison non trouvé")
    return



# ==============================================================================
# ENDPOINTS POUR LES COMMANDES (ORDERS) - ADMIN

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
def update_order_status(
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
            actor_id=current_admin.id if new_status_data.status == OrderStatus.EN_PREPARATION else None
        )
        if not updated_order:
            raise HTTPException(status_code=404, detail="Commande non trouvée")

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {"message": f"Statut de la commande {updated_order.id} mis à jour à '{updated_order.status}'."}
