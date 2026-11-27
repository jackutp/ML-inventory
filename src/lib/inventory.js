import { categories, expiryStatus } from '../config/domain'
import { daysUntil } from './dates'

/**
 * Añade `daysLeft` y `status` calculados a partir de la fecha de vencimiento.
 * Se recalculan al leer, así nunca quedan desactualizados ni dependen de que
 * el backend los envíe.
 */
export const withExpiry = (lot, now = new Date()) => {
  const daysLeft = daysUntil(lot.expiry, now)
  return { ...lot, daysLeft, status: expiryStatus(daysLeft) }
}

export const summarizeRecommendations = (items) => ({
  count: items.length,
  units: items.reduce((sum, item) => sum + item.quantity, 0),
  total: items.reduce((sum, item) => sum + item.total, 0),
  avgCsl: items.reduce((sum, item) => sum + item.csl, 0) / (items.length || 1),
})

export const buildCategoryStock = (skus) =>
  categories.map((category) => {
    const items = skus.filter((sku) => sku.category === category.name)
    return {
      ...category,
      units: items.reduce((sum, sku) => sum + sku.stock, 0),
      value: items.reduce((sum, sku) => sum + sku.stock * sku.cost, 0),
      skus: items.length,
    }
  })
