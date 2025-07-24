import os
import sys
import re
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# --- Configuration de la Base de Données ---
# Ajoute le répertoire parent au path pour que 'database' et 'models' puissent être importés
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def clean_image_urls():
    db = SessionLocal()
    try:
        print("Connexion à la base de données pour nettoyer les URLs des images...")
        
        # Récupérer tous les produits
        products = db.execute(text("SELECT id, image_url FROM products")).fetchall()
        
        updated_count = 0
        for product in products:
            product_id, current_url = product
            
            if not current_url or not current_url.startswith('http'):
                continue # Ignorer les URLs valides ou vides

            # Utiliser une regex pour extraire le nom de fichier propre (ex: 'Galaxy.jpg')
            match = re.search(r'([^/\\_]+[.](jpg|png|jpeg|gif|webp))$', current_url, re.IGNORECASE)
            if match:
                image_filename = match.group(0)
                # Reconstruire le chemin relatif correct
                correct_relative_path = f"images/{image_filename}"
                
                if current_url != correct_relative_path:
                    print(f"Correction du produit ID {product_id}: '{current_url}' -> '{correct_relative_path}'")
                    db.execute(
                        text("UPDATE products SET image_url = :url WHERE id = :id"),
                        {'url': correct_relative_path, 'id': product_id}
                    )
                    updated_count += 1
            else:
                print(f"AVERTISSEMENT: Impossible d'extraire un nom de fichier valide de l'URL du produit ID {product_id}: {current_url}")

        if updated_count > 0:
            db.commit()
            print(f'\nSuccès ! {updated_count} URLs d\'images ont été corrigées.')
        else:
            print("\nAucune URL d'image n'avait besoin d'être corrigée.")
            
    except Exception as e:
        print(f"Une erreur est survenue: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    clean_image_urls()
