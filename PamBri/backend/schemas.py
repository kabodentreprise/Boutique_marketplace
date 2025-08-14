from pydantic import BaseModel, EmailStr, model_validator, Field
from typing import List, Optional
from datetime import datetime

# --- Schémas pour les Boutiques ---
class BoutiqueBase(BaseModel):
    name: str

class BoutiqueCreate(BoutiqueBase):
    pass

class Boutique(BoutiqueBase):
    id: str
    id_utilisateur: str

    model_config = { "from_attributes": True }
from typing import List, Optional
from datetime import datetime
import re

# --- Fonctions Utilitaires ---



# =========== Token Schemas ===========

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# =========== User Schemas ===========
class UserBase(BaseModel):
    email: EmailStr
    username: str
    role: str = "user"

class ProfileUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

class UserCreate(UserBase):
    password: str
    nom: str
    prenoms: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

class User(UserBase):
    id: int
    is_active: bool
    role: str
    created_at: datetime
    orders: List['Order'] = []
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    model_config = { "from_attributes": True }

class UserActiveStatusUpdate(BaseModel):
    is_active: bool

class UserRoleUpdate(BaseModel):
    role: str




class UserPasswordChange(BaseModel):
    current_password: str
    new_password: str

class UserForAdmin(UserBase):
    id: int
    is_active: bool
    full_name: Optional[str] = None
    role: str # Remplacé is_admin par role pour la cohérence
    created_at: datetime

    model_config = { "from_attributes": True }

# --- Schémas simplifiés pour éviter les références circulaires ---

class ProductForCategory(BaseModel):
    id: int
    name: str
    price: float
    image_url: Optional[str] = None

    model_config = { "from_attributes": True }

class CategoryForProduct(BaseModel):
    id: int
    name: str
    model_config = { "from_attributes": True }

class ProductForOrderItem(BaseModel):
    id: int
    name: str
    price: float
    image_url: Optional[str] = None

    model_config = { "from_attributes": True }

# --- Schémas pour les Catégories ---
class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class Category(CategoryBase):
    id: int
    # products: List[Product] = []

    class Config:
        from_attributes = True

class CategoryWithProductCount(Category):
    product_count: int

# --- Schémas pour les Produits ---
class ProductBase(BaseModel):
    name: str
    price: float
    quantity: int
    description: Optional[str] = None
    image_url: Optional[str] = None
    category_id: Optional[str] = None
    id_boutique: str

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[int] = None
    image_url: Optional[str] = None
    category_id: Optional[str] = None

class Product(ProductBase):
    id: str
    created_at: datetime
    id_boutique: str
    category: Optional[CategoryForProduct] = None

    model_config = { "from_attributes": True }

# --- Schémas pour les Avis (Reviews) ---
class UserForReview(BaseModel):
    id: int
    full_name: Optional[str] = None
    model_config = { "from_attributes": True }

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
    model_config = { "from_attributes": True }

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
    model_config = { "from_attributes": True }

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
    model_config = { "from_attributes": True }

# Schémas pour Order
class UserForOrder(BaseModel):
    id: int
    email: EmailStr
    username: str
    model_config = { "from_attributes": True }

class OrderBase(BaseModel):
    shipping_address: str
    shipping_method: str
    shipping_cost: float

class OrderCreate(OrderBase):
    items: List[OrderItemCreate]

class Order(OrderBase):
    id: int
    user_id: int
    livreur_id: Optional[int] = None
    created_at: datetime
    total_amount: float
    status: str
    tracking_number: Optional[str] = None

    items: List[OrderItem] = []
    owner: UserForOrder
    livreur: Optional[UserForOrder] = None

    model_config = { "from_attributes": True }


class OrderUpdateByAdmin(BaseModel):
    livreur_id: Optional[int] = None
    status: Optional[str] = None
    tracking_number: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: str

class OrderUpdateByLivreur(BaseModel):
    status: str

# =========== Cart Schemas ===========
class CartItemBase(BaseModel):
    product_id: int
    quantity: int

class CartItemCreate(CartItemBase):
    pass

# --- Schéma pour les produits dans le panier ---
class ProductForCartItem(BaseModel):
    id: int
    name: str
    price: float
    image_url: Optional[str] = None

    model_config = { "from_attributes": True }

class CartItem(CartItemBase):
    id: int
    product: ProductForCartItem

    model_config = { "from_attributes": True }

class CartItemSync(BaseModel):
    id: int
    quantity: int

class CartSync(BaseModel):
    items: List[CartItemSync] = []

class Cart(BaseModel):
    items: List['CartItem'] = []
    model_config = { "from_attributes": True }

# =========== Stats Schemas ===========
class Stats(BaseModel):
    total_users: int
    total_products: int
    total_orders: int
    total_revenue: float
    model_config = { "from_attributes": True }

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

class OrdersResponse(BaseModel):
    orders: List[Order]
    pagination: PaginationInfo

# =========== Shipping Schemas ===========
class ShippingOption(BaseModel):
    id: int
    name: str
    price: float
    estimated_delivery: str


# ==============================================================================
# SCHÉMA POUR LE FORMULAIRE DE CONTACT
# ==============================================================================

class ContactForm(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

    class Config:
        from_attributes = True

# Mettre à jour les références pour résoudre les dépendances circulaires
User.update_forward_refs()
Product.update_forward_refs()
Cart.update_forward_refs()
Order.update_forward_refs()
OrderItem.update_forward_refs()
Favorite.update_forward_refs()
Review.update_forward_refs()
