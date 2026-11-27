import { TriangleAlert, RefreshCcw } from 'lucide-react'
import { getErrorMessage } from '../../lib/errors'
import Button from './Button'

export function PageLoading({ label = 'Cargando…' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink-500"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-brand-500 border-t-transparent" />
      <p className="text-xs font-semibold">{label}</p>
    </div>
  )
}

export function PageError({ error, onRetry, title = 'No se pudo cargar la información' }) {
  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[40vh] max-w-md flex-col items-center justify-center gap-3 px-6 text-center"
    >
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
        <TriangleAlert size={22} />
      </span>
      <p className="text-sm font-semibold text-ink-800">{title}</p>
      <p className="text-xs leading-relaxed text-ink-500">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCcw size={14} />
          Reintentar
        </Button>
      )}
    </div>
  )
}

/**
 * Muestra carga / error / contenido para uno o varios recursos de useResource.
 * Con varios recursos, `children` recibe un dato por recurso, en el mismo orden.
 *
 *   <ResourceBoundary resource={inventory}>{(data) => <Vista data={data} />}</ResourceBoundary>
 *   <ResourceBoundary resources={[a, b]}>{(dataA, dataB) => …}</ResourceBoundary>
 */
export default function ResourceBoundary({ resource, resources, label, children }) {
  const list = resources ?? [resource]
  const failed = list.find((item) => item.error && !item.data)
  const pending = list.some((item) => !item.data && !item.error)

  if (failed) {
    return (
      <PageError
        error={failed.error}
        onRetry={() => list.filter((item) => item.error && !item.data).forEach((item) => item.reload())}
      />
    )
  }
  if (pending) return <PageLoading label={label} />

  return children(...list.map((item) => item.data))
}
