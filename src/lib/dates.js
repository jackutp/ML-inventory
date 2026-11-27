/**
 * Utilidades de fecha independientes de la zona horaria del navegador.
 *
 * Reglas:
 *  - Una fecha "de calendario" (YYYY-MM-DD: vencimiento, producción…) se trata
 *    siempre como día de calendario, nunca como instante. Internamente usa UTC
 *    solo como aritmética de días, de modo que no hay desfases por zona/DST.
 *  - "Hoy" y las horas se calculan en la zona del negocio (APP_TIMEZONE).
 */

export const APP_TIMEZONE = 'America/Lima'

const DAY = 86_400_000
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export const isDateOnly = (value) => typeof value === 'string' && ISO_DATE.test(value)

const utcMs = (iso) => {
  const match = ISO_DATE.exec(iso)
  if (!match) throw new RangeError(`Fecha ISO inválida: ${iso}`)
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

const isoFromUtcMs = (ms) => new Date(ms).toISOString().slice(0, 10)

/** true solo para fechas reales (rechaza '', 'abc' y también 2026-02-31). */
export const isValidISODate = (value) => isDateOnly(value) && isoFromUtcMs(utcMs(value)) === value

/** Fecha de hoy (YYYY-MM-DD) en la zona del negocio. */
export const todayLocal = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const pick = (type) => parts.find((part) => part.type === type).value
  return `${pick('year')}-${pick('month')}-${pick('day')}`
}

export const addDaysISO = (iso, days) => isoFromUtcMs(utcMs(iso) + days * DAY)

export const daysBetween = (fromIso, toIso) => Math.round((utcMs(toIso) - utcMs(fromIso)) / DAY)

/** Días que faltan desde hoy (zona del negocio) hasta una fecha de calendario. */
export const daysUntil = (iso, now = new Date()) => daysBetween(todayLocal(now), iso)

/** Día de la semana de una fecha de calendario (0 = domingo). */
export const weekdayOf = (iso) => new Date(utcMs(iso)).getUTCDay()

/** Hora actual (0-23) en la zona del negocio. */
export const currentHour = (now = new Date()) =>
  Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: APP_TIMEZONE,
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(now),
  )

const toDate = (value) => {
  if (value instanceof Date) return value
  return isDateOnly(value) ? new Date(utcMs(value)) : new Date(value)
}

// Fechas de calendario se formatean en UTC (el mismo día que se guardó);
// instantes se formatean en la zona del negocio.
const zoneFor = (value) => (isDateOnly(value) ? 'UTC' : APP_TIMEZONE)

const format = (value, options) =>
  new Intl.DateTimeFormat('es-PE', { timeZone: zoneFor(value), ...options }).format(toDate(value))

export const formatDate = (value, options = {}) =>
  format(value, { day: '2-digit', month: 'short', ...options })

export const formatLongDate = (value) =>
  format(value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export const formatTime = (value) => format(value, { hour: '2-digit', minute: '2-digit' })
