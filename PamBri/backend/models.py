from sqlalchemy import Boolean, CheckConstraint, Date, DateTime, ForeignKey, Index, Integer, LargeBinary, Numeric, PrimaryKeyConstraint, String, Text, UniqueConstraint, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.ext.hybrid import hybrid_property
from typing import List, Optional
import datetime


class Base(DeclarativeBase):
    pass


class Utilisateur(Base):
    __tablename__ = 'utilisateur'
    __table_args__ = (
        CheckConstraint("badge::text = ANY (ARRAY['Aucun'::character varying, 'Bronze'::character varying, 'Argent'::character varying, 'Or'::character varying, 'Platine'::character varying, 'Diamant'::character varying]::text[])", name='utilisateur_badge_check'),
        CheckConstraint("genre::text = ANY (ARRAY['Homme'::character varying, 'Femme'::character varying, 'Autre'::character varying]::text[])", name='utilisateur_genre_check'),
        CheckConstraint("length(email::text) <= 255 AND email::text ~* '^[A-Za-z0-9._%%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,4}$'::text", name='utilisateur_constr_email_check'),
        CheckConstraint("statut::text = ANY (ARRAY['Actif'::character varying, 'Suspendu'::character varying, 'Supprimé'::character varying]::text[])", name='utilisateur_constr_statut'),
        PrimaryKeyConstraint('id', name='utilisateur_pk'),
        UniqueConstraint('email', name='utilisateur_constr_email'),
        Index('idx_utilisateur_email', 'email'),
        Index('idx_utilisateur_username', 'username'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    username: Mapped[str] = mapped_column(String(150))
    email: Mapped[str] = mapped_column(String(100))
    statut: Mapped[str] = mapped_column(String(20), server_default=text("'Actif'::character varying"))
    is_utilisateur_verifie: Mapped[bool] = mapped_column(Boolean, server_default=text('true'))
    is_livreur: Mapped[bool] = mapped_column(Boolean, server_default=text('false'))
    is_user: Mapped[bool] = mapped_column(Boolean, server_default=text('true'))
    is_admin: Mapped[bool] = mapped_column(Boolean, server_default=text('false'))
    is_super_admin: Mapped[bool] = mapped_column(Boolean, server_default=text('false'))
    role: Mapped[str] = mapped_column(String(50), server_default=text("'user'::character varying"))
    nom: Mapped[Optional[str]] = mapped_column(String(100))
    prenoms: Mapped[Optional[str]] = mapped_column(String(100))
    mot_de_passe: Mapped[Optional[str]] = mapped_column(String(255))
    email_verified_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))
    token_confirmation_email: Mapped[Optional[str]] = mapped_column(String(255))
    date_exp_token_confirmation_email: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))
    genre: Mapped[Optional[str]] = mapped_column(String(10))
    photo: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    date_nais: Mapped[Optional[datetime.date]] = mapped_column(Date)
    pays: Mapped[Optional[str]] = mapped_column(String(100))
    ville: Mapped[Optional[str]] = mapped_column(String(100))
    telephone: Mapped[Optional[str]] = mapped_column(String(20))
    biographie: Mapped[Optional[str]] = mapped_column(Text)
    otp_code: Mapped[Optional[str]] = mapped_column(String(5))
    badge: Mapped[Optional[str]] = mapped_column(String(50), server_default=text("'Aucun'::character varying"))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_sup: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)

    # Relations
    a_propos: Mapped[List['APropos']] = relationship('APropos', back_populates='utilisateur')
    categorie_evenements: Mapped[List['CategorieEvenements']] = relationship('CategorieEvenements', back_populates='utilisateur')
    categorie_publication: Mapped[List['CategoriePublication']] = relationship('CategoriePublication', back_populates='utilisateur')
    charte: Mapped[List['Charte']] = relationship('Charte', back_populates='utilisateur')
    motdepasseoublie: Mapped[List['Motdepasseoublie']] = relationship('Motdepasseoublie', back_populates='utilisateur')
    motivation: Mapped[List['Motivation']] = relationship('Motivation', back_populates='utilisateur')
    evenement: Mapped[List['Evenement']] = relationship('Evenement', back_populates='utilisateur')
    publication: Mapped[List['Publication']] = relationship('Publication', back_populates='utilisateur')
    commentaire: Mapped[List['Commentaire']] = relationship('Commentaire', back_populates='utilisateur')
    favori: Mapped[List['Favori']] = relationship('Favori', back_populates='utilisateur')
    participation_evenement: Mapped[List['ParticipationEvenement']] = relationship('ParticipationEvenement', back_populates='utilisateur')
    reponsecommentaire: Mapped[List['Reponsecommentaire']] = relationship('Reponsecommentaire', back_populates='utilisateur')
    reaction: Mapped[List['Reaction']] = relationship('Reaction', back_populates='utilisateur')
    historique_connexions: Mapped[List['HistoriqueConnexion']] = relationship('HistoriqueConnexion', back_populates='utilisateur')
    mention_mentionne: Mapped[List['Mention']] = relationship('Mention', back_populates='utilisateur_mentionne')
    suivi_suiveur: Mapped[List['SuiviUtilisateur']] = relationship('SuiviUtilisateur', foreign_keys='SuiviUtilisateur.id_suiveur', back_populates='suiveur')
    suivi_suivi: Mapped[List['SuiviUtilisateur']] = relationship('SuiviUtilisateur', foreign_keys='SuiviUtilisateur.id_suivi', back_populates='suivi')
    story: Mapped[List['Story']] = relationship('Story', back_populates='utilisateur')
    # Boutique relations
    boutiques: Mapped[List['Boutiques']] = relationship('Boutiques', back_populates='utilisateur')
    categories: Mapped[List['Categories']] = relationship('Categories', back_populates='utilisateur')
    products: Mapped[List['Products']] = relationship('Products', back_populates='utilisateur')
    reviews: Mapped[List['Reviews']] = relationship('Reviews', back_populates='utilisateur')
    favorites: Mapped[List['Favorites']] = relationship('Favorites', back_populates='utilisateur')
    cart_items: Mapped[List['CartItems']] = relationship('CartItems', back_populates='utilisateur')
    donations: Mapped[List['Donation']] = relationship('Donation', back_populates='utilisateur')
    factures: Mapped[List['Facture']] = relationship('Facture', back_populates='utilisateur')
    photo_boutique: Mapped[List['Photo']] = relationship('Photo', back_populates='utilisateur')
    # Notification relations
    notification: Mapped[List['Notification']] = relationship('Notification', back_populates='utilisateur')
    notification_messagerie: Mapped[List['NotificationMessagerie']] = relationship('NotificationMessagerie', back_populates='utilisateur')
    publicite: Mapped[List['Publicite']] = relationship('Publicite', back_populates='utilisateur')
    politique: Mapped[List['PolitiqueUtilisation']] = relationship('PolitiqueUtilisation', back_populates='utilisateur')
    acceptations: Mapped[List['AcceptationPolitique']] = relationship('AcceptationPolitique', back_populates='utilisateur')

@hybrid_property
def full_name(self):
    """Retourne le nom complet de l'utilisateur."""
    return f"{self.first_name or ''} {self.last_name or ''}".strip()

@hybrid_property
def is_admin(self):
    """Vérifie si l'utilisateur a le rôle d'administrateur."""
    return self.role == 'admin'


class Motivation(Base):
    __tablename__ = 'motivation'
    __table_args__ = {'schema': 'public'}

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    description: Mapped[str] = mapped_column(Text)
    titre: Mapped[Optional[str]] = mapped_column(String(255))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='motivation')


class CategoriePublication(Base):
    __tablename__ = 'categorie_publication'
    __table_args__ = {'schema': 'public'}

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[Optional[str]] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text)
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='categorie_publication')
    publication: Mapped[List['Publication']] = relationship('Publication', back_populates='categorie_publication')


class CategorieEvenements(Base):
    __tablename__ = 'categorie_evenements'
    __table_args__ = {'schema': 'public'}

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[Optional[str]] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text)
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='categorie_evenements')
    evenement: Mapped[List['Evenement']] = relationship('Evenement', back_populates='categorie_evenements')


class Publication(Base):
    __tablename__ = 'publication'
    __table_args__ = (
        Index('idx_publication_utilisateur', 'id_utilisateur'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[Optional[str]] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text)
    photo: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    lien_pub: Mapped[Optional[str]] = mapped_column(Text)
    is_valide: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_sup: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    id_categorie_publication: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.categorie_publication.id'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='publication')
    categorie_publication: Mapped[Optional['CategoriePublication']] = relationship('CategoriePublication', back_populates='publication')
    commentaire: Mapped[List['Commentaire']] = relationship('Commentaire', back_populates='publication')
    reaction: Mapped[List['Reaction']] = relationship('Reaction', back_populates='publication')
    favori: Mapped[List['Favori']] = relationship('Favori', back_populates='publication')
    mention: Mapped[List['Mention']] = relationship('Mention', back_populates='publication')
    notification: Mapped[List['Notification']] = relationship('Notification', back_populates='publication')


class Evenement(Base):
    __tablename__ = 'evenement'
    __table_args__ = (
        CheckConstraint("type::text = ANY (ARRAY['presentiel'::character varying, 'online'::character varying]::text[])", name='evenement_type_check'),
        Index('idx_evenement_utilisateur', 'id_utilisateur'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[Optional[str]] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text)
    lien: Mapped[Optional[str]] = mapped_column(Text)
    type: Mapped[Optional[str]] = mapped_column(String(20))
    photo: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    date: Mapped[Optional[datetime.date]] = mapped_column(Date)
    is_valide: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_sup: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    lien_pub: Mapped[Optional[str]] = mapped_column(Text)
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    id_categorie_evenements: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.categorie_evenements.id'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='evenement')
    categorie_evenements: Mapped[Optional['CategorieEvenements']] = relationship('CategorieEvenements', back_populates='evenement')
    participation_evenement: Mapped[List['ParticipationEvenement']] = relationship('ParticipationEvenement', back_populates='evenement')
    commentaire: Mapped[List['Commentaire']] = relationship('Commentaire', back_populates='evenement')
    reaction: Mapped[List['Reaction']] = relationship('Reaction', back_populates='evenement')
    favori: Mapped[List['Favori']] = relationship('Favori', back_populates='evenement')
    mention: Mapped[List['Mention']] = relationship('Mention', back_populates='evenement')
    notification: Mapped[List['Notification']] = relationship('Notification', back_populates='evenement')


class ParticipationEvenement(Base):
    __tablename__ = 'participation_evenement'
    __table_args__ = (
        CheckConstraint("statut::text = ANY (ARRAY['intéressé'::character varying, 'participe'::character varying]::text[])", name='participation_evenement_statut_check'),
        Index('idx_participation_evenement', 'id_evenement'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    id_evenement: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.evenement.id', ondelete='RESTRICT'))
    statut: Mapped[Optional[str]] = mapped_column(String(20))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='participation_evenement')
    evenement: Mapped[Optional['Evenement']] = relationship('Evenement', back_populates='participation_evenement')


class APropos(Base):
    __tablename__ = 'a_propos'
    __table_args__ = {'schema': 'public'}

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[Optional[str]] = mapped_column(String(255))
    qui_sommes_nous: Mapped[Optional[str]] = mapped_column(Text)
    objectifs: Mapped[Optional[str]] = mapped_column(Text)
    vision: Mapped[Optional[str]] = mapped_column(Text)
    photo: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    signature: Mapped[Optional[str]] = mapped_column(String(100))
    is_active: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='a_propos')


class Charte(Base):
    __tablename__ = 'charte'
    __table_args__ = {'schema': 'public'}

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[Optional[str]] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text)
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    nom: Mapped[Optional[str]] = mapped_column(String(100))
    prenom: Mapped[Optional[str]] = mapped_column(String(100))
    poste: Mapped[Optional[str]] = mapped_column(String(100))
    signature: Mapped[Optional[str]] = mapped_column(Text)
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='charte')


class Commentaire(Base):
    __tablename__ = 'commentaire'
    __table_args__ = (
        Index('idx_commentaire_publication', 'id_publication'),
        Index('idx_commentaire_utilisateur', 'id_utilisateur'),
        Index('idx_commentaire_product', 'id_product'),
        Index('idx_commentaire_evenement', 'id_evenement'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    description: Mapped[str] = mapped_column(Text)
    is_valide: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_sup: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    id_publication: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.publication.id', ondelete='RESTRICT'))
    id_product: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='SET NULL'))
    id_evenement: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.evenement.id', ondelete='SET NULL'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='commentaire')
    publication: Mapped[Optional['Publication']] = relationship('Publication', back_populates='commentaire')
    products: Mapped[Optional['Products']] = relationship('Products', back_populates='commentaire')
    evenement: Mapped[Optional['Evenement']] = relationship('Evenement', back_populates='commentaire')
    reponsecommentaire: Mapped[List['Reponsecommentaire']] = relationship('Reponsecommentaire', back_populates='commentaire')
    reaction: Mapped[List['Reaction']] = relationship('Reaction', back_populates='commentaire')
    mention: Mapped[List['Mention']] = relationship('Mention', back_populates='commentaire')
    notification: Mapped[List['Notification']] = relationship('Notification', back_populates='commentaire')


class Reponsecommentaire(Base):
    __tablename__ = 'reponsecommentaire'
    __table_args__ = (
        Index('idx_reponsecommentaire_utilisateur', 'id_utilisateur'),
        Index('idx_reponsecommentaire_commentaire', 'id_commentaire'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    description: Mapped[str] = mapped_column(Text)
    is_valide: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_sup: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    id_commentaire: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.commentaire.id', ondelete='RESTRICT'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='reponsecommentaire')
    commentaire: Mapped[Optional['Commentaire']] = relationship('Commentaire', back_populates='reponsecommentaire')
    reaction: Mapped[List['Reaction']] = relationship('Reaction', back_populates='reponsecommentaire')
    mention: Mapped[List['Mention']] = relationship('Mention', back_populates='reponsecommentaire')
    notification: Mapped[List['Notification']] = relationship('Notification', back_populates='reponsecommentaire')


class Reaction(Base):
    __tablename__ = 'reaction'
    __table_args__ = (
        CheckConstraint("type::text = ANY (ARRAY['like'::character varying, 'adore'::character varying, 'smile'::character varying, 'heart'::character varying]::text[])", name='reaction_type_check'),
        Index('idx_reaction_publication', 'id_publication'),
        Index('idx_reaction_utilisateur', 'id_utilisateur'),
        Index('idx_reaction_commentaire', 'id_commentaire'),
        Index('idx_reaction_evenement', 'id_evenement'),
        Index('idx_reaction_product', 'id_product'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    type: Mapped[Optional[str]] = mapped_column(String(20))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    id_publication: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.publication.id', ondelete='SET NULL'))
    id_commentaire: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.commentaire.id', ondelete='SET NULL'))
    id_product: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='SET NULL'))
    id_evenement: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.evenement.id', ondelete='SET NULL'))
    id_reponsecommentaire: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.reponsecommentaire.id', ondelete='SET NULL'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='reaction')
    publication: Mapped[Optional['Publication']] = relationship('Publication', back_populates='reaction')
    commentaire: Mapped[Optional['Commentaire']] = relationship('Commentaire', back_populates='reaction')
    products: Mapped[Optional['Products']] = relationship('Products', back_populates='reaction')
    evenement: Mapped[Optional['Evenement']] = relationship('Evenement', back_populates='reaction')
    reponsecommentaire: Mapped[Optional['Reponsecommentaire']] = relationship('Reponsecommentaire', back_populates='reaction')
    notification: Mapped[List['Notification']] = relationship('Notification', back_populates='reaction')


class Favori(Base):
    __tablename__ = 'favori'
    __table_args__ = (
        CheckConstraint("((id_publication IS NOT NULL)::integer + (id_product IS NOT NULL)::integer + (id_evenement IS NOT NULL)::integer) = 1", name='favori_unique'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    id_publication: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.publication.id', ondelete='SET NULL'))
    id_product: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='SET NULL'))
    id_evenement: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.evenement.id', ondelete='SET NULL'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='favori')
    publication: Mapped[Optional['Publication']] = relationship('Publication', back_populates='favori')
    products: Mapped[Optional['Products']] = relationship('Products', back_populates='favori')
    evenement: Mapped[Optional['Evenement']] = relationship('Evenement', back_populates='favori')


class Mention(Base):
    __tablename__ = 'mention'
    __table_args__ = (
        CheckConstraint("mention_speciale::text = ANY (ARRAY['toutlemonde'::character varying, 'followers'::character varying, 'admin'::character varying, 'superadmin'::character varying, 'alaune'::character varying, 'membre'::character varying, 'autre'::character varying]::text[])", name='mention_mention_speciale_check'),
        PrimaryKeyConstraint('id', name='mention_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur_mentionne: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    mention_speciale: Mapped[Optional[str]] = mapped_column(String(20))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    id_commentaire: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.commentaire.id', ondelete='CASCADE'))
    id_reponse_commentaire: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.reponsecommentaire.id', ondelete='CASCADE'))
    id_publication: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.publication.id', ondelete='CASCADE'))
    id_message: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('messagerie.message.id', ondelete='CASCADE'))
    id_groupe: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('messagerie.groupe.id', ondelete='CASCADE'))
    id_evenement: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.evenement.id', ondelete='CASCADE'))

    # Relations
    utilisateur_mentionne: Mapped['Utilisateur'] = relationship('Utilisateur', foreign_keys=[id_utilisateur_mentionne])
    commentaire: Mapped[Optional['Commentaire']] = relationship('Commentaire', foreign_keys=[id_commentaire])
    reponsecommentaire: Mapped[Optional['Reponsecommentaire']] = relationship('Reponsecommentaire', foreign_keys=[id_reponse_commentaire])
    publication: Mapped[Optional['Publication']] = relationship('Publication', foreign_keys=[id_publication])
    message: Mapped[Optional['Message']] = relationship('Message', foreign_keys=[id_message])
    groupe: Mapped[Optional['Groupe']] = relationship('Groupe', foreign_keys=[id_groupe])
    evenement: Mapped[Optional['Evenement']] = relationship('Evenement', foreign_keys=[id_evenement])


class SuiviUtilisateur(Base):
    __tablename__ = 'suivi_utilisateur'
    __table_args__ = (
        CheckConstraint('id_suiveur <> id_suivi', name='suivi_utilisateur_check'),
        UniqueConstraint('id_suiveur', 'id_suivi', name='unique_suivi'),
        PrimaryKeyConstraint('id', name='suivi_utilisateur_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_suiveur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    id_suivi: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    date_suivi: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    # Relations
    suiveur: Mapped['Utilisateur'] = relationship('Utilisateur', foreign_keys=[id_suiveur])
    suivi: Mapped['Utilisateur'] = relationship('Utilisateur', foreign_keys=[id_suivi])


class Story(Base):
    __tablename__ = 'story'
    __table_args__ = (
        CheckConstraint("type_contenu::text = ANY (ARRAY['texte'::character varying, 'image'::character varying, 'video'::character varying, 'audio'::character varying, 'texte_audio'::character varying, 'musique'::character varying]::text[])", name='story_type_contenu_check'),
        CheckConstraint("type_medias::text = ANY (ARRAY['image'::character varying, 'video'::character varying, 'audio'::character varying, 'texte_audio'::character varying, 'musique'::character varying]::text[])", name='story_type_medias_check'),
        CheckConstraint("visibilite::text = ANY (ARRAY['public'::character varying, 'prive'::character varying, 'followers'::character varying, 'groupe'::character varying, 'autre'::character varying]::text[])", name='story_visibilite_check'),
        PrimaryKeyConstraint('id', name='story_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    utilisateur_id: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    type_contenu: Mapped[str] = mapped_column(String(20))
    visibilite: Mapped[str] = mapped_column(String(20), server_default=text("'public'::character varying"))
    duree: Mapped[Optional[int]] = mapped_column(Integer, server_default=text('15'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    est_visible: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('true'))
    contenu_texte: Mapped[Optional[str]] = mapped_column(Text)
    medias: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    type_medias: Mapped[Optional[str]] = mapped_column(String(50))
    date_expiration: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='story')


class Motdepasseoublie(Base):
    __tablename__ = 'motdepasseoublie'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='motdepasseoublie_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    updated_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    token_reinitialisation_mdp: Mapped[Optional[str]] = mapped_column(String(255))
    date_exp_token_reinitialisation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)

    # Relations
    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='motdepasseoublie')


class HistoriqueConnexion(Base):
    __tablename__ = 'historique_connexion'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='historique_connexion_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    date_connexion: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_deconnexion: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    est_reussi: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('true'))
    adresse_ip: Mapped[Optional[str]] = mapped_column(String(45))
    navigateur: Mapped[Optional[str]] = mapped_column(String(255))
    systeme_exploitation: Mapped[Optional[str]] = mapped_column(String(255))
    localisation: Mapped[Optional[str]] = mapped_column(String(255))
    appareil: Mapped[Optional[str]] = mapped_column(String(255))

    # Relations
    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='historique_connexions')

class Information(Base):
    __tablename__ = 'information'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='information_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[str] = mapped_column(String(255))
    contenu: Mapped[str] = mapped_column(Text)
    type: Mapped[Optional[str]] = mapped_column(String(50), server_default=text("'générale'::character varying"))
    image: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    est_active: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('true'))
    date_debut: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    date_fin: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))

    # Relations
    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur')


class Publicite(Base):
    __tablename__ = 'publicite'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='publicite_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text)
    image: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    logo_entreprise: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    url_cible: Mapped[Optional[str]] = mapped_column(String(255))
    type: Mapped[Optional[str]] = mapped_column(String(50), server_default=text("'banniere'::character varying"))
    est_active: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('true'))
    date_debut: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    date_fin: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))

    # Relations
    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='publicite')

class PolitiqueUtilisation(Base):
    __tablename__ = 'politique_utilisation'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='politique_utilisation_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    titre: Mapped[str] = mapped_column(String(255))
    contenu: Mapped[str] = mapped_column(Text)
    version: Mapped[str] = mapped_column(String(20))
    date_publication: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    est_active: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('true'))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))

    # Relations
    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur')
    acceptations: Mapped[List['AcceptationPolitique']] = relationship('AcceptationPolitique', back_populates='politique')


class AcceptationPolitique(Base):
    __tablename__ = 'acceptation_politique'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='acceptation_politique_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    id_politique: Mapped[str] = mapped_column(String(12), ForeignKey('public.politique_utilisation.id', ondelete='CASCADE'))
    date_acceptation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    lu_et_accepte: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur')
    politique: Mapped['PolitiqueUtilisation'] = relationship('PolitiqueUtilisation', back_populates='acceptations')

class Notification(Base):
    __tablename__ = 'notification'
    __table_args__ = (
        CheckConstraint("type::text = ANY (ARRAY['info'::character varying, 'alerte'::character varying, 'warning'::character varying, 'promotion'::character varying, 'evenement'::character varying, 'systeme'::character varying]::text[])", name='notification_type_check'),
        PrimaryKeyConstraint('id', name='notification_pkey'),
        {'schema': 'notification'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    type: Mapped[str] = mapped_column(String(50))
    message: Mapped[str] = mapped_column(Text)
    est_lu: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    est_globale: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_lecture: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))
    id_publication: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.publication.id', ondelete='SET NULL'))
    id_product: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='SET NULL'))
    id_evenement: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.evenement.id', ondelete='SET NULL'))
    id_commentaire: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.commentaire.id', ondelete='SET NULL'))
    id_reponsecommentaire: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.reponsecommentaire.id', ondelete='SET NULL'))
    id_message: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('messagerie.message.id', ondelete='SET NULL'))
    id_groupe: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('messagerie.groupe.id', ondelete='SET NULL'))
    id_reaction: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.reaction.id', ondelete='SET NULL'))
    id_historique_connexion: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.historique_connexion.id', ondelete='SET NULL'))
    id_mention: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.mention.id', ondelete='SET NULL'))
    id_suivi_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.suivi_utilisateur.id', ondelete='SET NULL'))

    # Relations
    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', foreign_keys=[id_utilisateur])
    publication: Mapped[Optional['Publication']] = relationship('Publication', foreign_keys=[id_publication])
    products: Mapped[Optional['Products']] = relationship('Products', foreign_keys=[id_product])
    evenement: Mapped[Optional['Evenement']] = relationship('Evenement', foreign_keys=[id_evenement])
    commentaire: Mapped[Optional['Commentaire']] = relationship('Commentaire', foreign_keys=[id_commentaire])
    reponsecommentaire: Mapped[Optional['Reponsecommentaire']] = relationship('Reponsecommentaire', foreign_keys=[id_reponsecommentaire])
    message: Mapped[Optional['Message']] = relationship('Message', foreign_keys=[id_message])
    groupe: Mapped[Optional['Groupe']] = relationship('Groupe', foreign_keys=[id_groupe])
    reaction: Mapped[Optional['Reaction']] = relationship('Reaction', foreign_keys=[id_reaction])
    historique_connexion: Mapped[Optional['HistoriqueConnexion']] = relationship('HistoriqueConnexion', foreign_keys=[id_historique_connexion])
    mention: Mapped[Optional['Mention']] = relationship('Mention', foreign_keys=[id_mention])
    suivi_utilisateur: Mapped[Optional['SuiviUtilisateur']] = relationship('SuiviUtilisateur', foreign_keys=[id_suivi_utilisateur])


# Classes pour les schémas messagerie
class Room(Base):
    __tablename__ = 'room'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='room_pkey'),
        {'schema': 'messagerie'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    member1: Mapped[str] = mapped_column(String(255))
    member2: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    # Relations
    messages: Mapped[List['Message']] = relationship('Message', back_populates='room')


class Groupe(Base):
    __tablename__ = 'groupe'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='groupe_pkey'),
        {'schema': 'messagerie'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    name: Mapped[str] = mapped_column(String(255))
    creator: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    # Relations
    messages: Mapped[List['Message']] = relationship('Message', back_populates='groupe')
    members: Mapped[List['GroupeMembers']] = relationship('GroupeMembers', back_populates='groupe')


class Message(Base):
    __tablename__ = 'message'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='message_pkey'),
        {'schema': 'messagerie'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    sender: Mapped[str] = mapped_column(String(255))
    id_room: Mapped[str] = mapped_column(String(12), ForeignKey('messagerie.room.id', ondelete='RESTRICT'))
    type: Mapped[Optional[str]] = mapped_column(String(20), server_default=text("'text'::character varying"))
    seen: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_sup: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    message: Mapped[Optional[str]] = mapped_column(Text)
    audio: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    file: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    image: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    video: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    id_groupe: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('messagerie.groupe.id', ondelete='SET NULL'))

    # Relations
    room: Mapped['Room'] = relationship('Room', back_populates='messages')
    groupe: Mapped[Optional['Groupe']] = relationship('Groupe', back_populates='messages')


class GroupeMembers(Base):
    __tablename__ = 'groupe_members'
    __table_args__ = (
        PrimaryKeyConstraint('id_groupe', 'member', name='groupe_members_pkey'),
        {'schema': 'messagerie'}
    )

    id_groupe: Mapped[str] = mapped_column(String(12), ForeignKey('messagerie.groupe.id', ondelete='CASCADE'), primary_key=True)
    member: Mapped[str] = mapped_column(String(255), primary_key=True)

    # Relations
    groupe: Mapped['Groupe'] = relationship('Groupe', back_populates='members')


class NotificationMessagerie(Base):
    __tablename__ = 'notification'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='notification_messagerie_pkey'),
        {'schema': 'messagerie'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    type: Mapped[str] = mapped_column(String(50))
    est_lu: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    id_groupe: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('messagerie.groupe.id', ondelete='SET NULL'))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', foreign_keys=[id_utilisateur])
    groupe: Mapped[Optional['Groupe']] = relationship('Groupe', foreign_keys=[id_groupe])
    
    
    
class Products(Base):
    __tablename__ = 'products'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='products_pkey'),
        Index('idx_product_utilisateur', 'id_utilisateur'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    name: Mapped[str] = mapped_column(String(255))
    price: Mapped[Numeric] = mapped_column(Numeric(10, 2))
    quantity: Mapped[int] = mapped_column(Integer)
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('CURRENT_TIMESTAMP'))
    description: Mapped[Optional[str]] = mapped_column(Text)
    id_categorie: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.categories.id', ondelete='SET NULL'))
    image_url: Mapped[Optional[str]] = mapped_column(String(255))
    id_boutique: Mapped[str] = mapped_column(String(12), ForeignKey('public.boutiques.id', ondelete='CASCADE'), nullable=False)

    # Relations
    boutique: Mapped['Boutiques'] = relationship('Boutiques', back_populates='products')
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='products')
    categories: Mapped[Optional['Categories']] = relationship('Categories', back_populates='products')
    reviews: Mapped[List['Reviews']] = relationship('Reviews', back_populates='products')
    favorites: Mapped[List['Favorites']] = relationship('Favorites', back_populates='products')
    cart_items: Mapped[List['CartItems']] = relationship('CartItems', back_populates='products')
    factures: Mapped[List['Facture']] = relationship('Facture', back_populates='products')
    photos: Mapped[List['Photo']] = relationship('Photo', back_populates='products')
    commentaire: Mapped[List['Commentaire']] = relationship('Commentaire', back_populates='products')
    reaction: Mapped[List['Reaction']] = relationship('Reaction', back_populates='products')
    favori: Mapped[List['Favori']] = relationship('Favori', back_populates='products')
    notification: Mapped[List['Notification']] = relationship('Notification', back_populates='products')



# Classes complémentaires pour les relations

class Boutiques(Base):
    __tablename__ = 'boutiques'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='boutiques_pk'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    name: Mapped[str] = mapped_column(String(100), unique=True)
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id'))

    # Relations
    products: Mapped[List['Products']] = relationship('Products', back_populates='boutique', cascade='all, delete-orphan')
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='boutiques')


class Categories(Base):
    __tablename__ = 'categories'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='categories_pkey'),
        UniqueConstraint('name', name='categories_name_key'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    name: Mapped[str] = mapped_column(String(100))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('CURRENT_TIMESTAMP'))
    description: Mapped[Optional[str]] = mapped_column(Text)

    # Relations
    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='categories')
    products: Mapped[List['Products']] = relationship('Products', back_populates='categories')


class Reviews(Base):
    __tablename__ = 'reviews'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='reviews_pkey'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    id_product: Mapped[str] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='CASCADE'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('CURRENT_TIMESTAMP'))
    rating: Mapped[Optional[int]] = mapped_column(Integer)
    comment: Mapped[Optional[str]] = mapped_column(Text)

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='reviews')
    products: Mapped['Products'] = relationship('Products', back_populates='reviews')


class Favorites(Base):
    __tablename__ = 'favorites'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='favorites_pkey'),
        UniqueConstraint('id_utilisateur', 'id_product', name='favorites_id_utilisateur_id_product_key'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    id_product: Mapped[str] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='CASCADE'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('CURRENT_TIMESTAMP'))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='favorites')
    products: Mapped['Products'] = relationship('Products', back_populates='favorites')


class CartItems(Base):
    __tablename__ = 'cart_items'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='cart_items_pkey'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    id_product: Mapped[str] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='CASCADE'))
    quantity: Mapped[int] = mapped_column(Integer)

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='cart_items')
    products: Mapped['Products'] = relationship('Products', back_populates='cart_items')
    factures: Mapped[List['Facture']] = relationship('Facture', back_populates='cart_items')


class Facture(Base):
    __tablename__ = 'facture'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='facture_pkey'),
        Index('idx_facture_utilisateur', 'id_utilisateur'),
        Index('idx_facture_donation', 'id_donation'),
        Index('idx_facture_product', 'id_product'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    id_cart_item: Mapped[str] = mapped_column(String(12), ForeignKey('boutique.cart_items.id', ondelete='RESTRICT'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    id_donation: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('boutique.donation.id', ondelete='SET NULL'))
    id_product: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='SET NULL'))
    total: Mapped[Optional[Numeric]] = mapped_column(Numeric(10, 2))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='factures')
    cart_items: Mapped['CartItems'] = relationship('CartItems', back_populates='factures')
    donation: Mapped[Optional['Donation']] = relationship('Donation', back_populates='factures')
    products: Mapped[Optional['Products']] = relationship('Products', back_populates='factures')


class Photo(Base):
    __tablename__ = 'photo'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='photo_pkey'),
        Index('idx_photo_product', 'id_product'),
        Index('idx_photo_utilisateur', 'id_utilisateur'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_sup: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    image: Mapped[Optional[bytes]] = mapped_column(LargeBinary)
    id_product: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='SET NULL'))
    id_utilisateur: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='SET NULL'))

    # Relations
    products: Mapped[Optional['Products']] = relationship('Products', back_populates='photos')
    utilisateur: Mapped[Optional['Utilisateur']] = relationship('Utilisateur', back_populates='photo_boutique')


class Donation(Base):
    __tablename__ = 'donation'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='donation_pkey'),
        Index('idx_donation_utilisateur', 'id_utilisateur'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    date_modif: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    montant: Mapped[Optional[Numeric]] = mapped_column(Numeric(10, 2))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='donations')
    factures: Mapped[List['Facture']] = relationship('Facture', back_populates='donation')


