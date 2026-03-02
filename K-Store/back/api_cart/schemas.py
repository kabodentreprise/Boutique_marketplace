
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, EmailStr, model_validator, Field, ConfigDict, field_validator
from typing import List, Optional, Any
from datetime import datetime
import re

PHONE_NUMBER_CLEANED_REGEX = r"^\+?\d{7,20}$"
NAME_REGEX = r"^[a-zA-ZÀ-ÿ\s'-]+$"
USERNAME_REGEX = r"^[a-zA-Z0-9_.-]+$"
# ----------------------------------------
# UTILISATEURS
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

# ----------- Cart (Panier) -----------

class CartItemBase(BaseModel):
    product_id: str
    # entreprise obligatoire pour distinguer les paniers multi-entreprises
    entreprise_id: str
    quantity: int

class CartItemCreate(CartItemBase):
    # L'appelant doit fournir l'entreprise associée au produit
    entreprise_id: str

class CartItem(CartItemBase):
    id: str
    user_id: str
    entreprise_id: str
    added_at: Optional[datetime] = None

class Cart(BaseModel):
    items: List[CartItem] = Field(default_factory=list)

# ----------- Favorites (Favoris) -----------

class FavoriteBase(BaseModel):
    product_id: str
    entreprise_id: str

class FavoriteCreate(FavoriteBase):
    pass

class Favorite(FavoriteBase):
    id: str
    user_id: str
    added_at: Optional[datetime] = None

# ----------- Reviews (Avis) -----------

class ReviewBase(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None

class ReviewCreate(ReviewBase):
    product_id: str

class Review(ReviewBase):
    id: str
    user_id: str
    product_id: str
    created_at: datetime

# ----------- Synchronisation Panier -----------

class CartItemSync(BaseModel):
    id: str
    quantity: int

class CartSync(BaseModel):
    items: List[CartItemSync] = Field(default_factory=list)


class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    price: Decimal = Field(..., gt=0, decimal_places=2)
    description: Optional[str] = Field(None, max_length=500)
    quantite_stock: Optional[int] = Field(0, ge=0)
    image_url: Optional[str] = None
    category_id: str
    id_entreprise: str  # FK vers l'entreprise propriétaire du produit


class TvaSettingsBase(BaseModel):
    tva_rate: float = Field(..., ge=0, le=100, description="Taux de TVA en pourcentage")
    is_active: bool = False

class TvaSettingsCreate(TvaSettingsBase):
    pass

class TvaSettingsOut(TvaSettingsBase):
    id: str
    updated_at: datetime
    updated_by: Optional[str]
    model_config = ConfigDict(from_attributes=True)