import logging
from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from dotenv import dotenv_values
from models import Utilisateur
from schemas import UtilisateurOut
from database import get_db
from typing import Optional

# -----------------------------
# Configuration
# -----------------------------
config_data = dotenv_values(".env")
SECRET_KEY = config_data.get("SECRET_KEY")
ALGORITHM = config_data.get("ALGORITHM")
ACCESS_TOKEN_EXPIRE_MINUTES = int(config_data.get("ACCESS_TOKEN_EXPIRE_MINUTES", 60))

if not SECRET_KEY:
    raise ValueError("SECRET_KEY must be set in environment variables")
if not ALGORITHM:
    raise ValueError("ALGORITHM must be set in environment variables")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/routers/auth/token")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# -----------------------------
# Fonctions utilitaires
# -----------------------------

def get_password_hash(password: str) -> str:
    """Hash un mot de passe"""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Vérifie un mot de passe contre son hash"""
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Crée un token JWT"""
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta if expires_delta else timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# -----------------------------
# Dépendances d'authentification
# -----------------------------

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> UtilisateurOut:
    """
    Récupère l'utilisateur courant à partir du token JWT
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Impossible de valider les informations d'identification",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: Optional[str] = payload.get("sub")
        if user_id is None:
            logger.warning(f"Token without subject: {token}")
            raise credentials_exception
            
    except JWTError as e:
        logger.error(f"JWT decoding error: {str(e)}")
        raise credentials_exception

    user = db.query(Utilisateur).filter(Utilisateur.id == user_id).first()
    if user is None:
        logger.warning(f"User not found for ID: {user_id}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Utilisateur non trouvé"
        )

    # Utiliser model_validate au lieu de from_orm pour Pydantic v2
    try:
        return UtilisateurOut.model_validate(user)
    except Exception as e:
        logger.error(f"Error validating user model: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la validation des données utilisateur"
        )

async def get_current_active_user(current_user: UtilisateurOut = Depends(get_current_user)) -> UtilisateurOut:
    """
    Vérifie que l'utilisateur est authentifié ET actif
    """
    if not current_user.is_active:
        logger.warning(f"Inactive user attempt: {current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Utilisateur inactif. Veuillez contacter un administrateur."
        )
    return current_user

async def get_current_admin(current_user: UtilisateurOut = Depends(get_current_active_user)) -> UtilisateurOut:
    """
    Vérifie que l'utilisateur est un administrateur
    """
    if not current_user.is_admin:
        logger.warning(f"Non-admin user attempt to access admin endpoint: {current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Opération non autorisée. Nécessite les privilèges d'administrateur."
        )
    return current_user

async def get_current_super_admin(current_user: UtilisateurOut = Depends(get_current_active_user)) -> UtilisateurOut:
    """
    Vérifie que l'utilisateur est un super administrateur
    """
    if not current_user.is_super_admin:
        logger.warning(f"Non-super-admin user attempt to access super-admin endpoint: {current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Opération non autorisée. Nécessite les privilèges de super-administrateur."
        )
    return current_user

async def get_current_livreur(current_user: UtilisateurOut = Depends(get_current_active_user)) -> UtilisateurOut:
    """
    Vérifie que l'utilisateur est un livreur
    """
    if not current_user.is_livreur:
        logger.warning(f"Non-livreur user attempt to access livreur endpoint: {current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Opération non autorisée. Nécessite les privilèges de livreur."
        )
    return current_user

async def get_current_active_livreur(current_user: UtilisateurOut = Depends(get_current_active_user)) -> UtilisateurOut:
    """
    Vérifie que l'utilisateur est authentifié, actif ET a le rôle livreur
    """
    if not current_user.is_livreur:
        logger.warning(f"Non-livreur user attempt to access livreur endpoint: {current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Opération non autorisée. Nécessite les privilèges de livreur."
        )
    return current_user

async def get_current_admin_or_super_admin(current_user: UtilisateurOut = Depends(get_current_active_user)) -> UtilisateurOut:
    """
    Vérifie que l'utilisateur est admin OU super admin
    """
    if not (current_user.is_admin or current_user.is_super_admin):
        logger.warning(f"Non-admin user attempt to access admin endpoint: {current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Opération non autorisée. Nécessite les privilèges d'administrateur ou super-administrateur."
        )
    return current_user

async def get_current_livreur_or_admin(current_user: UtilisateurOut = Depends(get_current_active_user)) -> UtilisateurOut:
    """
    Vérifie que l'utilisateur est livreur OU admin
    """
    if not (current_user.is_livreur or current_user.is_admin or current_user.is_super_admin):
        logger.warning(f"User without livreur/admin privileges attempt: {current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Opération non autorisée. Nécessite les privilèges livreur ou administrateur."
        )
    return current_user

async def get_current_livreur_or_super_admin(current_user: UtilisateurOut = Depends(get_current_active_user)) -> UtilisateurOut:
    """
    Vérifie que l'utilisateur est livreur OU super admin
    """
    if not (current_user.is_livreur or current_user.is_super_admin):
        logger.warning(f"User without livreur/super-admin privileges attempt: {current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Opération non autorisée. Nécessite les privilèges livreur ou super-administrateur."
        )
    return current_user

async def get_current_user_optional(
    token: Optional[str] = Depends(oauth2_scheme), 
    db: Session = Depends(get_db)
) -> Optional[UtilisateurOut]:
    """
    Récupère l'utilisateur courant si un token est fourni, sinon retourne None
    Utile pour les endpoints accessibles aux utilisateurs non connectés
    """
    if token is None:
        return None
    
    try:
        return await get_current_user(token, db)
    except HTTPException:
        return None

# -----------------------------
# Fonctions de vérification de permissions
# -----------------------------

def can_manage_users(current_user: UtilisateurOut) -> bool:
    """Vérifie si l'utilisateur peut gérer les autres utilisateurs"""
    return current_user.is_admin or current_user.is_super_admin

def can_manage_products(current_user: UtilisateurOut) -> bool:
    """Vérifie si l'utilisateur peut gérer les produits"""
    return current_user.is_admin or current_user.is_super_admin

def can_manage_orders(current_user: UtilisateurOut) -> bool:
    """Vérifie si l'utilisateur peut gérer les commandes"""
    return current_user.is_admin or current_user.is_super_admin or current_user.is_livreur

def can_view_analytics(current_user: UtilisateurOut) -> bool:
    """Vérifie si l'utilisateur peut voir les analytiques"""
    return current_user.is_admin or current_user.is_super_admin

def can_manage_system(current_user: UtilisateurOut) -> bool:
    """Vérifie si l'utilisateur peut gérer le système"""
    return current_user.is_super_admin

# -----------------------------
# Décorateurs de permissions
# -----------------------------

def require_permission(permission_func):
    """
    Décorateur pour vérifier les permissions personnalisées
    """
    def decorator(current_user: UtilisateurOut = Depends(get_current_active_user)):
        if not permission_func(current_user):
            logger.warning(f"Permission denied for user {current_user.id} with function {permission_func.__name__}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Permissions insuffisantes pour effectuer cette action"
            )
        return current_user
    return decorator

# Exemples d'utilisation du décorateur:
# @require_permission(can_manage_users)
# @require_permission(can_manage_products)

# -----------------------------
# Fonctions de vérification de propriété
# -----------------------------

def is_owner_or_admin(resource_owner_id: str, current_user: UtilisateurOut) -> bool:
    """
    Vérifie si l'utilisateur est propriétaire de la ressource OU admin
    """
    return current_user.id == resource_owner_id or current_user.is_admin or current_user.is_super_admin

def is_owner_or_livreur_or_admin(resource_owner_id: str, current_user: UtilisateurOut) -> bool:
    """
    Vérifie si l'utilisateur est propriétaire, livreur OU admin
    """
    return (current_user.id == resource_owner_id or 
            current_user.is_livreur or 
            current_user.is_admin or 
            current_user.is_super_admin)

# -----------------------------
# Middleware de logging
# -----------------------------

def log_auth_attempt(user_id: str, endpoint: str, success: bool, details: str = ""):
    """
    Log les tentatives d'authentification pour l'audit
    """
    status = "SUCCESS" if success else "FAILED"
    logger.info(f"AUTH_ATTEMPT | User: {user_id} | Endpoint: {endpoint} | Status: {status} | Details: {details}")

def log_permission_check(user_id: str, permission: str, granted: bool):
    """
    Log les vérifications de permissions pour l'audit
    """
    status = "GRANTED" if granted else "DENIED"
    logger.info(f"PERMISSION_CHECK | User: {user_id} | Permission: {permission} | Status: {status}")