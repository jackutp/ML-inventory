import { describe, expect, it } from 'vitest'
import { expiryStatus } from '../config/domain'
import { daysUntil } from '../lib/dates'
import {
  createLot,
  fetchAlerts,
  fetchAudit,
  fetchDashboard,
  fetchDemoUsers,
  fetchForecast,
  fetchInventory,
  fetchModelInfo,
  fetchRecommendations,
  login,
  resolveAlert,
} from './api'

describe('servicios en modo demo', () => {
  it('login rechaza correos desconocidos (antes entraba como Administrador)', async () => {
    await expect(login({ email: 'nadie@ejemplo.pe', password: 'abcd' })).rejects.toThrow(
      'Credenciales inválidas',
    )
  })

  it('login valida la contraseña y devuelve token + usuario', async () => {
    const [demo] = await fetchDemoUsers()
    await expect(login({ email: demo.email, password: 'ab' })).rejects.toThrow(/al menos 4/)
    const session = await login({ email: demo.email, password: demo.demoPassword })
    expect(session.token).toBeTruthy()
    expect(session.user.role).toBe(demo.role)
    expect(session.user).not.toHaveProperty('demoPassword')
  })

  it('fetchInventory deriva daysLeft y status de la fecha de vencimiento', async () => {
    const { skus, lots } = await fetchInventory()
    expect(skus.length).toBeGreaterThan(0)
    for (const lot of lots) {
      expect(lot.daysLeft).toBe(daysUntil(lot.expiry))
      expect(lot.status).toBe(expiryStatus(lot.daysLeft))
    }
  })

  it('createLot registra el lote, calcula su estado y rechaza duplicados', async () => {
    const { skus } = await fetchInventory()
    const payload = {
      sku: skus[0].sku,
      code: 'LT-TEST-01',
      production: '2026-11-01',
      expiry: '2026-12-31',
      quantity: 25,
      location: 'Cámara A · Rack 1',
      temperature: -2,
    }
    const created = await createLot(payload)
    expect(created).toMatchObject({ code: 'LT-TEST-01', current: 25, product: skus[0].name })
    expect(created.status).toBe(expiryStatus(created.daysLeft))

    const { lots } = await fetchInventory()
    expect(lots.some((lot) => lot.id === created.id)).toBe(true)
    await expect(createLot(payload)).rejects.toThrow(/Ya existe/)
    await expect(createLot({ ...payload, sku: 'NO-EXISTE', code: 'X' })).rejects.toThrow(/no existe/)
  })

  it('resolveAlert quita la alerta de la lista', async () => {
    const before = await fetchAlerts()
    expect(before.length).toBeGreaterThan(0)
    await resolveAlert(before[0].id)
    const after = await fetchAlerts()
    expect(after.some((alert) => alert.id === before[0].id)).toBe(false)
    expect(after).toHaveLength(before.length - 1)
  })

  it('el contrato de cada endpoint conserva la forma que consume la UI', async () => {
    const [{ skus }, dashboard, model, audit, orders] = await Promise.all([
      fetchInventory(),
      fetchDashboard(),
      fetchModelInfo(),
      fetchAudit(),
      fetchRecommendations(),
    ])
    expect(dashboard).toHaveProperty('kpis.fillRate.value')
    expect(dashboard.weeklyKpis.length).toBeGreaterThan(0)
    expect(typeof dashboard.updatedAt).toBe('string')
    expect(model).toMatchObject({ version: expect.any(String), datasetRows: expect.any(Number) })
    expect(model.comparison.length).toBeGreaterThan(0)
    expect(audit).toHaveProperty('model.version')
    expect(audit).toHaveProperty('serverStats.p95Latency')
    expect(audit.forecastHistory.length).toBeGreaterThan(0)
    expect(orders[0]).toHaveProperty('suggestedDate')

    const forecast = await fetchForecast(skus[0].sku, 7)
    expect(forecast.forecast.filter((value) => value !== null)).toHaveLength(7)
  })
})
