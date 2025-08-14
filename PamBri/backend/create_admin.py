import os
import sys
import argparse
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from pathlib import Path

# Ajoute le répertoire parent au sys.path pour permettre les imports relatifs
project_root = Path(__file__).resolve().parent
sys.path.append(str(project_root))

# Charger les variables d'environnement
load_dotenv()

# Importer les modules après l'ajout au path
from database import SessionLocal, engine
import models
import crud
import schemas
from auth import get_password_hash

def create_admin_user(db: Session, user_data: schemas.UserCreate):
    """Crée un utilisateur admin de manière non-interactive."""
    db_user_by_email = crud.get_user_by_email(db, email=user_data.email)
    if db_user_by_email:
        print(f"Erreur: Un utilisateur avec l'email '{user_data.email}' existe déjà.")
        return

    db_user_by_username = crud.get_user_by_username(db, username=user_data.username)
    if db_user_by_username:
        print(f"Erreur: Un utilisateur avec le nom d'utilisateur '{user_data.username}' existe déjà.")
        return

    hashed_password = get_password_hash(user_data.password)
    db_user = models.Utilisateur(
        email=user_data.email,
        username=user_data.username,
        hashed_password=hashed_password,
        role="admin",
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        is_active=True
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    print(f"Succès : L'utilisateur administrateur '{user_data.email}' a été créé.")

if __name__ == "__main__":
    # S'assurer que les tables sont créées
    models.Base.metadata.create_all(bind=engine)

    parser = argparse.ArgumentParser(description="Créer un nouvel utilisateur administrateur.")
    parser.add_argument("--email", type=str, required=True, help="Email de l'administrateur.")
    parser.add_argument("--password", type=str, required=True, help="Mot de passe de l'administrateur.")
    parser.add_argument("--firstname", type=str, default="Admin", help="Prénom de l'administrateur.")
    parser.add_argument("--lastname", type=str, default="User", help="Nom de l'administrateur.")

    args = parser.parse_args()

    admin_user_schema = schemas.UserCreate(
        email=args.email,
        password=args.password,
        first_name=args.firstname,
        last_name=args.lastname,
        username=args.email, # Utiliser l'email comme username par défaut
        role='admin'
    )

    db = SessionLocal()
    try:
        create_admin_user(db, user_data=admin_user_schema)
    finally:
        db.close()
