/**
 * DASHBOARD.JS - Orquestación principal, filtros y actualización dinámica
 */

let rawData = [];
let processedData = [];

// Estado de filtros
let filterState = {
  estado: null,
  region: null,
  vendedor: null,
  producto: null
};

// ============================================================
// INICIALIZACIÓN
// ============================================================

async function initDashboard() {
  console.log('Inicializando Dashboard...');

  try {
    // Cargar datos
    console.log('Cargando datos desde ./data/sales-data.json');
    const response = await fetch('./data/sales-data.json');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    rawData = await response.json();
    console.log(`✓ ${rawData.length} registros cargados`);
    
    if (!Array.isArray(rawData) || rawData.length === 0) {
      throw new Error('Datos vacíos o formato incorrecto');
    }


    // Procesar datos - Filtrar registros inválidos
    processedData = rawData
      .filter(row => row && row['Fecha Operación'] && row['Estado'] && row['Producto'])
      .map((row, index) => {
        // Función auxiliar para convertir valores numéricos
        const toNumber = (val) => {
          if (typeof val === 'number') return val;
          if (typeof val === 'string') {
            const cleaned = val.replace(',', '.');
            const num = parseFloat(cleaned);
            return isNaN(num) ? 0 : num;
          }
          return 0;
        };

        return {
          id: index,
          nroOperacion: row['Nro. Operación'],
          fecha: parseDate(row['Fecha Operación']),
          fechaStr: row['Fecha Operación'],
          vendedor: row['Vendedor'] || 'SIN VENDEDOR',
          cliente: row['Cliente'] || 'SIN CLIENTE',
          estado: row['Estado'],
          region: row['Región'] || 'SIN REGIÓN',
          producto: row['Producto'],
          volumen: toNumber(row['Volumen [tn]']),
          precioUnitario: toNumber(row['Precio unitario [$/tn]']),
          montoTotal: toNumber(row['Monto Total [$]'])
        };
      });

    console.log(`✓ Datos procesados: ${processedData.length} registros`);
    if (processedData.length > 0) {
      console.log('✓ Primer registro:', processedData[0]);
      console.log('✓ Ejemplo: Operación', processedData[0].nroOperacion, '- Monto:', processedData[0].montoTotal);
    }

    // Setup eventos y UI
    setupFilterSelects();
    setupToggleSidebar();

    // Render inicial
    updateAllCharts();
    updateSidebarKPIs();

    console.log('✓ Dashboard listo');
  } catch (error) {
    console.error('❌ Error inicializando dashboard:', error);
    console.error('Stack:', error.stack);
    document.body.innerHTML += '<div style="color:red;padding:20px"><h1>Error cargando dashboard</h1><p>' + error.message + '</p><p>Abre la consola (F12) para más detalles</p></div>';
  }
}

// ============================================================
// FILTROS Y SELECTS
// ============================================================

function setupFilterSelects() {
  const estadoSelect = document.getElementById('filtro-estado');
  const regionSelect = document.getElementById('filtro-region');
  const vendedorSelect = document.getElementById('filtro-vendedor');
  const productoSelect = document.getElementById('filtro-producto');
  const clearBtn = document.getElementById('btn-clear-filters');

  // Población inicial de estados
  const estados = getUniqueValues(processedData, 'estado');
  populateSelect(estadoSelect, estados);

  // Event listeners
  estadoSelect.addEventListener('change', () => {
    filterState.estado = estadoSelect.value || null;
    filterState.region = null;
    filterState.vendedor = null;
    filterState.producto = null;

    updateRegionSelect();
    updateVendedorSelect();
    updateProductoSelect();
    updateAllCharts();
    updateSidebarKPIs();
  });

  regionSelect.addEventListener('change', () => {
    filterState.region = regionSelect.value || null;
    filterState.vendedor = null;
    filterState.producto = null;

    updateVendedorSelect();
    updateProductoSelect();
    updateAllCharts();
    updateSidebarKPIs();
  });

  vendedorSelect.addEventListener('change', () => {
    filterState.vendedor = vendedorSelect.value || null;
    filterState.producto = null;

    updateProductoSelect();
    updateAllCharts();
    updateSidebarKPIs();
  });

  productoSelect.addEventListener('change', () => {
    filterState.producto = productoSelect.value || null;
    updateAllCharts();
    updateSidebarKPIs();
  });

  clearBtn.addEventListener('click', () => {
    filterState = { estado: null, region: null, vendedor: null, producto: null };
    estadoSelect.value = '';
    regionSelect.value = '';
    vendedorSelect.value = '';
    productoSelect.value = '';

    updateRegionSelect();
    updateVendedorSelect();
    updateProductoSelect();
    updateAllCharts();
    updateSidebarKPIs();
  });
}

function updateRegionSelect() {
  const regionSelect = document.getElementById('filtro-region');
  let dataForRegion = processedData;

  if (filterState.estado) {
    dataForRegion = dataForRegion.filter(row => row.estado === filterState.estado);
  }

  const regiones = getUniqueValues(dataForRegion, 'region');
  populateSelect(regionSelect, regiones);
}

function updateVendedorSelect() {
  const vendedorSelect = document.getElementById('filtro-vendedor');
  let dataForVendedor = processedData;

  if (filterState.estado) {
    dataForVendedor = dataForVendedor.filter(row => row.estado === filterState.estado);
  }
  if (filterState.region) {
    dataForVendedor = dataForVendedor.filter(row => row.region === filterState.region);
  }

  const vendedores = getUniqueValues(dataForVendedor, 'vendedor');
  populateSelect(vendedorSelect, vendedores);
}

function updateProductoSelect() {
  const productoSelect = document.getElementById('filtro-producto');
  let dataForProducto = processedData;

  if (filterState.estado) {
    dataForProducto = dataForProducto.filter(row => row.estado === filterState.estado);
  }
  if (filterState.region) {
    dataForProducto = dataForProducto.filter(row => row.region === filterState.region);
  }
  if (filterState.vendedor) {
    dataForProducto = dataForProducto.filter(row => row.vendedor === filterState.vendedor);
  }

  const productos = getUniqueValues(dataForProducto, 'producto');
  populateSelect(productoSelect, productos);
}

function populateSelect(selectElement, options) {
  const currentValue = selectElement.value;
  selectElement.innerHTML = '<option value="">-- Todos --</option>';

  options.forEach(option => {
    const opt = document.createElement('option');
    opt.value = option;
    opt.textContent = option;
    selectElement.appendChild(opt);
  });

  if (currentValue && options.includes(currentValue)) {
    selectElement.value = currentValue;
  }
}

// ============================================================
// ACTUALIZACIÓN DE GRÁFICOS
// ============================================================

function getFilteredData() {
  return aggregateByFilter(processedData, filterState);
}

function updateAllCharts() {
  const filteredData = getFilteredData();

  // Gráficos principales
  createTimeSeriesChart(filteredData, 'timeSeriesChart');
  createRegionChart(filteredData, 'regionChart');
  createProductsChart(filteredData, 'productsChart');
  createStateMapLegend(filteredData, 'mapContainer');
  createSellersChart(filteredData, 'sellersChart');
  createClientsChart(filteredData, 'clientsChart');
  createPriceChart(filteredData, 'priceChart');
  createVolumeChart(filteredData, 'volumeChart');
  createOperationsChart(filteredData, 'operationsChart');
}

// ============================================================
// KPIs EN SIDEBAR
// ============================================================

function updateSidebarKPIs() {
  const filteredData = getFilteredData();

  const totalSales = calculateTotalSales(filteredData);
  const totalVolume = calculateTotalVolume(filteredData);
  const avgTicket = calculateAverageTicket(filteredData);
  const numOps = filteredData.length;

  document.getElementById('sidebar-kpi-ventas').textContent = formatCurrency(totalSales);
  document.getElementById('sidebar-kpi-volumen').textContent = formatNumber(totalVolume) + ' tn';
  document.getElementById('sidebar-kpi-operaciones').textContent = numOps.toLocaleString('es-AR');
  document.getElementById('sidebar-kpi-ticket').textContent = formatCurrency(avgTicket);

  // Actualizar títulos de KPIs en header
  document.getElementById('kpi-ventas').textContent = formatCurrency(totalSales);
  document.getElementById('kpi-volumen').textContent = formatNumber(totalVolume) + ' tn';
  document.getElementById('kpi-operaciones').textContent = numOps.toLocaleString('es-AR');
  document.getElementById('kpi-ticket').textContent = formatCurrency(avgTicket);
}

// ============================================================
// TOGGLE SIDEBAR (MOBILE)
// ============================================================

function setupToggleSidebar() {
  const toggleBtn = document.querySelector('.toggle-sidebar');
  const sidebar = document.querySelector('.sidebar');

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });

    // Cerrar sidebar al hacer click fuera
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
        sidebar.classList.remove('active');
      }
    });
  }
}

// ============================================================
// INICIAR AL CARGAR LA PÁGINA
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initDashboard();
});
