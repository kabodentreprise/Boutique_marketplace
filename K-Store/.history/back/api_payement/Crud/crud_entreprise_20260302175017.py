from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime

from models import Orders, Payments
from schemas import OrderStatus


def update_order_status(db: Session, order_id: str, new_status: OrderStatus, actor_email: Optional[str] = None, role: Optional[str] = None, actor_id: Optional[str] = None) -> Optional[Orders]:
    order = db.query(Orders).filter(Orders.id == order_id).first()
    if not order:
        return None

    order.status = new_status.value
    order.updated_at = datetime.utcnow()
    order.updated_by = actor_email
    db.commit()
    db.refresh(order)
    return order
