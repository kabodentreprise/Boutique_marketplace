import sqlite3

# Connexion à la base de données
conn = sqlite3.connect('pambri.db')
cursor = conn.cursor()

# Sélectionner tous les produits avec des URLs d'images locales
cursor.execute('SELECT id, image_url FROM products WHERE image_url LIKE "/images/%"')
products = cursor.fetchall()

print(f'Produits à mettre à jour: {len(products)}')

# Mettre à jour chaque produit
for product_id, image_url in products:
    # Extraire le nom du fichier
    filename = image_url.replace('/images/', '')
    new_url = f'http://127.0.0.1:8001/static/images/{filename}'
    
    cursor.execute('UPDATE products SET image_url = ? WHERE id = ?', (new_url, product_id))
    print(f'Produit {product_id}: {image_url} -> {new_url}')

# Sauvegarder les changements
conn.commit()
conn.close()

print('Mise à jour terminée')
