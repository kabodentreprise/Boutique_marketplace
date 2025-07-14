from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# NOTE: Vous devrez remplacer cette URL par les informations de votre base de données PostgreSQL.
# Exemple: 'postgresql://user:password@host:port/dbname'
SQLALCHEMY_DATABASE_URL = "postgresql://user:password@localhost/pambri_db"

# Pour la démonstration, nous utiliserons une base de données SQLite en mémoire.
# Cela nous permet de construire l'API sans avoir besoin d'une base de données PostgreSQL active pour le moment.
# Nous basculerons sur PostgreSQL plus tard.
SQLALCHEMY_DATABASE_URL_SQLITE = "sqlite:///./pambri.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL_SQLITE, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
