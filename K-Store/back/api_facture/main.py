from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from user_route import router as user_router
from admin_route import router as admin_router

app = FastAPI(
    title="Microservice de Facturation",
    description="API pour la génération et le téléchargement de factures et reçus PDF",
    version="1.0.0"
)

# Configuration CORS (à adapter selon tes besoins)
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
    return {"message": "Bienvenue sur le microservice Commandes et Paiements"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8003, reload=True)
