import os
from sqlalchemy import create_engine, text
from dotenv import dotenv_values, load_dotenv

# Load env from .env file in the same directory
dotenv_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path)
config_data = dotenv_values(dotenv_path)

# Construct Database URL
ENV = config_data.get('ENV')
if ENV == 'Prod':
    DATABASE_URL = f"postgresql+psycopg2://{config_data.get('DB_USER_PROD')}:{config_data.get('DB_PASSWORD_PROD')}@{config_data.get('DB_HOST_PROD')}:{config_data.get('DB_PORT_PROD')}/{config_data.get('DB_NAME_PROD')}"
else:
    DATABASE_URL = f"postgresql+psycopg2://{config_data.get('DB_USER')}:{config_data.get('DB_PASSWORD')}@{config_data.get('DB_HOST')}:{config_data.get('DB_PORT')}/{config_data.get('DB_NAME')}"

print(f"Connecting to database...") # Don't print password

engine = create_engine(DATABASE_URL)

def run_migration():
    with engine.connect() as connection:
        trans = connection.begin()
        try:
            print("Step 1: Altering boutique.cart_items to make order_id nullable...")
            connection.execute(text("ALTER TABLE boutique.cart_items ALTER COLUMN order_id DROP NOT NULL;"))
            
            print("Step 2: Detaching items from 'cart' status orders...")
            # Set order_id to NULL for items belonging to 'cart' orders
            connection.execute(text("""
                UPDATE boutique.cart_items 
                SET order_id = NULL 
                FROM boutique.orders 
                WHERE boutique.cart_items.order_id = boutique.orders.id 
                AND boutique.orders.status = 'cart';
            """))
            
            print("Step 3: Deleting 'cart' status orders...")
            # Now safe to delete the orders as items are detached
            connection.execute(text("DELETE FROM boutique.orders WHERE status = 'cart';"))
            
            trans.commit()
            print("Migration successful! Schema updated and cleaner.")
        except Exception as e:
            trans.rollback()
            print(f"Migration failed: {e}")
            raise

if __name__ == "__main__":
    run_migration()
