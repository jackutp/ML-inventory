/**
 * Datos de demostración alineados al contexto del proyecto:
 * "Implementación de una aplicación web con Machine Learning para la gestión
 * de inventarios en Rico Alimentos S.A.C. Arequipa".
 *
 * Los valores son supuestos de trabajo compatibles con la ficha IRD1/IRD2 y
 * deben reemplazarse por la API FastAPI real (POST /auth/login,
 * GET /inventory/skus, POST /forecasting/predict, GET /orders/suggestions).
 */

const DAY = 86_400_000
const BASE_DATE = new Date()

export const addDays = (days, base = BASE_DATE) =>
  new Date(base.getTime() + days * DAY)

export const toISODate = (date) => date.toISOString().slice(0, 10)

export const formatDate = (value, options = {}) =>
  new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    ...options,
  }).format(new Date(value))

export const formatLongDate = (value) =>
  new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))

export const formatSoles = (value, decimals = 2) =>
  new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)

export const formatNumber = (value, decimals = 0) =>
  new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)

export const todayISO = toISODate(BASE_DATE)

/* ------------------------------------------------------------------ */
/* Catálogo y maestros                                                 */
/* ------------------------------------------------------------------ */

export const categories = [
  { id: 'embutidos', name: 'Embutidos', color: '#0ea5e9', soft: 'bg-sky-50 text-sky-700 ring-sky-200' },
  { id: 'lacteos', name: 'Lácteos', color: '#14b8a6', soft: 'bg-teal-50 text-teal-700 ring-teal-200' },
  { id: 'carnes', name: 'Carnes frías', color: '#6366f1', soft: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
]

export const users = [
  {
    id: 'USR-01',
    name: 'Jack Clavijo',
    email: 'admin@ricoalimentos.pe',
    role: 'Administrador',
    initials: 'JC',
    color: 'bg-ink-800',
  },
  {
    id: 'USR-02',
    name: 'María Quispe',
    email: 'jefe.almacen@ricoalimentos.pe',
    role: 'Jefe de Almacén',
    initials: 'MQ',
    color: 'bg-teal-600',
  },
  {
    id: 'USR-03',
    name: 'Luis Chávez',
    email: 'compras@ricoalimentos.pe',
    role: 'Analista de Compras',
    initials: 'LC',
    color: 'bg-sky-600',
  },
  {
    id: 'USR-04',
    name: 'Rosa Mamani',
    email: 'camara@ricoalimentos.pe',
    role: 'Operador de Cámara',
    initials: 'RM',
    color: 'bg-indigo-600',
  },
]

export const ROLE_PERMISSIONS = {
  Administrador: ['*'],
  'Jefe de Almacén': [
    'dashboard',
    'inventory:read',
    'forecast:read',
    'orders:read',
    'orders:approve',
    'alerts',
    'audit:read',
  ],
  'Analista de Compras': [
    'dashboard',
    'inventory:read',
    'inventory:write',
    'forecast:read',
    'forecast:run',
    'orders:read',
    'alerts',
    'audit:read',
  ],
  'Operador de Cámara': [
    'dashboard',
    'inventory:read',
    'inventory:write',
    'alerts',
  ],
}

/* ------------------------------------------------------------------ */
/* SKUs                                                                */
/* ------------------------------------------------------------------ */

const skuSeed = [
  {
    sku: 'EMB-001',
    name: 'Chorizo parrillero 500 g',
    category: 'Embutidos',
    unit: 'paquete',
    avgDaily: 30,
    safetyStock: 80,
    csl: 0.61,
    price: 16.9,
    cost: 10.8,
    temperature: -2.4,
  },
  {
    sku: 'EMB-002',
    name: 'Salchicha huachana 1 kg',
    category: 'Embutidos',
    unit: 'bolsa',
    avgDaily: 24,
    safetyStock: 60,
    csl: 0.58,
    price: 12.5,
    cost: 7.9,
    temperature: -1.8,
  },
  {
    sku: 'EMB-003',
    name: 'Jamón inglés 250 g',
    category: 'Embutidos',
    unit: 'paquete',
    avgDaily: 52,
    safetyStock: 110,
    csl: 0.64,
    price: 13.9,
    cost: 8.6,
    temperature: -2.1,
  },
  {
    sku: 'EMB-004',
    name: 'Mortadela italiana 500 g',
    category: 'Embutidos',
    unit: 'paquete',
    avgDaily: 26,
    safetyStock: 70,
    csl: 0.6,
    price: 9.9,
    cost: 6.2,
    temperature: -2.0,
  },
  {
    sku: 'LAC-001',
    name: 'Yogur griego fresa 1 L',
    category: 'Lácteos',
    unit: 'botella',
    avgDaily: 18,
    safetyStock: 45,
    csl: 0.55,
    price: 11.9,
    cost: 7.4,
    temperature: 3.2,
  },
  {
    sku: 'LAC-002',
    name: 'Queso mantecoso 500 g',
    category: 'Lácteos',
    unit: 'unidad',
    avgDaily: 28,
    safetyStock: 50,
    csl: 0.62,
    price: 18.9,
    cost: 12.1,
    temperature: 4.1,
  },
  {
    sku: 'LAC-003',
    name: 'Leche evaporada 400 g',
    category: 'Lácteos',
    unit: 'lata',
    avgDaily: 60,
    safetyStock: 130,
    csl: 0.66,
    price: 5.9,
    cost: 3.8,
    temperature: 5.0,
  },
  {
    sku: 'LAC-004',
    name: 'Mantequilla con sal 200 g',
    category: 'Lácteos',
    unit: 'unidad',
    avgDaily: 20,
    safetyStock: 30,
    csl: 0.6,
    price: 12.9,
    cost: 8.5,
    temperature: 4.4,
  },
  {
    sku: 'CAR-001',
    name: 'Pechuga de pollo 1 kg',
    category: 'Carnes frías',
    unit: 'bolsa',
    avgDaily: 26,
    safetyStock: 65,
    csl: 0.57,
    price: 22.9,
    cost: 15.2,
    temperature: -1.2,
  },
  {
    sku: 'CAR-002',
    name: 'Bistec de res 500 g',
    category: 'Carnes frías',
    unit: 'bandeja',
    avgDaily: 20,
    safetyStock: 50,
    csl: 0.63,
    price: 27.9,
    cost: 19.4,
    temperature: -0.8,
  },
  {
    sku: 'CAR-003',
    name: 'Pulpa de cerdo 1 kg',
    category: 'Carnes frías',
    unit: 'bolsa',
    avgDaily: 14,
    safetyStock: 35,
    csl: 0.54,
    price: 19.9,
    cost: 13.1,
    temperature: -1.0,
  },
  {
    sku: 'CAR-004',
    name: 'Chuleta de cerdo 1 kg',
    category: 'Carnes frías',
    unit: 'bandeja',
    avgDaily: 16,
    safetyStock: 40,
    csl: 0.61,
    price: 24.9,
    cost: 16.8,
    temperature: -1.4,
  },
]

const lotSeed = [
  ['EMB-001', 'LT-2611-A', 240, 180, 12, 'Cámara A · Rack 1'],
  ['EMB-001', 'LT-2613-B', 300, 240, 25, 'Cámara A · Rack 1'],
  ['EMB-002', 'LT-2608-A', 250, 185, 9, 'Cámara A · Rack 2'],
  ['EMB-003', 'LT-2615-A', 400, 340, 20, 'Cámara A · Rack 2'],
  ['EMB-003', 'LT-2618-B', 320, 300, 33, 'Cámara A · Rack 3'],
  ['EMB-004', 'LT-2605-A', 380, 300, 6, 'Cámara A · Rack 3'],
  ['LAC-001', 'LT-2603-A', 220, 96, 4, 'Cámara B · Rack 1'],
  ['LAC-002', 'LT-2612-A', 380, 310, 16, 'Cámara B · Rack 2'],
  ['LAC-003', 'LT-2620-A', 500, 430, 40, 'Cámara B · Rack 3'],
  ['LAC-003', 'LT-2628-B', 400, 350, 60, 'Cámara B · Rack 3'],
  ['LAC-004', 'LT-2609-A', 280, 245, 13, 'Cámara B · Rack 4'],
  ['CAR-001', 'LT-2601-A', 260, 145, 2, 'Cámara C · Rack 1'],
  ['CAR-002', 'LT-2607-A', 320, 260, 8, 'Cámara C · Rack 1'],
  ['CAR-003', 'LT-2604-A', 180, 88, 5, 'Cámara C · Rack 2'],
  ['CAR-004', 'LT-2609-B', 240, 195, 10, 'Cámara C · Rack 2'],
]

const skuMap = new Map(skuSeed.map((item) => [item.sku, item]))

export const lots = lotSeed.map(([sku, code, initial, current, expiryIn, location], index) => {
  const product = skuMap.get(sku)
  const expiry = addDays(expiryIn)
  const daysLeft = expiryIn
  return {
    id: `LOT-${String(index + 1).padStart(3, '0')}`,
    sku,
    product: product.name,
    category: product.category,
    code,
    production: toISODate(addDays(-(28 - index))),
    expiry: toISODate(expiry),
    daysLeft,
    initial,
    current,
    location,
    temperature: product.temperature,
    status: daysLeft <= 7 ? 'critical' : daysLeft <= 14 ? 'warning' : 'ok',
    unit: product.unit,
  }
})

const stockBySku = lots.reduce((acc, lot) => {
  acc[lot.sku] = (acc[lot.sku] || 0) + lot.current
  return acc
}, {})

export const skus = skuSeed.map((item, index) => {
  const stock = stockBySku[item.sku] || 0
  const reorderPoint = Math.round(item.avgDaily * 9 + item.safetyStock)
  const coverage = stock / item.avgDaily
  return {
    ...item,
    id: `SKU-${String(index + 1).padStart(2, '0')}`,
    stock,
    reorderPoint,
    coverage: Number(coverage.toFixed(1)),
    status: stock <= reorderPoint ? 'reorder' : coverage <= 5 ? 'watch' : 'ok',
  }
})

export const skuById = new Map(skus.map((item) => [item.sku, item]))

export const categoryMeta = (name) =>
  categories.find((category) => category.name === name) || categories[0]

/* ------------------------------------------------------------------ */
/* Series de demanda y pronóstico                                      */
/* ------------------------------------------------------------------ */

const seededNoise = (seed) => {
  const value = Math.sin(seed * 91.345 + 17.23) * 10_000
  return value - Math.floor(value)
}

const isWeekend = (date) => [0, 6].includes(date.getDay())

const demandFor = (sku, date, index, horizonOffset = 0) => {
  const weekendFactor = isWeekend(date) ? 1.26 : 1
  const drift = 1 + horizonOffset * 0.006
  const noise = 0.82 + seededNoise(index + sku.sku.charCodeAt(0)) * 0.36
  return Math.max(1, Math.round(sku.avgDaily * weekendFactor * drift * noise))
}

const metricsFor = (sku) => {
  const base = sku.avgDaily
  const wape = 6.4 + seededNoise(base) * 3.4
  const mae = base * (0.16 + seededNoise(base + 1) * 0.05)
  const rmse = mae * (1.32 + seededNoise(base + 2) * 0.24)
  const mase = 0.62 + seededNoise(base + 3) * 0.2
  const r2 = 0.78 + seededNoise(base + 4) * 0.08
  return {
    wape: Number(wape.toFixed(1)),
    mae: Number(mae.toFixed(1)),
    rmse: Number(rmse.toFixed(1)),
    mase: Number(mase.toFixed(2)),
    r2: Number(r2.toFixed(2)),
  }
}

export const getForecast = (skuId, horizon = 14, historyDays = 14) => {
  const sku = skuById.get(skuId) || skus[0]
  const labels = []
  const actual = []
  const forecast = []
  const lower = []
  const upper = []

  for (let i = historyDays - 1; i >= 0; i -= 1) {
    const date = addDays(-i)
    labels.push(toISODate(date))
    actual.push(demandFor(sku, date, i + 3))
    forecast.push(null)
    lower.push(null)
    upper.push(null)
  }

  for (let i = 1; i <= horizon; i += 1) {
    const date = addDays(i)
    const value = demandFor(sku, date, i + 40, i)
    labels.push(toISODate(date))
    actual.push(null)
    forecast.push(value)
    lower.push(Math.max(1, Math.round(value * 0.8)))
    upper.push(Math.round(value * 1.2))
  }

  return {
    sku,
    labels,
    actual,
    forecast,
    lower,
    upper,
    metrics: metricsFor(sku),
  }
}

export const forecastHistory = [
  { week: 'S-10', wape: 9.8 },
  { week: 'S-9', wape: 9.2 },
  { week: 'S-8', wape: 10.4 },
  { week: 'S-7', wape: 11.6 },
  { week: 'S-6', wape: 12.4 },
  { week: 'S-5', wape: 10.1 },
  { week: 'S-4', wape: 8.9 },
  { week: 'S-3', wape: 8.6 },
  { week: 'S-2', wape: 8.2 },
  { week: 'S-1', wape: 8.4 },
]

export const modelComparison = [
  { model: 'Ingenuo estacional', type: 'Referencia', wape: 18.6, mae: 31.4, rmse: 44.2, mase: 1.0, r2: 0.42 },
  { model: 'Media móvil simple', type: 'Referencia', wape: 15.2, mae: 26.1, rmse: 37.5, mase: 0.84, r2: 0.55 },
  { model: 'ETS / ARIMA', type: 'Referencia', wape: 12.8, mae: 21.4, rmse: 30.9, mase: 0.7, r2: 0.68 },
  { model: 'Random Forest', type: 'Candidato', wape: 10.1, mae: 17.2, rmse: 25.4, mase: 0.55, r2: 0.74 },
  { model: 'XGBoost', type: 'Candidato', wape: 8.4, mae: 12.6, rmse: 18.2, mase: 0.41, r2: 0.81, selected: true },
  { model: 'LightGBM', type: 'Candidato', wape: 8.9, mae: 13.4, rmse: 19.1, mase: 0.44, r2: 0.79 },
  { model: 'LSTM (opcional)', type: 'Candidato', wape: 9.6, mae: 15.8, rmse: 22.7, mase: 0.51, r2: 0.76 },
]

export const inferenceLogs = [
  { id: 'INF-1042', at: 'Hoy · 09:42', endpoint: 'POST /forecasting/predict', skus: 48, latency: 1180, status: 'ok' },
  { id: 'INF-1041', at: 'Hoy · 09:31', endpoint: 'GET /orders/suggestions', skus: 12, latency: 182, status: 'ok' },
  { id: 'INF-1040', at: 'Hoy · 09:15', endpoint: 'GET /inventory/skus', skus: 48, latency: 96, status: 'ok' },
  { id: 'INF-1039', at: 'Ayer · 18:02', endpoint: 'POST /forecasting/predict', skus: 48, latency: 1264, status: 'ok' },
  { id: 'INF-1038', at: 'Ayer · 17:48', endpoint: 'POST /auth/login', skus: 0, latency: 214, status: 'ok' },
  { id: 'INF-1037', at: 'Ayer · 12:20', endpoint: 'POST /forecasting/predict', skus: 48, latency: 1488, status: 'warn' },
  { id: 'INF-1036', at: 'Ayer · 08:05', endpoint: 'GET /inventory/skus', skus: 48, latency: 104, status: 'ok' },
  { id: 'INF-1035', at: '03 nov · 19:11', endpoint: 'GET /orders/suggestions', skus: 12, latency: 168, status: 'ok' },
]

export const serverStats = {
  availability: 99.72,
  avgLatency: 186,
  p95Latency: 412,
  successRate: 99.94,
  requestsToday: 1284,
  lastTraining: '02 nov 2026 · 03:00',
  modelVersion: 'xgb-perishable-v1.4.2',
  datasetRows: 45_120,
  ksPvalue: 0.18,
  retrainTriggered: false,
}

/* ------------------------------------------------------------------ */
/* Indicadores y agregados                                             */
/* ------------------------------------------------------------------ */

export const dashboardKpis = {
  fillRate: { value: 94.2, delta: 1.8, target: 94, suffix: '%' },
  wasteRate: { value: 2.8, delta: -1.6, target: 3.5, suffix: '%' },
  wasteCost: { value: 12_480, delta: -18.4, suffix: '' },
  rotation: { value: 6.4, delta: 0.9, suffix: 'x' },
  occupancy: { value: 78, delta: 4.2, target: 85, suffix: '%' },
  stockoutRate: { value: 2.1, delta: -1.1, target: 3, suffix: '%' },
}

export const weeklyKpis = [
  { week: 'S-7', fillRate: 91.2, wasteCost: 18_900, stockout: 4.4 },
  { week: 'S-6', fillRate: 91.8, wasteCost: 19_750, stockout: 4.1 },
  { week: 'S-5', fillRate: 92.4, wasteCost: 17_300, stockout: 3.8 },
  { week: 'S-4', fillRate: 92.1, wasteCost: 16_800, stockout: 3.6 },
  { week: 'S-3', fillRate: 93.0, wasteCost: 15_450, stockout: 3.1 },
  { week: 'S-2', fillRate: 93.6, wasteCost: 13_900, stockout: 2.7 },
  { week: 'S-1', fillRate: 94.2, wasteCost: 12_480, stockout: 2.1 },
]

export const categoryStock = categories.map((category) => {
  const items = skus.filter((sku) => sku.category === category.name)
  const units = items.reduce((sum, sku) => sum + sku.stock, 0)
  const value = items.reduce((sum, sku) => sum + sku.stock * sku.cost, 0)
  return { ...category, units, value, skus: items.length }
})

export const inventorySummary = {
  lots: lots.length,
  units: lots.reduce((sum, lot) => sum + lot.current, 0),
  value: lots.reduce((sum, lot) => {
    const sku = skuById.get(lot.sku)
    return sum + lot.current * sku.cost
  }, 0),
  critical: lots.filter((lot) => lot.status === 'critical').length,
  warning: lots.filter((lot) => lot.status === 'warning').length,
  ok: lots.filter((lot) => lot.status === 'ok').length,
}

const daysOfCover = (sku) => Math.max(0, sku.stock / sku.avgDaily)

export const recommendations = skus
  .filter((sku) => sku.stock <= sku.reorderPoint)
  .map((sku, index) => {
    const quantity = Math.max(0, Math.ceil(sku.avgDaily * 14 + sku.safetyStock - sku.stock))
    const coverage = daysOfCover(sku)
    return {
      id: `OC-${String(index + 1).padStart(3, '0')}`,
      sku: sku.sku,
      product: sku.name,
      category: sku.category,
      unit: sku.unit,
      stock: sku.stock,
      reorderPoint: sku.reorderPoint,
      safetyStock: sku.safetyStock,
      csl: sku.csl,
      coverage: Number(coverage.toFixed(1)),
      leadTime: 2,
      quantity,
      unitCost: sku.cost,
      total: Number((quantity * sku.cost).toFixed(2)),
      priority: coverage <= 3 ? 'alta' : coverage <= 6 ? 'media' : 'baja',
      suggestedDate: toISODate(addDays(coverage <= 3 ? 0 : 1)),
    }
  })
  .sort((a, b) => a.coverage - b.coverage)

export const recommendationSummary = {
  count: recommendations.length,
  units: recommendations.reduce((sum, item) => sum + item.quantity, 0),
  total: recommendations.reduce((sum, item) => sum + item.total, 0),
  avgCsl: recommendations.reduce((sum, item) => sum + item.csl, 0) / (recommendations.length || 1),
}

export const alerts = [
  ...lots
    .filter((lot) => lot.status !== 'ok')
    .map((lot, index) => ({
      id: `ALT-V-${index + 1}`,
      type: 'vencimiento',
      severity: lot.status,
      title: lot.status === 'critical' ? 'Lote crítico por vencer' : 'Lote próximo a vencer',
      product: lot.product,
      sku: lot.sku,
      lot: lot.code,
      detail:
        lot.status === 'critical'
          ? `Vence en ${lot.daysLeft} días · ${lot.current} ${lot.unit} en riesgo`
          : `Vence en ${lot.daysLeft} días · programar rotación`,
      date: lot.expiry,
      daysLeft: lot.daysLeft,
      location: lot.location,
    })),
  ...skus
    .filter((sku) => sku.stock <= sku.reorderPoint)
    .map((sku, index) => ({
      id: `ALT-S-${index + 1}`,
      type: 'stock',
      severity: sku.stock <= sku.safetyStock ? 'critical' : 'warning',
      title: 'Stock por debajo del punto de reposición',
      product: sku.name,
      sku: sku.sku,
      lot: '—',
      detail: `Stock ${sku.stock} ${sku.unit} · ROP ${sku.reorderPoint} · cobertura ${sku.coverage} días`,
      date: todayISO,
      location: 'Almacén frigorífico',
    })),
].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'critical' ? -1 : 1))

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

export const expiryMeta = (daysLeft) => {
  if (daysLeft <= 7) return { label: 'Crítico', tone: 'critical', color: '#ef4444' }
  if (daysLeft <= 14) return { label: 'Por vencer', tone: 'warning', color: '#f59e0b' }
  return { label: 'Óptimo', tone: 'ok', color: '#10b981' }
}

export const getSkuForecastPoint = (skuId, horizon = 7) => {
  const { forecast } = getForecast(skuId, horizon)
  const values = forecast.filter((value) => value !== null)
  return values.reduce((sum, value) => sum + value, 0)
}

export const totalForecastUnits = getSkuForecastPoint('EMB-001', 14)
