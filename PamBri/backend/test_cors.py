from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 1. Créer une application FastAPI simple
app = FastAPI()

# 2. Ajouter le middleware CORS (exactement comme dans main.py)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Autorise tout
    allow_credentials=True,
    allow_methods=["*"], # Autorise toutes les méthodes
    allow_headers=["*"], # Autorise tous les en-têtes
)

# 3. Créer une route de test
@app.get("/")
def read_root():
    print("--- La requête a atteint la route de test ! ---")
    return {"message": "CORS test successful!"}

# Lancement du serveur uvicorn directement depuis le script
if __name__ == "__main__":
    import uvicorn
    print("\n>>> Lancement du serveur de test CORS via uvicorn.run...")
    print("--> Attente de requêtes sur http://127.0.0.1:8001")
    uvicorn.run(app, host="127.0.0.1", port=8001)
