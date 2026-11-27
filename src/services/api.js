import axios from 'axios'
import { API_URL, USE_MOCK } from '../config/env'
import { withExpiry } from '../lib/inventory'

/**
 * Capa de servicios: ÚNICO punto por el que la interfaz obtiene datos.
 *
 * - Modo real (por defecto): consume la API FastAPI con Axios.
 * - Modo demo (VITE_USE_MOCK=true): delega en ./mock/mockApi, que se carga con
 *   importación dinámica. En un build de producción en modo real esa rama es
 *   código muerto y los datos simulados no se incluyen en el bundle.
 *
 * Ninguna página ni componente debe importar `services/mock/*` directamente.
 */

export const api = axios.create({
  baseURL: API_URL,
  timeout: 8_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('frio.token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const loadMock = () => import('./mock/mockApi')

/* ------------------------------ Autenticación ------------------------------ */

export async function login({ email, password, role }) {
  if (USE_MOCK) return (await loadMock()).login({ email, password, role })
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

/** Perfiles de demostración para la pantalla de login (vacío fuera del modo demo). */
export async function fetchDemoUsers() {
  if (USE_MOCK) return (await loadMock()).demoUsers
  return []
}

/* --------------------------------- Panel ---------------------------------- */

export async function fetchDashboard() {
  if (USE_MOCK) return (await loadMock()).fetchDashboard()
  const { data } = await api.get('/dashboard')
  return data
}

/* -------------------------------- Inventario ------------------------------- */

export async function fetchInventory() {
  const data = USE_MOCK
    ? await (await loadMock()).fetchInventory()
    : (await api.get('/inventory/skus')).data
  // `daysLeft` y `status` se derivan de la fecha de vencimiento (una sola regla).
  return { ...data, lots: data.lots.map((lot) => withExpiry(lot)) }
}

export async function createLot(payload) {
  const lot = USE_MOCK
    ? await (await loadMock()).createLot(payload)
    : (await api.post('/inventory/lots', payload)).data
  return withExpiry(lot)
}

/* ------------------------------ Modelo / ML ------------------------------- */

export async function fetchModelInfo() {
  if (USE_MOCK) return (await loadMock()).fetchModelInfo()
  const { data } = await api.get('/ml/model')
  return data
}

export async function fetchForecast(skuId, horizon = 14) {
  if (USE_MOCK) return (await loadMock()).fetchForecast(skuId, horizon)
  const { data } = await api.post('/forecasting/predict', { sku: skuId, horizon })
  return data
}

export async function retrainModel() {
  if (USE_MOCK) return (await loadMock()).retrainModel()
  const { data } = await api.post('/ml/retrain')
  return data
}

export async function fetchAudit() {
  if (USE_MOCK) return (await loadMock()).fetchAudit()
  const { data } = await api.get('/audit')
  return data
}

/* -------------------------------- Reposición ------------------------------- */

export async function fetchRecommendations() {
  if (USE_MOCK) return (await loadMock()).fetchRecommendations()
  const { data } = await api.get('/orders/suggestions')
  return data
}

export async function approveOrderSuggestions(ids) {
  if (USE_MOCK) return (await loadMock()).approveOrderSuggestions(ids)
  const { data } = await api.post('/orders/suggestions/approve', { ids })
  return data
}

/* --------------------------------- Alertas -------------------------------- */

export async function fetchAlerts() {
  if (USE_MOCK) return (await loadMock()).fetchAlerts()
  const { data } = await api.get('/alerts')
  return data
}

export async function resolveAlert(id) {
  if (USE_MOCK) return (await loadMock()).resolveAlert(id)
  const { data } = await api.post(`/alerts/${encodeURIComponent(id)}/resolve`)
  return data
}

export const isMockMode = USE_MOCK
