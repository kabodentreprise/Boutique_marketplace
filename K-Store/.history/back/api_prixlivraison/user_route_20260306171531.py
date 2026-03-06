from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from utils import  get_all_livraison
from schemas import  PrixLivraison



router = APIRouter()

@router.get("/prixlivraison/", response_model=list[PrixLivraison])
def get_all_prixlivraison(db: Session = Depends(get_db)):
    return get_all_livraison(db)

