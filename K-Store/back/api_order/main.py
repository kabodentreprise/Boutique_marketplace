from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from user_route import router as user_router
from admin_route import router as admin_router
from livreur_route import router as livreur_router
from entreprise_route import router as entreprise_router

app = FastAPI(
    title="Microservice Commandes et Paiements",
    description="API pour la gestion des commandes et des paiements",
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

# Exception Handler pour 422
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print(f"DEBUG: Validation Error pour {request.url}: {exc.errors()}")
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors(), "body": exc.body},
    )

# Inclusion des routes
app.include_router(user_router, prefix="/api", tags=["user"])
app.include_router(admin_router, prefix="/api/admin", tags=["admin"])
app.include_router(livreur_router, prefix="/api/livreur", tags=["livreur"])
app.include_router(entreprise_router, prefix="/api/entreprise", tags=["entreprise"])

@app.get("/")
def root():
    return {"message": "Bienvenue sur le microservice Commandes et Paiements"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8007, reload=True)
