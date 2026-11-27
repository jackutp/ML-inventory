import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { AuthProvider } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'
import { users } from '../services/mock/mockData'

const renderAt = (path, role = 'Administrador') => {
  if (role) {
    const user = users.find((item) => item.role === role)
    localStorage.setItem('frio.auth', JSON.stringify({ token: 'test', user }))
  }
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

const WAIT = { timeout: 4000 }

// Cada texto solo aparece cuando la vista ya recibió sus datos (no mientras carga).
describe('las páginas cargan sus datos a través de la capa de servicios', () => {
  it('Panel general', async () => {
    renderAt('/')
    expect(await screen.findByRole('heading', { name: 'Lotes críticos' }, WAIT)).toBeInTheDocument()
    expect(await screen.findByText(/Actualizado \d{1,2}:\d{2}/, {}, WAIT)).toBeInTheDocument()
    // 3 gráficos: pronóstico (dato secundario, llega después), tendencia semanal y composición.
    await waitFor(() => expect(screen.getAllByTestId('chart').length).toBeGreaterThanOrEqual(3), WAIT)
    expect(await screen.findByRole('heading', { name: 'Reposición sugerida' }, WAIT)).toBeInTheDocument()
  })

  it('Inventario por lote', async () => {
    renderAt('/inventario')
    expect(await screen.findByRole('button', { name: /registrar lote/i }, WAIT)).toBeInTheDocument()
  })

  it('Pronósticos', async () => {
    renderAt('/pronosticos')
    expect(await screen.findByRole('button', { name: /ejecutar pronóstico/i }, WAIT)).toBeInTheDocument()
    expect(await screen.findByText(/filas históricas/, {}, WAIT)).toBeInTheDocument()
  })

  it('Reposición', async () => {
    renderAt('/reposicion')
    expect(await screen.findByText('SKU bajo ROP', {}, WAIT)).toBeInTheDocument()
  })

  it('Alertas', async () => {
    renderAt('/alertas')
    expect(await screen.findByText('Atendidas', {}, WAIT)).toBeInTheDocument()
  })

  it('Auditoría ML', async () => {
    renderAt('/auditoria')
    expect(await screen.findByText('Disponibilidad', {}, WAIT)).toBeInTheDocument()
    // Las métricas de calidad llegan desde /audit (en demo sí vienen).
    expect(await screen.findByText('Calidad del software', {}, WAIT)).toBeInTheDocument()
  })
})

describe('comportamiento', () => {
  it('resolver alertas actualiza la lista y el contador de la barra lateral (estado compartido)', async () => {
    renderAt('/alertas')
    const buttons = await screen.findAllByRole('button', { name: /marcar atendida/i }, WAIT)
    const nav = screen.getByRole('link', { name: /alertas/i })
    const badge = () => within(nav).queryByText(/^\d+$/)

    expect(badge()).not.toBeNull() // hay alertas críticas pendientes

    let remaining = buttons.length
    while (remaining > 0) {
      fireEvent.click(screen.getAllByRole('button', { name: /marcar atendida/i })[0])
      remaining -= 1
      await waitFor(() =>
        expect(screen.queryAllByRole('button', { name: /marcar atendida/i })).toHaveLength(remaining),
      )
    }

    // Antes el contador leía un arreglo estático y nunca bajaba.
    await waitFor(() => expect(badge()).toBeNull())
  })

  it('un rol sin permiso de pronósticos ni órdenes no ve esas secciones (y no las pide)', async () => {
    renderAt('/', 'Operador de Cámara')
    expect(await screen.findByRole('heading', { name: 'Lotes críticos' }, WAIT)).toBeInTheDocument()
    expect(await screen.findByText(/no disponibles para tu rol/i, {}, WAIT)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Reposición sugerida' })).not.toBeInTheDocument()
  })

  it('el login muestra los perfiles demo solo porque estamos en modo demo', async () => {
    renderAt('/login', null)
    expect(await screen.findByText('Bienvenido de nuevo')).toBeInTheDocument()
    expect(await screen.findByText('Perfil de demostración', {}, WAIT)).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /ingresar como administrador/i }, WAIT)).toBeInTheDocument()
  })
})
