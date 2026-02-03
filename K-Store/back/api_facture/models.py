from sqlalchemy import Boolean, CheckConstraint, Date, DateTime, ForeignKey, Index, Integer, LargeBinary, Numeric, PrimaryKeyConstraint, String, Text, UniqueConstraint, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from typing import List, Optional
import datetime

class Base(DeclarativeBase):
    pass

class Utilisateur(Base):
    __tablename__ = 'utilisateur'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='utilisateur_pk'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    username: Mapped[str] = mapped_column(String(150))
    email: Mapped[str] = mapped_column(String(100))
    is_active: Mapped[bool] = mapped_column(Boolean, server_default=text('true'))
    is_admin: Mapped[bool] = mapped_column(Boolean, server_default=text('false'))
    is_super_admin: Mapped[bool] = mapped_column(Boolean, server_default=text('false'))
    nom: Mapped[Optional[str]] = mapped_column(String(100))
    prenoms: Mapped[Optional[str]] = mapped_column(String(100))
    mot_de_passe: Mapped[Optional[str]] = mapped_column(String(255))
    telephone: Mapped[Optional[str]] = mapped_column(String(20))
    delivery_address: Mapped[Optional[str]] = mapped_column(String(255))

    # Relations
    products: Mapped[List['Products']] = relationship('Products', back_populates='utilisateur')
    cart_items: Mapped[List['CartItems']] = relationship('CartItems', back_populates='utilisateur')
    donations: Mapped[List['Donation']] = relationship('Donation', back_populates='utilisateur')
    factures: Mapped[List['Facture']] = relationship('Facture', back_populates='utilisateur')
    orders = relationship('Orders', foreign_keys='Orders.id_utilisateur', back_populates='utilisateur')

class Products(Base):
    __tablename__ = 'products'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='products_pkey'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    name: Mapped[str] = mapped_column(String(255))
    price: Mapped[Numeric] = mapped_column(Numeric(10, 2))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='products')
    cart_items: Mapped[List['CartItems']] = relationship('CartItems', back_populates='products')

class Orders(Base):
    __tablename__ = 'orders'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='orders_pkey'),
        {'schema': 'boutique'}
    )
    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    status: Mapped[str] = mapped_column(String(50))
    total: Mapped[float] = mapped_column(Numeric(10,2))
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime)
    delivery_address: Mapped[str] = mapped_column(String(255))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', foreign_keys=[id_utilisateur], back_populates='orders')
    cart_items: Mapped[List['CartItems']] = relationship('CartItems', back_populates='order')
    factures: Mapped[List['Facture']] = relationship('Facture', back_populates='order')

class CartItems(Base):
    __tablename__ = 'cart_items'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='cart_items_pkey'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    order_id: Mapped[str] = mapped_column(String(12), ForeignKey('boutique.orders.id', ondelete='CASCADE'))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='CASCADE'))
    id_product: Mapped[str] = mapped_column(String(12), ForeignKey('boutique.products.id', ondelete='CASCADE'))
    quantity: Mapped[int] = mapped_column(Integer)

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='cart_items')
    products: Mapped['Products'] = relationship('Products', back_populates='cart_items')
    order: Mapped['Orders'] = relationship('Orders', back_populates='cart_items')

class Donation(Base):
    __tablename__ = 'donation'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='donation_pkey'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    date_creation: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))
    montant: Mapped[Optional[Numeric]] = mapped_column(Numeric(10, 2))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='donations')
    factures: Mapped[List['Facture']] = relationship('Facture', back_populates='donation')

class Facture(Base):
    __tablename__ = 'facture'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='facture_pkey'),
        {'schema': 'boutique'}
    )

    id: Mapped[str] = mapped_column(String(12), primary_key=True, server_default=text("encode(gen_random_bytes(6), 'hex'::text)"))
    id_utilisateur: Mapped[str] = mapped_column(String(12), ForeignKey('public.utilisateur.id', ondelete='RESTRICT'))
    order_id: Mapped[str] = mapped_column(String(12), ForeignKey('boutique.orders.id', ondelete='CASCADE'))
    id_donation: Mapped[Optional[str]] = mapped_column(String(12), ForeignKey('boutique.donation.id', ondelete='SET NULL'))
    total: Mapped[Optional[Numeric]] = mapped_column(Numeric(10, 2))
    reference: Mapped[Optional[str]] = mapped_column(String(100))
    description: Mapped[Optional[str]] = mapped_column(String(255))

    # Relations
    utilisateur: Mapped['Utilisateur'] = relationship('Utilisateur', back_populates='factures')
    donation: Mapped[Optional['Donation']] = relationship('Donation', back_populates='factures')
    order: Mapped['Orders'] = relationship('Orders', back_populates='factures')
