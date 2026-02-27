#!/bin/bash

# 🚀 QUICK TEST SCRIPT - api_product_and_categorie
# Utilisation: ./test_api.sh
# Testé sur: Linux/Mac (adapter pour Windows)

set -e

# Configuration
API_URL="http://localhost:8010"
ADMIN_TOKEN="YOUR_ADMIN_TOKEN_HERE"
USER_TOKEN="YOUR_USER_TOKEN_HERE"
ENTREPRISE_TOKEN="YOUR_ENTREPRISE_TOKEN_HERE"

echo "🧪 Testing api_product_and_categorie..."
echo "═══════════════════════════════════════════"

# ═══════════════════════════════════════════════════════════════
# 1️⃣ TESTS PUBLICS (Sans authentification)
# ═══════════════════════════════════════════════════════════════

echo ""
echo "🟦 1. TESTS PUBLICS (No Auth)"
echo "───────────────────────────────"

echo "✓ GET /api/categories"
curl -s -X GET "$API_URL/api/categories" | jq '.' > /dev/null && echo "  ✅ OK" || echo "  ❌ FAILED"

echo "✓ GET /api/products"
curl -s -X GET "$API_URL/api/products" | jq '.' > /dev/null && echo "  ✅ OK" || echo "  ❌ FAILED"

# ═══════════════════════════════════════════════════════════════
# 2️⃣ TESTS UTILISATEUR (Auth user)
# ═══════════════════════════════════════════════════════════════

echo ""
echo "🟦 2. TESTS UTILISATEUR (Auth)"
echo "───────────────────────────────"

if [ -z "$USER_TOKEN" ] || [ "$USER_TOKEN" == "YOUR_USER_TOKEN_HERE" ]; then
    echo "⚠️  USER_TOKEN not configured. Skipping user tests."
    echo "   Configure: ADMIN_TOKEN, USER_TOKEN, ENTREPRISE_TOKEN"
else
    echo "✓ POST /api/reviews/products/{id}/reviews"
    PRODUCT_ID="prod_123"  # À remplacer par un vrai ID
    curl -s -X POST "$API_URL/api/reviews/products/$PRODUCT_ID/reviews" \
        -H "Authorization: Bearer $USER_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{"rating": 5, "comment": "Great product!"}' | jq '.' > /dev/null && echo "  ✅ OK" || echo "  ⚠️  NEED VALID TOKEN"
fi

# ═══════════════════════════════════════════════════════════════
# 3️⃣ TESTS ENTREPRISE (Auth entreprise)
# ═══════════════════════════════════════════════════════════════

echo ""
echo "🟩 3. TESTS ENTREPRISE (Auth)"
echo "───────────────────────────────"

if [ -z "$ENTREPRISE_TOKEN" ] || [ "$ENTREPRISE_TOKEN" == "YOUR_ENTREPRISE_TOKEN_HERE" ]; then
    echo "⚠️  ENTREPRISE_TOKEN not configured. Skipping entreprise tests."
else
    echo "✓ GET /api/entreprise/products"
    curl -s -X GET "$API_URL/api/entreprise/products" \
        -H "Authorization: Bearer $ENTREPRISE_TOKEN" | jq '.' > /dev/null && echo "  ✅ OK" || echo "  ❌ FAILED"
fi

# ═══════════════════════════════════════════════════════════════
# 4️⃣ TESTS ADMIN (Auth admin)
# ═══════════════════════════════════════════════════════════════

echo ""
echo "🔴 4. TESTS ADMIN (Auth)"
echo "───────────────────────────────"

if [ -z "$ADMIN_TOKEN" ] || [ "$ADMIN_TOKEN" == "YOUR_ADMIN_TOKEN_HERE" ]; then
    echo "⚠️  ADMIN_TOKEN not configured. Skipping admin tests."
else
    echo "✓ GET /api/admin/categories"
    curl -s -X GET "$API_URL/api/admin/categories" \
        -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.' > /dev/null && echo "  ✅ OK" || echo "  ❌ FAILED"
    
    echo "✓ GET /api/admin/stats/overview"
    curl -s -X GET "$API_URL/api/admin/stats/overview" \
        -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.' > /dev/null && echo "  ✅ OK" || echo "  ❌ FAILED"
fi

# ═══════════════════════════════════════════════════════════════
# RÉSULTATS
# ═══════════════════════════════════════════════════════════════

echo ""
echo "═══════════════════════════════════════════"
echo "✨ Tests complétés!"
echo ""
echo "📌 NOTES:"
echo "   1. Remplacez les tokens par les vrais"
echo "   2. Remplacez les IDs par des vrais IDs"
echo "   3. Assurez-vous que le serveur est démarré"
echo ""
echo "🚀 Pour démarrer le serveur:"
echo "   cd /home/otcbot/Téléchargements/K-Store/K-Store/back/api_product_and_categorie"
echo "   uvicorn main:app --reload --port 8010"
echo ""
echo "📚 Documentation:"
echo "   - API_USAGE_EXAMPLES.md (50+ exemples)"
echo "   - ARCHITECTURE.md (structure complète)"
echo "   - VALIDATION_CHECKLIST.md (points de test)"
echo "═══════════════════════════════════════════"
