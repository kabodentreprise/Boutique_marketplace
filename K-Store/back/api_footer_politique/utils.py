from fastapi import status, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select, and_
from typing import Optional, List
from models import PolitiqueUtilisation, AcceptationPolitique, Utilisateur, FooterSettings
from schemas import (
    PolitiqueUtilisationCreate,
    AboutContentOut,
    FooterSettingsUpdate,
    FooterSettingsOut,
    AboutContentUpdate,
    FooterContactUpdate
)
from datetime import datetime

# ====================================================================
# CRUD pour la Politique de Confidentialité
# ====================================================================

def get_active_politique(db: Session) -> Optional[PolitiqueUtilisation]:
    """
    Récupère la politique de confidentialité actuellement active.
    """
    stmt = select(PolitiqueUtilisation).where(
        PolitiqueUtilisation.est_active == True
    ).order_by(
        PolitiqueUtilisation.date_publication.desc()
    ).limit(1)
    return db.execute(stmt).scalars().first()

def get_politique_by_id(db: Session, politique_id: str) -> Optional[PolitiqueUtilisation]:
    """
    Récupère une politique de confidentialité par son ID.
    """
    return db.query(PolitiqueUtilisation).filter(
        PolitiqueUtilisation.id == politique_id
    ).first()

def create_new_politique(db: Session, politique: PolitiqueUtilisationCreate, id_utilisateur: str) -> PolitiqueUtilisation:
    """
    Crée une nouvelle politique de confidentialité.
    Toute autre politique active est désactivée.
    """
    # Désactiver toutes les politiques de confidentialité existantes
    db.query(PolitiqueUtilisation).filter(
        PolitiqueUtilisation.est_active == True
    ).update({PolitiqueUtilisation.est_active: False})
    db.commit()

    # Créer le dictionnaire de données à partir du modèle Pydantic
    politique_data = politique.model_dump()

    # Mettre à jour les champs nécessaires pour la création
    politique_data["id_utilisateur"] = id_utilisateur
    politique_data["est_active"] = True  # La nouvelle politique est toujours active
    politique_data["date_publication"] = datetime.utcnow()

    # Créer le modèle SQLAlchemy avec le dictionnaire mis à jour
    new_politique = PolitiqueUtilisation(**politique_data)

    db.add(new_politique)
    db.commit()
    db.refresh(new_politique)
    return new_politique

def ensure_default_politique(db: Session, id_utilisateur: str):
    """
    Insère la politique de confidentialité par défaut si aucune n'existe.
    """
    if not get_active_politique(db):
        default_content = """
POLITIQUE DE CONFIDENTIALITÉ
Date de mise à jour : 04/08/2025

Chez AfriqFood, nous avons à cœur de respecter la vie privée de nos utilisateurs et de protéger toutes les données que vous nous confiez, conformément à la loi n° 2017-20 portant Code du numérique en Républiques du Bénin, notamment aux articles 449 à 464 sur la protection des données à caractère personnel.

1. Responsable du traitement
Le responsable du traitement des données est :
AfriqFood
Adresse : GBEGAMEY
Email : kstore02@gmail.com
Conformément à l’article 450 du Code du numérique, AfriqFood agit en tant que responsable du traitement, et s’engage à la sécurité, la licéité et la transparence du traitement de vos données.
2. Quelles données collectons-nous ?
Nous pouvons collecter les types de données suivants :
• Données d'identification : nom, prénom, adresse, email, numéro de téléphone.
• Données de connexion : identifiant, mot de passe (crypté), adresse IP, logs de connexion.
• Données de commande : historique des commandes, préférences alimentaires, adresses de livraison.
• Données de paiement : informations bancaires traitées par notre prestataire FedaPay (AfriqFood ne conserve jamais vos données bancaires).
• Données techniques : type d'appareil, navigateur, système d'exploitation, cookies, données de navigation.
• Données de communication : échanges avec le service client, avis, commentaires.
3. Finalité du traitement
Nous traitons vos données pour :
• Gérer les comptes utilisateurs, les commandes, la facturation.
• Assurer le service client et renvoyer des notifications.
• Améliorer nos services (statistiques, analyse de navigation).
• Vous envoyez des offres commerciales si vous y avez consenti.
• Lutter contre la fraude, assurer la sécurité du site.
• Respecter nos obligations légales (articles 455 à 458 du Code du numérique).
4. Base légale du traitement
• Exécution du contrat (article 452) : création de compte, gestion de commande.
• Consentement : offres marketing, inscription à la newsletter.
• Obligations légales : conservation des factures, sécurité.
• Intérêt légitime : amélioration de l'expérience utilisateur.
5. Partage des données
Vos données peuvent être transmises à :
• Nos équipes internes.
• Nos sous-traitants (hébergeur, FedaPay, service de livraison, etc..).
• Nos partenaires avec notre accord explicite.
• Les autorités uniquement en cas d'obligation légale (ex : réquisition judiciaire).
6. Durée de conservation
• Compte utilisateur : tant que le compte est actif + 3 ans maximum.
• Commandes/factures : 6 ans (exigence comptable).
• Durée de navigation : 13 mois.
• Données sensibles : supprimées dès la fin de la limite déclarée.
7. Vos droits (conformément aux articles 459 à 464)
Vous disposez de :
• Droit d'accès, de rectification, d'effacement.
• Droit de limitation et d'opposition.
• Droit à la portabilité.
• Droit de retirer votre consentement à tout moment.
• Droit d'introduire une réclamation auprès de l'Autorité de protection des données personnelles (APDP) au Bénin.
• Contact : kstore02@gmail.com.
8. Propriété intellectuelle et contenus partagés
• Tout contenu (textes, images, vidéos, logos) publié sur AfriqFood est protégé par le Code de la propriété intellectuelle.
• Vous ne pouvez pas reproduire, modifier ou diffuser notre contenu sans notre autorisation écrite.
• En publiant un contenu (avis, commentaire, recette), vous certifiez détenir les droits d'auteur ou avoir l'accord du propriétaire.
• Toute publication d'informations personnelles d'un tiers nécessite son consentement explicite préalable.
9. Contenus illicites et fausses informations
AfriqFood s'engage à respecter à respecter les lois en vigueur concernant les contenus publiés. Ainsi, sont interdits sur notre plateforme.
• La désinformation, la mésinformation et la mal-information.
• La diffamation, les propos haineux, violents, ou discriminatoires.
Tout contenu enfreignant ces règles sera supprimé, et l'utilisateur pourra être signalé ou poursuivi selon la loi.
10. Cookies
Nous utilisons des cookies pour :
• Le bon fonctionnement du site (cookies essentiels).
• L'analyse statistique (cookies de mesure d'audience).
• Les contenus publicitaires (avec votre accord).
Vous pouvez modifier vos préférences à tout moment via le bandeau cookie.
11. Sécurité
Nous utilisons des mesures de sécurité renforcées :
• Chiffrement SSL.
• Accès restreints.
• Audits de sécurité réguliers.
12. Modification de la politique de confidentialité
Nous pouvons modifier cette politique à tout moment. Toute modification substantielle vous sera notifiée par email ou via le site.
13. Contact
Pour toute question ou réclamation concernant vos données personnelles, contactez-nous à kstore02@gmail.com .
"""
        politique = PolitiqueUtilisationCreate(
            titre="Politique de confidentialité",
            contenu=default_content
        )
        create_new_politique(db, politique, id_utilisateur)

def deactivate_politique(db: Session, politique_id: str) -> Optional[PolitiqueUtilisation]:
    """
    Désactive une politique de confidentialité spécifique par son ID.
    """
    politique = db.query(PolitiqueUtilisation).filter(
        PolitiqueUtilisation.id == politique_id
    ).first()
    if politique:
        politique.est_active = False
        db.commit()
        db.refresh(politique)
    return politique

# ====================================================================
# CRUD pour l'Acceptation de la Politique
# ====================================================================

def get_user_latest_acceptation(db: Session, user_id: str) -> Optional[AcceptationPolitique]:
    """
    Récupère la dernière acceptation de politique de confidentialité par un utilisateur.
    """
    stmt = select(AcceptationPolitique).where(
        AcceptationPolitique.id_utilisateur == user_id
    ).order_by(
        AcceptationPolitique.date_acceptation.desc()
    ).limit(1)
    return db.execute(stmt).scalars().first()

def create_acceptation_pending(db: Session, user_id: str):
    """
    Crée une entrée d'acceptation de politique pour un nouvel utilisateur, non acceptée par défaut.
    """
    active_politique = get_active_politique(db)
    if not active_politique:
        return None  # Pas de politique active

    acceptation_data = {
        "id_utilisateur": user_id,
        "id_politique": active_politique.id,
        "lu_et_accepte": False,
        "date_acceptation": None
    }
    db_acceptation = AcceptationPolitique(**acceptation_data)
    db.add(db_acceptation)
    db.commit()
    db.refresh(db_acceptation)
    return db_acceptation

def update_acceptation_politique(
    db: Session,
    acceptation: AcceptationPolitique,
    lu_et_accepte: Optional[bool] = None,
    date_acceptation: Optional[datetime] = None
) -> AcceptationPolitique:
    """
    Met à jour partiellement une acceptation existante.
    """
    if lu_et_accepte is not None:
        acceptation.lu_et_accepte = lu_et_accepte
        if lu_et_accepte:
            acceptation.date_acceptation = date_acceptation or datetime.utcnow()
        else:
            acceptation.date_acceptation = None
    elif date_acceptation is not None:
        acceptation.date_acceptation = date_acceptation
    db.commit()
    db.refresh(acceptation)
    return acceptation

def accept_active_politique(
    db: Session,
    user_id: str,
    lu_et_accepte: bool = True,
    date_acceptation: Optional[datetime] = None
) -> Optional[AcceptationPolitique]:
    """
    Met à jour ou crée l'acceptation de la politique active pour l'utilisateur.
    """
    active_politique = get_active_politique(db)
    if not active_politique:
        return None

    acceptation = db.query(AcceptationPolitique).filter(
        AcceptationPolitique.id_utilisateur == user_id,
        AcceptationPolitique.id_politique == active_politique.id
    ).first()

    if acceptation:
        acceptation = update_acceptation_politique(
            db,
            acceptation,
            lu_et_accepte=lu_et_accepte,
            date_acceptation=date_acceptation
        )
        db.commit()
        db.refresh(acceptation)
        return acceptation
    else:
        acceptation_data = {
            "id_utilisateur": user_id,
            "id_politique": active_politique.id,
            "lu_et_accepte": lu_et_accepte,
            "date_acceptation": date_acceptation or (datetime.utcnow() if lu_et_accepte else None)
        }
        db_acceptation = AcceptationPolitique(**acceptation_data)
        db.add(db_acceptation)
        db.commit()
        db.refresh(db_acceptation)
        return db_acceptation

def has_user_accepted_active_politique(db: Session, user_id: str) -> bool:
    """
    Vérifie si l'utilisateur a accepté la politique de confidentialité active.
    Retourne True si accepté, False sinon.
    Si aucune entrée n'existe, crée une entrée pending (non acceptée) et retourne False.
    """
    active_politique = get_active_politique(db)
    if not active_politique:
        return False  # Pas de politique active

    acceptation = db.query(AcceptationPolitique).filter(
        AcceptationPolitique.id_utilisateur == user_id,
        AcceptationPolitique.id_politique == active_politique.id,
    ).first()

    if acceptation is None:
        # ✅ CORRECTION : Crée une entrée pending et retourne False
        create_acceptation_pending(db, user_id)
        return False

    return acceptation.lu_et_accepte is True

# ====================================================================
# CRUD pour Footer et About Settings
# ====================================================================

def _get_singleton_settings(db: Session):
    """Récupère l'enregistrement singleton FooterSettings."""
    settings_entry = db.query(FooterSettings).filter(FooterSettings.id == "1").first()
    if not settings_entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Les paramètres de l'application (footer/about) n'ont pas été initialisés dans la base de données. Veuillez contacter un super administrateur."
        )
    return settings_entry

def get_about_content(db: Session) -> AboutContentOut:
    """Récupère le contenu de la page 'À propos'."""
    settings_entry = _get_singleton_settings(db)
    return AboutContentOut(
        id=settings_entry.id,
        title=settings_entry.title,
        history_title=settings_entry.history_title,
        history_content=settings_entry.history_content,
        boutique_today_title=settings_entry.boutique_today_title,
        boutique_today_content=settings_entry.boutique_today_content,
        achievements_title=settings_entry.achievements_title,
        achievements_content=settings_entry.achievements_content,
    )

def update_about_content(db: Session, update_data: AboutContentUpdate) -> AboutContentOut:
    """Met à jour les champs de la page 'À propos' (super admin uniquement)."""
    settings_entry = _get_singleton_settings(db)
    for field, value in update_data.model_dump(exclude_unset=True).items():
        setattr(settings_entry, field, value)
    db.add(settings_entry)
    db.commit()
    db.refresh(settings_entry)
    return AboutContentOut(
        id=settings_entry.id,
        title=settings_entry.title,
        history_title=settings_entry.history_title,
        history_content=settings_entry.history_content,
        boutique_today_title=settings_entry.boutique_today_title,
        boutique_today_content=settings_entry.boutique_today_content,
        achievements_title=settings_entry.achievements_title,
        achievements_content=settings_entry.achievements_content,
    )

def get_footer_settings(db: Session) -> FooterSettingsOut:
    """Récupère les paramètres du footer."""
    settings_entry = _get_singleton_settings(db)
    return FooterSettingsOut.model_validate(settings_entry)

def update_footer_settings(db: Session, update_data: FooterContactUpdate) -> FooterSettingsOut:
    """Met à jour les champs du footer (super admin uniquement)."""
    settings_entry = _get_singleton_settings(db)
    for field, value in update_data.model_dump(exclude_unset=True).items():
        setattr(settings_entry, field, value)
    db.add(settings_entry)
    db.commit()
    db.refresh(settings_entry)
    return FooterSettingsOut.model_validate(settings_entry)

def initialize_footer_and_about_settings(db: Session):
    """Initialise ou récupère l'enregistrement singleton FooterSettings."""
    settings_entry = db.query(FooterSettings).filter(FooterSettings.id == "1").first()
    if not settings_entry:
        default_settings = FooterSettings(
            id="1",
            address="123 Rue de la Gourmandise, Cotonou, Bénin",
            phone_number="+22997000000",
            email="contact@kstore.com",
            title="Bienvenue chez K-Store : Notre Histoire",
            history_title="Des Débuts Modestes aux Saveurs Inoubliables",
            history_content="K-Store a vu le jour en 2010, né de la vision d'un passionné de gastronomie africaine désireux de partager les richesses culinaires du Bénin. Ce qui a débuté comme un petit stand de street food est rapidement devenu un boutique apprécié, fondé sur la fraîcheur des ingrédients locaux et des recettes traditionnelles revisitées.",
            boutique_today_title="K-Store Aujourd'hui : Les produit de qualité",
            boutique_today_content="Aujourd'hui, K-Store est une destination incontournable pour les amateurs de bonne chère. Nous offrons une carte variée, allant des classiques béninois aux créations modernes, le tout dans une ambiance conviviale et chaleureuse. Notre engagement envers la qualité et le service client reste notre priorité.",
            achievements_title="Nos Récompenses et Votre Fidélité",
            achievements_content="Nous sommes fiers d'avoir reçu le prix du 'Meilleur Restaurant de Cuisine Locale' en 2022 et d'être salués par la critique pour notre innovation. Mais notre plus grande réussite reste la fidélité de nos clients, qui nous poussent chaque jour à nous surpasser. Merci de faire partie de l'aventure K-Store !",
            copyright="© 2026 K-STORE. Tous droits réservés.",
        )
        db.add(default_settings)
        db.commit()
        db.refresh(default_settings)
        return default_settings
    # S'assurer que le copyright est initialisé même pour les enregistrements existants
    if settings_entry and not settings_entry.copyright:
        settings_entry.copyright = "© {new Date().getFullYear()} K-STORE. Tous droits réservés."
        db.add(settings_entry)
        db.commit()
        db.refresh(settings_entry)
    
    return settings_entry

# ====================================================================
# Fonctions wrapper pour la politique de confidentialité (compatibilité)
# ====================================================================

def create_politique(db: Session, politique_in: PolitiqueUtilisationCreate, super_admin_id: str) -> PolitiqueUtilisation:
    """
    Crée une nouvelle politique de confidentialité, la rendant active et désactivant
    toutes les anciennes versions.
    """
    return create_new_politique(db, politique_in, id_utilisateur=super_admin_id)

def get_all_politiques(db: Session) -> List[PolitiqueUtilisation]:
    """
    Récupère toutes les politiques de confidentialité, actives ou non.
    """
    return db.query(PolitiqueUtilisation).all()