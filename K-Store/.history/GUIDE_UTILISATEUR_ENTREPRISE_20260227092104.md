📚 GUIDE D'UTILISATION - FLUX UTILISATEUR → ENTREPRISE
=====================================================

## 🎯 SCÉNARIO COMPLET

Un utilisateur régulier devient gestionnaire d'entreprise/boutiquiste.

---

## 1️⃣ ÉTAPE 1: CRÉER UN UTILISATEUR RÉGULIER

### Endpoint:
```
POST /api/users/token
```

### Body (Inscription):
```json
{
  "username": "boutique_owner_01",
  "email": "owner@boutique.com",
  "password": "SecurePassword123",
  "nom": "Dupont",
  "prenoms": "Jean",
  "telephone": "+22378123456",
  "delivery_address": "123 Rue de la Paix, Cotonou",
  "is_entreprise": false,
  "is_user": true,
  "is_admin": false,
  "is_super_admin": false,
  "is_livreur": false
}
```

### Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "a1b2c3d4e5f6",
    "username": "boutique_owner_01",
    "email": "owner@boutique.com",
    "is_entreprise": false,
    "is_user": true,
    "is_admin": false,
    "is_super_admin": false,
    "is_livreur": false,
    "nom": "Dupont",
    "prenoms": "Jean",
    "telephone": "+22378123456",
    "delivery_address": "123 Rue de la Paix, Cotonou"
  }
}
```

**Sauvegarder le token**: `access_token` pour les requêtes suivantes

---

## 2️⃣ ÉTAPE 2: CRÉER UNE ENTREPRISE

### Endpoint:
```
POST /api/users/entreprise/create
```

### Headers:
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Body:
```json
{
  "nom": "Boutique Générale Dupont",
  "description": "Boutique générale proposant articles ménagers et alimentation",
  "statut_juridique": "Entreprise Individuelle",
  "adresse": "123 Rue de la Paix, Cotonou, Bénin",
  "telephone": "+22378123456",
  "email": "boutique@dupont.com",
  "numero_ifu": "2023450125",
  "numero_rccm": "CO/BEN/2024/AB123456",
  "nom_responsable_entreprise": "Dupont",
  "prenoms_responsable_entreprise": "Jean-Claude",
  "telephone_responsable_entreprise": "+22378123456",
  "site_web": "https://boutiquedupont.com",
  "logo": null
}
```

### Response:
```json
{
  "id": "ent123456",
  "nom": "Boutique Générale Dupont",
  "description": "Boutique générale proposant articles ménagers et alimentation",
  "statut_juridique": "Entreprise Individuelle",
  "adresse": "123 Rue de la Paix, Cotonou, Bénin",
  "telephone": "+22378123456",
  "email": "boutique@dupont.com",
  "numero_ifu": "2023450125",
  "numero_rccm": "CO/BEN/2024/AB123456",
  "nom_responsable_entreprise": "Dupont",
  "prenoms_responsable_entreprise": "Jean-Claude",
  "telephone_responsable_entreprise": "+22378123456",
  "site_web": "https://boutiquedupont.com",
  "id_utilisateur": "a1b2c3d4e5f6",
  "date_creation": "2026-02-27T10:30:45Z",
  "updated_at": "2026-02-27T10:30:45Z"
}
```

**Note**: L'utilisateur `is_entreprise` passe automatiquement à `true`

---

## 3️⃣ ÉTAPE 3: UPLOADER LE LOGO DE L'ENTREPRISE

### Endpoint:
```
POST /api/users/entreprise/my-entreprise/logo
```

### Headers:
```
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

### Body (form-data):
```
logo: <image_file.png>
```

### Response:
```json
{
  "message": "Logo uploadé avec succès",
  "entreprise": {
    "id": "ent123456",
    "nom": "Boutique Générale Dupont",
    "logo": "<binary_data>",
    ...
  }
}
```

---

## 4️⃣ ÉTAPE 4: RÉCUPÉRER LES INFOS DE SON ENTREPRISE

### Endpoint:
```
GET /api/users/entreprise/my-entreprise
```

### Headers:
```
Authorization: Bearer <access_token>
```

### Response:
```json
{
  "id": "ent123456",
  "nom": "Boutique Générale Dupont",
  "description": "Boutique générale proposant articles ménagers et alimentation",
  "statut_juridique": "Entreprise Individuelle",
  "adresse": "123 Rue de la Paix, Cotonou, Bénin",
  "telephone": "+22378123456",
  "email": "boutique@dupont.com",
  "numero_ifu": "2023450125",
  "numero_rccm": "CO/BEN/2024/AB123456",
  "nom_responsable_entreprise": "Dupont",
  "prenoms_responsable_entreprise": "Jean-Claude",
  "telephone_responsable_entreprise": "+22378123456",
  "site_web": "https://boutiquedupont.com",
  "id_utilisateur": "a1b2c3d4e5f6",
  "date_creation": "2026-02-27T10:30:45Z",
  "updated_at": "2026-02-27T10:30:45Z"
}
```

---

## 5️⃣ ÉTAPE 5: METTRE À JOUR L'ENTREPRISE

### Endpoint:
```
PUT /api/users/entreprise/my-entreprise
```

### Headers:
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Body (partiel - seulement les champs à modifier):
```json
{
  "description": "Nouvelle description de la boutique",
  "telephone": "+22378654321",
  "email": "newemail@dupont.com",
  "site_web": "https://www.newsite.com"
}
```

### Response:
```json
{
  "id": "ent123456",
  "nom": "Boutique Générale Dupont",
  "description": "Nouvelle description de la boutique",
  "statut_juridique": "Entreprise Individuelle",
  "adresse": "123 Rue de la Paix, Cotonou, Bénin",
  "telephone": "+22378654321",
  "email": "newemail@dupont.com",
  "numero_ifu": "2023450125",
  "numero_rccm": "CO/BEN/2024/AB123456",
  "nom_responsable_entreprise": "Dupont",
  "prenoms_responsable_entreprise": "Jean-Claude",
  "telephone_responsable_entreprise": "+22378123456",
  "site_web": "https://www.newsite.com",
  "id_utilisateur": "a1b2c3d4e5f6",
  "date_creation": "2026-02-27T10:30:45Z",
  "updated_at": "2026-02-27T12:45:30Z"
}
```

---

## 6️⃣ ÉTAPE 6: SUPPRIMER L'ENTREPRISE (IRRÉVERSIBLE)

### Endpoint:
```
DELETE /api/users/entreprise/my-entreprise
```

### Headers:
```
Authorization: Bearer <access_token>
```

### Response:
```
HTTP 204 No Content
```

**Effet**:
- Entreprise supprimée
- `is_entreprise` revient à `false`
- Tous les produits, commandes associées supprimés (cascade)

---

## 🔄 FLUX COMPLET EN POSTMAN

### 1. Créer un utilisateur
```
POST http://localhost:8006/api/users/token
Body: (json) - données utilisateur
```

### 2. Créer une entreprise
```
POST http://localhost:8006/api/users/entreprise/create
Header: Authorization: Bearer <token>
Body: (json) - données entreprise
```

### 3. Uploader logo
```
POST http://localhost:8006/api/users/entreprise/my-entreprise/logo
Header: Authorization: Bearer <token>
Body: (form-data) - logo file
```

### 4. Récupérer entreprise
```
GET http://localhost:8006/api/users/entreprise/my-entreprise
Header: Authorization: Bearer <token>
```

### 5. Modifier entreprise
```
PUT http://localhost:8006/api/users/entreprise/my-entreprise
Header: Authorization: Bearer <token>
Body: (json) - modifications
```

### 6. Supprimer entreprise
```
DELETE http://localhost:8006/api/users/entreprise/my-entreprise
Header: Authorization: Bearer <token>
```

---

## ⚠️ GESTION DES ERREURS

### Erreur 1: Entreprise déjà existante
```json
{
  "detail": "Vous avez déjà une entreprise. Veuillez utiliser la route de mise à jour."
}
```
**Status**: 400 Bad Request

### Erreur 2: Pas d'entreprise
```json
{
  "detail": "Vous n'avez pas encore d'entreprise"
}
```
**Status**: 404 Not Found

### Erreur 3: Token manquant/invalide
```json
{
  "detail": "Not authenticated"
}
```
**Status**: 401 Unauthorized

### Erreur 4: Téléphone invalide
```json
{
  "detail": "Numéro de téléphone invalide (7 à 20 chiffres, avec ou sans '+')."
}
```
**Status**: 422 Unprocessable Entity

---

## 🛡️ SÉCURITÉ

✅ Toutes les routes entreprise nécessitent une authentification
✅ Un utilisateur ne peut accéder qu'à sa propre entreprise
✅ Validation stricte des données (Pydantic)
✅ Gestion des erreurs appropriée

---

## 📱 VUE D'ENSEMBLE POUR LE FRONTEND

Après ces étapes, l'utilisateur a:
- ✅ Un compte utilisateur
- ✅ Une entreprise/boutique
- ✅ Un logo d'entreprise
- ✅ `is_entreprise = true`

Prêt pour:
- Ajouter des produits
- Créer des catégories
- Accepter des commandes
- Gérer son portefeuille

---

**Besoin d'aide pour implémenter les routes Produits ou Admin ?**
