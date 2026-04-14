/**
 * BRAZIL-MAP.JS - Mapa SVG interactivo de Brasil
 */

const brazilStates = [
  { name: 'São Paulo', x: 65, y: 55, width: 8, height: 8 },
  { name: 'Minas Gerais', x: 60, y: 45, width: 9, height: 10 },
  { name: 'Río de Janeiro', x: 70, y: 50, width: 6, height: 6 },
  { name: 'Espírito Santo', x: 72, y: 42, width: 5, height: 6 },
  { name: 'Río Grande del Sur', x: 58, y: 80, width: 7, height: 7 },
  { name: 'Santa Catarina', x: 62, y: 75, width: 6, height: 6 },
  { name: 'Paraná', x: 64, y: 68, width: 6, height: 7 },
  { name: 'Mato Grosso', x: 45, y: 40, width: 8, height: 10 },
  { name: 'Mato Grosso del Sur', x: 50, y: 55, width: 7, height: 8 },
  { name: 'Distrito Federal', x: 55, y: 50, width: 4, height: 4 },
  { name: 'Bahía', x: 72, y: 60, width: 7, height: 10 }
];

function createBrazilMap(data) {
  // Agregar datos por estado
  const salesByState = {};
  let maxSales = 0;

  data.forEach(row => {
    if (!salesByState[row.estado]) {
      salesByState[row.estado] = { volumen: 0, montoTotal: 0, count: 0 };
    }
    salesByState[row.estado].volumen += row.volumen;
    salesByState[row.estado].montoTotal += row.montoTotal;
    salesByState[row.estado].count++;
    maxSales = Math.max(maxSales, salesByState[row.estado].montoTotal);
  });

  // Crear SVG
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('class', 'map-svg');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  // Fondo
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('width', '100');
  bg.setAttribute('height', '100');
  bg.setAttribute('fill', 'var(--bg-secondary)');
  svg.appendChild(bg);

  // Renderizar estados
  brazilStates.forEach((state, index) => {
    const stateData = salesByState[state.name];
    const color = stateData ? getColorForValue(stateData.montoTotal, maxSales) : '#444';

    // Crear rectángulo para estado (simplificado)
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', state.x);
    rect.setAttribute('y', state.y);
    rect.setAttribute('width', state.width);
    rect.setAttribute('height', state.height);
    rect.setAttribute('fill', color);
    rect.setAttribute('stroke', '#1a1d23');
    rect.setAttribute('stroke-width', '0.5');
    rect.setAttribute('class', 'map-state-rect');
    rect.style.cursor = 'pointer';
    rect.style.transition = 'opacity 0.2s';

    // Label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', state.x + state.width / 2);
    text.setAttribute('y', state.y + state.height / 2 + 1);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '2');
    text.setAttribute('fill', '#1a1d23');
    text.setAttribute('font-weight', 'bold');
    text.setAttribute('pointer-events', 'none');
    text.textContent = state.name.substring(0, 3);

    // Tooltip
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
    if (stateData) {
      title.textContent = `${state.name}\nVolumen: ${formatNumber(stateData.volumen)} tn\nFacturación: ${formatCurrency(stateData.montoTotal)}\nTransacciones: ${stateData.count}`;
    } else {
      title.textContent = `${state.name} (sin datos)`;
    }

    rect.appendChild(title);
    rect.addEventListener('mouseenter', () => {
      rect.style.opacity = '0.8';
      rect.style.filter = 'drop-shadow(0 2px 4px rgba(244,185,66,0.5))';
    });
    rect.addEventListener('mouseleave', () => {
      rect.style.opacity = '1';
      rect.style.filter = 'none';
    });

    svg.appendChild(rect);
    svg.appendChild(text);
  });

  // Leyenda de colores
  const legendGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  legendGroup.setAttribute('transform', 'translate(5, 92)');

  const legendSteps = [
    { label: 'Min', value: 0 },
    { label: 'Máx', value: maxSales }
  ];

  legendSteps.forEach((step, i) => {
    const color = getColorForValue(step.value, maxSales);
    const x = i * 15;

    const legendRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    legendRect.setAttribute('x', x);
    legendRect.setAttribute('y', 0);
    legendRect.setAttribute('width', 2);
    legendRect.setAttribute('height', 2);
    legendRect.setAttribute('fill', color);
    legendRect.setAttribute('stroke', '#1a1d23');

    const legendLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendLabel.setAttribute('x', x + 3);
    legendLabel.setAttribute('y', 1);
    legendLabel.setAttribute('font-size', '1.5');
    legendLabel.setAttribute('fill', '#e8eaed');
    legendLabel.textContent = step.label;

    legendGroup.appendChild(legendRect);
    legendGroup.appendChild(legendLabel);
  });

  svg.appendChild(legendGroup);

  return svg;
}

// Obtener color interpolado entre rojo (mín) y verde (máx)
function getColorForValue(value, max) {
  if (max === 0) return '#666';

  const normalized = Math.min(1, value / max);
  
  // Escala: Rojo → Amarillo → Verde
  let r, g, b;

  if (normalized < 0.5) {
    // Rojo a Amarillo
    const t = normalized * 2;
    r = 255;
    g = Math.round(165 * t);
    b = 0;
  } else {
    // Amarillo a Verde
    const t = (normalized - 0.5) * 2;
    r = Math.round(255 * (1 - t));
    g = 255;
    b = 0;
  }

  return `rgb(${r}, ${g}, ${b})`;
}

// Renderizar mapa en elemento HTML
function renderBrazilMap(data, containerId = 'mapContainer') {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  
  const mapSvg = createBrazilMap(data);
  container.appendChild(mapSvg);

  // Agregar leyenda textual debajo
  const legend = document.createElement('div');
  legend.className = 'map-legend';
  legend.innerHTML = `
    <div class="legend-item">
      <div class="legend-color" style="background: rgb(255, 0, 0);"></div>
      <span>Ventas Bajas</span>
    </div>
    <div class="legend-item">
      <div class="legend-color" style="background: rgb(255, 165, 0);"></div>
      <span>Ventas Medias</span>
    </div>
    <div class="legend-item">
      <div class="legend-color" style="background: rgb(0, 255, 0);"></div>
      <span>Ventas Altas</span>
    </div>
  `;
  container.appendChild(legend);
}
