import traceback

try:
    print("Attempting to import 'main'...")
    from main import app
    print("Import successful!")
except Exception as e:
    print("--- IMPORT FAILED ---")
    traceback.print_exc()
    print("---------------------")
