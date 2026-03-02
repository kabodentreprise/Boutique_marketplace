from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from user_route import router as user_router
from admin_route import admin_router
  
import os
from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title="Microservice Panier, Avis et Favoris",
    description="API pour la gestion du panier, des avis et des favoris",
    version="2.0.0"  # version mise à jour pour la v2 des modèles
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # À restreindre en production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




# Inclusion des routes
app.include_router(user_router, prefix="/api/user", tags=["user"])
app.include_router(admin_router, prefix="/api/admin", tags=["admin"])

@app.get("/")
def root():
    return {"message": "Bienvenue sur le microservice Panier"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)