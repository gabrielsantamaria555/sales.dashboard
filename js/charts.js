/**
 * CHARTS.JS - Funciones para crear gráficos con Chart.js
 */

const chartInstances = {};

// Destruir gráfico anterior si existe
function destroyChart(chartId) {
  if (chartInstances[chartId]) {
    chartInstances[chartId].destroy();
    delete chartInstances[chartId];
  }
}

// 1. SERIES TEMPORALES - Evolución de Ventas Mensuales
function createTimeSeriesChart(data, containerId = 'timeSeriesChart') {
  destroyChart(containerId);

  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const monthlySales = Array(12).fill(0);
  const monthlyVolume = Array(12).fill(0);

  data.forEach(row => {
    const date = parseDate(row['Fecha Operación']);
    const month = date.getMonth();
    monthlySales[month] += parseFloat(row['Monto Total [$]'].toString().replace(',', '.'));
    monthlyVolume[month] += parseFloat(row['Volumen [tn]'].toString().replace(',', '.'));
  });

  const ctx = document.getElementById(containerId).getContext('2d');
  chartInstances[containerId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        {
          label: 'Ventas ($)',
          data: monthlySales,
          borderColor: '#f4b942',
          backgroundColor: 'rgba(244, 185, 66, 0.05)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 6,
          pointBackgroundColor: '#f4b942',
          pointBorderColor: '#1a1d23',
          pointBorderWidth: 2
        },
        {
          label: 'Volumen (tn)',
          data: monthlyVolume,
          borderColor: '#ffd166',
          backgroundColor: 'rgba(255, 209, 102, 0.05)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          yAxisID: 'y1',
          pointRadius: 6,
          pointBackgroundColor: '#ffd166',
          pointBorderColor: '#1a1d23',
          pointBorderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { padding: 15, font: { size: 11 } }
        },
        tooltip: {
          backgroundColor: '#2d3139',
          titleColor: '#f4b942',
          bodyColor: '#e8eaed',
          borderColor: '#f4b942',
          borderWidth: 1,
          padding: 12
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => '$' + (value / 1000).toFixed(0) + 'k'
          },
          grid: { color: '#3a3f4a' }
        },
        y1: {
          type: 'linear',
          position: 'right',
          beginAtZero: true,
          ticks: {
            callback: (value) => (value / 1000).toFixed(0) + 'k tn'
          },
          grid: { display: false }
        },
        x: { grid: { color: '#3a3f4a' } }
      }
    }
  });
}

// 2. REGIONES
function createRegionChart(data, containerId = 'regionChart') {
  destroyChart(containerId);

  const salesByRegion = {};
  data.forEach(row => {
    if (!salesByRegion[row.region]) {
      salesByRegion[row.region] = 0;
    }
    salesByRegion[row.region] += row.montoTotal;
  });

  const sortedRegions = Object.entries(salesByRegion).sort((a, b) => b[1] - a[1]);

  const ctx = document.getElementById(containerId).getContext('2d');
  chartInstances[containerId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sortedRegions.map(r => r[0]),
      datasets: [{
        label: 'Facturación',
        data: sortedRegions.map(r => r[1]),
        backgroundColor: ['#f4b942', '#ffd166', '#e6a522', '#d49a1f', '#c28f1c'],
        borderColor: '#1a1d23',
        borderWidth: 2,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#2d3139',
          titleColor: '#f4b942',
          bodyColor: '#e8eaed',
          borderColor: '#f4b942',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: (context) => formatCurrency(context.parsed.y)
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => '$' + (value / 1000).toFixed(0) + 'k'
          },
          grid: { color: '#3a3f4a' }
        },
        x: { grid: { display: false } }
      }
    }
  });
}

// 3. PRODUCTOS
function createProductsChart(data, containerId = 'productsChart') {
  destroyChart(containerId);

  const salesByProduct = {};
  data.forEach(row => {
    if (!salesByProduct[row.producto]) {
      salesByProduct[row.producto] = 0;
    }
    salesByProduct[row.producto] += row.montoTotal;
  });

  const sortedProducts = Object.entries(salesByProduct).sort((a, b) => b[1] - a[1]).slice(0, 10);

  const ctx = document.getElementById(containerId).getContext('2d');
  chartInstances[containerId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sortedProducts.map(p => p[0]),
      datasets: [{
        label: 'Facturación',
        data: sortedProducts.map(p => p[1]),
        backgroundColor: '#ffd166',
        borderColor: '#1a1d23',
        borderWidth: 2,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#2d3139',
          titleColor: '#f4b942',
          bodyColor: '#e8eaed',
          borderColor: '#f4b942',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: (context) => formatCurrency(context.parsed.x)
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            callback: (value) => '$' + (value / 1000).toFixed(0) + 'k'
          },
          grid: { color: '#3a3f4a' }
        },
        y: { grid: { display: false } }
      }
    }
  });
}

// 4. VENDEDORES
function createSellersChart(data, containerId = 'sellersChart') {
  destroyChart(containerId);

  const salesBySeller = {};
  data.forEach(row => {
    if (!salesBySeller[row.vendedor]) {
      salesBySeller[row.vendedor] = 0;
    }
    salesBySeller[row.vendedor] += row.montoTotal;
  });

  const sortedSellers = Object.entries(salesBySeller).sort((a, b) => b[1] - a[1]);

  const ctx = document.getElementById(containerId).getContext('2d');
  chartInstances[containerId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sortedSellers.map(s => s[0]),
      datasets: [{
        label: 'Facturación',
        data: sortedSellers.map(s => s[1]),
        backgroundColor: '#e6a522',
        borderColor: '#1a1d23',
        borderWidth: 2,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#2d3139',
          titleColor: '#f4b942',
          bodyColor: '#e8eaed',
          borderColor: '#f4b942',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: (context) => formatCurrency(context.parsed.x)
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            callback: (value) => '$' + (value / 1000).toFixed(0) + 'k'
          },
          grid: { color: '#3a3f4a' }
        },
        y: { grid: { display: false } }
      }
    }
  });
}

// 5. CLIENTES
function createClientsChart(data, containerId = 'clientsChart') {
  destroyChart(containerId);

  const salesByClient = {};
  data.forEach(row => {
    if (!salesByClient[row.cliente]) {
      salesByClient[row.cliente] = 0;
    }
    salesByClient[row.cliente] += row.montoTotal;
  });

  const sortedClients = Object.entries(salesByClient).sort((a, b) => b[1] - a[1]).slice(0, 10);

  const ctx = document.getElementById(containerId).getContext('2d');
  chartInstances[containerId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sortedClients.map(c => c[0].length > 25 ? c[0].substr(0, 22) + '...' : c[0]),
      datasets: [{
        label: 'Facturación',
        data: sortedClients.map(c => c[1]),
        backgroundColor: '#e6a522',
        borderColor: '#1a1d23',
        borderWidth: 2,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#2d3139',
          titleColor: '#f4b942',
          bodyColor: '#e8eaed',
          borderColor: '#f4b942',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: (context) => formatCurrency(context.parsed.y)
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => '$' + (value / 1000).toFixed(0) + 'k'
          },
          grid: { color: '#3a3f4a' }
        },
        x: {
          grid: { display: false },
          ticks: { maxRotation: 45, minRotation: 45 }
        }
      }
    }
  });
}

// 6. PRECIOS PROMEDIO
function createPriceChart(data, containerId = 'priceChart') {
  destroyChart(containerId);

  const priceByProduct = {};
  const countByProduct = {};

  data.forEach(row => {
    if (!priceByProduct[row.producto]) {
      priceByProduct[row.producto] = 0;
      countByProduct[row.producto] = 0;
    }
    priceByProduct[row.producto] += row.precioUnitario;
    countByProduct[row.producto]++;
  });

  const avgPrices = Object.keys(priceByProduct).map(product => ({
    product,
    avgPrice: priceByProduct[product] / countByProduct[product]
  })).sort((a, b) => b.avgPrice - a.avgPrice);

  const ctx = document.getElementById(containerId).getContext('2d');
  chartInstances[containerId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: avgPrices.map(p => p.product),
      datasets: [{
        label: 'Precio Promedio',
        data: avgPrices.map(p => p.avgPrice),
        backgroundColor: '#d49a1f',
        borderColor: '#1a1d23',
        borderWidth: 2,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#2d3139',
          titleColor: '#f4b942',
          bodyColor: '#e8eaed',
          borderColor: '#f4b942',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: (context) => '$' + formatNumber(context.parsed.y) + ' /tn'
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => '$' + value.toFixed(0)
          },
          grid: { color: '#3a3f4a' }
        },
        x: {
          grid: { display: false },
          ticks: { maxRotation: 45, minRotation: 45 }
        }
      }
    }
  });
}

// 7. VOLUMEN POR FAMILIA
function createVolumeChart(data, containerId = 'volumeChart') {
  destroyChart(containerId);

  const volumeByFamily = {};
  data.forEach(row => {
    const family = getProductFamily(row.producto);
    if (!volumeByFamily[family]) {
      volumeByFamily[family] = 0;
    }
    volumeByFamily[family] += row.volumen;
  });

  const sortedFamilies = Object.entries(volumeByFamily).sort((a, b) => b[1] - a[1]);

  const ctx = document.getElementById(containerId).getContext('2d');
  chartInstances[containerId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: sortedFamilies.map(f => f[0]),
      datasets: [{
        data: sortedFamilies.map(f => f[1]),
        backgroundColor: ['#f4b942', '#ffd166', '#e6a522', '#d49a1f', '#c28f1c'],
        borderColor: '#1a1d23',
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { padding: 15, font: { size: 12 } }
        },
        tooltip: {
          backgroundColor: '#2d3139',
          titleColor: '#f4b942',
          bodyColor: '#e8eaed',
          borderColor: '#f4b942',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: (context) => {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((context.parsed / total) * 100).toFixed(1);
              return context.label + ': ' + formatNumber(context.parsed) + ' tn (' + percentage + '%)';
            }
          }
        }
      }
    }
  });
}

// 8. OPERACIONES POR VENDEDOR
function createOperationsChart(data, containerId = 'operationsChart') {
  destroyChart(containerId);

  const opsBySeller = {};
  data.forEach(row => {
    if (!opsBySeller[row.vendedor]) {
      opsBySeller[row.vendedor] = 0;
    }
    opsBySeller[row.vendedor]++;
  });

  const sortedSellers = Object.entries(opsBySeller).sort((a, b) => b[1] - a[1]);

  const ctx = document.getElementById(containerId).getContext('2d');
  chartInstances[containerId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sortedSellers.map(s => s[0]),
      datasets: [{
        label: 'Operaciones',
        data: sortedSellers.map(s => s[1]),
        backgroundColor: '#c28f1c',
        borderColor: '#1a1d23',
        borderWidth: 2,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#2d3139',
          titleColor: '#f4b942',
          bodyColor: '#e8eaed',
          borderColor: '#f4b942',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: (context) => 'Operaciones: ' + context.parsed.y
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 20 },
          grid: { color: '#3a3f4a' }
        },
        x: {
          grid: { display: false },
          ticks: { maxRotation: 45, minRotation: 45 }
        }
      }
    }
  });
}

// 9. ESTADOS - Ranking por Volumen (NUEVO)
function createStateMapLegend(data, containerId = 'mapContainer') {
  const salesByState = {};
  data.forEach(row => {
    if (!salesByState[row.estado]) {
      salesByState[row.estado] = { volumen: 0, montoTotal: 0 };
    }
    salesByState[row.estado].volumen += row.volumen;
    salesByState[row.estado].montoTotal += row.montoTotal;
  });

  const sortedStates = Object.entries(salesByState)
    .map(([state, data]) => ({ state, ...data }))
    .sort((a, b) => b.volumen - a.volumen);

  const container = document.getElementById(containerId);
  container.innerHTML = '';

  const mapList = document.createElement('div');
  mapList.className = 'map-list';

  sortedStates.forEach((item, index) => {
    const mapItem = document.createElement('div');
    mapItem.className = 'map-item';
    mapItem.style.borderLeftColor = getStateColor(index, sortedStates.length);
    mapItem.innerHTML = `
      <span class="map-state">${item.state}</span>
      <div style="text-align: right;">
        <div class="map-value">${formatNumber(item.volumen)} tn</div>
        <div style="font-size: 0.8rem; color: var(--text-secondary);">${formatCurrency(item.montoTotal)}</div>
      </div>
    `;
    mapList.appendChild(mapItem);
  });

  container.appendChild(mapList);
}

// Función auxiliar para obtener color por rango
function getStateColor(index, total) {
  const colors = ['#f4b942', '#ffd166', '#e6a522', '#d49a1f', '#c28f1c', '#b07d1a', '#996b16'];
  return colors[Math.min(index, colors.length - 1)];
}
