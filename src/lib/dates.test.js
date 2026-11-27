import { describe, expect, it } from 'vitest'
import {
  addDaysISO,
  currentHour,
  daysBetween,
  daysUntil,
  formatDate,
  formatTime,
  isValidISODate,
  todayLocal,
  weekdayOf,
} from './dates'

// 02:30 UTC del 9-nov-2026 = 21:30 del 8-nov en Lima (UTC-5).
const NIGHT_IN_LIMA = new Date('2026-11-09T02:30:00Z')

describe('todayLocal', () => {
  it('usa la zona del negocio (Lima), no UTC ni la del equipo', () => {
    expect(todayLocal(NIGHT_IN_LIMA)).toBe('2026-11-08') // con toISOString() daba 2026-11-09
    expect(todayLocal(new Date('2026-11-09T04:59:59Z'))).toBe('2026-11-08')
    expect(todayLocal(new Date('2026-11-09T05:00:00Z'))).toBe('2026-11-09')
  })
})

describe('fechas de calendario', () => {
  it('formatDate no desplaza el día (antes mostraba 07 nov)', () => {
    const text = formatDate('2026-11-08')
    expect(text).toMatch(/08/)
    expect(text).not.toMatch(/07/)
  })

  it('addDaysISO cruza meses, años y bisiestos', () => {
    expect(addDaysISO('2026-02-27', 3)).toBe('2026-03-02')
    expect(addDaysISO('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDaysISO('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysISO('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('daysBetween / daysUntil cuentan días de calendario', () => {
    expect(daysBetween('2026-11-08', '2026-11-22')).toBe(14)
    expect(daysBetween('2026-11-22', '2026-11-08')).toBe(-14)
    // De noche en Lima "hoy" sigue siendo el 8: faltan 7 días para el 15 (no 6).
    expect(daysUntil('2026-11-15', NIGHT_IN_LIMA)).toBe(7)
  })

  it('weekdayOf devuelve el día de la semana de la fecha de calendario', () => {
    expect(weekdayOf('2026-11-08')).toBe(0) // domingo
    expect(weekdayOf('2026-11-09')).toBe(1) // lunes
  })

  it('isValidISODate rechaza vacío, texto y fechas imposibles', () => {
    expect(isValidISODate('2026-11-08')).toBe(true)
    expect(isValidISODate('')).toBe(false)
    expect(isValidISODate('abc')).toBe(false)
    expect(isValidISODate('2026-02-31')).toBe(false)
    expect(isValidISODate(undefined)).toBe(false)
  })
})

describe('instantes (hora)', () => {
  it('currentHour y formatTime usan la zona del negocio', () => {
    expect(currentHour(NIGHT_IN_LIMA)).toBe(21)
    expect(formatTime(NIGHT_IN_LIMA)).toMatch(/9:30/)
  })
})

describe('independencia de la zona horaria del equipo', () => {
  it.each(['America/Lima', 'UTC', 'Asia/Tokyo', 'Pacific/Auckland', 'America/Los_Angeles'])(
    'mismos resultados con TZ=%s',
    (tz) => {
      const previous = process.env.TZ
      process.env.TZ = tz
      try {
        expect(todayLocal(NIGHT_IN_LIMA)).toBe('2026-11-08')
        expect(addDaysISO('2026-11-08', 15)).toBe('2026-11-23')
        expect(formatDate('2026-11-08')).toMatch(/08/)
        expect(daysUntil('2026-11-15', NIGHT_IN_LIMA)).toBe(7)
      } finally {
        process.env.TZ = previous
      }
    },
  )
})
