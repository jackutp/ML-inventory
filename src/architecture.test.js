// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const SRC = fileURLToPath(new URL('.', import.meta.url))

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })

const sources = walk(SRC)
  .filter((file) => /\.(js|jsx)$/.test(file))
  .map((file) => ({ file, rel: relative(SRC, file).split(sep).join('/') }))
  .filter(({ rel }) => !rel.includes('.test.') && !rel.startsWith('test/'))

describe('arquitectura: los datos simulados no se filtran a la interfaz', () => {
  it('solo services/ puede referenciar los módulos mock', () => {
    const offenders = sources
      .filter(({ rel }) => !rel.startsWith('services/'))
      .filter(({ file }) => /services\/mock|mockData|mockApi/.test(readFileSync(file, 'utf-8')))
      .map(({ rel }) => rel)
    expect(offenders).toEqual([])
  })

  it('services/api.js carga el mock con importación dinámica, nunca estática', () => {
    const api = readFileSync(join(SRC, 'services/api.js'), 'utf-8')
    expect(api).toMatch(/import\(['"]\.\/mock\/mockApi['"]\)/)
    expect(api).not.toMatch(/^import .*mock/m)
  })

  it('ninguna página ni componente llama a toISOString() para obtener la fecha de hoy', () => {
    const offenders = sources
      .filter(({ rel }) => rel.startsWith('pages/') || rel.startsWith('components/'))
      .filter(({ file }) => /toISOString\(\)\s*\.slice/.test(readFileSync(file, 'utf-8')))
      .map(({ rel }) => rel)
    expect(offenders).toEqual([])
  })
})
