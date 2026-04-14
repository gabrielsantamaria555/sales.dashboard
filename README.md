# 📊 Dashboard de Análisis de Ventas - Brasil 2025

Un dashboard interactivo completo para análisis de ventas con filtros dinámicos en cascada, visualización de datos en tiempo real y mapa geográfico de Brasil.

## ✨ Características

- **📈 9 Visualizaciones de Datos** con Chart.js
  - Series temporales (Evolución de ventas mensuales)
  - Gráficos de barras (Regiones, Productos, Vendedores, Clientes)
  - Gráfico de pastel/dona (Distribución por familia de productos)
  - Mapa interactivo de Brasil (NEW)

- **🎯 Sistema de Filtros en Cascada**
  - Filtra por: Estado → Región → Vendedor → Producto
  - Todos los gráficos y KPIs se actualizan automáticamente
  - Botón para limpiar filtros rápidamente

- **📊 KPIs en Tiempo Real**
  - Ventas Totales (en USD)
  - Volumen Total (en toneladas)
  - Número de Operaciones
  - Ticket Promedio por venta
  - Actualización dinámica según filtros seleccionados

- **🗺️ Mapa Interactivo de Brasil**
  - 11 estados brasileños representados
  - Colores dinámicos basados en volumen de ventas (Rojo → Amarillo → Verde)
  - Tooltips informativos al pasar el mouse
  - Leyenda visual de intensidad de ventas

- **📱 Diseño Responsive**
  - Sidebar toggleable en mobile (hamburguesa)
  - Layouts adaptativos para tablets y celulares
  - Interfaz completa accesible desde cualquier dispositivo

- **🎨 Tema Oscuro Moderno**
  - Colores: Oro/Amarillo sobre fondo oscuro
  - Variables CSS para personalización fácil
  - Transiciones suaves y efectos hover

## 📁 Estructura del Proyecto

```
proyecto_2/
├── index.html                    # Punto de entrada (estructura HTML)
├── README.md                     # Este archivo
├── .gitignore                    # Archivos excluidos de git
│
├── css/
│   ├── styles.css               # Estilos principales
│   └── (sidebar.css incluido en styles.css)
│
├── js/
│   ├── utils.js                 # Funciones auxiliares (formateo, filtros)
│   ├── charts.js                # Funciones para crear gráficos
│   ├── brazil-map.js            # Mapa SVG interactivo
│   └── dashboard.js             # Lógica principal y orquestación
│
└── data/
    └── sales-data.json          # 637 registros de ventas (2025)
```

## 🚀 Uso Local

### Opción 1: Servidor Python Simple (Recomendado)
```bash
cd proyecto_2
python -m http.server 8000
# Luego abre: http://localhost:8000
```

### Opción 2: Node.js with http-server
```bash
npx http-server
```

### Opción 3: Live Server (VS Code)
Instala la extensión "Live Server" y click derecho en `index.html` → "Open with Live Server"

## 🌐 Deploy a GitHub Pages

### Paso 1: Crear repositorio en GitHub
```bash
git init
git add .
git commit -m "Dashboard ventas inicial"
git remote add origin https://github.com/tu-usuario/proyecto_2.git
git branch -M main
git push -u origin main
```

### Paso 2: Habilitar GitHub Pages
1. Ve a: `Settings` → `Pages`
2. Selecciona Source: `Deploy from a branch`
3. Selecciona rama: `main` y folder: `/ (root)`
4. Espera 1-2 minutos para el deploy

### Acceso
- Tu dashboard estará disponible en: `https://tu-usuario.github.io/proyecto_2/`

## 📊 Datos

El dashboard incluye **637 operaciones de ventas del 2025** con los siguientes campos:

- **Temporales**: Fecha Operación
- **Actores**: Vendedor, Cliente
- **Ubicación**: Estado, Región (11 estados brasileños)
- **Producto**: Código (NAZOE, KMAX, PSOIL)
- **Métricas**: Volumen (tn), Precio Unitario ($/tn), Monto Total ($)

Los datos están en `data/sales-data.json` en formato JSON puro para máxima compatibilidad.

## 🛠️ Stack Tecnológico

- **Frontend**: HTML5, CSS3, JavaScript vanilla (ES6+)
- **Gráficos**: Chart.js 4.4.0 (CDN)
- **Mapa**: SVG nativo + DOM manipulation
- **Datos**: JSON estático (sin backend necesario)
- **Deploy**: GitHub Pages (gratis, sin limitaciones)

**Sin dependencias npm** - Corre directamente en navegadores modernos.

## 🎨 Personalización

### Cambiar colores
Edita las variables CSS en `css/styles.css`:
```css
:root {
  --accent-primary: #f4b942;    /* Color principal (oro) */
  --bg-primary: #1a1d23;         /* Fondo oscuro */
  --text-primary: #e8eaed;       /* Texto claro */
  /* ... más variables */
}
```

### Agregar/Remover gráficos
- Edita `index.html` para agregar carriles (`<div class="chart-card">`)
- Crea la función correspondiente en `js/charts.js`
- Llámala en `updateAllCharts()` en `dashboard.js`

### Cambiar filtros
En `dashboard.js`, modifica `filterState` y `setupFilterSelects()` para agregar nuevos criterios de filtrado.

## 📝 Notas Técnicas

- **Compatibilidad**: Navegadores modernos (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- **Performance**: Todos los cálculos ocurren en el cliente (< 500ms redibujado)
- **Persistencia**: Los filtros NO se guardan (cada carga vuelve a valores por defecto)
  - Para persistencia: agregar `localStorage` en `dashboard.js`
- **Limitaciones**: 
  - No hay conexión a base de datos (datos estáticos)
  - Sin paginación (637 registros procesados en memoria)
  - Sin exportación a Excel/PDF (requeriría librerías adicionales)

## 🔮 Mejoras Futuras

- [ ] Exportar datos a CSV/Excel
- [ ] Selector de rango de fechas
- [ ] Gráficos adicionales por tipo (comparativas, forecasts)
- [ ] Persistencia de filtros en URL params y localStorage
- [ ] Modo tema claro
- [ ] Gráfico de correlaciones (productos más vendidos juntos)
- [ ] Backend API para datos en tiempo real

## 📧 Contacto

Proyecto creado con ❤️ para análisis de ventas en Brasil - 2025

---

**Última actualización**: 14 de abril de 2026
