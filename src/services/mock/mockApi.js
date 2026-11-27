/**
 * Implementación simulada del contrato de la API. SOLO se carga cuando
 * VITE_USE_MOCK=true (importación dinámica en services/api.js), por lo que no
 * forma parte del bundle de una compilación en modo real.
 *
 * Mantiene un pequeño estado en memoria para que las mutaciones (registrar
 * lote, resolver alerta) sobrevivan a la navegación dentro de la sesión.
 */
import {
  alerts as seedAlerts,
  dashboardKpis,
  forecastHistory,
  getForecast,
  inferenceLogs,
  lots as seedLots,
  modelComparison,
  qualityMetrics,
  recommendations,
  serverStats,
  skus,
  users,
  weeklyKpis,
} from './mockData'

// Escala de latencias simuladas (los tests la ponen en 0).
const DELAY_SCALE = Number(import.meta.env.VITE_MOCK_DELAY_SCALE ?? 1)
const delay = (ms = 450) =>
  DELAY_SCALE > 0 ? new Promise((resolve) => setTimeout(resolve, ms * DELAY_SCALE)) : Promise.resolve()

const encodeToken = (payload) =>
  `demo.${btoa(unescape(encodeURIComponent(JSON.stringify(payload))))}.signature`

const lotStore = [...seedLots]
const resolvedAlerts = new Set()

const modelInfo = () => ({
  version: serverStats.modelVersion,
  lastTraining: serverStats.lastTraining,
  datasetRows: serverStats.datasetRows,
  algorithm: 'XGBoost Regressor',
  split: '70 / 15 / 15 temporal',
  comparison: modelComparison,
})

// Contraseña de las cuentas de demostración (solo existe en el chunk del modo demo).
export const demoUsers = users.map((user) => ({ ...user, demoPassword: 'demo1234' }))

export async function login({ email, password }) {
  await delay(700)
  const user = users.find((item) => item.email.toLowerCase() === String(email ?? '').toLowerCase())
  if (!user) throw new Error('Credenciales inválidas.')
  if (!password || password.length < 4) {
    throw new Error('La contraseña debe tener al menos 4 caracteres.')
  }
  return {
    token: encodeToken({ sub: user.id, role: user.role, exp: Date.now() + 86_400_000 }),
    user,
  }
}

export async function fetchDashboard() {
  await delay(300)
  return { kpis: dashboardKpis, weeklyKpis, updatedAt: new Date().toISOString() }
}

export async function fetchModelInfo() {
  await delay(200)
  return modelInfo()
}

export async function fetchInventory() {
  await delay(320)
  return { skus, lots: lotStore }
}

export async function createLot(payload) {
  await delay(450)
  const sku = skus.find((item) => item.sku === payload.sku)
  if (!sku) throw new Error('El SKU seleccionado no existe en el catálogo.')
  if (lotStore.some((lot) => lot.sku === payload.sku && lot.code === payload.code)) {
    throw new Error(`Ya existe el lote ${payload.code} para ${payload.sku}.`)
  }
  const lot = {
    id: `LOT-${String(lotStore.length + 1).padStart(3, '0')}-N`,
    sku: sku.sku,
    product: sku.name,
    category: sku.category,
    code: payload.code,
    production: payload.production,
    expiry: payload.expiry,
    initial: payload.quantity,
    current: payload.quantity,
    location: payload.location,
    temperature: payload.temperature,
    unit: sku.unit,
  }
  lotStore.unshift(lot)
  return lot
}

export async function fetchForecast(skuId, horizon = 14) {
  await delay(850)
  return getForecast(skuId, horizon)
}

export async function fetchRecommendations() {
  await delay(300)
  return recommendations
}

export async function approveOrderSuggestions(ids) {
  await delay(600)
  return { approved: ids, at: new Date().toISOString() }
}

export async function fetchAlerts() {
  await delay(250)
  return seedAlerts.filter((alert) => !resolvedAlerts.has(alert.id))
}

export async function resolveAlert(id) {
  await delay(250)
  resolvedAlerts.add(id)
  return { id, resolved: true }
}

export async function fetchAudit() {
  await delay(300)
  return {
    model: modelInfo(),
    serverStats,
    inferenceLogs,
    forecastHistory,
    quality: qualityMetrics,
  }
}

export async function retrainModel() {
  await delay(1_600)
  return { status: 'completed', version: 'xgb-perishable-v1.4.3', at: new Date().toISOString() }
}
