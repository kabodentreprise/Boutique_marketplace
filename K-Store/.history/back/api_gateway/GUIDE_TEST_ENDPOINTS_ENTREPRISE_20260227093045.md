# Guide de Test - Endpoints d'Entreprise

## 📝 Vue d'ensemble

Ce guide fournit les cas de test pour valider les modifications apportées aux endpoints d'entreprise et aux fonctions `utils.py`.

---

## 🧪 Tests à effectuer

### 1. Tests unitaires pour `utils.py`

#### 1.1 Test `create_user()` avec `is_entreprise`
```python
# Test : Création d'utilisateur régulier (is_entreprise=False)
def test_create_user_regular():
    user_data = UtilisateurCreate(
        username="john_doe",
        email="john@example.com",
        password="SecurePassword123!",
        prenoms="John",
        nom="Doe",
        telephone="+33123456789",
        delivery_address="123 Rue de Paris"
    )
    
    user = create_user(db, user=user_data, is_entreprise=False)
    
    assert user is not None
    assert user.is_entreprise == False  # ✅ VÉRIFIER
    assert user.is_user == True
    assert user.is_admin == False

# Test : Création d'utilisateur entreprise (is_entreprise=True)
def test_create_user_entreprise():
    user_data = UtilisateurCreate(...)
    
    user = create_user(db, user=user_data, is_entreprise=True)
    
    assert user.is_entreprise == True  # ✅ VÉRIFIER
```

---

#### 1.2 Test `create_entreprise()`
```python
# Test : Création réussie d'entreprise
def test_create_entreprise_success():
    # Créer un utilisateur d'abord
    user = create_user(db, user_data, is_entreprise=False)
    
    entreprise_data = {
        "nom_entreprise": "K-Store SARL",
        "description_entreprise": "Boutique en ligne",
        "contact_entreprise": "contact@kstore.com",
        "telephone_entreprise": "+33123456789",
        "email_entreprise": "contact@kstore.com",
        "lieu": "Cotonou, Bénin"
    }
    
    entreprise = create_entreprise(db, user.id, entreprise_data)
    
    assert entreprise is not None
    assert entreprise.id_utilisateur == user.id
    assert entreprise.nom_entreprise == "K-Store SARL"
    
    # Vérifier que is_entreprise a été mis à jour
    user = get_user_by_id(db, user.id)
    assert user.is_entreprise == True  # ✅ VÉRIFIER

# Test : Erreur - Créer deux entreprises pour le même utilisateur
def test_create_entreprise_duplicate_error():
    user = create_user(db, user_data, is_entreprise=False)
    
    # Première création OK
    create_entreprise(db, user.id, entreprise_data_1)
    
    # Deuxième création DOIT échouer
    with pytest.raises(ValueError, match="Cet utilisateur possède déjà une entreprise"):
        create_entreprise(db, user.id, entreprise_data_2)

# Test : Erreur - Utilisateur n'existe pas
def test_create_entreprise_user_not_found():
    with pytest.raises(AttributeError) or returns None:
        create_entreprise(db, "non_existent_id", entreprise_data)
```

---

#### 1.3 Test `get_user_entreprise()`
```python
# Test : Récupérer une entreprise existante
def test_get_user_entreprise_found():
    user = create_user(db, user_data, is_entreprise=False)
    entreprise_created = create_entreprise(db, user.id, entreprise_data)
    
    entreprise = get_user_entreprise(db, user.id)
    
    assert entreprise is not None
    assert entreprise.id == entreprise_created.id

# Test : Utilisateur sans entreprise
def test_get_user_entreprise_not_found():
    user = create_user(db, user_data, is_entreprise=False)
    
    entreprise = get_user_entreprise(db, user.id)
    
    assert entreprise is None
```

---

#### 1.4 Test `update_entreprise()`
```python
# Test : Mise à jour réussie
def test_update_entreprise_success():
    user = create_user(db, user_data, is_entreprise=False)
    create_entreprise(db, user.id, entreprise_data)
    
    update_data = {
        "nom_entreprise": "K-Store PLUS",
        "description_entreprise": "Boutique en ligne premium"
    }
    
    updated = update_entreprise(db, user.id, update_data)
    
    assert updated.nom_entreprise == "K-Store PLUS"
    assert updated.description_entreprise == "Boutique en ligne premium"
    assert updated.date_modif_entreprise is not None

# Test : Utilisateur sans entreprise
def test_update_entreprise_not_found():
    user = create_user(db, user_data, is_entreprise=False)
    
    updated = update_entreprise(db, user.id, {"nom_entreprise": "Test"})
    
    assert updated is None
```

---

#### 1.5 Test `delete_entreprise()`
```python
# Test : Suppression réussie
def test_delete_entreprise_success():
    user = create_user(db, user_data, is_entreprise=False)
    create_entreprise(db, user.id, entreprise_data)
    
    success = delete_entreprise(db, user.id)
    
    assert success == True
    
    # Vérifier que l'entreprise est supprimée
    entreprise = get_user_entreprise(db, user.id)
    assert entreprise is None
    
    # Vérifier que is_entreprise a été mis à jour
    user = get_user_by_id(db, user.id)
    assert user.is_entreprise == False

# Test : Utilisateur sans entreprise
def test_delete_entreprise_not_found():
    user = create_user(db, user_data, is_entreprise=False)
    
    success = delete_entreprise(db, user.id)
    
    assert success == False
```

---

### 2. Tests d'intégration pour les endpoints

#### 2.1 Test `POST /api/users/entreprise/create`
```bash
# Scénario 1 : Création réussie
POST /api/users/entreprise/create
Authorization: Bearer <token_utilisateur>
Content-Type: application/json

{
    "nom_entreprise": "K-Store",
    "description_entreprise": "Boutique en ligne",
    "contact_entreprise": "contact@kstore.com",
    "telephone_entreprise": "+33123456789",
    "email_entreprise": "contact@kstore.com",
    "lieu": "Cotonou"
}

# Réponse attendue : 200 OK
{
    "id": "...",
    "id_utilisateur": "...",
    "nom_entreprise": "K-Store",
    "description_entreprise": "Boutique en ligne",
    ...
}

# Scénario 2 : Déjà une entreprise
# → Erreur 400 Bad Request
{
    "detail": "Cet utilisateur possède déjà une entreprise."
}

# Scénario 3 : Non authentifié
# → Erreur 401 Unauthorized
```

---

#### 2.2 Test `GET /api/users/entreprise/my-entreprise`
```bash
# Scénario 1 : Entreprise existante
GET /api/users/entreprise/my-entreprise
Authorization: Bearer <token_utilisateur>

# Réponse attendue : 200 OK
{
    "id": "...",
    "nom_entreprise": "K-Store",
    ...
}

# Scénario 2 : Pas d'entreprise
# → Erreur 404 Not Found
{
    "detail": "Vous n'avez pas encore créé d'entreprise"
}

# Scénario 3 : Non authentifié
# → Erreur 401 Unauthorized
```

---

#### 2.3 Test `PUT /api/users/entreprise/my-entreprise`
```bash
# Scénario 1 : Mise à jour réussie
PUT /api/users/entreprise/my-entreprise
Authorization: Bearer <token_utilisateur>
Content-Type: application/json

{
    "nom_entreprise": "K-Store PREMIUM",
    "description_entreprise": "Boutique premium"
}

# Réponse attendue : 200 OK
{
    "id": "...",
    "nom_entreprise": "K-Store PREMIUM",
    "description_entreprise": "Boutique premium",
    ...
}

# Scénario 2 : Pas d'entreprise
# → Erreur 404 Not Found
{
    "detail": "Vous n'avez pas encore d'entreprise à mettre à jour"
}
```

---

#### 2.4 Test `DELETE /api/users/entreprise/my-entreprise`
```bash
# Scénario 1 : Suppression réussie
DELETE /api/users/entreprise/my-entreprise
Authorization: Bearer <token_utilisateur>

# Réponse attendue : 204 No Content
(Corps vide)

# Scénario 2 : Pas d'entreprise
# → Erreur 404 Not Found
{
    "detail": "Vous n'avez pas d'entreprise à supprimer"
}

# Vérification : GET /api/users/me
# Le champ is_entreprise doit être False
```

---

## 🔒 Tests de sécurité

### 3.1 Test d'authentification
```bash
# Test 1 : Appel sans token
GET /api/users/entreprise/my-entreprise

# Réponse attendue : 401 Unauthorized
{
    "detail": "Pas de credentials fournis"
}

# Test 2 : Token invalide
GET /api/users/entreprise/my-entreprise
Authorization: Bearer invalid_token_xyz

# Réponse attendue : 401 Unauthorized
{
    "detail": "Token invalide ou expiré"
}

# Test 3 : Token expiré
# (Vérifier que les tokens expirent correctement)
```

---

### 3.2 Test de séparation des données (multi-user)
```python
# Créer 2 utilisateurs et leurs entreprises
user1 = create_user(db, user1_data, is_entreprise=False)
user1_enterprise = create_entreprise(db, user1.id, enterprise1_data)

user2 = create_user(db, user2_data, is_entreprise=False)
user2_enterprise = create_entreprise(db, user2.id, enterprise2_data)

# Test : user1 ne peut pas modifier l'entreprise de user2
# Créer un endpoint GET avec le token de user1, demander user2_enterprise.id
# → Doit être 404 ou 403 (l'utilisateur n'a pas accès)

# Test : Mise à jour croisée impossible
update_data = {"nom_entreprise": "Entreprise user1 hack"}
# Utiliser le token user1 pour modifier user2_enterprise
# → Doit échouer
```

---

## ✅ Check-list de validation

### Avant le déploiement
```
☐ Tous les tests unitaires passent
☐ Tous les tests d'intégration passent
☐ Aucune erreur d'import (Entreprise dans utils.py)
☐ Les endpoints répondent avec les bons codes HTTP
☐ Les validations Pydantic fonctionnent
☐ La protection par get_current_active_user fonctionne
☐ Les timestamps sont correctement gérés
☐ Les flags is_entreprise se mettent à jour automatiquement
☐ La suppression d'entreprise supprime aussi is_entreprise=True
☐ Pas d'accès cross-user (sécurité)
☐ Les erreurs 404/400/401 sont correctement retournées
☐ La documentation Swagger est générée correctement
```

---

## 🚀 Commandes de test avec curl

### Test complet en ligne de commande
```bash
#!/bin/bash

# Variables
BASE_URL="http://localhost:8006/api"
EMAIL="test@example.com"
PASSWORD="SecurePassword123!"

# 1. Créer un utilisateur
echo "1️⃣  Création d'utilisateur..."
REGISTER=$(curl -s -X POST "$BASE_URL/users/" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "'$EMAIL'",
    "password": "'$PASSWORD'",
    "prenoms": "Test",
    "nom": "User",
    "telephone": "+33123456789",
    "delivery_address": "123 Rue Test"
  }')
echo "$REGISTER"

# 2. Login
echo -e "\n2️⃣  Login..."
LOGIN=$(curl -s -X POST "$BASE_URL/users/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=$EMAIL&password=$PASSWORD")
TOKEN=$(echo $LOGIN | jq -r '.access_token')
echo "Token: $TOKEN"

# 3. Créer une entreprise
echo -e "\n3️⃣  Création d'entreprise..."
curl -s -X POST "$BASE_URL/users/entreprise/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nom_entreprise": "K-Store Test",
    "description_entreprise": "Boutique de test",
    "contact_entreprise": "contact@kstore-test.com",
    "telephone_entreprise": "+33987654321",
    "email_entreprise": "contact@kstore-test.com",
    "lieu": "Cotonou"
  }' | jq

# 4. Récupérer l'entreprise
echo -e "\n4️⃣  Récupération de l'entreprise..."
curl -s -X GET "$BASE_URL/users/entreprise/my-entreprise" \
  -H "Authorization: Bearer $TOKEN" | jq

# 5. Mettre à jour l'entreprise
echo -e "\n5️⃣  Mise à jour de l'entreprise..."
curl -s -X PUT "$BASE_URL/users/entreprise/my-entreprise" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nom_entreprise": "K-Store PREMIUM"
  }' | jq

# 6. Vérifier le profil utilisateur
echo -e "\n6️⃣  Vérification du profil (is_entreprise doit être true)..."
curl -s -X GET "$BASE_URL/users/me" \
  -H "Authorization: Bearer $TOKEN" | jq '.is_entreprise'

# 7. Supprimer l'entreprise
echo -e "\n7️⃣  Suppression de l'entreprise..."
curl -s -X DELETE "$BASE_URL/users/entreprise/my-entreprise" \
  -H "Authorization: Bearer $TOKEN" \
  -w "\nStatus Code: %{http_code}\n"

# 8. Vérifier que is_entreprise est revenu à false
echo -e "\n8️⃣  Vérification du profil (is_entreprise doit être false)..."
curl -s -X GET "$BASE_URL/users/me" \
  -H "Authorization: Bearer $TOKEN" | jq '.is_entreprise'
```

---

## 📊 Résumé des cas de test

| Fonction | Cas 1 | Cas 2 | Cas 3 |
|----------|-------|-------|-------|
| `create_user()` | ✅ Création simple | ✅ is_entreprise=False | ✅ Tous les champs |
| `create_entreprise()` | ✅ Création OK | ❌ Doublon | ❌ Utilisateur inexistant |
| `get_user_entreprise()` | ✅ Entreprise trouvée | ❌ Pas d'entreprise | ❌ Utilisateur inexistant |
| `update_entreprise()` | ✅ Mise à jour OK | ❌ Pas d'entreprise | ✅ Champs partiels |
| `delete_entreprise()` | ✅ Suppression OK | ❌ Pas d'entreprise | ✅ is_entreprise=False |

---

**Date :** 2024
**Version :** 2.0
**Status :** 🔄 À exécuter après déploiement du code
