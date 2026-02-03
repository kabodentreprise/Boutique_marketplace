from typing import Optional, List
from decimal import Decimal
from pydantic import BaseModel, EmailStr, ConfigDict
from datetime import datetime

# Ne garde que ce qui est utile pour l'IA ou les rares échanges Pydantic si besoin
# Mais commeDavid l'utilise surtout pour les PDF, on garde le minimum.

class UtilisateurOut(BaseModel):
    id: str
    email: EmailStr
    username: str
    nom: Optional[str] = None
    prenoms: Optional[str] = None
    is_active: bool
    is_admin: bool
    is_super_admin: bool
    model_config = ConfigDict(from_attributes=True)

class TokenData(BaseModel):
    user_id: Optional[str] = None
