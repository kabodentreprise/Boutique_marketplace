from typing import List
import logging
from typing import Optional
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from sqlalchemy.orm import Session
from database import get_db
from utils import  get_all_livraison
from security import get_current_active_user, get_current_admin, get_current_user
from models import Products
from schemas import  PrixLivraison
import os

router = APIRouter()

@router.get("/prixlivraison/", response_model=list[PrixLivraison])
def get_all_prixlivraison(db: Session = Depends(get_db)):
    return get_all_livraison(db)

