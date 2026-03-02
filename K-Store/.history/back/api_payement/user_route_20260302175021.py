from fastapi import APIRouter, Depends, HTTPException, Request, status, Body
from fastapi.responses import JSONResponse, StreamingResponse
from sqlalchemy.orm import Session
from models import Utilisateur, Payments, Orders
from decimal import Decimal
from database import get_db
from schemas import PaymentCreate, PaymentUpdate, OrderStatus, PaymentInDB
from security import get_current_user
from Crud.crud_user import (
    create_payment,
    get_payment_by_id,
    get_all_payments,
    update_payment,
    delete_payment,
    get_payments_by_user,
)
from Crud.crud_entreprise import update_order_status
import os

router = APIRouter(
    tags=["paiements"]
)

# --- Endpoints ---

@router.post("/", response_model=PaymentInDB)
def create_new_payment(payment_in: PaymentCreate, db: Session = Depends(get_db)):
    return create_payment(db, payment_in)

@router.get("/{payment_id}", response_model=PaymentInDB)
def read_payment(payment_id: str, db: Session = Depends(get_db)):
    db_payment = get_payment_by_id(db, payment_id)
    if not db_payment:
        raise HTTPException(status_code=404, detail="Paiement non trouvé")
    return db_payment

@router.get("/", response_model=list[PaymentInDB])
def read_payments(
    skip: int = 0,
    limit: int = 100,
    order_id: str = None,
    db: Session = Depends(get_db)
):
    if order_id:
        payments = db.query(Payments).filter(Payments.order_id == order_id, Payments.status == "approved").all()
        if not payments:
            raise HTTPException(status_code=404, detail="Aucun paiement trouvé pour cette commande.")
        return payments
    return get_all_payments(db, skip=skip, limit=limit)

@router.put("/{payment_id}", response_model=PaymentInDB)
def update_existing_payment(payment_id: str, Payments: PaymentUpdate, db: Session = Depends(get_db)):
    db_payment = update_payment(db, payment_id, Payments)
    if not db_payment:
        raise HTTPException(status_code=404, detail="Paiement non trouvé")
    return db_payment

@router.delete("/{payment_id}")
def delete_existing_payment(payment_id: str, db: Session = Depends(get_db)):
    db_payment = delete_payment(db, payment_id)
    if not db_payment:
        raise HTTPException(status_code=404, detail="Paiement non trouvé")
    return {"ok": True}

@router.post("/callback")
async def fedapay_callback(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    transaction_id = data.get("transaction_id")
    order_id = data.get("commande_id")
    status_fedapay = data.get("status")
    amount = data.get("amount")

    FEDAPAY_SECRET_KEY = os.getenv("FEDAPAY_SECRET_KEY")
    FEDAPAY_API_BASE_URL = os.getenv("FEDAPAY_API_BASE_URL", "https://sandbox-api.fedapay.com")
    if not FEDAPAY_API_BASE_URL.startswith("http"):
        FEDAPAY_API_BASE_URL = f"https://{FEDAPAY_API_BASE_URL}"
    
    fedapay_url = f"{FEDAPAY_API_BASE_URL}/v1/transactions/{transaction_id}"

    headers = {
        "Authorization": f"Bearer {FEDAPAY_SECRET_KEY}",
        "Content-Type": "application/json"
    }

    import httpx
    async with httpx.AsyncClient() as client:
        fedapay_response = await client.get(fedapay_url, headers=headers)

    env_mode = os.getenv("ENV", "Prd")
    
    if fedapay_response.status_code != 200:
        print(f"FedaPay verification failed for transaction {transaction_id}: {fedapay_response.status_code} - {fedapay_response.text}")
        
        # BYPASS DEV: Si erreur 401 en Dev, on valide pour ne pas bloquer
        if fedapay_response.status_code == 401 and env_mode == "Dev":
             print(f"⚠️ WARNING: DEV MODE - Erreur 401 ignorée dans api_payement. Validation forcée pour {transaction_id}")
             fedapay_data = {"v1/transaction": {"status": "approved"}}
        else:
             return JSONResponse(status_code=400, content={"success": False, "message": "Impossible de vérifier la transaction FedaPay"})
    else:
        fedapay_data = fedapay_response.json()
        
    print("Réponse FedaPay:", fedapay_data)
    fedapay_status = fedapay_data.get("v1/transaction", {}).get("status")

    if fedapay_status == "approved" and status_fedapay == "approved":
        try:
            update_order_status(db, order_id, OrderStatus.PAYE, actor_email="fedapay-callback", role="system")
        except Exception as e:
            print(f"Error updating Orders status for Orders {order_id}: {e}")
            return JSONResponse(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, content={"success": False, "message": f"Erreur lors de la mise à jour du statut de commande: {e}"})

        payment_data = {
            "order_id": order_id,
            "status": "approved",
            "transaction_id": str(transaction_id),
            "amount": amount,
            "customer_phone": data.get("customer_phone")
        }
        new_payment = PaymentCreate(**payment_data)
        create_payment(db, new_payment)
        return {"success": True, "message": "Paiement validé"}
    else:
        print(f"FedaPay status mismatch or not approved: Fedapay={fedapay_status}, Callback={status_fedapay}, Payload={data}")
        return JSONResponse(status_code=status.HTTP_400_BAD_REQUEST, content={"success": False, "message": "Paiement non validé par FedaPay"})

@router.get("/mes-paiements/", response_model=list[PaymentInDB])
def get_my_payments(db: Session = Depends(get_db), current_user: Utilisateur = Depends(get_current_user)):
    return get_payments_by_user(db, current_user.id)
