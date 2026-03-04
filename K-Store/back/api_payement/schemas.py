from typing import Optional, List, Any
from decimal import Decimal
from pydantic import BaseModel, EmailStr, Field, ConfigDict, model_validator, field_validator
from enum import Enum
from datetime import datetime
import re

PHONE_NUMBER_CLEANED_REGEX = r"^\+?\d{7,20}$"
NAME_REGEX = r"^[a-zA-ZÀ-ÿ\s'-]+$"
USERNAME_REGEX = r"^[a-zA-Z0-9_.-]+$"


# ----------------------------------------
# 🔐 UTILISATEURS
# ----------------------------------------
class UtilisateurBase(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=30, pattern=USERNAME_REGEX)
    nom: Optional[str] = Field(None, min_length=2, max_length=50, pattern=NAME_REGEX)
    prenoms: Optional[str] = Field(None, min_length=2, max_length=50, pattern=NAME_REGEX)
    telephone: Optional[str] = None
    delivery_address: Optional[str] = Field(None, min_length=5, max_length=200)

    @model_validator(mode="before")
    @classmethod
    def clean_telephone(cls, data: Any) -> Any:
        if isinstance(data, dict) and data.get("telephone"):
            phone = str(data["telephone"])
            data["telephone"] = "+" + re.sub(r"\D", "", phone[1:]) if phone.startswith("+") else re.sub(r"\D", "", phone)
        return data

    @field_validator("telephone")
    @classmethod
    def validate_telephone(cls, value: Optional[str]) -> Optional[str]:
        if value and not re.fullmatch(PHONE_NUMBER_CLEANED_REGEX, value):
            raise ValueError("Numéro de téléphone invalide (7 à 20 chiffres, avec ou sans '+').")
        return value


class UtilisateurUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = Field(None, min_length=3, max_length=30, pattern=USERNAME_REGEX)
    prenoms: Optional[str] = Field(None, min_length=2, max_length=50, pattern=NAME_REGEX)
    nom: Optional[str] = Field(None, min_length=2, max_length=50, pattern=NAME_REGEX)
    telephone: Optional[str] = None
    delivery_address: Optional[str] = Field(None, min_length=5, max_length=200)
    current_password: Optional[str] = Field(None, min_length=8)
    new_password: Optional[str] = Field(None, min_length=8)
    is_active: Optional[bool] = None
    is_user: Optional[bool] = None
    is_admin: Optional[bool] = None
    is_super_admin: Optional[bool] = None
    is_livreur: Optional[bool] = None
    is_entreprise: Optional[bool] = None

    @model_validator(mode="before")
    @classmethod
    def clean_telephone(cls, data: Any) -> Any:
        if isinstance(data, dict) and data.get("telephone"):
            phone = str(data["telephone"])
            data["telephone"] = "+" + re.sub(r"\D", "", phone[1:]) if phone.startswith("+") else re.sub(r"\D", "", phone)
        return data

    @field_validator("telephone")
    @classmethod
    def validate_telephone(cls, value: Optional[str]) -> Optional[str]:
        if value and not re.fullmatch(PHONE_NUMBER_CLEANED_REGEX, value):
            raise ValueError("Numéro de téléphone invalide (7 à 20 chiffres, avec ou sans '+').")
        return value


class UtilisateurOut(UtilisateurBase):
    id: str
    is_active: bool
    is_user: bool
    is_admin: bool
    is_super_admin: bool
    is_livreur: bool
    is_entreprise: bool
    model_config = ConfigDict(from_attributes=True)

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
    id_product: str
    quantity: int = Field(..., gt=0)

class OrderItemOut(OrderItemBase):
    id: str
    order_id: str
    id_entreprise: Optional[str] = None
    product_name_snapshot: Optional[str] = None
    unit_price_snapshot: Optional[Decimal] = None
    line_total: Optional[Decimal] = None
    product: Optional[ProductOut] = Field(default=None, validation_alias="products")
    model_config = ConfigDict(from_attributes=True)

class OrderCreate(BaseModel):
    items: List[OrderItemBase]
    delivery_address: Optional[str] = Field(None, min_length=5, max_length=200)
    # AJOUT IMPORTANT : Ce champ assure que Pydantic valide le statut
    status: Optional[OrderStatus] = None

class OrderAssignLivreur(BaseModel):
    livreur_id: str

class OrderOut(BaseModel):
    id: str
    id_utilisateur: str
    status: OrderStatus
    total: Decimal
    tva_amount: Decimal = Decimal("0")
    shipping_cost: Decimal = Decimal("0")
    created_at: datetime
    updated_at: Optional[datetime]
    updated_by: Optional[str]
    delivery_address: Optional[str]
    assigned_livreur_id: Optional[str]
    items: List[OrderItemOut] = Field(default_factory=list, validation_alias="order_items")
    user: Optional[UtilisateurOut] = Field(default=None, validation_alias="utilisateur")
    livreur_user: Optional[UtilisateurOut] = Field(default=None, validation_alias="livreur")
    model_config = ConfigDict(from_attributes=True)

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
