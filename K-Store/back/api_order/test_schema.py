from schemas import OrderCreate, OrderItemCreate, OrderStatus
from pydantic import ValidationError

payload = {
    "shipping_city": "Cotonou",
    "delivery_address": "Test Address",
    "shipping_cost": 2000,
    "phone_number": "012345678",
    "transaction_id": "tx_test_123",
    "status": "payé",
    "items": [
        {"product_id": "prod_1", "quantity": 1},
        {"product_id": "prod_2", "quantity": 2}
    ]
}

try:
    order = OrderCreate(**payload)
    print("Validation Successful")
    print(order.model_dump())
except ValidationError as e:
    print("Validation Failed")
    print(e.json())
except Exception as e:
    print(f"Unexpected Error: {e}")
