from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from emails import send_reset_password_email, send_verification_email
from database import get_db
from utils import (
    create_user, update_user_password,
    authenticate_user, create_password_reset_token,
    get_valid_password_reset_token, delete_password_reset_token,
    get_user_by_email, get_user_by_username
)
from schemas import UtilisateurCreate, UtilisateurOut, Token
from datetime import timedelta
from security import get_current_active_user, logout_user, oauth2_scheme
from fastapi.security import OAuth2PasswordRequestForm
from security import create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(
    prefix="/users",
    tags=["utilisateurs"]
)

# ----------------------------------------
# 👤 GESTION DES UTILISATEURS
# ----------------------------------------

@router.get("/me", response_model=UtilisateurOut)
def get_current_user_profile(current_user: UtilisateurOut = Depends(get_current_active_user)):
    """
    Retourne le profil de l'utilisateur connecté.
    Utilisé pour vérifier la validité du token.
    """
    return current_user

@router.get("/me/info", response_model=UtilisateurOut)
def get_current_user_info_detail(current_user: UtilisateurOut = Depends(get_current_active_user)):
    """
    Retourne les informations détaillées de l'utilisateur connecté.
    Utilisé notamment pour le pré-remplissage des formulaires.
    """
    return current_user

@router.post("/logout", status_code=status.HTTP_200_OK)
def logout(
    token: str = Depends(oauth2_scheme),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Déconnecte l'utilisateur en blacklistant son token.
    """
    logout_user(token)
    return {"message": "Déconnexion réussie"}

@router.post("/register", response_model=UtilisateurOut, status_code=status.HTTP_201_CREATED)
def register(user_data: UtilisateurCreate, db: Session = Depends(get_db)):
    db_user = get_user_by_email(db, user_data.email)
    if db_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="L'email est déjà enregistré.")
    # Vérification de l'unicité du username
    if not hasattr(user_data, "username") or not user_data.username:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Le nom d'utilisateur est obligatoire.")
    if get_user_by_username(db, user_data.username):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ce nom d'utilisateur existe déjà. Veuillez en choisir un autre.")
    try:
        created_user = create_user(db, user_data)
        if not created_user:
            raise HTTPException(status_code=500, detail="Erreur lors de la création de l'utilisateur.")
        return created_user
    except SQLAlchemyError as e:
        print("ERREUR SQL:", e)
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/token", response_model=Token)
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    # ✅ CORRECTION : Utiliser 'identifier' au lieu de 'email'
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=400, detail="Email ou mot de passe invalide")

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={
            "sub": str(user.id),
            "email": user.email,
            "is_admin": user.is_admin,
            "is_super_admin": user.is_super_admin,
            "is_livreur": user.is_livreur,
            "is_active": user.is_active,
            "is_user": user.is_user,
        },
        expires_delta=access_token_expires
    )

    user_out_data = UtilisateurOut(
        id=user.id,
        email=user.email,
        prenoms=user.prenoms,
        nom=user.nom,
        telephone=user.telephone,
        delivery_address=user.delivery_address,
        is_active=user.is_active,
        is_admin=user.is_admin,
        is_super_admin=user.is_super_admin,
        is_livreur=user.is_livreur,
        is_user=user.is_user,
        statut=user.statut,
        genre=user.genre,
        badge=user.badge,
        date_creation=user.date_creation,
        date_modif=user.date_modif,
        date_sup=user.date_sup,
        is_utilisateur_verifie=user.is_utilisateur_verifie,
        email_verified_at=user.email_verified_at,
        token_confirmation_email=user.token_confirmation_email,
        date_exp_token_confirmation_email=user.date_exp_token_confirmation_email,
        biographie=user.biographie,
        otp_code=user.otp_code,
        username=user.username if hasattr(user, "username") else None
    )

    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user_out_data
    )

@router.get("/find-by-username/{username}")
def find_user_by_username(username: str, db: Session = Depends(get_db)):
    """Trouve un utilisateur par son username et retourne son email"""
    user = get_user_by_username(db, username)
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    return {"email": user.email, "username": user.username}


@router.post("/forgot-password", status_code=status.HTTP_200_OK)
async def forgot_password(email: str = Body(..., embed=True), db: Session = Depends(get_db)):
    user = get_user_by_email(db, email)
    if not user:
        # On retourne un message générique pour éviter l'énumération des utilisateurs
        return {"message": "Si l'email existe, un code de réinitialisation a été envoyé."}

    reset_code = create_password_reset_token(db, user.id)
    if not reset_code:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Échec de la génération du code de réinitialisation."
        )

    try:
        # Correction des arguments et ajout de await
        await send_reset_password_email(username=user.username, email=[user.email], token=reset_code)
    except Exception as e:
        print(f"Une erreur inattendue est survenue lors de l'envoi de l'e-mail pour {user.email}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Une erreur interne est survenue lors de l'envoi de l'e-mail. Veuillez contacter l'administrateur."
        )

    return {"message": "Un code de réinitialisation a été envoyé à votre adresse email."}

@router.post("/verify-reset-code", status_code=status.HTTP_200_OK)
def verify_reset_code(
    email: str = Body(..., embed=True),
    code: str = Body(..., embed=True),
    db: Session = Depends(get_db),
):
    db_token = get_valid_password_reset_token(db, email, code)
    if not db_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Code invalide ou expiré.")
    return {"message": "Code vérifié avec succès. Vous pouvez maintenant réinitialiser votre mot de passe."}

@router.post("/reset-password", status_code=status.HTTP_200_OK)
def reset_password(
    email: str = Body(..., embed=True),
    code: str = Body(..., embed=True),
    new_password: str = Body(..., embed=True),
    db: Session = Depends(get_db),
):
    db_token = get_valid_password_reset_token(db, email, code)
    if not db_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Code invalide ou expiré.")
    user = update_user_password(db, db_token.id_utilisateur, new_password)
    delete_password_reset_token(db, db_token.id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur non trouvé après réinitialisation.")
    return {"message": "Mot de passe réinitialisé avec succès."}