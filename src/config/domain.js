/** Maestros y reglas de dominio compartidas por toda la interfaz. */

export const categories = [
  { id: 'embutidos', name: 'Embutidos', color: '#0ea5e9', soft: 'bg-sky-50 text-sky-700 ring-sky-200' },
  { id: 'lacteos', name: 'Lácteos', color: '#14b8a6', soft: 'bg-teal-50 text-teal-700 ring-teal-200' },
  { id: 'carnes', name: 'Carnes frías', color: '#6366f1', soft: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
]

export const categoryMeta = (name) =>
  categories.find((category) => category.name === name) || categories[0]

/**
 * Umbrales del semáforo de vencimiento (días restantes).
 * ÚNICA fuente de verdad: antes estaban duplicados en tres lugares.
 */
export const EXPIRY_THRESHOLDS = Object.freeze({ critical: 7, warning: 14 })

export const expiryStatus = (daysLeft) => {
  if (daysLeft <= EXPIRY_THRESHOLDS.critical) return 'critical'
  if (daysLeft <= EXPIRY_THRESHOLDS.warning) return 'warning'
  return 'ok'
}

const EXPIRY_META = {
  critical: { label: 'Crítico', tone: 'critical', color: '#ef4444' },
  warning: { label: 'Por vencer', tone: 'warning', color: '#f59e0b' },
  ok: { label: 'Óptimo', tone: 'ok', color: '#10b981' },
}

export const expiryMeta = (daysLeft) => EXPIRY_META[expiryStatus(daysLeft)]
