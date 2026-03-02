from typing import Optional, List, Any
from decimal import Decimal
from pydantic import BaseModel, EmailStr, Field, ConfigDict, model_validator, field_validator
from enum import Enum
from datetime import datetime
from pydantic import BaseModel, Field, EmailStr

PHONE_NUMBER_CLEANED_REGEX = r"^\+?\d{7,20}$"
NAME_REGEX = r"^[a-zA-ZÀ-ÿ\s'-]+$"
USERNAME_REGEX = r"^[a-zA-Z0-9_.-]+$"

# =========== Donation Schemas ===========
class DonationCreate(BaseModel):
    montant: Decimal = Field(..., gt=0, description="Montant du don")
    id_utilisateur: Optional[str] = Field(None, description="ID de l'utilisateur")
    nom: Optional[str] = Field(None, description="Nom du donateur")
    message: Optional[str] = Field(None, description="Message du donateur")

class DonationRead(DonationCreate):
    id: str
    date_creation: Optional[str]
    date_modif: Optional[str]

# ----------------------------------------
# 📂 CATÉGORIES
# ----------------------------------------

class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=50, pattern=NAME_REGEX)

class CategoryCreate(CategoryBase):
    pass

class CategoryOut(CategoryBase):
    id: str
    model_config = ConfigDict(from_attributes=True)

# ----------------------------------------
# 🧾 Produits
# ----------------------------------------

class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    price: Decimal = Field(..., gt=0, decimal_places=2)
    description: Optional[str] = Field(None, max_length=500)
    quantite_stock: Optional[int] = Field(0, ge=0)
    image_url: Optional[str] = None
    category_id: str

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str]
    price: Optional[Decimal]
    description: Optional[str]
    image_url: Optional[str]
    quantite_stock: Optional[int] = Field(None, ge=0)
    category_id: Optional[str]
    model_config = ConfigDict(from_attributes=True)

class ProductOut(ProductBase):
    id: str
    category: Optional[CategoryOut] = None
    model_config = ConfigDict(from_attributes=True)

# =========== PrixLivraison Schemas ===========
class PrixLivraisonBase(BaseModel):
    ville: Optional[str] = None
    prix: Optional[Decimal] = None
    id_utilisateur: Optional[str] = None

class PrixLivraisonCreate(PrixLivraisonBase):
    ville: str
    prix: Decimal
    id_utilisateur: str

class PrixLivraisonResponse(BaseModel):
    ville: str
    prix: float
    id_utilisateur: str
    date_creation: Optional[datetime]
    date_modif: Optional[datetime]

class PrixLivraisonUpdate(BaseModel):
    prix: Optional[Decimal] = None
    id_utilisateur: Optional[str] = None

class PrixLivraison(PrixLivraisonBase):
    id: str
    date_creation: Optional[datetime]
    date_modif: Optional[datetime]

class VillePrixOut(BaseModel):
    ville: str
    prix: Decimal
    date_creation: Optional[datetime]
    date_modif: Optional[datetime]
    model_config = { "from_attributes": True }


# ----------------------------------------
# 📦 COMMANDES
# ----------------------------------------

class OrderStatus(str, Enum):
    EN_ATTENTE = "en_attente"
    PAYE = "payé"
    PRET = "prêt"
    EN_CHEMIN = "en_chemin"
    LIVRE = "livré"
    ANNULEE = "annulée"
    REMBOURSEE = "remboursée"

class OrderItemBase(BaseModel):
    id_produit: str
    quantity: int = Field(..., gt=0)

class OrderItemOut(OrderItemBase):
    id: str
    order_id: str
    produit: Optional[ProductOut]
    model_config = ConfigDict(from_attributes=True)

class OrderCreate(BaseModel):
    items: List[OrderItemBase]
    delivery_address: Optional[str] = Field(None, min_length=5, max_length=200)
    # AJOUT IMPORTANT : Ce champ assure que Pydantic valide le statut
    status: Optional[OrderStatus] = None

class OrderAssignLivreur(BaseModel):
    livreur_id: int

class OrderOut(BaseModel):
    id: str
    user_id: str
    status: OrderStatus
    total: Decimal
    created_at: datetime
    updated_at: Optional[datetime]
    updated_by: Optional[str]
    delivery_address: Optional[str]
    assigned_livreur_id: Optional[str]
    items: List[OrderItemOut] = []
    user: Optional[Any] = None
    livreur_user: Optional[Any] = None
    model_config = {"from_attributes": True}

class OrderUpdateStatus(BaseModel):
    status: OrderStatus

# ----------------------------------------
# 💳 PAIEMENT
# ----------------------------------------

class PaymentBase(BaseModel):
    order_id: str
    status: str
    transaction_id: str
    amount: Optional[Decimal] = None
    customer_phone: Optional[str] = None

class PaymentCreate(PaymentBase):
    pass

class PaymentUpdate(BaseModel):
    status: Optional[str] = None
    transaction_id: Optional[str] = None
    amount: Optional[Decimal] = None
    customer_phone: Optional[str] = None

class PaymentInDB(PaymentBase):
    id: str
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        model_config = ConfigDict(from_attributes=True)


# ----------------------------------------
# 🪙 RETRAITS D'ENTREPRISE
# ----------------------------------------

class WithdrawalRequest(BaseModel):
    gross_amount: Decimal
    fee_rate: float = 0.0

class WithdrawalResponse(BaseModel):
    id: str
    id_entreprise: str
    requested_gross_amount: Decimal
    fee_rate_snapshot: float
    fee_amount: float
    net_paid_amount: float
    status: str
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        model_config = ConfigDict(from_attributes=True)

# ----------------------------------------
# 📜 HISTORIQUE DE COMMANDE
# ----------------------------------------

class OrderHistoryOut(BaseModel):
    id: str
    order_id: str
    ancien_statut: str
    nouveau_statut: str
    modifie_par: Optional[str]
    role: Optional[str]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
