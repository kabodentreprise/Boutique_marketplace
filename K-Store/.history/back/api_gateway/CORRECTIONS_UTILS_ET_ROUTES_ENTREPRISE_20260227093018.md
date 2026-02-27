# Corrections et Améliorations - Utils.py et Routes d'Entreprise

## 📋 Résumé des modifications

Ce document détaille les corrections apportées pour implémenter correctement les fonctions d'entreprise dans `utils.py` et les endpoints correspondants dans `user_route.py`.

---

## 1. Corrections dans `utils.py`

### 1.1 Import de modèle Entreprise
**Avant :**
```python
from models import Utilisateur, PasswordResetToken, PolitiqueUtilisation, AcceptationPolitique
```

**Après :**
```python
from models import Utilisateur, PasswordResetToken, PolitiqueUtilisation, AcceptationPolitique, Entreprise
```

**Raison :** Nécessaire pour accéder au modèle `Entreprise` dans les nouvelles fonctions.

---

### 1.2 Fonction `create_user()` améliorée

**Modification :** Ajout du paramètre `is_entreprise`

```python
def create_user(
    db: Session,
    user: UtilisateurCreate,
    is_admin: bool = False,
    is_super_admin: bool = False,
    is_livreur: bool = False,
    is_entreprise: bool = False,  # ← NOUVEAU
    is_active: bool = True,
    is_user: bool = True
) -> Optional[Utilisateur]:
```

**Utilisation :**
```python
db_user = Utilisateur(
    # ... autres champs ...
    is_entreprise=is_entreprise,  # ← AJOUTÉ
    # ...
)
```

**Raison :** 
- Permet de créer des utilisateurs réguliers (is_entreprise=False)
- Prépare l'infrastructure pour les utilisateurs entreprise
- Défaut à False pour les nouveaux utilisateurs

---

### 1.3 Nouvelles fonctions d'entreprise

#### `create_entreprise()`
```python
def create_entreprise(db: Session, user_id: str, entreprise_data: Dict[str, Any]) -> Optional[object]:
    """
    Crée une nouvelle entreprise pour un utilisateur.
    
    Conditions :
    - L'utilisateur doit exister
    - L'utilisateur ne doit pas avoir d'entreprise (is_entreprise == False)
    
    Après création, la propriété is_entreprise de l'utilisateur passe à True.
    """
```

**Fonctionnalités :**
- ✅ Vérifie l'existence de l'utilisateur
- ✅ Empêche la création si l'utilisateur a déjà une entreprise
- ✅ Crée l'entreprise avec tous les champs fournis
- ✅ Met à jour `user.is_entreprise = True`
- ✅ Gère les erreurs d'intégrité BD

**Exemple d'utilisation :**
```python
entreprise_data = {
    "nom_entreprise": "K-Store",
    "description_entreprise": "Boutique en ligne",
    "contact_entreprise": "contact@kstore.com",
    # ... autres champs ...
}
new_entreprise = create_entreprise(db, user_id, entreprise_data)
```

---

#### `get_user_entreprise()`
```python
def get_user_entreprise(db: Session, user_id: str) -> Optional[object]:
    """Récupère l'entreprise associée à un utilisateur."""
```

**Fonctionnalités :**
- ✅ Récupère l'entreprise d'un utilisateur
- ✅ Retourne None si pas d'entreprise

**Exemple :**
```python
entreprise = get_user_entreprise(db, user_id)
```

---

#### `update_entreprise()`
```python
def update_entreprise(db: Session, user_id: str, update_data: Dict[str, Any]) -> Optional[object]:
    """
    Met à jour les informations d'une entreprise.
    Vérifie que l'utilisateur possède bien cette entreprise.
    """
```

**Fonctionnalités :**
- ✅ Vérifie l'existence de l'entreprise
- ✅ Met à jour les champs fournis (sauf les immuables)
- ✅ Met à jour automatiquement `date_modif_entreprise`
- ✅ Retourne None si l'entreprise n'existe pas

**Exemple :**
```python
update_data = {"nom_entreprise": "K-Store SARL"}
entreprise = update_entreprise(db, user_id, update_data)
```

---

#### `delete_entreprise()`
```python
def delete_entreprise(db: Session, user_id: str) -> bool:
    """
    Supprime l'entreprise d'un utilisateur.
    Vérifie que l'utilisateur possède bien cette entreprise.
    Met à jour is_entreprise à False après suppression.
    """
```

**Fonctionnalités :**
- ✅ Supprime l'entreprise
- ✅ Met à jour `user.is_entreprise = False`
- ✅ Gère les erreurs
- ✅ Retourne un booléen (succès/échec)

**Exemple :**
```python
success = delete_entreprise(db, user_id)
```

---

## 2. Modifications dans `user_route.py`

### 2.1 Imports enrichis

**Avant :**
```python
from schemas import (UtilisateurCreate, UtilisateurOut, Token, UtilisateurUpdate)
from utils import (authenticate_user, create_user, get_user_by_email, update_user_details)
```

**Après :**
```python
from schemas_boutique import (EntrepriseCreate, EntrepriseRead, EntrepriseUpdate)
from utils import (
    authenticate_user, 
    create_user, 
    get_user_by_email, 
    update_user_details,
    create_entreprise,      # ← NOUVEAU
    get_user_entreprise,    # ← NOUVEAU
    update_entreprise,      # ← NOUVEAU
    delete_entreprise       # ← NOUVEAU
)
```

---

### 2.2 Nouveaux endpoints d'entreprise

#### `POST /api/users/entreprise/create`
```python
@router.post("/entreprise/create", response_model=EntrepriseRead)
async def create_user_entreprise(
    entreprise_data: EntrepriseCreate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """
    Créer une nouvelle entreprise pour l'utilisateur connecté.
    Conditions :
    - L'utilisateur ne peut avoir qu'une seule entreprise
    - L'utilisateur doit être authentifié
    """
```

**Protection :** ✅ `get_current_active_user` (obligatoire)
**Réponse :** EntrepriseRead avec tous les détails
**Erreurs :** 
- 400 : Utilisateur a déjà une entreprise
- 500 : Erreur lors de la création

---

#### `GET /api/users/entreprise/my-entreprise`
```python
@router.get("/entreprise/my-entreprise", response_model=Optional[EntrepriseRead])
async def get_current_user_entreprise(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """Récupérer l'entreprise de l'utilisateur connecté."""
```

**Protection :** ✅ `get_current_active_user` (obligatoire)
**Réponse :** EntrepriseRead ou 404 Not Found
**Cas :** Si l'utilisateur n'a pas d'entreprise

---

#### `PUT /api/users/entreprise/my-entreprise`
```python
@router.put("/entreprise/my-entreprise", response_model=EntrepriseRead)
async def update_current_user_entreprise(
    entreprise_update: EntrepriseUpdate,
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """Mettre à jour l'entreprise de l'utilisateur connecté."""
```

**Protection :** ✅ `get_current_active_user` (obligatoire)
**Réponse :** EntrepriseRead avec les modifications
**Seuls les champs fournis sont mis à jour**

---

#### `DELETE /api/users/entreprise/my-entreprise`
```python
@router.delete("/entreprise/my-entreprise", status_code=status.HTTP_204_NO_CONTENT)
async def delete_current_user_entreprise(
    db: Session = Depends(get_db),
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    """Supprimer l'entreprise de l'utilisateur connecté."""
```

**Protection :** ✅ `get_current_active_user` (obligatoire)
**Réponse :** 204 No Content
**ATTENTION :** Action irréversible

---

## 3. Modifications dans `main.py`

### Avant :
```python
from user_route import router as user_router
from user_boutique_route import router as user_boutique_router  # ← SUPPRIMÉ
from admin_routes import router as admin_router

app.include_router(user_router, prefix="/api", tags=["user"])
app.include_router(user_boutique_router, prefix="/api", tags=["user-entreprise"])  # ← SUPPRIMÉ
app.include_router(admin_router, prefix="/api", tags=["admin"])
```

### Après :
```python
from user_route import router as user_router
from admin_routes import router as admin_router
from super_admin_route import router as super_admin_router

app.include_router(user_router, prefix="/api", tags=["user"])
app.include_router(admin_router, prefix="/api", tags=["admin"])
app.include_router(super_admin_router, prefix="/api/super-admin", tags=["super_admin"])
```

**Raison :** Les endpoints d'entreprise sont maintenant dans `user_route.py` (consolidation)

---

## 4. Fichier supprimé

### ⛔ `user_boutique_route.py`
**Statut :** SUPPRIMÉ
**Raison :** Les endpoints ont été consolidés dans `user_route.py` pour suivre le pattern `fonction utils.py → endpoint route.py`

---

## 5. Validations et sécurité

### ✅ Protection des endpoints
- Tous les endpoints d'entreprise utilisent `get_current_active_user`
- Seul l'utilisateur propriétaire peut gérer son entreprise
- Pas d'accès cross-user (sécurité multi-tenant)

### ✅ Validations en base de données
```python
# Vérification dans create_entreprise
- L'utilisateur existe
- L'utilisateur n'a pas déjà d'entreprise
- Pas de doublon d'entreprise en BD

# Vérification dans update_entreprise
- L'utilisateur existe et possède une entreprise
- Seuls les champs modifiables sont mis à jour

# Vérification dans delete_entreprise
- L'utilisateur et son entreprise existent
- Gestion des erreurs transactionnelles
```

### ✅ Intégrité des données
```python
# Timestamps automatiques
- date_creation_entreprise : Fixé à la création
- date_modif_entreprise : Mis à jour à chaque modification
- date_modif (utilisateur) : Mis à jour lors de modification is_entreprise

# Relations
- 1 entreprise = 1 utilisateur (id_utilisateur unique implicite)
- Suppression d'entreprise → is_entreprise = False automatiquement
- Création d'entreprise → is_entreprise = True automatiquement
```

---

## 6. Architecture respectée

### Pattern établi
```
1. Fonction utilitaire créée dans utils.py
   ↓
2. Endpoint créé dans route.py
   ↓
3. Protection par get_current_user/get_current_active_user
   ↓
4. Utilisation des schemas Pydantic (Create/Read/Update)
```

### Exemple d'utilisation
```python
# utils.py - Logique métier
def create_entreprise(db, user_id, data) -> Entreprise:
    # Validations et logique

# user_route.py - Endpoint
@router.post("/entreprise/create", response_model=EntrepriseRead)
async def create_user_entreprise(
    data: EntrepriseCreate,
    current_user: UtilisateurOut = Depends(get_current_active_user)
):
    # Appel à la fonction utils
    return create_entreprise(db, current_user.id, data.model_dump())
```

---

## 7. Points clés à retenir

| Point | Détail |
|-------|--------|
| **Fonction-first** | Les fonctions utils.py sont créées AVANT les endpoints |
| **Protection** | Tous les endpoints d'entreprise = `get_current_active_user` |
| **One-to-One** | 1 entreprise par utilisateur maximum |
| **Flag** | `is_entreprise` change automatiquement |
| **Immuables** | ID, date_création ne peuvent pas être modifiés |
| **Consolidation** | Les routes d'entreprise sont dans `user_route.py` (pas de fichier séparé) |

---

## 8. Prochaines étapes

1. **Tests unitaires** - Tester chaque fonction utils.py
2. **Tests d'intégration** - Tester les endpoints
3. **Tests de sécurité** - Vérifier les accès multi-user
4. **Documentation Swagger** - Vérifier que tous les endpoints sont documentés
5. **Logging** - Ajouter des logs pour les opérations sensibles

---

## ✅ Récapitulatif des fichiers modifiés

| Fichier | Modifications |
|---------|---------------|
| `utils.py` | ✅ Import Entreprise + is_entreprise parameter + 4 nouvelles fonctions |
| `user_route.py` | ✅ Imports enrichis + 4 nouveaux endpoints d'entreprise |
| `main.py` | ✅ Suppression user_boutique_route + consolidation |
| `user_boutique_route.py` | ⛔ SUPPRIMÉ (endpoints migrés dans user_route.py) |

---

**Date de mise à jour :** 2024
**Version :** 2.0 (Architecture function-first)
**Status :** ✅ COMPLET ET PRÊT À TESTER
