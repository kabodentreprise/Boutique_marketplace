# 🧪 Tests d'API - Exemples d'Utilisation

## 🟦 UTILISATEURS - Endpoints Publics

### 1. Lister les catégories (PUBLIC)
```bash
GET /api/categories
```
**Response:**
```json
[
  {
    "id": "abc123",
    "name": "Électronique"
  }
]
```

### 2. Lister les produits (PUBLIC)
```bash
GET /api/products?search=laptop&category_id=abc123
```

### 3. Laisser un avis (Authentifié)
```bash
POST /api/reviews/products/{product_id}/reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "rating": 5,
  "comment": "Excellent produit, très satisfait!"
}
```

### 4. Ajouter aux favoris (Authentifié)
```bash
POST /api/favorites/{product_id}
Authorization: Bearer {token}
```

### 5. Récupérer mes favoris (Authentifié)
```bash
GET /api/favorites/user/me
Authorization: Bearer {token}
```

---

## 🟩 ENTREPRISES - Gestion Propres Produits

### 1. Créer un produit (Entreprise Only)
```bash
POST /api/entreprise/products
Authorization: Bearer {token_entreprise}
Content-Type: application/json

{
  "name": "Laptop HP",
  "price": 1299.99,
  "quantity": 50,
  "description": "Laptop professionnel haute performance",
  "id_categorie": "cat_123",
  "image_url": "static_images_products/laptop.jpg"
}
```
**Response:**
```json
{
  "id": "prod_456",
  "name": "Laptop HP",
  "price": 1299.99,
  "id_entreprise": "ent_789",
  "quantity": 50
}
```

### 2. Lister ses produits (Entreprise Only)
```bash
GET /api/entreprise/products?search=laptop
Authorization: Bearer {token_entreprise}
```

### 3. Modifier son produit (Entreprise Only)
```bash
PUT /api/entreprise/products/{product_id}
Authorization: Bearer {token_entreprise}
Content-Type: application/json

{
  "name": "Laptop HP Pavillon",
  "price": 1399.99,
  "quantity": 45
}
```

### 4. Mettre à jour stock (Entreprise Only)
```bash
PUT /api/entreprise/products/{product_id}/stock
Authorization: Bearer {token_entreprise}
Content-Type: application/json

{
  "quantity": 30
}
```

### 5. Voir ses stats (Entreprise Only)
```bash
GET /api/entreprise/stats/overview
Authorization: Bearer {token_entreprise}
```
**Response:**
```json
{
  "total_products": 25,
  "entreprise_id": "ent_789"
}
```

### 6. Voir qui aime ses produits (Entreprise Only)
```bash
GET /api/entreprise/my-product-favoriters
Authorization: Bearer {token_entreprise}
```

---

## 🔴 ADMINISTRATEURS - Gestion Complète

### 1. Créer une catégorie (Admin Only)
```bash
POST /api/admin/categories
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "name": "Électronique"
}
```

### 2. Créer un produit pour une entreprise (Admin Only)
```bash
POST /api/admin/products
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "name": "Laptop Premium",
  "price": 1999.99,
  "quantity": 20,
  "id_categorie": "cat_123",
  "id_entreprise": "ent_789"
}
```

### 3. Lister tous les produits (Admin Only)
```bash
GET /api/admin/products?entreprise_id=ent_789
Authorization: Bearer {token_admin}
```

### 4. Modifier n'importe quel produit (Admin Only)
```bash
PUT /api/admin/products/{product_id}
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "price": 2099.99,
  "id_entreprise": "ent_999"
}
```

### 5. Supprimer un produit (Admin Only)
```bash
DELETE /api/admin/products/{product_id}
Authorization: Bearer {token_admin}
```

### 6. Voir les stats globales (Admin Only)
```bash
GET /api/admin/stats/overview
Authorization: Bearer {token_admin}
```
**Response:**
```json
{
  "total_products": 150,
  "total_categories": 10,
  "total_orders": 500
}
```

### 7. Voir les produits par entreprise (Admin Only)
```bash
GET /api/admin/stats/products-by-entreprise
Authorization: Bearer {token_admin}
```

### 8. Modérer les avis (Admin Only)
```bash
GET /api/reviews/admin/reviews?product_id=prod_123
Authorization: Bearer {token_admin}
```

### 9. Voir les produits populaires (Admin Only)
```bash
GET /api/favorites/admin/stats/popular-products?limit=10
Authorization: Bearer {token_admin}
```

---

## 🔐 Codes d'Erreur

### 401 Unauthorized
```json
{
  "detail": "Not authenticated"
}
```

### 403 Forbidden
```json
{
  "detail": "Vous n'avez pas le droit de modifier ce produit"
}
```

### 404 Not Found
```json
{
  "detail": "Produit non trouvé"
}
```

### 400 Bad Request
```json
{
  "detail": "Ce produit est déjà dans vos favoris"
}
```

---

## 📊 Matrice d'Accès Résumée

| Endpoint | Public | User | Enterprise | Admin |
|----------|--------|------|------------|-------|
| GET /api/categories | ✅ | ✅ | ✅ | ✅ |
| GET /api/products | ✅ | ✅ | ✅ | ✅ |
| POST /api/reviews | ❌ | ✅ | ✅ | ✅ |
| POST /api/favorites | ❌ | ✅ | ✅ | ✅ |
| GET /api/favorites/user/me | ❌ | ✅ | ✅ | ✅ |
| POST /api/entreprise/products | ❌ | ❌ | ✅ | ❌ |
| GET /api/entreprise/* | ❌ | ❌ | ✅ | ❌ |
| POST /api/admin/categories | ❌ | ❌ | ❌ | ✅ |
| POST /api/admin/products | ❌ | ❌ | ❌ | ✅ |
| DELETE /api/admin/* | ❌ | ❌ | ❌ | ✅ |

---

## 🚀 Authentification JWT

### 1. Obtenir un token (depuis api_gateway)
```bash
POST http://localhost:8000/api/users/token
Content-Type: application/json

{
  "username": "utilisateur@example.com",
  "password": "password123"
}
```

### 2. Utiliser le token
```bash
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Headers obligatoires
```bash
Authorization: Bearer {token}
Content-Type: application/json
```

---

## ⚠️ Notes Importantes

1. **Entreprises:** L'`id_entreprise` est automatiquement assigné lors de la création d'un produit
2. **Avis:** Un utilisateur peut modifier/supprimer son avis, admin peut supprimer tous les avis
3. **Favoris:** Un utilisateur ne peut ajouter le même produit qu'une fois
4. **Produits Admin:** Les administrateurs peuvent créer des produits pour n'importe quelle entreprise
5. **Stats:** Les statistiques sont spécifiques au contexte (utilisateur pour ses favoris, admin pour global, etc.)

---

## 🔗 Routes Disponibles Complètes

### Utilisateurs (Public/Authentifiés)
- `GET /api/categories` - Lister catégories
- `GET /api/products` - Lister produits
- `GET /api/products/{id}` - Détails produit
- `GET /api/products/category/{id}` - Par catégorie
- `GET /api/products/search/{query}` - Recherche

### Reviews
- `POST /api/reviews/products/{id}/reviews` - Créer avis
- `GET /api/reviews/products/{id}/reviews` - Lister avis
- `PUT /api/reviews/reviews/{id}` - Modifier avis
- `DELETE /api/reviews/reviews/{id}` - Supprimer avis
- `GET /api/reviews/admin/reviews` - Admin modération

### Favorites
- `POST /api/favorites/{id}` - Ajouter favori
- `DELETE /api/favorites/{id}` - Retirer favori
- `GET /api/favorites/user/me` - Mes favoris
- `GET /api/favorites/{id}/is-favorite` - Vérification
- `GET /api/favorites/admin/stats/popular-products` - Admin stats
- `GET /api/favorites/admin/stats/user-favorites` - Admin stats
- `GET /api/favorites/entreprise/my-product-favoriters` - Entreprise stats

### Entreprise
- `POST /api/entreprise/products` - Créer produit
- `GET /api/entreprise/products` - Lister produits
- `GET /api/entreprise/products/{id}` - Détails produit
- `PUT /api/entreprise/products/{id}` - Modifier produit
- `DELETE /api/entreprise/products/{id}` - Supprimer produit
- `PUT /api/entreprise/products/{id}/stock` - Mettre à jour stock
- `GET /api/entreprise/stats/overview` - Stats globales
- `GET /api/entreprise/stats/products-by-category` - Stats catégories

### Admin
- `POST /api/admin/categories` - Créer catégorie
- `GET /api/admin/categories` - Lister catégories
- `PUT /api/admin/categories/{id}` - Modifier catégorie
- `DELETE /api/admin/categories/{id}` - Supprimer catégorie
- `POST /api/admin/products` - Créer produit
 - `POST /api/admin/products` - **DÉPRÉCIÉ** (renvoie 403 ; utilisez `/api/entreprise/products` en tant qu'entreprise)
- `GET /api/admin/products` - Lister produits
- `GET /api/admin/products/{id}` - Détails produit
- `PUT /api/admin/products/{id}` - Modifier produit
- `DELETE /api/admin/products/{id}` - Supprimer produit
- `PATCH /api/admin/products/{id}/stock` - Mettre à jour stock
- `GET /api/admin/stats/overview` - Stats globales
- `GET /api/admin/stats/products-by-entreprise` - Stats par entreprise
