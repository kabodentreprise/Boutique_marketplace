from pydantic import BaseModel, EmailStr, model_validator, Field, ConfigDict, field_validator
from typing import List, Optional

from datetime import datetime
from decimal import Decimal
from typing import List, Optional, Any
from datetime import datetime
import re

PHONE_NUMBER_CLEANED_REGEX = r"^\+?\d{7,20}$"
NAME_REGEX = r"^[a-zA-ZÀ-ÿ\s'-]+$"
USERNAME_REGEX = r"^[a-zA-Z0-9_.-]+$"


# ----------------------------------------
# 🔐 UTILISATEURS - SYSTÈME 3 ACTEURS
# ----------------------------------------
# 🟦 UTILISATEURS: is_user=True, is_admin=False, is_entreprise=False (défaut)
# 🟩 ENTREPRISES: is_user=True, is_admin=False, is_entreprise=True (gérants d'entreprise)
# 🔴 ADMINISTRATEURS: is_user=True, is_admin=True, is_entreprise=False/True (gestion plateforme)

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
    """
    Création d'un utilisateur - 3 acteurs supportés:
    
    1️⃣ UTILISATEUR: is_user=True, is_admin=False, is_entreprise=False
    2️⃣ ENTREPRISE: is_user=True, is_admin=False, is_entreprise=True (après création entreprise)
    3️⃣ ADMINISTRATEUR: is_user=True, is_admin=True, is_entreprise=False
    """
    username: str = Field(..., min_length=3, max_length=30, pattern=USERNAME_REGEX)
    password: str = Field(..., min_length=8)
    is_active: Optional[bool] = True
    is_user: Optional[bool] = True
    is_admin: Optional[bool] = False
    is_livreur: Optional[bool] = False
    is_entreprise: Optional[bool] = False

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
    is_livreur: Optional[bool] = None
    is_entreprise: Optional[bool] = None

class UtilisateurOut(UtilisateurBase):
    """
    Réponse utilisateur avec tous les flags des 3 acteurs:
    - is_user: Utilisateur standard
    - is_admin: Administrateur plateforme
    - is_entreprise: Gérant d'entreprise (peut avoir ses propres produits)
    - is_livreur: Livreur de la plateforme
    """
    id: str
    is_active: bool
    is_user: bool
    is_admin: bool
    is_livreur: bool
    is_entreprise: bool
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
# 🧾 Produits - SUPPORT ENTREPRISE
# ----------------------------------------
# Les produits peuvent être créés par:
# ✅ ADMINISTRATEUR: Crée des produits (pour lui ou une entreprise)
# ✅ ENTREPRISE: Crée ses propres produits (is_entreprise=True)

class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    price: Decimal = Field(..., gt=0, decimal_places=2)
    description: Optional[str] = Field(None, max_length=500)
    quantity: Optional[int] = Field(0, ge=0)
    image_url: Optional[str] = None
    id_categorie: str
    id_entreprise: Optional[str] = None  # FK vers l'entreprise qui vend ce produit

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str]
    price: Optional[Decimal]
    description: Optional[str]
    image_url: Optional[str]
    quantity: Optional[int] = Field(None, ge=0)
    id_categorie: Optional[str]
    model_config = ConfigDict(from_attributes=True)

class ProductOut(ProductBase):
    id: str
    categories: Optional[CategoryOut] = None
    model_config = ConfigDict(from_attributes=True)

class MonthlyStat(BaseModel):
    name: str  # Month name or date string
    value: int # Count

class ProductStats(BaseModel):
    total_products: int
    total_categories: int
    evolution: List[MonthlyStat]
    evolution_categories: List[MonthlyStat]

class StockUpdate(BaseModel):
    quantity: int = Field(..., ge=0, description="Nouvelle quantité en stock")

# ----------------------------------------
# ⭐ AVIS / REVIEWS - SYSTÈME 3 ACTEURS
# ----------------------------------------
# ✅ UTILISATEURS: Peuvent laisser un avis sur un produit
# ✅ ADMINISTRATEUR: Peut modérer/supprimer les avis
# ✅ ENTREPRISE: Peut voir les avis sur ses produits

class ReviewBase(BaseModel):
    rating: int = Field(..., ge=1, le=5, description="Note de 1 à 5 étoiles")
    comment: Optional[str] = Field(None, min_length=10, max_length=500)

class ReviewCreate(ReviewBase):
    id_product: str

class ReviewUpdate(BaseModel):
    rating: Optional[int] = Field(None, ge=1, le=5)
    comment: Optional[str] = Field(None, min_length=10, max_length=500)

class ReviewOut(ReviewBase):
    id: str
    id_product: str
    id_utilisateur: str
    id_entreprise: Optional[str]  # Entreprise qui vend le produit
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# ----------------------------------------
# ❤️ FAVORIS / FAVORITES - SYSTÈME 3 ACTEURS
# ----------------------------------------
# ✅ UTILISATEURS: Peuvent ajouter/retirer des produits de leurs favoris
# ✅ ADMINISTRATEUR: Peut voir les statistiques sur les favoris
# ✅ ENTREPRISE: Peut voir quels utilisateurs ont ses produits en favoris

class FavoriteBase(BaseModel):
    id_product: str

class FavoriteCreate(FavoriteBase):
    pass

class FavoriteOut(FavoriteBase):
    id: str
    id_utilisateur: str
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# ----------------------------------------
# 💳 COMMANDES / ORDERS - SYSTÈME 3 ACTEURS
# ----------------------------------------
# ✅ UTILISATEURS: Peuvent créer et passer des commandes
# ✅ ADMINISTRATEUR: Peut gérer toutes les commandes
# ✅ ENTREPRISE: Peut voir les commandes incluant ses produits
# ✅ LIVREUR: Peut accepter et suivre les livraisons

class OrderItemBase(BaseModel):
    id_product: str
    quantity: int = Field(..., gt=0)
    price_at_purchase: Decimal = Field(..., gt=0)

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemOut(OrderItemBase):
    id: str
    line_total: Decimal
    model_config = ConfigDict(from_attributes=True)

class OrderBase(BaseModel):
    total: Decimal = Field(..., gt=0)
    status: str = Field(..., description="pending, confirmed, shipped, delivered, cancelled")
    delivery_address: str

class OrderCreate(OrderBase):
    items: List[OrderItemCreate]

class OrderUpdate(BaseModel):
    status: Optional[str] = None
    delivery_address: Optional[str] = None

class OrderOut(OrderBase):
    id: str
    id_utilisateur: str
    assigned_livreur_id: Optional[str]
    created_at: Optional[datetime] = None
    items: Optional[List[OrderItemOut]] = []
    model_config = ConfigDict(from_attributes=True)


# ----------------------------------------
# 🏪 ENTREPRISES / SELLERS - SYSTÈME 3 ACTEURS
# ----------------------------------------
# ✅ ADMINISTRATEUR: Crée et valide les entreprises
# ✅ UTILISATEUR AVEC is_entreprise=True: Gère sa propre entreprise
# ✅ UTILISATEURS: Peuvent voir les informations publiques

class EntrepriseBase(BaseModel):
    nom: str = Field(..., min_length=2, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    email: Optional[EmailStr] = None
    telephone: Optional[str] = None
    adresse: Optional[str] = None
    numero_ifu: Optional[str] = Field(None, max_length=20, description="Numéro d'identification fiscale")

class EntrepriseCreate(EntrepriseBase):
    pass

class EntrepriseUpdate(BaseModel):
    nom: Optional[str] = Field(None, min_length=2, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    email: Optional[EmailStr] = None
    telephone: Optional[str] = None
    adresse: Optional[str] = None
    numero_ifu: Optional[str] = Field(None, max_length=20)

class EntrepriseOut(EntrepriseBase):
    id: str
    id_utilisateur: str
    is_active: bool
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

class EntrepriseWalletOut(BaseModel):
    id: str
    id_entreprise: str
    pending_balance: Decimal = Field(..., decimal_places=2)
    available_balance: Decimal = Field(..., decimal_places=2)
    model_config = ConfigDict(from_attributes=True)