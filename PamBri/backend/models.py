from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Numeric, Text, DateTime
from sqlalchemy import UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.ext.hybrid import hybrid_property
from sqlalchemy.sql import func


from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    first_name = Column(String, index=True)
    last_name = Column(String, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    role = Column(String, default='user') # Roles: 'user', 'admin', 'livreur'
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relation pour les commandes passées par l'utilisateur
    orders = relationship("Order", foreign_keys='Order.user_id', back_populates="owner")
    
    # Relation pour les livraisons assignées à l'utilisateur (en tant que livreur)
    livraisons = relationship("Order", foreign_keys='Order.livreur_id', back_populates="livreur")

    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="user", cascade="all, delete-orphan")
    favorites = relationship("Favorite", back_populates="user", cascade="all, delete-orphan")

    @hybrid_property
    def full_name(self):
        """Retourne le nom complet de l'utilisateur."""
        return f"{self.first_name or ''} {self.last_name or ''}".strip()

    @hybrid_property
    def is_admin(self):
        """Vérifie si l'utilisateur a le rôle d'administrateur."""
        return self.role == 'admin'

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    description = Column(Text)
    image_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    products = relationship("Product", back_populates="category")

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    description = Column(Text)
    price = Column(Numeric(10, 2), nullable=False)
    quantity = Column(Integer, nullable=False)
    image_url = Column(String)
    category_id = Column(Integer, ForeignKey("categories.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    category = relationship("Category", back_populates="products")
    reviews = relationship("Review", back_populates="product", cascade="all, delete-orphan")
    favorites = relationship("Favorite", back_populates="product", cascade="all, delete-orphan")

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)

    # Foreign Keys
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    livreur_id = Column(Integer, ForeignKey("users.id"), nullable=True) # ID of the delivery person

    # Order Details
    total_amount = Column(Numeric(10, 2), nullable=False)
    status = Column(String, default='pending', index=True) # e.g., pending, paid, preparing, shipped, delivered, cancelled
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Shipping Details
    shipping_address = Column(Text, nullable=True)
    shipping_method = Column(String, nullable=True)
    shipping_cost = Column(Numeric(10, 2), default=0.0)
    tracking_number = Column(String, nullable=True)

    # Relationships
    owner = relationship("User", foreign_keys=[user_id], back_populates="orders")
    livreur = relationship("User", foreign_keys=[livreur_id], back_populates="livraisons") # Relationship to the delivery person
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Integer, nullable=False)
    price_at_purchase = Column(Numeric(10, 2), nullable=False)

    order = relationship("Order", back_populates="items")
    product = relationship("Product")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    rating = Column(Integer, index=True)
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"))

    user = relationship("User", back_populates="reviews")
    product = relationship("Product", back_populates="reviews")

class Favorite(Base):
    __tablename__ = "favorites"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="favorites")
    product = relationship("Product", back_populates="favorites")

    __table_args__ = (UniqueConstraint('user_id', 'product_id', name='_user_product_uc'),)


class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False)

    user = relationship("User", back_populates="cart_items")
    product = relationship("Product")
