import { describe, expect, it } from 'vitest'
import { EXPIRY_THRESHOLDS, expiryMeta, expiryStatus } from '../config/domain'
import { buildCategoryStock, summarizeRecommendations, withExpiry } from './inventory'

const NOW = new Date('2026-11-09T02:30:00Z') // 8-nov, 21:30 en Lima

describe('semáforo de vencimiento (única fuente de verdad)', () => {
  it.each([
    [-3, 'critical'],
    [0, 'critical'],
    [EXPIRY_THRESHOLDS.critical, 'critical'],
    [EXPIRY_THRESHOLDS.critical + 1, 'warning'],
    [EXPIRY_THRESHOLDS.warning, 'warning'],
    [EXPIRY_THRESHOLDS.warning + 1, 'ok'],
  ])('%i días → %s', (days, status) => {
    expect(expiryStatus(days)).toBe(status)
    expect(expiryMeta(days).tone).toBe(status)
  })
})

describe('withExpiry', () => {
  it('deriva daysLeft y status de la fecha de vencimiento', () => {
    expect(withExpiry({ expiry: '2026-11-12' }, NOW)).toMatchObject({ daysLeft: 4, status: 'critical' })
    expect(withExpiry({ expiry: '2026-11-20' }, NOW)).toMatchObject({ daysLeft: 12, status: 'warning' })
    expect(withExpiry({ expiry: '2026-12-30' }, NOW)).toMatchObject({ daysLeft: 52, status: 'ok' })
  })

  it('ignora un daysLeft/status desactualizado que venga del servidor', () => {
    const stale = { expiry: '2026-11-12', daysLeft: 99, status: 'ok' }
    expect(withExpiry(stale, NOW)).toMatchObject({ daysLeft: 4, status: 'critical' })
  })
})

describe('resúmenes', () => {
  it('summarizeRecommendations', () => {
    const summary = summarizeRecommendations([
      { quantity: 10, total: 100, csl: 0.5 },
      { quantity: 30, total: 300, csl: 0.7 },
    ])
    expect(summary).toMatchObject({ count: 2, units: 40, total: 400 })
    expect(summary.avgCsl).toBeCloseTo(0.6)
  })

  it('summarizeRecommendations tolera lista vacía', () => {
    expect(summarizeRecommendations([])).toEqual({ count: 0, units: 0, total: 0, avgCsl: 0 })
  })

  it('buildCategoryStock agrupa unidades y valor por categoría', () => {
    const stock = buildCategoryStock([
      { category: 'Lácteos', stock: 10, cost: 2 },
      { category: 'Lácteos', stock: 5, cost: 4 },
      { category: 'Embutidos', stock: 7, cost: 1 },
    ])
    const dairy = stock.find((item) => item.name === 'Lácteos')
    expect(dairy).toMatchObject({ units: 15, value: 40, skus: 2 })
    expect(stock.find((item) => item.name === 'Carnes frías').units).toBe(0)
  })
})
