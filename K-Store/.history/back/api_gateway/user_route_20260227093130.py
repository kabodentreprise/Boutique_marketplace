from fastapi import APIRouter, Depends, HTTPException, status, Body
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from database import get_db
from models import Utilisateur
from schemas import (
    UtilisateurCreate, 
    UtilisateurOut, 
    Token, 
    UtilisateurUpdate
)
from schemas_boutique import (
    EntrepriseCreate,
    EntrepriseRead,
    EntrepriseUpdate
)
from utils import (
    authenticate_user, 
    create_user, 
    get_user_by_email, 
    update_user_details,
    create_entreprise,
    get_user_entreprise,
    update_entreprise,
    delete_entreprise
)
from security import (
    create_access_token, 
    get_current_active_user, 
    logout_user, 
    oauth2_scheme,
    verify_password,
    get_password_hash
)
from typing import List, Optional

router = APIRouter(
    prefix="/users",
    tags=["users"]
)

@router.post("/token", response_model=Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(), 
    db: Session = Depends(get_db)
):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Nom d'utilisateur ou mot de passe incorrect",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user.id})
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": user
    }

@router.post("/logout")
async def logout(token: str = Depends(oauth2_scheme)):
    await logout_user(token)
    return {"message": "Déconnexion réussie"}

@router.get("/me", response_model=UtilisateurOut)
async def read_users_me(current_user: UtilisateurOut = Depends(get_current_active_user)):
    return current_user

@router.put("/me", response_model=UtilisateurOut)
async def update_user_me(
    user_update: UtilisateurUpdate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    # If password update is requested
    if user_update.new_password:
        if not user_update.current_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Le mot de passe actuel est requis pour changer le mot de passe."
            )
        
        db_user = db.query(Utilisateur).filter(Utilisateur.id == current_user.id).first()
        if not verify_password(user_update.current_password, db_user.mot_de_passe):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Mot de passe actuel incorrect."
            )
        
        db_user.mot_de_passe = get_password_hash(user_update.new_password)
        db.commit()

    # Update other fields
    update_data = user_update.model_dump(exclude_unset=True, exclude={"current_password", "new_password"})
    
    if update_data:
        updated_user = update_user_details(db, current_user.id, update_data)
        if not updated_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Utilisateur non trouvé"
            )
        return updated_user
    
    # Reload user if only password was changed or nothing was changed
    db_user = db.query(Utilisateur).filter(Utilisateur.id == current_user.id).first()
    return db_user

@router.post("/", response_model=UtilisateurOut, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UtilisateurCreate, db: Session = Depends(get_db)):
    db_user = get_user_by_email(db, email=user_in.email)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cet email est déjà enregistré."
        )
    
    new_user = create_user(db, user=user_in)
    if not new_user:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la création de l'utilisateur"
        )
    return new_user

# ========== ENDPOINTS DE GESTION D'ENTREPRISE ==========

@router.post("/entreprise/create", response_model=EntrepriseRead)
async def create_user_entreprise(
    entreprise_data: EntrepriseCreate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Créer une nouvelle entreprise pour l'utilisateur connecté.
    
    Conditions :
    - L'utilisateur ne peut avoir qu'une seule entreprise
    - L'utilisateur doit être authentifié
    
    Après création, le flag is_entreprise passe à True.
    """
    try:
        new_entreprise = create_entreprise(
            db,
            current_user.id,
            entreprise_data.model_dump()
        )
        return new_entreprise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la création de l'entreprise : {str(e)}"
        )


@router.get("/entreprise/my-entreprise", response_model=Optional[EntrepriseRead])
async def get_current_user_entreprise(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Récupérer l'entreprise de l'utilisateur connecté.
    
    Retourne None si l'utilisateur n'a pas encore d'entreprise.
    """
    entreprise = get_user_entreprise(db, current_user.id)
    
    if not entreprise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vous n'avez pas encore créé d'entreprise"
        )
    
    return entreprise


@router.put("/entreprise/my-entreprise", response_model=EntrepriseRead)
async def update_current_user_entreprise(
    entreprise_update: EntrepriseUpdate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Mettre à jour l'entreprise de l'utilisateur connecté.
    
    Seuls les champs fournis seront mis à jour.
    """
    updated_entreprise = update_entreprise(
        db,
        current_user.id,
        entreprise_update.model_dump(exclude_unset=True)
    )
    
    if not updated_entreprise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vous n'avez pas encore d'entreprise à mettre à jour"
        )
    
    return updated_entreprise


@router.delete("/entreprise/my-entreprise", status_code=status.HTTP_204_NO_CONTENT)
async def delete_current_user_entreprise(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Supprimer l'entreprise de l'utilisateur connecté.
    
    ATTENTION : Cette action est irréversible.
    """
    success = delete_entreprise(db, current_user.id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vous n'avez pas d'entreprise à supprimer"
        )
    
    return None