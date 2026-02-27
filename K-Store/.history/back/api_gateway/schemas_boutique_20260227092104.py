from pydantic import BaseModel, Field, ConfigDict, field_validator
from typing import List, Optional
from datetime import datetime
from decimal import Decimal
import re

PHONE_NUMBER_CLEANED_REGEX = r"^\+?\d{7,20}$"

# ===== ENTREPRISE =====
class EntrepriseBase(BaseModel):
    nom: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    statut_juridique: Optional[str] = Field(None, max_length=100)
    adresse: Optional[str] = Field(None, max_length=255)
    telephone: Optional[str] = None
    email: Optional[str] = None
    numero_ifu: Optional[str] = Field(None, max_length=13)
    numero_rccm: Optional[str] = Field(None, max_length=50)
    nom_responsable_entreprise: Optional[str] = Field(None, max_length=50)
    prenoms_responsable_entreprise: Optional[str] = Field(None, max_length=255)
    telephone_responsable_entreprise: Optional[str] = None
    site_web: Optional[str] = Field(None, max_length=255)
    logo: Optional[bytes] = None

    @field_validator('telephone', 'telephone_responsable_entreprise', mode='before')
    @classmethod
    def validate_telephone(cls, v: Optional[str]) -> Optional[str]:
        if v and not re.fullmatch(PHONE_NUMBER_CLEANED_REGEX, v):
            raise ValueError("Numéro de téléphone invalide (7 à 20 chiffres, avec ou sans '+').")
        return v


class EntrepriseCreate(EntrepriseBase):
    """Create enterprise as a user"""
    id_utilisateur: Optional[str] = None


class EntrepriseUpdate(BaseModel):
    nom: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    statut_juridique: Optional[str] = Field(None, max_length=100)
    adresse: Optional[str] = Field(None, max_length=255)
    telephone: Optional[str] = None
    email: Optional[str] = None
    numero_ifu: Optional[str] = Field(None, max_length=13)
    numero_rccm: Optional[str] = Field(None, max_length=50)
    nom_responsable_entreprise: Optional[str] = Field(None, max_length=50)
    prenoms_responsable_entreprise: Optional[str] = Field(None, max_length=255)
    telephone_responsable_entreprise: Optional[str] = None
    site_web: Optional[str] = Field(None, max_length=255)
    logo: Optional[bytes] = None


class EntrepriseRead(EntrepriseBase):
    id: str
    id_utilisateur: Optional[str] = None
    date_creation: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ===== PRODUCTS =====
class ProductsBase(BaseModel):
    name: str
    price: Decimal
    quantity: int
    description: Optional[str] = None
    image_url: Optional[str] = None


class ProductsCreate(ProductsBase):
    id_entreprise: Optional[str] = None
    id_categorie: Optional[str] = None


class ProductsUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[Decimal] = None
    quantity: Optional[int] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    id_categorie: Optional[str] = None


class ProductsRead(ProductsBase):
    id: str
    id_entreprise: Optional[str] = None
    id_categorie: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ===== CATEGORIES =====
class CategoriesBase(BaseModel):
    name: str


class CategoriesCreate(CategoriesBase):
    id_utilisateur: Optional[str] = None


class CategoriesUpdate(BaseModel):
    name: Optional[str] = None


class CategoriesRead(CategoriesBase):
    id: str
    id_utilisateur: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ===== REVIEWS =====
class ReviewsBase(BaseModel):
    rating: Optional[int] = None
    comment: Optional[str] = None


class ReviewsCreate(ReviewsBase):
    id_utilisateur: str
    id_product: str
    id_entreprise: Optional[str] = None


class ReviewsUpdate(BaseModel):
    rating: Optional[int] = None
    comment: Optional[str] = None


class ReviewsRead(ReviewsBase):
    id: str
    id_utilisateur: str
    id_product: str
    id_entreprise: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ===== FAVORITES =====
class FavoritesBase(BaseModel):
    id_utilisateur: str
    id_product: str


class FavoritesCreate(FavoritesBase):
    id_entreprise: Optional[str] = None


class FavoritesRead(FavoritesBase):
    id: str
    id_entreprise: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ===== CART ITEMS =====
class CartItemsBase(BaseModel):
    id_utilisateur: str
    id_product: str
    quantity: int


class CartItemsCreate(CartItemsBase):
    id_entreprise: Optional[str] = None


class CartItemsUpdate(BaseModel):
    quantity: Optional[int] = None


class CartItemsRead(CartItemsBase):
    id: str
    id_entreprise: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# ===== ORDERS =====
class OrdersBase(BaseModel):
    id_utilisateur: str
    status: str
    delivery_address: str
    total: Decimal


class OrdersCreate(OrdersBase):
    assigned_livreur_id: Optional[str] = None
    tva_amount: Optional[Decimal] = Decimal('0.0')
    shipping_cost: Optional[Decimal] = Decimal('0.0')
    updated_by: str


class OrdersUpdate(BaseModel):
    status: Optional[str] = None
    delivery_address: Optional[str] = None
    assigned_livreur_id: Optional[str] = None
    updated_by: Optional[str] = None


class OrdersRead(OrdersBase):
    id: str
    assigned_livreur_id: Optional[str] = None
    tva_amount: Decimal
    shipping_cost: Decimal
    created_at: datetime
    updated_at: datetime
    updated_by: str

    model_config = ConfigDict(from_attributes=True)


# ===== ORDER ITEMS =====
class OrderItemsBase(BaseModel):
    order_id: str
    product_id: str
    id_entreprise: str
    quantity: int
    unit_price_snapshot: Decimal
    product_name_snapshot: str


class OrderItemsCreate(OrderItemsBase):
    line_total: Decimal


class OrderItemsRead(OrderItemsBase):
    id: str
    line_total: Decimal
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ===== ORDERS ENTREPRISE =====
class OrdersEntrepriseBase(BaseModel):
    order_id: str
    id_entreprise: str
    status: str


class OrdersEntrepriseCreate(OrdersEntrepriseBase):
    subtotal_products: Optional[Decimal] = Decimal('0.0')


class OrdersEntrepriseUpdate(BaseModel):
    status: Optional[str] = None
    subtotal_products: Optional[Decimal] = None


class OrdersEntrepriseRead(OrdersEntrepriseBase):
    id: str
    subtotal_products: Decimal
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ===== PAYMENTS =====
class PaymentsBase(BaseModel):
    order_id: str
    status: str
    transaction_id: str
    amount: Decimal
    customer_phone: str


class PaymentsCreate(PaymentsBase):
    pass


class PaymentsUpdate(BaseModel):
    status: Optional[str] = None


class PaymentsRead(PaymentsBase):
    id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ===== FACTURE =====
class FactureBase(BaseModel):
    id_utilisateur: str
    order_id: str


class FactureCreate(FactureBase):
    total: Optional[Decimal] = None
    reference: Optional[str] = None
    description: Optional[str] = None
    id_transaction: Optional[str] = None
    id_donation: Optional[str] = None


class FactureUpdate(BaseModel):
    total: Optional[Decimal] = None
    reference: Optional[str] = None
    description: Optional[str] = None
    id_transaction: Optional[str] = None


class FactureRead(FactureBase):
    id: str
    total: Optional[Decimal] = None
    reference: Optional[str] = None
    description: Optional[str] = None
    id_transaction: Optional[str] = None
    id_donation: Optional[str] = None
    date_creation: Optional[datetime] = None
    date_modif: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ===== PHOTO =====
class PhotoBase(BaseModel):
    image: Optional[bytes] = None


class PhotoCreate(PhotoBase):
    id_product: Optional[str] = None
    id_utilisateur: Optional[str] = None
    id_entreprise: Optional[str] = None


class PhotoUpdate(BaseModel):
    image: Optional[bytes] = None


class PhotoRead(PhotoBase):
    id: str
    id_product: Optional[str] = None
    id_utilisateur: Optional[str] = None
    id_entreprise: Optional[str] = None
    date_creation: Optional[datetime] = None
    date_modif: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ===== DONATION =====
class DonationBase(BaseModel):
    id_utilisateur: str


class DonationCreate(DonationBase):
    montant: Optional[Decimal] = None


class DonationUpdate(BaseModel):
    montant: Optional[Decimal] = None


class DonationRead(DonationBase):
    id: str
    montant: Optional[Decimal] = None
    date_creation: Optional[datetime] = None
    date_modif: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ===== PRIXLIVRAISON =====
class PrixlivraisonBase(BaseModel):
    id_utilisateur: str
    ville: Optional[str] = None
    prix: Optional[Decimal] = None


class PrixlivraisonCreate(PrixlivraisonBase):
    pass


class PrixlivraisonUpdate(BaseModel):
    ville: Optional[str] = None
    prix: Optional[Decimal] = None


class PrixlivraisonRead(PrixlivraisonBase):
    id: str

    model_config = ConfigDict(from_attributes=True)


# ===== FOOTER SETTINGS =====
class FooterSettingsBase(BaseModel):
    address: str
    phone_number: str
    email: str
    title: str
    history_title: str
    history_content: str
    boutique_today_title: str
    boutique_today_content: str
    achievements_title: str
    achievements_content: str
    copyright: str


class FooterSettingsCreate(FooterSettingsBase):
    pass


class FooterSettingsUpdate(BaseModel):
    address: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[str] = None
    title: Optional[str] = None
    history_title: Optional[str] = None
    history_content: Optional[str] = None
    boutique_today_title: Optional[str] = None
    boutique_today_content: Optional[str] = None
    achievements_title: Optional[str] = None
    achievements_content: Optional[str] = None
    copyright: Optional[str] = None


class FooterSettingsRead(FooterSettingsBase):
    id: str

    model_config = ConfigDict(from_attributes=True)


# ===== TVA SETTINGS =====
class TvaSettingsBase(BaseModel):
    tva_rate: float
    is_active: bool


class TvaSettingsCreate(TvaSettingsBase):
    pass


class TvaSettingsUpdate(BaseModel):
    tva_rate: Optional[float] = None
    is_active: Optional[bool] = None
    updated_by: Optional[str] = None


class TvaSettingsRead(TvaSettingsBase):
    id: str
    updated_at: datetime
    updated_by: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# ===== ORDER HISTORY =====
class OrderHistoryBase(BaseModel):
    order_id: str
    ancien_statut: str
    nouveau_statut: str
    modifie_par: str
    role: str


class OrderHistoryCreate(OrderHistoryBase):
    pass


class OrderHistoryRead(OrderHistoryBase):
    id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ===== ENTREPRISE WALLET =====
class EntrepriseWalletBase(BaseModel):
    id_entreprise: str


class EntrepriseWalletCreate(EntrepriseWalletBase):
    pending_balance: Optional[Decimal] = Decimal('0.0')
    available_balance: Optional[Decimal] = Decimal('0.0')


class EntrepriseWalletUpdate(BaseModel):
    pending_balance: Optional[Decimal] = None
    available_balance: Optional[Decimal] = None


class EntrepriseWalletRead(EntrepriseWalletBase):
    id: str
    pending_balance: Decimal
    available_balance: Decimal
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ===== ENTREPRISE WITHDRAWALS =====
class EntrepriseWithdrawalsBase(BaseModel):
    id_entreprise: str
    requested_gross_amount: Decimal
    fee_rate_snapshot: Decimal
    fee_amount: Decimal
    net_paid_amount: Decimal
    status: str


class EntrepriseWithdrawalsCreate(EntrepriseWithdrawalsBase):
    pass


class EntrepriseWithdrawalsUpdate(BaseModel):
    status: Optional[str] = None


class EntrepriseWithdrawalsRead(EntrepriseWithdrawalsBase):
    id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ===== ENTREPRISE WALLET LEDGER =====
class EntrepriseWalletLedgerBase(BaseModel):
    id_entreprise: str
    id_order_entreprise: str
    movement_type: str
    amount: Decimal


class EntrepriseWalletLedgerCreate(EntrepriseWalletLedgerBase):
    id_withdrawal: Optional[str] = None
    description: Optional[str] = None


class EntrepriseWalletLedgerRead(EntrepriseWalletLedgerBase):
    id: str
    id_withdrawal: Optional[str] = None
    description: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# ===== PRODUCT EXTENDED =====
class ProductsReadExtended(ProductsRead):
    """Extended product response with enterprise and category details"""
    entreprise_nom: Optional[str] = None
    categorie_nom: Optional[str] = None


# ===== ORDERS EXTENDED =====
class OrdersReadExtended(OrdersRead):
    """Extended order with payment and items details"""
    items: Optional[List['OrderItemsRead']] = None
    payment_status: Optional[str] = None


# ===== ORDER ITEMS EXTENDED =====
class OrderItemsReadExtended(OrderItemsRead):
    """Extended order item with product details"""
    product_name: Optional[str] = None
    product_price: Optional[Decimal] = None


# ===== ORDERS ENTREPRISE EXTENDED =====
class OrdersEntrepriseReadExtended(OrdersEntrepriseRead):
    """Extended order entreprise with items and status details"""
    items_count: Optional[int] = None
    products_details: Optional[List[dict]] = None


# ===== CART ITEMS EXTENDED =====
class CartItemsReadExtended(CartItemsRead):
    """Extended cart items with product details"""
    product_name: Optional[str] = None
    product_price: Optional[Decimal] = None
    product_image: Optional[str] = None


# ===== REVIEWS EXTENDED =====
class ReviewsReadExtended(ReviewsRead):
    """Extended review with user and product details"""
    username: Optional[str] = None
    product_name: Optional[str] = None
    rating_average: Optional[float] = None