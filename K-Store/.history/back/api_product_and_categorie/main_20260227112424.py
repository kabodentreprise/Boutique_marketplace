from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from admin_route import admin_router
from user_route import router as user_router
from entreprise_route import entreprise_router
from reviews_route import reviews_router
from favorites_route import favorites_router
import os

app = FastAPI(
    title="API Produits et Catégories",
    description="Microservice pour la gestion des produits et catégories",
    version="1.0.0"
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ SERVIR LES FICHIERS STATIQUES - CORRECTION IMPORTANTE
app.mount("/static_images_products", StaticFiles(directory="static_images_products"), name="static_images_products")

# Inclure les routes
app.include_router(user_router, prefix="/api", tags=["Utilisateurs"])
app.include_router(admin_router, prefix="/api/admin", tags=["Administration"])
app.include_router(entreprise_router, prefix="/api", tags=["Entreprise"])
app.include_router(reviews_router, prefix="/api", tags=["Avis"])
app.include_router(favorites_router, prefix="/api", tags=["Favoris"])

@app.get("/")
def root():
    return {"message": "API Produits et Catégories - Microservice actif"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "produits-categories"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8010, reload=True)