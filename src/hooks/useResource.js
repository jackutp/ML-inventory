import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Carga un recurso asíncrono con estados de carga/error, reintento y
 * protección contra respuestas fuera de orden.
 *
 *   const { data, loading, error, reload, setData } = useResource(fetchAlerts)
 *   const forecast = useResource(() => fetchForecast(id, h), [id, h])
 *   const orders = useResource(fetchRecommendations, [], { enabled: can('orders:read') })
 *
 * Mantiene `data` anterior mientras recarga (sin parpadeos). Si más adelante
 * necesitas caché, deduplicación o revalidación, migrar a TanStack Query es
 * directo: la firma de este hook fue pensada para ser equivalente.
 */
export function useResource(fetcher, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: enabled })
  const [attempt, setAttempt] = useState(0)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  useEffect(() => {
    if (!enabled) {
      setState((current) => ({ ...current, loading: false }))
      return undefined
    }

    let active = true
    setState((current) => ({ ...current, loading: true, error: null }))

    Promise.resolve()
      .then(() => fetcherRef.current())
      .then((data) => {
        if (active) setState({ data, error: null, loading: false })
      })
      .catch((error) => {
        if (active) setState((current) => ({ ...current, error, loading: false }))
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt, enabled])

  const reload = useCallback(() => setAttempt((value) => value + 1), [])

  const setData = useCallback(
    (updater) =>
      setState((current) => ({
        ...current,
        data: typeof updater === 'function' ? updater(current.data) : updater,
      })),
    [],
  )

  return { ...state, reload, setData }
}
