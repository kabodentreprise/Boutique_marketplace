from typing import Optional, List, Any
from decimal import Decimal
from pydantic import BaseModel, EmailStr, Field, ConfigDict, model_validator, field_validator
from enum import Enum
import re
from datetime import datetime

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
    is_user: Optional[bool] = None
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
    category_id: str = Field(..., validation_alias="id_categorie")
    # le modèle SQL contient une référence à l'entreprise
    id_entreprise: Optional[str] = Field(None)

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
    id_entreprise: Optional[str] = None
    category: Optional[CategoryOut] = None
    model_config = ConfigDict(from_attributes=True)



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

class OrderItemCreate(BaseModel):
    product_id: str
    quantity: int = Field(..., gt=0)

class OrderCreate(BaseModel):
    # `items` are no longer accepted by the API; the order is built from the
    # current cart contents. This field remains here for backward compatibility
    # but is ignored by the implementation.
    # items: Optional[List[OrderItemCreate]] = None
    delivery_address: str
    shipping_city: Optional[str] = None
    shipping_cost: Optional[Decimal] = 0
    phone_number: Optional[str] = None
    transaction_id: Optional[str] = None
    status: Optional[OrderStatus] = None

class OrderAssignLivreur(BaseModel):
    livreur_id: str

class OrderItemOut(BaseModel):
    id: str
    order_id: str
    id_entreprise: str
    id_product: str
    product_name_snapshot: Optional[str] = None
    unit_price_snapshot: Decimal
    quantity: int
    line_total: Decimal
    product: Optional[ProductOut] = Field(default=None, validation_alias="products")
    model_config = ConfigDict(from_attributes=True)

class OrderOut(BaseModel):
    id: str
    id_utilisateur: str
    status: OrderStatus
    total: Decimal
    tva_amount: Decimal
    created_at: datetime
    updated_at: Optional[datetime]
    updated_by: Optional[str]
    delivery_address: Optional[str]
    shipping_cost: Decimal
    assigned_livreur_id: Optional[str]
    items: List[OrderItemOut] = Field(default=[], validation_alias="cart_items")
    user: Optional[UtilisateurOut] = Field(default=None, validation_alias="utilisateur")
    livreur_user: Optional[UtilisateurOut] = Field(default=None, validation_alias="livreur")
    model_config = ConfigDict(from_attributes=True)

class OrderUpdateStatus(BaseModel):
    status: OrderStatus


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

class MonthlyStat(BaseModel):
    name: str  # Month name or date string
    value: float # Sales amount

class SalesStats(BaseModel):
    total_sales: float
    total_orders: int
    evolution: List[MonthlyStat]

# ----------------------------------------
# ⚙️ PARAMETRES
# ----------------------------------------

class TvaSettingsBase(BaseModel):
    tva_rate: float = Field(..., ge=0, le=100, description="Taux de TVA en pourcentage")
    is_active: bool = False

class TvaSettingsCreate(TvaSettingsBase):
    pass

class TvaSettingsUpdate(BaseModel):
    tva_rate: Optional[float] = Field(None, ge=0, le=100, description="Taux de TVA en pourcentage")
    is_active: Optional[bool] = None
    updated_at: Optional[datetime] = None
    updated_by: Optional[str] = None

class TvaSettingsOut(TvaSettingsBase):
    id: str
    updated_at: datetime
    updated_by: Optional[str]
    model_config = ConfigDict(from_attributes=True)
