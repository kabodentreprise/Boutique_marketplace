"""Couche CRUD factice pour `api_payement`.
Ce module ré-expose les fonctions déjà implémentées dans `utils.py`.
Objectif: permettre la factorisation progressive en suivant la convention des autres APIs.
"""
from typing import List, Optional

# Réexport des fonctions implémentées dans `utils.py`
from utils import (
    create_prix_livraison,
    update_prix_livraison,
    delete_prix_livraison,
    get_all_donation,
    generate_unique_payment_id,
    create_payment,
    get_payment_by_id,
    get_all_payments,
    update_payment,
    delete_payment,
    get_payments_by_user,
    update_order_status,
)

__all__ = [
    "create_prix_livraison",
    "update_prix_livraison",
    "delete_prix_livraison",
    "get_all_donation",
    "generate_unique_payment_id",
    "create_payment",
    "get_payment_by_id",
    "get_all_payments",
    "update_payment",
    "delete_payment",
    "get_payments_by_user",
    "update_order_status",
]
