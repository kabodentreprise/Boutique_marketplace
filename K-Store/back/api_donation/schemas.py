from typing import Optional, List, Any
from decimal import Decimal
from pydantic import BaseModel, EmailStr, Field, ConfigDict, model_validator, field_validator
from enum import Enum
import re
from datetime import datetime
from pydantic import BaseModel, Field, EmailStr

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
    telephone: Optional[str] = None  # Correction ici
    delivery_address: Optional[str] = Field(None, min_length=5, max_length=200)

    @model_validator(mode='before')
    @classmethod
    def clean_telephone(cls, data: Any) -> Any:  # Correction ici
        if isinstance(data, dict) and 'telephone' in data and data['telephone']:
            phone = str(data['telephone'])
            if phone.startswith('+'):
                data['telephone'] = '+' + re.sub(r'\D', '', phone[1:])
            else:
                data['telephone'] = re.sub(r'\D', '', phone)
        return data

    @field_validator('telephone')  # Correction ici
    @classmethod
    def validate_telephone(cls, v: Optional[str]) -> Optional[str]:  # Correction ici
        if v and not re.fullmatch(PHONE_NUMBER_CLEANED_REGEX, v):
            raise ValueError("Numéro de téléphone invalide (7 à 20 chiffres, avec ou sans '+').")
        return v

class UtilisateurCreate(UtilisateurBase):
    username: str = Field(..., min_length=3, max_length=30, pattern=USERNAME_REGEX)
    password: str = Field(..., min_length=8)
    is_active: Optional[bool] = True
    is_user: Optional[bool] = True
    is_admin: Optional[bool] = False
    is_super_admin: Optional[bool] = False
    is_livreur: Optional[bool] = False

class UtilisateurUpdate(UtilisateurBase):
    email: Optional[EmailStr] = None
    username: Optional[str] = Field(None, min_length=3, max_length=30, pattern=USERNAME_REGEX)
    prenoms: Optional[str] = Field(None, min_length=2, max_length=50, pattern=NAME_REGEX)
    nom: Optional[str] = Field(None, min_length=2, max_length=50, pattern=NAME_REGEX)
    telephone: Optional[str] = None  # Correction ici
    delivery_address: Optional[str] = Field(None, min_length=5, max_length=200)
    password: Optional[str] = Field(None, min_length=8)
    is_active: Optional[bool] = None
    is_user: Optional[str] = None
    is_admin: Optional[bool] = None
    is_super_admin: Optional[bool] = None
    is_livreur: Optional[bool] = None

class UtilisateurOut(UtilisateurBase):
    id: str
    is_active: bool
    is_user: bool
    is_admin: bool
    is_super_admin: bool
    is_livreur: bool
    model_config = ConfigDict(from_attributes=True)

# ----------------------------------------
# 🔐 AUTHENTIFICATION
# ----------------------------------------

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UtilisateurOut
    model_config = ConfigDict(from_attributes=True)

class TokenData(BaseModel):
    user_id: Optional[str] = None

# ----------------------------------------
# 🔐 PASSWORD RESET
# ----------------------------------------

class PasswordResetTokenBase(BaseModel):
    token: str = Field(..., min_length=32, max_length=64)
    expires_at: datetime

class PasswordResetTokenCreate(PasswordResetTokenBase):
    user_id: str

class PasswordResetToken(PasswordResetTokenBase):
    id: str
    user_id: str
    model_config = ConfigDict(from_attributes=True)

class PasswordReset(BaseModel):
    new_password: str = Field(..., min_length=8, description="Le nouveau mot de passe pour l'utilisateur (au moins 8 caractères)")




# =========== Donation Schemas ===========
class DonationCreate(BaseModel):
    montant: Decimal = Field(..., gt=0, description="Montant du don")
    id_utilisateur: Optional[str] = Field(None, description="ID de l'utilisateur")
    nom: str = Field(..., min_length=2, max_length=100, description="Nom du donateur (obligatoire)")
    message: str = Field(..., min_length=1, max_length=1000, description="Message du donateur (obligatoire)")

class DonationRead(BaseModel):
    id: str
    montant: Decimal
    id_utilisateur: str
    nom: str
    message: str
    date_creation: Optional[datetime] = None
    date_modif: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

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
    EN_PREPARATION = "en_preparation"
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
    faydapay_ref: str
    type: Optional[str] = "payment"
    amount: Optional[float] = None

class PaymentCreate(PaymentBase):
    pass

class PaymentUpdate(BaseModel):
    status: Optional[str] = None
    faydapay_ref: Optional[str] = None
    type: Optional[str] = None
    amount: Optional[float] = None

class PaymentInDB(PaymentBase):
    id: str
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
    timestamp: datetime
    model_config = ConfigDict(from_attributes=True)
