import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
  // Los tests con @vitest-environment node no tienen DOM ni localStorage.
  if (typeof localStorage !== 'undefined') localStorage.clear()
})

// Chart.js necesita <canvas>, que jsdom no implementa: se sustituye por stubs.
vi.mock('react-chartjs-2', () => {
  const Stub = ({ data }) => (
    <div data-testid="chart" data-series={data?.datasets?.length ?? 0} />
  )
  return { Line: Stub, Bar: Stub, Doughnut: Stub }
})
