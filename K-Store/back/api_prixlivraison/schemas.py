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

class PrixLivraisonUpdate(BaseModel):
    prix: Optional[Decimal] = None
    id_utilisateur: Optional[str] = None

class PrixLivraison(PrixLivraisonBase):
    id: str

class VillePrixOut(BaseModel):
    ville: str
    prix: Decimal
    model_config = { "from_attributes": True }


