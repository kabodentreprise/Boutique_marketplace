"""
CRUD operations organized by actor (user, admin, enterprise, livreur).
Each module contains database operations scoped to that actor's responsibilities.
"""

from .crud_user import (
    get_orders_by_user,
    get_order_by_id,
    get_order_with_items,
    create_order,
    update_order_status_to_delivered,
    cancel_order,
    delete_order_by_id,
    get_paid_orders_details_for_user,
)

from .crud_admin import (
    get_all_orders,
    get_order,
    assign_livreur,
    update_order_status,
    avancer_statut_commande,
    annuler_commande,
    cancel_any_order,
    get_available_orders_for_assignment,
    get_orders_by_statuses_for_admin,
    get_total_paid_orders_count,
    get_total_revenue,
    get_monthly_revenue,
    get_pret_orders_count_for_admin,
    get_enterprise_deposits,
    get_orders_by_livreur,
    get_livreur_assigned_orders,
)

from .crud_livreur import (
    get_livreur_assigned_orders as get_livreur_assigned_orders_v2,
    get_livreur_ready_orders,
    update_order_status_to_en_chemin,
    get_livreur_historique_livraisons,
    user_marque_commande_livree,
    get_available_orders_for_assignment as get_available_orders_for_assignment_v2,
)

from .crud_entreprise import (
    get_orders_for_entreprise,
    get_order_entreprise,
    get_order_items_for_entreprise,
    update_order_status as update_order_status_entreprise,
    deposit_order,
    get_enterprise_wallet_balance,
    get_enterprise_wallet_transactions,
    get_orders_by_status_for_entreprise,
    get_total_orders_for_entreprise,
    get_pending_orders_for_entreprise,
    cancel_order_entreprise,
)

from .utils_helpers import (
    generate_unique_order_id,
    generate_unique_order_item_id,
    generate_unique_order_history_id,
    check_stock_availability,
    reduce_order_stock,
    create_payment_record,
    create_invoice,
    generate_order_pdf,
    get_current_tva_rate,
    verify_fedapay_transaction,
    VALID_SALES_STATUSES,
)

__all__ = [
    # User CRUD
    "get_orders_by_user",
    "get_order_by_id",
    "get_order_with_items",
    "create_order",
    "update_order_status_to_delivered",
    "cancel_order",
    "delete_order_by_id",
    "get_paid_orders_details_for_user",
    # Admin CRUD
    "get_all_orders",
    "get_order",
    "assign_livreur",
    "update_order_status",
    "avancer_statut_commande",
    "annuler_commande",
    "cancel_any_order",
    "get_available_orders_for_assignment",
    "get_orders_by_statuses_for_admin",
    "get_total_paid_orders_count",
    "get_total_revenue",
    "get_monthly_revenue",
    "get_pret_orders_count_for_admin",
    "get_enterprise_deposits",
    "get_orders_by_livreur",
    "get_livreur_assigned_orders",
    # Livreur CRUD
    "get_livreur_ready_orders",
    "update_order_status_to_en_chemin",
    "get_livreur_historique_livraisons",
    "user_marque_commande_livree",
    # Entreprise CRUD
    "get_orders_for_entreprise",
    "get_order_entreprise",
    "get_order_items_for_entreprise",
    "update_order_status_entreprise",
    "deposit_order",
    "get_enterprise_wallet_balance",
    "get_enterprise_wallet_transactions",
    "get_orders_by_status_for_entreprise",
    "get_total_orders_for_entreprise",
    "get_pending_orders_for_entreprise",
    "cancel_order_entreprise",
    # Helpers
    "generate_unique_order_id",
    "generate_unique_order_item_id",
    "generate_unique_order_history_id",
    "check_stock_availability",
    "reduce_order_stock",
    "create_payment_record",
    "create_invoice",
    "generate_order_pdf",
    "get_current_tva_rate",
    "verify_fedapay_transaction",
    "VALID_SALES_STATUSES",
]
