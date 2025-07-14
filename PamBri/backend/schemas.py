from pydantic import BaseModel, EmailStr, model_validator
from typing import List, Optional
from datetime import datetime

# =========== Token Schemas ===========

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# =========== User Schemas ===========
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    is_admin: bool

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    orders: List['Order'] = []
    # cart_items: List['CartItem'] = []
    # reviews: List['Review'] = []
    # favorites: List['Favorite'] = []

    class Config:
        from_attributes = True


class UserActiveStatusUpdate(BaseModel):
    is_active: bool

class UserRoleUpdate(BaseModel):
    is_admin: bool

class UserPasswordChange(BaseModel):
    current_password: str
    new_password: str

# --- Schémas simplifiés pour éviter les références circulaires ---

class ProductForCategory(BaseModel):
    """Un schéma de produit simplifié pour être imbriqué dans une catégorie."""
    id: int
    name: str
    price: float
    image_url: Optional[str] = None

    class Config:
        from_attributes = True

class CategoryForProduct(BaseModel):
    """Un schéma de catégorie simplifié pour être imbriqué dans un produit."""
    id: int
    name: str

    class Config:
        from_attributes = True

class ProductForOrderItem(BaseModel):
    """Un schéma de produit simplifié pour être imbriqué dans un OrderItem."""
    id: int
    name: str
    image_url: Optional[str] = None

    class Config:
        from_attributes = True


# --- Schémas pour les Catégories ---
class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class Category(CategoryBase):
    id: int
    products: List[ProductForCategory] = [] # Utilise la version simple

    class Config:
        from_attributes = True


# --- Schémas pour les Produits ---
class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    quantity: int
    image_url: Optional[str] = None

class ProductCreate(ProductBase):
    category_id: int

class Product(ProductBase):
    id: int
    category: CategoryForProduct # Utilise la version simple
    reviews: List['Review'] = []

    class Config:
        from_attributes = True

# --- Schémas pour les Avis (Reviews) ---

class UserForReview(BaseModel):
    """Schéma utilisateur simplifié pour l'affichage dans un avis."""
    id: int
    full_name: Optional[str] = None
    class Config:
        from_attributes = True

class ReviewBase(BaseModel):
    rating: int
    comment: Optional[str] = None

class ReviewCreate(ReviewBase):
    product_id: int

class Review(ReviewBase):
    id: int
    user_id: int
    created_at: datetime
    user: UserForReview
    class Config:
        from_attributes = True

# --- Schémas pour les Favoris (Favorites) ---
class FavoriteBase(BaseModel):
    product_id: int

class FavoriteCreate(FavoriteBase):
    pass

class Favorite(FavoriteBase):
    id: int
    created_at: datetime
    user: 'User'
    product: 'Product'

    class Config:
        from_attributes = True


# Schémas pour OrderItem
class OrderItemBase(BaseModel):
    product_id: int
    quantity: int

class OrderItemCreate(OrderItemBase):
    pass

class OrderItem(OrderItemBase):
    id: int
    price_at_purchase: float
    product: ProductForOrderItem

    class Config:
        from_attributes = True

# Schémas pour Order
class OrderBase(BaseModel):
    shipping_address: str

class OrderCreate(OrderBase):
    items: List[OrderItemCreate]

class Order(OrderBase):
    id: int
    user_id: int
    created_at: datetime
    total_amount: float
    status: str
    items: List[OrderItem] = []

    class Config:
        from_attributes = True

# =========== Cart Schemas ===========

class CartItemBase(BaseModel):
    product_id: int
    quantity: int

class CartItemCreate(CartItemBase):
    pass

class CartItem(BaseModel):
    """Schéma aplati pour un article de panier, tel qu'attendu par le frontend."""
    id: int  # ID du produit
    name: str
    price: float
    image_url: Optional[str] = None
    quantity: int

    @model_validator(mode='before')
    @classmethod
    def flatten_from_orm(cls, data):
        # Si data est un modèle ORM (ex: models.CartItem), on l'aplatit
        if hasattr(data, 'product'):
            return {
                'id': data.product.id,
                'name': data.product.name,
                'price': data.product.price,
                'image_url': data.product.image_url,
                'quantity': data.quantity
            }
        # Sinon, on suppose que les données sont déjà un dictionnaire valide
        return data

    class Config:
        from_attributes = True

# Schéma pour la synchronisation du panier depuis le client
class CartItemSync(BaseModel):
    id: int  # C'est le product_id
    quantity: int

class CartSync(BaseModel):
    items: List[CartItemSync] = []

class Cart(BaseModel):
    items: List['CartItem'] = []

    class Config:
        from_attributes = True

# =========== Stats Schemas ===========

class Stats(BaseModel):
    """Schéma pour les statistiques du tableau de bord administrateur."""
    total_users: int
    total_products: int
    total_orders: int
    total_revenue: float

    class Config:
        from_attributes = True

# =========== Pagination Schemas ===========

class PaginationInfo(BaseModel):
    current_page: int
    total_pages: int
    total_items: int
    items_per_page: int
    has_next: bool
    has_prev: bool

class ProductsResponse(BaseModel):
    products: List[Product]
    pagination: PaginationInfo


# Mettre à jour les références pour résoudre les dépendances circulaires
User.update_forward_refs()
Product.update_forward_refs()

Cart.update_forward_refs()
Order.update_forward_refs()
OrderItem.update_forward_refs()

