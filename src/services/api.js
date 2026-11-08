import axios from 'axios'
import {
  alerts,
  getForecast,
  inferenceLogs,
  lots,
  modelComparison,
  recommendations,
  skus,
  users,
} from '../data/mockData'

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 8_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('frio.token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const delay = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms))

const encodeToken = (payload) =>
  `demo.${btoa(unescape(encodeURIComponent(JSON.stringify(payload))))}.signature`

export async function login({ email, password, role }) {
  if (USE_MOCK) {
    await delay(700)
    const user =
      users.find((item) => item.email.toLowerCase() === email.toLowerCase()) ||
      users.find((item) => item.role === role) ||
      users[0]
    if (!password || password.length < 4) {
      throw new Error('La contraseña debe tener al menos 4 caracteres.')
    }
    return {
      token: encodeToken({ sub: user.id, role: user.role, exp: Date.now() + 86_400_000 }),
      user,
    }
  }

  const { data } = await api.post('/auth/login', { email, password })
  return data
}

export async function fetchInventory() {
  if (USE_MOCK) {
    await delay(320)
    return { skus, lots }
  }
  const { data } = await api.get('/inventory/skus')
  return data
}

export async function fetchForecast(skuId, horizon = 14) {
  if (USE_MOCK) {
    await delay(850)
    return getForecast(skuId, horizon)
  }
  const { data } = await api.post('/forecasting/predict', { sku: skuId, horizon })
  return data
}

export async function fetchRecommendations() {
  if (USE_MOCK) {
    await delay(300)
    return recommendations
  }
  const { data } = await api.get('/orders/suggestions')
  return data
}

export async function approveOrderSuggestions(ids) {
  if (USE_MOCK) {
    await delay(600)
    return { approved: ids, at: new Date().toISOString() }
  }
  const { data } = await api.post('/orders/suggestions/approve', { ids })
  return data
}

export async function fetchAlerts() {
  if (USE_MOCK) {
    await delay(250)
    return alerts
  }
  const { data } = await api.get('/alerts')
  return data
}

export async function fetchAudit() {
  if (USE_MOCK) {
    await delay(300)
    return { modelComparison, inferenceLogs }
  }
  const { data } = await api.get('/audit')
  return data
}

export async function retrainModel() {
  if (USE_MOCK) {
    await delay(1_600)
    return { status: 'completed', version: 'xgb-perishable-v1.4.3', at: new Date().toISOString() }
  }
  const { data } = await api.post('/ml/retrain')
  return data
}

export const isMockMode = USE_MOCK
