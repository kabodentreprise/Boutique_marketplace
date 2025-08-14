# Script pour créer toutes les tables de la base de données

import models
from database import engine, Base

print("Création des tables dans la base de données...")

# Crée toutes les tables définies dans les modèles qui héritent de Base
Base.metadata.create_all(bind=engine)

print("Tables créées avec succès.")

from database import Base, engine
import models

if __name__ == "__main__":
    print("Création des tables dans la base de données...")
    Base.metadata.create_all(bind=engine)
    print("Terminé.")
