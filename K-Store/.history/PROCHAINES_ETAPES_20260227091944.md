🚀 PROCHAINES ÉTAPES - ROADMAP
==============================

Date: 27 février 2026  
Phase actuelle: ✅ UTILISATEURS + ENTREPRISES  
Prochaine phase: 🔄 PRODUITS + COMMANDES

---

## 📋 TODO LIST (ORDRE DE PRIORITÉ)

### Phase 2: PRODUITS (1-2 jours)

#### 2.1 Routes Produits - Créer fichier `user_products_route.py`
- [ ] `POST /api/products/create` - Créer un produit
  - Authentification: User must have is_entreprise=True
  - Body: name, price, quantity, description, id_categorie
  - Response: ProductsRead avec id généré

- [ ] `GET /api/products/my-products` - Récupérer ses produits
  - Authentification: is_entreprise=True
  - Query params: page, limit, sort
  - Response: List[ProductsRead]

- [ ] `PUT /api/products/{id}` - Modifier un produit
  - Authentification: Vérifier is_owner
  - Body: Tous les champs optionnels
  - Response: ProductsRead mis à jour

- [ ] `DELETE /api/products/{id}` - Supprimer un produit
  - Authentification: Vérifier is_owner
  - Response: 204 No Content

#### 2.2 Routes Catégories - Dans `user_products_route.py`
- [ ] `POST /api/categories/create` - Créer une catégorie
  - Body: name
  - Response: CategoriesRead

- [ ] `GET /api/categories` - Lister toutes les catégories
  - Response: List[CategoriesRead]

#### 2.3 Routes Images Produits - Dans `user_products_route.py`
- [ ] `POST /api/products/{id}/upload-image` - Upload image produit
  - File: image (multipart)
  - Response: Photo model

- [ ] `DELETE /api/products/{id}/images/{image_id}` - Supprimer image

#### 2.4 Schemas Produits
- [ ] Mettre à jour `ProductsCreate` avec validations
- [ ] Mettre à jour `ProductsUpdate`
- [ ] Ajouter `ProductsReadWithEnterprise` (détail produit)

---

### Phase 3: COMMANDES (2-3 jours)

#### 3.1 Routes Panier - Créer fichier `cart_route.py`
- [ ] `POST /api/cart/add` - Ajouter au panier
  - Body: id_product, quantity
  - Crée CartItems

- [ ] `GET /api/cart` - Voir panier
  - Response: List[CartItemsReadExtended]

- [ ] `PUT /api/cart/item/{id}` - Modifier quantité
  - Body: quantity
  - Response: CartItemsRead

- [ ] `DELETE /api/cart/item/{id}` - Retirer du panier

- [ ] `POST /api/cart/clear` - Vider panier

#### 3.2 Routes Commandes - Créer fichier `orders_route.py`
- [ ] `POST /api/orders/checkout` - Passer une commande
  - Body: delivery_address
  - Crée: Orders, OrderItems, OrdersEntreprise
  - Response: OrdersRead avec order_id

- [ ] `GET /api/orders/my-orders` - Voir mes commandes (client)
  - Response: List[OrdersReadExtended]

- [ ] `GET /api/orders/{id}` - Détail commande
  - Response: OrdersReadExtended

- [ ] `GET /api/orders/enterprise-orders` - Voir commandes entreprise (vendeur)
  - Authentification: is_entreprise=True
  - Response: List[OrdersEntrepriseReadExtended]

#### 3.3 Routes Statut Commande
- [ ] `PUT /api/orders/{id}/status` - Changer statut
  - Body: status, notes (optionnel)
  - Crée: OrderHistory
  - Statuts: pending → confirmed → prepared → on-delivery → delivered

- [ ] `GET /api/orders/{id}/history` - Voir historique

---

### Phase 4: PAIEMENTS (2-3 jours)

#### 4.1 Routes Paiements - Créer fichier `payments_route.py`
- [ ] `POST /api/payments/process` - Initier paiement
  - Body: order_id, payment_method (orange_money, mtn, paypal, etc.)
  - Appelle gateway externe
  - Response: transaction_id, reference

- [ ] `GET /api/payments/{id}` - Voir détail paiement
  - Response: PaymentsRead

- [ ] `POST /api/payments/webhook` - Webhook paiement confirmé
  - Appelé par gateway
  - Met à jour: Orders.status, Payments.status
  - Crée: EntrepriseWalletLedger

#### 4.2 Routes Factures
- [ ] `GET /api/factures` - Voir mes factures
  - Response: List[FactureRead]

- [ ] `GET /api/factures/{id}` - Détail facture (PDF?)
  - Response: FactureReadExtended

---

### Phase 5: ADMINISTRATEURS (3-4 jours)

#### 5.1 Routes Admin Utilisateurs - Créer `admin_users_route.py`
- [ ] `GET /api/admin/users` - Lister utilisateurs
  - Authentification: is_admin=True
  - Query: page, limit, role_filter
  - Response: List[UtilisateurReadAdmin]

- [ ] `GET /api/admin/users/{id}` - Détail utilisateur
  - Response: UtilisateurReadAdmin

- [ ] `PUT /api/admin/users/{id}/roles` - Modifier rôles
  - Body: is_admin, is_super_admin, is_livreur
  - Response: UtilisateurReadAdmin

- [ ] `DELETE /api/admin/users/{id}` - Supprimer utilisateur

- [ ] `PUT /api/admin/users/{id}/status` - Bloquer/débloquer
  - Body: statut (Actif, Suspendu, Supprimé)

#### 5.2 Routes Admin Entreprises - Créer `admin_enterprises_route.py`
- [ ] `GET /api/admin/enterprises` - Lister entreprises
  - Query: status_filter, page, limit

- [ ] `GET /api/admin/enterprises/{id}` - Détail

- [ ] `PUT /api/admin/enterprises/{id}/status` - Modérer
  - Body: status (active, suspended, deleted)
  - Notifications nécessaires

- [ ] `DELETE /api/admin/enterprises/{id}` - Supprimer

#### 5.3 Routes Admin Paramètres - Créer `admin_settings_route.py`
- [ ] `GET /api/admin/settings/tva` - Voir taux TVA
- [ ] `PUT /api/admin/settings/tva` - Modifier taux TVA
- [ ] `GET /api/admin/settings/shipping` - Voir tarifs livraison
- [ ] `PUT /api/admin/settings/shipping` - Modifier tarifs
- [ ] `GET /api/admin/settings/all` - Tous paramètres

#### 5.4 Routes Admin Analytics - Créer `admin_analytics_route.py`
- [ ] `GET /api/admin/analytics/revenue` - Revenus
  - Query: date_from, date_to, by (day/month/year)

- [ ] `GET /api/admin/analytics/users` - Statistiques users
  - Total, actifs, nouveaux, etc.

- [ ] `GET /api/admin/analytics/orders` - Statistiques commandes
  - Total, moyenne, par status, etc.

- [ ] `GET /api/admin/analytics/enterprises` - Stats entreprises

---

### Phase 6: LIVRAISON (2-3 jours)

#### 6.1 Routes Livreur - Créer `livreur_route.py`
- [ ] `GET /api/livreur/deliveries/assigned` - Mes livraisons
  - Filtre: status (pending, on-delivery, completed)

- [ ] `GET /api/livreur/deliveries/{id}` - Détail livraison
  - Voir coordonnées client, adresse, etc.

- [ ] `PUT /api/livreur/deliveries/{id}/status` - Mettre à jour
  - Status: picked-up, on-way, arrived, delivered

- [ ] `POST /api/livreur/deliveries/{id}/proof` - Preuve livraison
  - Photo signature du client

#### 6.2 Routes Admin Livraison
- [ ] `PUT /api/admin/deliveries/{id}/assign` - Assigner livreur
- [ ] `GET /api/admin/deliveries/analytics` - Statistiques livraison

---

## 🗓️ TIMELINE ESTIMÉE

```
SEMAINE 1:
  Jour 1: Phase 2 (Produits)      ✅ Routes CRUD produits
  Jour 2: Phase 3.1 (Panier)      ✅ Routes Panier
  Jour 3: Phase 3.2 (Commandes)   ✅ Routes Commandes
  Jour 4: Tests Phase 2-3          ✅ Tests complets
  Jour 5: Bugfix & Review          ✅ Code review

SEMAINE 2:
  Jour 6: Phase 4 (Paiements)      ✅ Routes Paiements
  Jour 7: Phase 5.1-5.2 (Admin)    ✅ Admin Users/Enterprises
  Jour 8: Phase 5.3-5.4 (Admin)    ✅ Admin Settings/Analytics
  Jour 9: Tests Phase 4-5          ✅ Tests
  Jour 10: Bugfix & Integration    ✅ Intégration

SEMAINE 3:
  Jour 11: Phase 6 (Livraison)     ✅ Routes Livreur
  Jour 12: Tests & Documentation   ✅ Documentation complète
  Jour 13: Préparation Production  ✅ Checklist production
  Jour 14: Déploiement             ✅ Mise en production
```

---

## 🎯 TEMPLATE POUR CHAQUE NOUVELLE ROUTE

Utilisez ce template pour cohérence:

```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import YourModel
from schemas import YourSchema
from security import get_current_active_user

router = APIRouter(
    prefix="/your-resource",
    tags=["your-category"]
)

@router.post("/create", response_model=YourSchemaRead)
async def create_item(
    item_data: YourSchemaCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """
    Create a new item
    
    - Requires authentication
    - Validate ownership
    """
    # Your implementation
    pass

@router.get("/", response_model=List[YourSchemaRead])
async def list_items(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """List items with pagination"""
    pass

@router.put("/{item_id}", response_model=YourSchemaRead)
async def update_item(
    item_id: str,
    item_update: YourSchemaUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Update item - verify ownership"""
    pass

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Delete item - verify ownership"""
    pass
```

---

## ✅ CHECKLIST AVANT CHAQUE PHASE

- [ ] Tous les tests de la phase précédente passent
- [ ] Documentation à jour
- [ ] Code review effectué
- [ ] Aucun warning/erreur
- [ ] Type hints complets
- [ ] Validations Pydantic en place
- [ ] Gestion erreurs appropriée
- [ ] Security checks OK
- [ ] Tests écrits
- [ ] Merged dans main branch

---

## 🔗 DÉPENDANCES ENTRE PHASES

```
Phase 1: UTILISATEURS + ENTREPRISES ✅
    ↓
Phase 2: PRODUITS 🔄
    ↓
Phase 3: COMMANDES (dépend de Phase 2)
    ↓
Phase 4: PAIEMENTS (dépend de Phase 3)
    ↓
Phase 5: ADMIN (indépendant mais utile après Phase 3-4)
    ↓
Phase 6: LIVRAISON (dépend de Phase 3)
```

---

## 📚 RESSOURCES UTILES

Pour chaque phase, consultez:
- Modèles en `models.py`
- Schemas en `schemas_boutique.py`
- Routes existantes pour voir patterns
- Tests pour comprendre les validations

---

## 💬 NOTES IMPORTANTES

✅ **Cohérence:** Utiliser le même pattern pour toutes les routes  
✅ **Validation:** Tous les inputs validés par Pydantic  
✅ **Sécurité:** Vérifier ownership/permissions  
✅ **Erreurs:** Retourner codes HTTP appropriés  
✅ **Documentation:** Docstrings sur chaque route  
✅ **Tests:** Au moins 80% de couverture  

---

## 🎉 VISION FINALE

Une fois toutes les phases complètes:

✅ Utilisateurs complets  
✅ Entreprises gérées  
✅ Produits vendus  
✅ Commandes passées  
✅ Paiements traités  
✅ Admin contrôle  
✅ Livraison gérée  

= **K-Store Marketplace Complet!** 🚀

---

Generated: 27 février 2026  
Time to completion: ~3-4 semaines  
Quality target: Production-ready
