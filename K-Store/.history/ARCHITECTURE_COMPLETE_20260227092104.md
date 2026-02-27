🏗️ ARCHITECTURE COMPLÈTE - K-STORE (3 Acteurs)
============================================

## 📊 DIAGRAMME DES ACTEURS ET RELATIONS

```
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                        👥 TROIS ACTEURS PRINCIPAUX                      │
│                                                                         │
├────────────────────────┬──────────────────────┬──────────────────────────┤
│                        │                      │                          │
│                        │                      │                          │
│   UTILISATEURS         │   ENTREPRISES        │   ADMINISTRATEURS        │
│   (End Users)          │   (Vendors)          │   (Platform Admins)      │
│                        │                      │                          │
│   is_user=True         │   is_entreprise=True │   is_admin=True          │
│   is_entreprise=False  │   is_user=True       │   is_super_admin=True    │
│   is_livreur=False     │   Gérant unique      │   Gestion globale        │
│   is_admin=False       │   Products (1:N)     │                          │
│                        │   Orders (N:M)       │                          │
│                        │   Wallet             │                          │
│                        │   Withdrawals        │                          │
│                        │                      │                          │
└────────────────────────┴──────────────────────┴──────────────────────────┘
         ↓                        ↓                        ↓
    Login/Profil           Boutique Ops              Modération
    Panier/Favoris         Produits                  Utilisateurs
    Commandes              Commandes                 Paramètres
    Avis                   Paiements                 Analytics
```

---

## 🔐 AUTHENTIFICATION & AUTORISATION

### Flows d'authentification:

```
1️⃣  UTILISATEUR RÉGULIER (ACHETEUR)
   ├─ POST /api/users/token (login)
   ├─ GET /api/users/me
   ├─ PUT /api/users/me (profil)
   ├─ POST /api/cart... (panier)
   ├─ POST /api/orders/checkout
   ├─ GET /api/reviews/my-reviews
   └─ Authentification: OAuth2 Bearer Token

2️⃣  GESTIONNAIRE D'ENTREPRISE (VENDEUR)
   ├─ POST /api/users/token (login)
   ├─ Entreprise + Utilisateur:
   │  ├─ POST /api/users/entreprise/create
   │  ├─ GET /api/users/entreprise/my-entreprise
   │  ├─ PUT /api/users/entreprise/my-entreprise
   │  └─ POST /api/users/entreprise/my-entreprise/logo
   ├─ Produits:
   │  ├─ POST /api/products/create
   │  ├─ GET /api/products/my-products
   │  ├─ PUT /api/products/{id}
   │  └─ DELETE /api/products/{id}
   ├─ Commandes:
   │  ├─ GET /api/orders/my-enterprise-orders
   │  ├─ PUT /api/orders/{id}/status
   │  └─ GET /api/orders/analytics
   ├─ Portefeuille:
   │  ├─ GET /api/wallet/balance
   │  ├─ GET /api/wallet/ledger
   │  └─ POST /api/wallet/withdraw
   └─ Authentification: OAuth2 Bearer Token

3️⃣  ADMINISTRATEUR (SUPER ADMIN)
   ├─ POST /api/super-admin/token (login)
   ├─ Utilisateurs:
   │  ├─ GET /api/super-admin/users
   │  ├─ POST /api/super-admin/users/create
   │  ├─ PUT /api/super-admin/users/{id}
   │  ├─ DELETE /api/super-admin/users/{id}
   │  └─ PUT /api/super-admin/users/{id}/roles
   ├─ Entreprises:
   │  ├─ GET /api/super-admin/enterprises
   │  ├─ PUT /api/super-admin/enterprises/{id}/status
   │  └─ DELETE /api/super-admin/enterprises/{id}
   ├─ Paramètres:
   │  ├─ PUT /api/super-admin/settings/tva
   │  ├─ PUT /api/super-admin/settings/shipping
   │  └─ GET /api/super-admin/settings/all
   ├─ Analytics:
   │  ├─ GET /api/super-admin/analytics/revenue
   │  ├─ GET /api/super-admin/analytics/users
   │  └─ GET /api/super-admin/analytics/orders
   └─ Authentification: OAuth2 Bearer Token (niveau super)
```

---

## 🗄️ MODÈLE DE DONNÉES

```
┌──────────────────────────────────────────────────────────────────────┐
│                         SCHEMA PUBLIC                                │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ UTILISATEUR                                                 │   │
│  ├─────────────────────────────────────────────────────────────┤   │
│  │ • id (PK)                                                   │   │
│  │ • username, email (UNIQUE)                                  │   │
│  │ • mot_de_passe (HASH)                                       │   │
│  │ • nom, prenoms, telephone                                   │   │
│  │ • is_user, is_admin, is_super_admin                        │   │
│  │ • is_livreur, is_entreprise ◄─── NOUVEAU!                 │   │
│  │ • date_creation, date_modif                                │   │
│  │ • (+ autres champs)                                         │   │
│  │ └─────────────────────────────────────────────────────────┘   │
│         │        │         │           │            │             │
│         │        │         │           │            └─────────┐    │
│         │        │         │           │                      │    │
│         │        │         │           └──────────────────┐   │    │
│         │        │         │                              │   │    │
│         ↓        ↓         ↓                              ↓   ↓    │
│      (...)  (...)  (...)  (...)                     Entreprise   │
│                                                                   │
└──────────────────────────────────────────────────────────────────────┘
                                        │
                                        ↓
┌──────────────────────────────────────────────────────────────────────┐
│                        SCHEMA BOUTIQUE                               │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ ENTREPRISE (1:1 avec Utilisateur)                            │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • id (PK)                                                    │  │
│  │ • nom, description, statut_juridique                         │  │
│  │ • adresse, telephone, email                                  │  │
│  │ • numero_ifu, numero_rccm                                    │  │
│  │ • nom_responsable, prenoms_responsable                       │  │
│  │ • site_web, logo                                             │  │
│  │ • id_utilisateur (FK) ◄─── PROPRIÉTAIRE                     │  │
│  │ • date_creation, updated_at                                  │  │
│  └──────────────────────────────────────────────────────────────┘  │
│         │         │         │          │          │                │
│         ↓         ↓         ↓          ↓          ↓                │
│      Products  Orders     Wallet   Favorites  CartItems           │
│      (1:N)    (N:M)    (1:1)      (N:M)      (N:N)                │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ PRODUCTS                                                      │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • id (PK)                                                    │  │
│  │ • name, description, price, quantity                         │  │
│  │ • id_entreprise (FK)                                         │  │
│  │ • id_categorie (FK)                                          │  │
│  │ • image_url, created_at                                      │  │
│  └──────────────────────────────────────────────────────────────┘  │
│         │                                                           │
│         └─ Relations: Reviews (N:1), Photos (1:N), CartItems (1:N) │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ ORDERS (Commandes globales)                                   │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • id (PK)                                                    │  │
│  │ • id_utilisateur (FK) - qui a commandé                       │  │
│  │ • assigned_livreur_id (FK) - livreur assigné                │  │
│  │ • status, total, tva_amount, shipping_cost                   │  │
│  │ • delivery_address, created_at, updated_at                   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│         │                                                           │
│         └─ Relations: OrderItems (1:N), OrdersEntreprise (1:N)     │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ ORDERS_ENTREPRISE (Vue par entreprise)                        │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • id (PK)                                                    │  │
│  │ • order_id (FK) - commande globale                           │  │
│  │ • id_entreprise (FK)                                         │  │
│  │ • status, subtotal_products                                  │  │
│  │ • created_at, updated_at                                     │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ ENTREPRISE_WALLET                                             │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • id (PK)                                                    │  │
│  │ • id_entreprise (FK) - 1:1                                   │  │
│  │ • pending_balance (en attente)                               │  │
│  │ • available_balance (disponible)                             │  │
│  │ • created_at, updated_at                                     │  │
│  └──────────────────────────────────────────────────────────────┘  │
│         │         │                                                 │
│         ↓         ↓                                                 │
│   EntrepriseWalletLedger  EntrepriseWithdrawals                    │
│   (Historique)            (Demandes de retrait)                    │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 FLUX DE COMMANDE COMPLET

```
1. CLIENT AJOUTE AU PANIER
   User (is_user=True)
   ↓
   POST /api/cart/add
   ├─ Crée CartItems
   └─ Stocke: id_utilisateur, id_product, quantity

2. CLIENT CHECKOUT
   ↓
   POST /api/orders/checkout
   ├─ Crée Orders (statut: pending)
   ├─ Crée OrderItems (snapshot prix)
   ├─ Crée OrdersEntreprise (1 par entreprise dans la commande)
   ├─ Vide le panier CartItems
   └─ Retourne order_id

3. PAIEMENT
   ↓
   POST /api/payments/process
   ├─ Crée Payments (statut: pending)
   ├─ Appelle gateway (Orange Money, MTN, etc.)
   └─ Retourne transaction_id

4. PAIEMENT CONFIRMÉ
   ↓
   Webhook notification
   ├─ PUT /api/orders/{id}/status → confirmed
   ├─ PUT /api/payments/{id}/status → completed
   ├─ Crée EntrepriseWalletLedger (credit)
   ├─ Crée Facture
   └─ Notifie vendeur (Entreprise)

5. VENDEUR (ENTREPRISE) PRÉPARE
   ↓
   GET /api/orders/my-enterprise-orders
   ├─ Voir commandes pour son entreprise
   └─ PUT /api/orders/{id}/status → prepared

6. LIVREUR RÉCUPÈRE
   ↓
   Livreur assigné (is_livreur=True)
   ├─ GET /api/orders/assigned-to-me
   ├─ PUT /api/orders/{id}/status → on-delivery
   └─ Scan code livraison

7. CLIENT REÇOIT
   ↓
   PUT /api/orders/{id}/status → delivered
   ├─ Permet avis/reviews
   └─ Argent confirmé dans portefeuille vendeur

8. VENDEUR RETIRE ARGENT
   ↓
   POST /api/wallet/withdraw
   ├─ Demande de retrait (status: pending)
   ├─ Admin valide
   ├─ Crée EntrepriseWithdrawals
   ├─ Crée EntrepriseWalletLedger (debit)
   └─ Virement bancaire
```

---

## 🛠️ TECHNOLOGIE STACK

```
Backend:
├─ FastAPI (Framework Web)
├─ SQLAlchemy (ORM)
├─ PostgreSQL (Base de données)
├─ Pydantic (Validation données)
├─ JWT/OAuth2 (Authentification)
└─ Python 3.10+

Frontend (Non implémenté):
├─ React ou Vue.js
├─ Axios (HTTP Client)
└─ Gestion état (Redux/Vuex)

Infrastructure:
├─ Docker (Conteneurisation)
├─ Docker Compose (Orchestration)
├─ Nginx (Reverse Proxy)
└─ Redis (Cache optionnel)
```

---

## 📈 CROISSANCE PRÉVUE

### Phase 1 (ACTUELLE):
✅ Utilisateurs + Entreprises
✅ Produits basiques
⚠️ Commandes simple
⚠️ Paiements

### Phase 2:
- [ ] Système de livraison avancé
- [ ] Multi-devise
- [ ] Intégration Payment Gateway (Stripe, Paypal, etc.)
- [ ] API mobile native

### Phase 3:
- [ ] Analytics dashboard
- [ ] Recommandations ML
- [ ] Social commerce
- [ ] Marketplace c2c

---

## 📞 SUPPORT & CONTACT

Document généré le: 27 février 2026
Version: 1.0.0
API Version: 1.0.0

Pour questions: Voir README.md du projet
