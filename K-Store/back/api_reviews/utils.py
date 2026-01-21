from datetime import datetime
from sqlalchemy.orm import Session
from models import  Products, Reviews
from typing import List
from schemas import  ReviewCreate
from sqlalchemy import desc, func


# --- Fonctions CRUD pour les Avis ---

def create_review(db: Session, review: ReviewCreate, user_id: str) -> Reviews:
    """
    Crée un nouvel avis sur un produit pour un utilisateur.
    Retourne l'objet Reviews créé.
    """
    # Vérifier si le produit existe
    product = db.query(Products).filter(Products.id == review.product_id).first()
    if not product:
        raise ValueError("Produit non trouvé")
    
    # Vérifier si l'utilisateur a déjà posté un avis pour ce produit
    existing_review = db.query(Reviews).filter(
        Reviews.id_utilisateur == user_id,
        Reviews.id_product == review.product_id
    ).first()
    
    if existing_review:
        raise ValueError("Vous avez déjà posté un avis pour ce produit")
    
    db_review = Reviews(
        id_utilisateur=user_id,
        id_product=review.product_id,
        rating=review.rating,
        comment=review.comment,
        created_at=datetime.utcnow()
    )
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    return db_review

def get_reviews_by_product(db: Session, product_id: str) -> List[dict]:
    """
    Récupère tous les avis d'un produit, triés du plus récent au plus ancien.
    Retourne une liste de dictionnaires avec les informations des avis.
    """
    db_reviews = db.query(Reviews).filter(Reviews.id_product == product_id).order_by(Reviews.created_at.desc()).all()
    
    return [
        {
            "id": review.id,
            "user_id": review.id_utilisateur,
            "product_id": review.id_product,
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at
        }
        for review in db_reviews
    ]

def get_reviews_with_user_info(db: Session, product_id: str):
    """
    Récupère tous les avis d'un produit avec les informations de l'utilisateur.
    """
    from models import Utilisateur
    
    reviews = (db.query(Reviews, Utilisateur)
              .join(Utilisateur, Reviews.id_utilisateur == Utilisateur.id)
              .filter(Reviews.id_product == product_id)
              .order_by(Reviews.created_at.desc())
              .all())
    
    result = []
    for review, user in reviews:
        result.append({
            "id": review.id,
            "user_id": review.id_utilisateur,
            "user_name": f"{user.prenoms or ''} {user.nom or ''}".strip() or user.username,
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at
        })
    
    return result

def remove_deleted_product_reviews(db: Session, deleted_product_id: str):
    """
    Supprime tous les avis liés au produit supprimé par un admin.
    """
    db.query(Reviews).filter(Reviews.id_product == deleted_product_id).delete(synchronize_session=False)
    db.commit()


def calculate_average_rating(reviews: List[dict]) -> float:
    """
    Calcule la moyenne des notes d'une liste d'avis
    """
    if not reviews:
        return 0.0
    
    total_rating = sum(review["rating"] for review in reviews)
    return total_rating / len(reviews)


def get_user_reviews(db: Session, user_id: str) -> List[dict]:
    """
    Récupère tous les avis postés par un utilisateur.
    """
    reviews = db.query(Reviews).filter(Reviews.id_utilisateur == user_id).order_by(Reviews.created_at.desc()).all()
    
    return [
        {
            "id": review.id,
            "product_id": review.id_product,
            "product_name": review.products.name if review.products else "Produit supprimé",
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at
        }
        for review in reviews
    ]
    

def get_all_reviews_with_details(db: Session) -> List[dict]:
    """
    Récupère tous les avis avec les informations utilisateur et produit.
    """
    from models import Utilisateur, Products

    reviews = (db.query(Reviews, Utilisateur, Products)
              .join(Utilisateur, Reviews.id_utilisateur == Utilisateur.id)
              .join(Products, Reviews.id_product == Products.id)
              .order_by(Reviews.created_at.desc())
              .all())

    result = []
    for review, user, product in reviews:
        result.append({
            "id": review.id,
            "user_id": review.id_utilisateur,
            "user_name": f"{user.prenoms or ''} {user.nom or ''}".strip() or user.username,
            "user_profile_photo": None, # Ajouter si dispo dans le modèle
            "product_id": review.id_product,
            "product_name": product.name,
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at
        })

    return result
