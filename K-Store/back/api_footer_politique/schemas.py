from typing import Optional, Any, List
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator, model_validator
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


# ----------------------------------------
# 🧾 FOOTER + À PROPOS
# ----------------------------------------

class FooterSettingsBase(BaseModel):
    address: Optional[str] = Field(None, min_length=5, max_length=200)
    phone_number: Optional[str] = None
    email: Optional[EmailStr] = None
    title: Optional[str] = None
    history_title: Optional[str] = None
    history_content: Optional[str] = None
    boutique_today_title: Optional[str] = None
    boutique_today_content: Optional[str] = None
    achievements_title: Optional[str] = None
    achievements_content: Optional[str] = None
    copyright: Optional[str] = None

    @model_validator(mode='before')
    @classmethod
    def clean_phone_number_footer(cls, data: Any) -> Any:
        if isinstance(data, dict) and data.get("phone_number"):
            phone = str(data["phone_number"])
            data["phone_number"] = '+' + re.sub(r'\D', '', phone[1:]) if phone.startswith('+') else re.sub(r'\D', '', phone)
        return data

    @field_validator('phone_number')
    @classmethod
    def validate_phone_footer(cls, v: Optional[str]) -> Optional[str]:
        if v and not re.fullmatch(PHONE_NUMBER_CLEANED_REGEX, v):
            raise ValueError("Numéro de téléphone invalide.")
        return v

class FooterContactUpdate(BaseModel):
    address: Optional[str] = Field(None, min_length=5, max_length=200)
    phone_number: Optional[str] = None
    email: Optional[EmailStr] = None
    copyright: Optional[str] = None

    @model_validator(mode='before')
    @classmethod
    def clean_phone_number_footer(cls, data: Any) -> Any:
        if isinstance(data, dict) and data.get("phone_number"):
            phone = str(data["phone_number"])
            data["phone_number"] = '+' + re.sub(r'\D', '', phone[1:]) if phone.startswith('+') else re.sub(r'\D', '', phone)
        return data

    @field_validator('phone_number')
    @classmethod
    def validate_phone_footer(cls, v: Optional[str]) -> Optional[str]:
        if v and not re.fullmatch(PHONE_NUMBER_CLEANED_REGEX, v):
            raise ValueError("Numéro de téléphone invalide.")
        return v

class AboutContentUpdate(BaseModel):
    title: Optional[str] = None
    history_title: Optional[str] = None
    history_content: Optional[str] = None
    boutique_today_title: Optional[str] = None
    boutique_today_content: Optional[str] = None
    achievements_title: Optional[str] = None
    achievements_content: Optional[str] = None

class FooterSettingsUpdate(FooterSettingsBase):
    pass

class FooterSettingsOut(FooterSettingsBase):
    id: str
    model_config = ConfigDict(from_attributes=True)

class AboutContentOut(BaseModel):
    id: str
    title: Optional[str] = None
    history_title: Optional[str] = None
    history_content: Optional[str] = None
    boutique_today_title: Optional[str] = None
    boutique_today_content: Optional[str] = None
    achievements_title: Optional[str] = None
    achievements_content: Optional[str] = None
    copyright: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)


# ========================================
# 📜 POLITIQUE DE CONFIDENTIALITÉ (NOUVELLE SECTION)
# ========================================

class PolitiqueUtilisationBase(BaseModel):
    """Schéma de base pour la politique de confidentialité."""
    titre: str = Field(..., max_length=255)
    contenu: str = Field(..., min_length=10)
    version: str = Field(..., max_length=20)
    est_active: Optional[bool] = True
    id_utilisateur: Optional[str] = None # ID du super-admin
    plateforme: str = Field("Restaurant", description="La plateforme concernée par la politique.")

class PolitiqueUtilisationCreate(PolitiqueUtilisationBase):
    """Schéma pour la création d'une nouvelle politique."""
    pass

class PolitiqueUtilisationOut(PolitiqueUtilisationBase):
    """Schéma pour la sortie d'une politique."""
    id: str
    date_publication: datetime

    model_config = ConfigDict(from_attributes=True)

class AcceptationPolitiqueBase(BaseModel):
    """Schéma de base pour l'acceptation d'une politique."""
    lu_et_accepte: Optional[bool] = Field(None, description="Indique si l'utilisateur a lu et accepté la politique.")

class AcceptationPolitiqueCreate(AcceptationPolitiqueBase):
    """Schéma pour la création de l'acceptation."""
    id_politique: str

class UpdateAcceptationPolitique(BaseModel):
    """Schéma pour la mise à jour de l'acceptation de la politique."""
    id_utilisateur: str
    id_politique: Optional[str] = None
    lu_et_accepte: Optional[bool] = Field(None, description="Indique si l'utilisateur a lu et accepté la politique.")
    date_acceptation: Optional[datetime] = None

class AcceptationPolitiqueOut(AcceptationPolitiqueBase):
    """Schéma pour la sortie de l'acceptation."""
    id: str
    id_utilisateur: str
    id_politique: str
    date_acceptation: Optional[datetime] = None  # <-- Optionnel ici

    model_config = ConfigDict(from_attributes=True)
