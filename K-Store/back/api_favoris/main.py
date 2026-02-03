from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from user_route import router as user_router
from admin_route import router as admin_router
from super_admin_route import router as super_admin_router  

import os
from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title="Microservice Favoris et Analytiques",
    description="API pour la gestion des favoris et les statistiques de popularité",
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

static_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'static'))
app.mount("/static", StaticFiles(directory=static_dir), name="static")

# Inclusion des routes
app.include_router(user_router, prefix="/api", tags=["user"])
app.include_router(admin_router, prefix="/api", tags=["admin"])
app.include_router(super_admin_router, prefix="/api/super-admin", tags=["super_admin"])

@app.get("/")
def root():
    return {"message": "Bienvenue sur le microservice Favoris"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "cart_reviews_favorites"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8004, reload=True)