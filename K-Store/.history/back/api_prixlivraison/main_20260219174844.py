from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from user_route import router as user_router
from admin_route import router as admin_router

app = FastAPI(
    title="Microservice Commandes et Paiements",
    description="API pour la gestion des PRIX DE LIVRAISON",
    version="1.0.0"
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
# Inclusion des routes
app.include_router(user_router, prefix="/api", tags=["user"])
app.include_router(admin_router, prefix="/api/admin", tags=["admin"])

@app.get("/")
def root():
    return {"message": "Bienvenue sur le microservice Prix de Livraison"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8009, reload=True)
