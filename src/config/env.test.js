import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('modo demo falla cerrado', () => {
  it.each([
    ['true', true],
    ['false', false],
    ['', false],
    ['TRUE', false],
    ['1', false],
    ['yes', false],
  ])('VITE_USE_MOCK=%j → USE_MOCK=%s', async (value, expected) => {
    vi.stubEnv('VITE_USE_MOCK', value)
    vi.resetModules()
    const { USE_MOCK } = await import('./env')
    expect(USE_MOCK).toBe(expected)
  })

  it('en producción y modo real exige VITE_API_URL', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubEnv('VITE_API_URL', '')
    vi.stubEnv('PROD', true)
    vi.resetModules()
    await expect(import('./env')).rejects.toThrow(/VITE_API_URL/)
  })

  it('en producción con VITE_API_URL definida no falla', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubEnv('VITE_API_URL', 'https://api.ejemplo.pe/api/v1')
    vi.stubEnv('PROD', true)
    vi.resetModules()
    const { API_URL } = await import('./env')
    expect(API_URL).toBe('https://api.ejemplo.pe/api/v1')
  })
})
