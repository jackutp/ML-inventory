import { createContext, useCallback, useContext, useMemo } from 'react'
import { fetchAlerts, resolveAlert } from '../services/api'
import { useResource } from '../hooks/useResource'

const AlertsContext = createContext(null)

/**
 * Estado compartido de alertas: lo consumen la barra lateral (contador), la
 * barra superior (alertas recientes) y la página de Alertas, de modo que al
 * resolver una alerta todos se actualizan a la vez.
 */
export function AlertsProvider({ children }) {
  const resource = useResource(fetchAlerts)
  const { data, loading, error, reload, setData } = resource

  const resolve = useCallback(
    async (id) => {
      await resolveAlert(id)
      setData((current) => (current ?? []).filter((alert) => alert.id !== id))
    },
    [setData],
  )

  const value = useMemo(
    () => ({ alerts: data ?? [], ready: data !== null, loading, error, reload, resolve }),
    [data, loading, error, reload, resolve],
  )

  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>
}

export const useAlerts = () => {
  const context = useContext(AlertsContext)
  if (!context) throw new Error('useAlerts debe usarse dentro de AlertsProvider')
  return context
}
