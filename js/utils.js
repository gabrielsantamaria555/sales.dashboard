/**
 * UTILIDADES - Funciones Helper para Dashboard
 */

// Formato moneda USD
function formatCurrency(value) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

// Formato número con separadores
function formatNumber(value) {
  return new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(value);
}

// Parsear fecha "2/1/2025" → Date object
function parseDate(dateStr) {
  const parts = dateStr.split('/');
  return new Date(parts[2], parts[1] - 1, parts[0]);
}

// Extraer familia de producto "NAZOE-009" → "NAZOE"
function getProductFamily(product) {
  return product.split('-')[0];
}

// Agregar datos por filtros
function aggregateByFilter(data, filterState) {
  let filtered = data;

  if (filterState.estado) {
    filtered = filtered.filter(row => row.estado === filterState.estado);
  }
  if (filterState.region) {
    filtered = filtered.filter(row => row.region === filterState.region);
  }
  if (filterState.vendedor) {
    filtered = filtered.filter(row => row.vendedor === filterState.vendedor);
  }
  if (filterState.producto) {
    filtered = filtered.filter(row => row.producto === filterState.producto);
  }

  return filtered;
}

// Obtener valores únicos de campo
function getUniqueValues(data, field) {
  const unique = [...new Set(data.map(row => row[field]))];
  return unique.sort();
}

// Calcular KPI: Ventas totales
function calculateTotalSales(data) {
  return data.reduce((sum, row) => sum + row.montoTotal, 0);
}

// Calcular KPI: Volumen total
function calculateTotalVolume(data) {
  return data.reduce((sum, row) => sum + row.volumen, 0);
}

// Calcular KPI: Ticket promedio
function calculateAverageTicket(data) {
  if (data.length === 0) return 0;
  return calculateTotalSales(data) / data.length;
}

// Agrupar datos por campo
function groupByField(data, field) {
  return data.reduce((acc, row) => {
    const key = row[field];
    if (!acc[key]) acc[key] = [];
    acc[key].push(row);
    return acc;
  }, {});
}

// Sumar campo agrupado
function sumByField(data, groupField, sumField) {
  const grouped = groupByField(data, groupField);
  return Object.entries(grouped).map(([key, values]) => ({
    [groupField]: key,
    total: values.reduce((sum, row) => sum + row[sumField], 0),
    count: values.length,
    data: values
  }));
}
