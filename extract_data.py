import json
import re

# Leer el archivo HTML
with open('dashboard_ventas_completo.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Encontrar el inicio y fin del array
start_idx = content.find('const csvData = [')
end_idx = content.find('];', start_idx) + 2

# Extraer el array con la declaración
csv_str = content[start_idx:end_idx]

# Remover 'const csvData = '
csv_str = csv_str.replace('const csvData = ', '')
csv_str = csv_str[:-1]  # Remover el ';' al final

# Convertir comas decimales a puntos en los valores numéricos
# Los valores están dentro de quotes, así que buscamos numeros con comas dentro de comillas
csv_str = re.sub(r'"(\d+),(\d+)"', r'"\1.\2"', csv_str)

# Parsear el JSON para validarlo
data = json.loads(csv_str)
print(f'Total registros: {len(data)}')
print(f'Primeras claves: {list(data[0].keys())}')

# Crear la carpeta data si no existe
import os
os.makedirs('data', exist_ok=True)

# Guardar el JSON en el archivo
with open('data/sales-data.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f'Archivo guardado en: data/sales-data.json')
print('JSON válido y procesado correctamente')
