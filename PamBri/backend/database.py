import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv, dotenv_values
dotenv_path = os.path.join(os.path.dirname(__file__), '.env')

load_dotenv(dotenv_path) # Charge les variables d'environnement à partir du fichier .env
config_data = dotenv_values(dotenv_path)
# NOTE: Vous devrez remplacer cette URL par les informations de votre base de données PostgreSQL.
# Exemple: 'postgresql://user:password@host:port/dbname'
# SQLALCHEMY_DATABASE_URL = "postgresql://user:password@localhost/pambri_db"

# Pour la démonstration, nous utiliserons une base de données SQLite en mémoire.
# Cela nous permet de construire l'API sans avoir besoin d'une base de données PostgreSQL active pour le moment.
# Nous basculerons sur PostgreSQL plus tard.
# SQLALCHEMY_DATABASE_URL_SQLITE = "sqlite:///./pambri.db"

DB_USER = config_data.get("DB_USER")
DB_PASSWORD = config_data.get("DB_PASSWORD")
DB_HOST = config_data.get("DB_HOST")
DB_PORT = config_data.get("DB_PORT")
DB_NAME = config_data.get("DB_NAME")

SQLALCHEMY_DATABASE_URL = f"postgresql+psycopg2://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL
)


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
