import sqlite3

# Connexion à la base de données
conn = sqlite3.connect('pambri.db')
cursor = conn.cursor()

# Corrections spécifiques pour la casse des noms de fichiers
corrections = {
    'Kit.jpg': 'kit.jpg'
}

for wrong_name, correct_name in corrections.items():
    wrong_url = f'http://127.0.0.1:8001/static/images/{wrong_name}'
    correct_url = f'http://127.0.0.1:8001/static/images/{correct_name}'
    
    cursor.execute('UPDATE products SET image_url = ? WHERE image_url = ?', (correct_url, wrong_url))
    print(f'Corrigé: {wrong_url} -> {correct_url}')

# Sauvegarder les changements
conn.commit()
conn.close()

print('Correction de la casse terminée')
