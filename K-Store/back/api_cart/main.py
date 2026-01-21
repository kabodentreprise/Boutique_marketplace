from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from user_route import router as user_router
  

import os
from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title="Microservice Panier, Avis et Favoris",
    description="API pour la gestion du panier, des avis et des favoris",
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
app.include_router(user_router, prefix="/api/user", tags=["user"])


@app.get("/")
def root():
    return {"message": "Bienvenue sur le microservice Panier"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)