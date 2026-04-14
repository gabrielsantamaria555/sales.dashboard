const fs = require('fs');
const path = require('path');

// Leer HTML
const htmlPath = path.join(__dirname, 'dashboard_ventas_completo.html');
const html = fs.readFileSync(htmlPath, 'utf-8');

// Extraer array CSV
const startIdx = html.indexOf('[{"Nro. Operación"');
const endIdx = html.indexOf('}];', startIdx) + 2;

if (startIdx === -1 || endIdx === -2) {
  console.error('ERROR: No se encontró el array de datos en el HTML');
  process.exit(1);
}

const jsonStr = html.substring(startIdx, endIdx);

// Procesar: reemplazar comas por puntos en números
const processedJson = jsonStr
  .replace(/"Volumen \[tn\]":\s*"(\d+(?:,\d+)?)"/ g, '"Volumen [tn]": $1')
  .replace(/"Precio unitario \[\$\/tn\]":\s*"(\d+)"/g, '"Precio unitario [$/tn]": $1')
  .replace(/"Monto Total \[\$\]":\s*"(\d+(?:,\d+)?)"/g, '"Monto Total [$]": $1')
  // Convertir comas decimales en números dentro de valores
  .replace(/:\s*"(\d+),(\d+)"/g, '": $1.$2');

// Parsear
try {
  let data = JSON.parse(processedJson);
  console.log(`✓ Datos extraídos: ${data.length} registros`);
  
  // Convertir valores numéricos a números
  data = data.map(row => ({
    'Nro. Operación': row['Nro. Operación'],
    'Fecha Operación': row['Fecha Operación'],
    'Vendedor': row['Vendedor'],
    'Cliente': row['Cliente'],
    'Estado': row['Estado'],
    'Región': row['Región'],
    'Producto': row['Producto'],
    'Volumen [tn]': parseFloat(String(row['Volumen [tn]']).replace(',', '.')),
    'Precio unitario [$/tn]': parseFloat(String(row['Precio unitario [$/tn]']).replace(',', '.')),
    'Monto Total [$]': parseFloat(String(row['Monto Total [$]']).replace(',', '.'))
  }));
  
  console.log(`✓ Datos convertidos correctamente`);
  
  // Crear carpeta si no existe
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  // Guardar
  const outputPath = path.join(dataDir, 'sales-data.json');
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  
  const size = fs.statSync(outputPath).size;
  console.log(`✓ Guardado: ${outputPath} (${(size/1024).toFixed(1)} KB)`);
  console.log(`✓ Ejemplo primer registro:`);
  console.log(JSON.stringify(data[0], null, 2));
  console.log(`\n✓ LISTO PARA USAR`);
  
} catch (error) {
  console.error('ERROR al parsear JSON:', error.message);
  console.error('Línea ca usó:', error.stack);
  console.error('Mostrando primeros 1000 caracteres:');
  console.error(processedJson.substring(0, 1000));
  process.exit(1);
}
