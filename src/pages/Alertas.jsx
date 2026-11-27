import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowRight,
  BellRing,
  CalendarClock,
  Check,
  CircleAlert,
  Clock3,
  PackageSearch,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  TriangleAlert,
} from 'lucide-react'
import { useAlerts } from '../context/AlertsContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useResource } from '../hooks/useResource'
import { formatDate, todayLocal } from '../lib/dates'
import { getErrorMessage } from '../lib/errors'
import { formatNumber, formatSoles } from '../lib/format'
import { summarizeRecommendations } from '../lib/inventory'
import { fetchRecommendations } from '../services/api'
import { cn, downloadCsv } from '../lib/utils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import { PageError, PageLoading } from '../components/ui/ResourceBoundary'

const severityStyle = {
  critical: {
    border: 'border-l-rose-500',
    icon: 'bg-rose-50 text-rose-600',
    tone: 'critical',
    label: 'Crítica',
  },
  warning: {
    border: 'border-l-amber-400',
    icon: 'bg-amber-50 text-amber-600',
    tone: 'warning',
    label: 'Preventiva',
  },
}

const typeIcon = {
  vencimiento: CalendarClock,
  stock: PackageSearch,
}

const filterTabs = [
  { id: 'all', label: 'Todas' },
  { id: 'critical', label: 'Críticas' },
  { id: 'warning', label: 'Preventivas' },
  { id: 'stock', label: 'Stock bajo' },
]

export default function Alertas() {
  const { alerts, ready, error, reload } = useAlerts()
  if (!ready) {
    return error ? <PageError error={error} onRetry={reload} /> : <PageLoading label="Cargando alertas…" />
  }
  return <AlertasView alerts={alerts} />
}

function AlertasView({ alerts }) {
  const { push } = useToast()
  const { can } = useAuth()
  const { resolve: resolveAlert } = useAlerts()
  // El resumen de reposición solo se pide si el rol puede ver órdenes.
  const orders = useResource(fetchRecommendations, [], { enabled: can('orders:read') })
  const recommendationSummary = useMemo(
    () => (orders.data ? summarizeRecommendations(orders.data) : null),
    [orders.data],
  )
  const [tab, setTab] = useState('all')
  const [resolvedCount, setResolvedCount] = useState(0)
  const [configOpen, setConfigOpen] = useState(false)
  const [thresholds, setThresholds] = useState({ critical: 7, warning: 14, csl: 60 })

  // La lista del servidor ya excluye las alertas resueltas.
  const active = alerts

  const counts = useMemo(
    () => ({
      all: active.length,
      critical: active.filter((alert) => alert.severity === 'critical').length,
      warning: active.filter((alert) => alert.severity === 'warning').length,
      stock: active.filter((alert) => alert.type === 'stock').length,
      expiring: active.filter((alert) => alert.type === 'vencimiento').length,
    }),
    [active],
  )

  const filtered = useMemo(() => {
    if (tab === 'critical') return active.filter((alert) => alert.severity === 'critical')
    if (tab === 'warning') return active.filter((alert) => alert.severity === 'warning')
    if (tab === 'stock') return active.filter((alert) => alert.type === 'stock')
    return active
  }, [active, tab])

  const resolve = async (alert) => {
    try {
      await resolveAlert(alert.id)
      setResolvedCount((count) => count + 1)
      push(`${alert.product} marcado como atendido.`, 'success', 'Alerta resuelta')
    } catch (error) {
      push(getErrorMessage(error, 'No se pudo resolver la alerta.'), 'error')
    }
  }

  const exportAlerts = () => {
    downloadCsv(
      `alertas-${todayLocal()}.csv`,
      active.map((alert) => [
        alert.id,
        alert.type,
        alert.severity,
        alert.title,
        alert.sku,
        alert.product,
        alert.lot,
        alert.detail,
        alert.date,
        alert.location,
      ]),
      ['ID', 'Tipo', 'Severidad', 'Título', 'SKU', 'Producto', 'Lote', 'Detalle', 'Fecha', 'Ubicación'],
    )
    push('Listado de alertas exportado en CSV.', 'info', 'Archivo generado')
  }

  const saveConfig = (event) => {
    event.preventDefault()
    setConfigOpen(false)
    push(
      `Umbrales actualizados: crítico < ${thresholds.critical} d, preventivo ${thresholds.critical}–${thresholds.warning} d.`,
      'success',
      'Configuración guardada',
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="RF-07 · CU-07"
        title="Centro de alertas"
        description="Semáforo de vencimiento por lote y alertas de stock bajo el punto de reposición. Prioriza antes de que el producto se convierta en merma."
        actions={
          <>
            <Button variant="secondary" onClick={exportAlerts}>
              <ArrowDownToLine size={16} />
              Exportar
            </Button>
            <Button variant="secondary" onClick={() => setConfigOpen(true)}>
              <Settings2 size={16} />
              Umbrales
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Alertas activas', value: counts.all, hint: `${counts.expiring} por vencimiento`, icon: BellRing, tone: 'bg-sky-50 text-sky-600' },
          { label: 'Críticas', value: counts.critical, hint: 'vencen en menos de 7 días', icon: TriangleAlert, tone: 'bg-rose-50 text-rose-600' },
          { label: 'Preventivas', value: counts.warning, hint: 'entre 7 y 14 días', icon: Clock3, tone: 'bg-amber-50 text-amber-600' },
          { label: 'Stock bajo ROP', value: counts.stock, hint: 'requieren reposición', icon: ShoppingCart, tone: 'bg-brand-50 text-brand-600' },
        ].map(({ label, value, hint, icon: Icon, tone }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
              <span className={cn('grid h-8 w-8 place-items-center rounded-lg', tone)}>
                <Icon size={15} />
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-ink-950">{value}</p>
            <p className="mt-0.5 text-[10px] text-ink-400">{hint}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
            {filterTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-bold transition',
                  tab === item.id ? 'bg-ink-950 text-white shadow-sm' : 'text-ink-500 hover:bg-slate-100 hover:text-ink-800',
                )}
              >
                {item.label}
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[9px] font-bold',
                    tab === item.id ? 'bg-white/15 text-white' : 'bg-slate-100 text-ink-500',
                  )}
                >
                  {counts[item.id]}
                </span>
              </button>
            ))}
            <span className="ml-auto hidden items-center gap-1 pr-2 text-[10px] text-ink-400 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Ordenadas por severidad
            </span>
          </div>

          <div className="space-y-3">
            {filtered.map((alert) => {
              const style = severityStyle[alert.severity] || severityStyle.warning
              const Icon = typeIcon[alert.type] || CircleAlert
              return (
                <Card
                  key={alert.id}
                  className={cn('border-l-4 p-4 transition hover:shadow-lift sm:p-5', style.border)}
                >
                  <div className="flex items-start gap-3">
                    <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', style.icon)}>
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink-950">{alert.title}</p>
                        <Badge tone={style.tone}>{style.label}</Badge>
                        {alert.type === 'vencimiento' && <Badge tone="neutral">{alert.lot}</Badge>}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-ink-700">
                        {alert.product} <span className="font-normal text-ink-400">· {alert.sku}</span>
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-ink-500">{alert.detail}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-ink-400">
                        <span>{alert.location}</span>
                        <span>Actualizado {formatDate(alert.date)}</span>
                        {alert.daysLeft != null && (
                          <span
                            className={cn(
                              'font-bold',
                              alert.severity === 'critical' ? 'text-rose-600' : 'text-amber-600',
                            )}
                          >
                            {alert.daysLeft} días restantes
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <Button size="sm" variant="ghost" onClick={() => resolve(alert)}>
                      <Check size={14} />
                      Marcar atendida
                    </Button>
                    <Button
                      as={Link}
                      to={alert.type === 'stock' ? '/reposicion' : '/inventario'}
                      size="sm"
                      variant="secondary"
                    >
                      {alert.type === 'stock' ? 'Ver reposición' : 'Gestionar lote'}
                      <ArrowRight size={13} />
                    </Button>
                  </div>
                </Card>
              )
            })}

            {filtered.length === 0 && (
              <Card className="p-10 text-center">
                <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck size={22} />
                </span>
                <p className="text-sm font-bold text-ink-800">Sin alertas en esta categoría</p>
                <p className="mt-1 text-xs text-ink-500">
                  {resolvedCount > 0
                    ? `Has atendido ${resolvedCount} alertas. El almacén se mantiene bajo control.`
                    : 'El almacén se mantiene bajo control.'}
                </p>
              </Card>
            )}
          </div>
        </div>

        <div className="space-y-5 self-start xl:sticky xl:top-20 xl:col-span-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <ShieldCheck size={17} />
              </span>
              <div>
                <h2 className="text-sm font-bold text-ink-950">Semáforo de vencimiento</h2>
                <p className="text-[10px] text-ink-400">Umbrales configurables por categoría</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                { color: 'bg-rose-500', label: 'Crítico', range: '< 7 días', note: 'Priorizar despacho o promoción' },
                { color: 'bg-amber-400', label: 'Por vencer', range: '7 – 14 días', note: 'Programar rotación esta semana' },
                { color: 'bg-emerald-500', label: 'Óptimo', range: '> 14 días', note: 'Monitoreo y rotación FIFO' },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-2.5 rounded-xl border border-slate-100 p-3">
                  <span className={cn('mt-1 h-2.5 w-2.5 shrink-0 rounded-full', item.color)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-ink-800">{item.label}</p>
                      <span className="text-[10px] font-semibold text-ink-500">{item.range}</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-ink-400">{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-bold text-ink-950">Distribución de alertas</h2>
            <div className="mt-4 space-y-4">
              {[
                { label: 'Vencimiento', value: counts.expiring, tone: 'bg-rose-500' },
                { label: 'Stock bajo', value: counts.stock, tone: 'bg-amber-400' },
                { label: 'Atendidas', value: resolvedCount, tone: 'bg-emerald-500' },
              ].map((item) => {
                const total = Math.max(1, counts.expiring + counts.stock + resolvedCount)
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-ink-600">{item.label}</span>
                      <span className="font-bold text-ink-900">{item.value}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className={cn('h-full rounded-full', item.tone)} style={{ width: `${(item.value / total) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {recommendationSummary && (
          <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-950 to-teal-900 p-5 text-white shadow-lift">
            <div className="flex items-center gap-2">
              <ShoppingCart size={16} className="text-brand-300" />
              <p className="text-xs font-bold">Reposición pendiente</p>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-white/60">
              Hay <strong className="text-white">{recommendationSummary.count} SKU</strong> bajo el punto de reposición
              por <strong className="text-brand-200">{formatSoles(recommendationSummary.total, 0)}</strong>.
            </p>
            <Link
              to="/reposicion"
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-white/15"
            >
              Aprobar reposición
              <ArrowRight size={13} />
            </Link>
          </div>
          )}
        </div>
      </div>

      <Modal
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        title="Configurar umbrales de alerta"
        description="RF-07 · Los umbrales se ajustan a la vida útil de cada categoría perecedera."
        icon={Settings2}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfigOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="threshold-form">
              Guardar configuración
            </Button>
          </>
        }
      >
        <form id="threshold-form" onSubmit={saveConfig} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="critical" className="label">
                Crítico (días)
              </label>
              <input
                id="critical"
                type="number"
                min="1"
                max="30"
                value={thresholds.critical}
                onChange={(event) => setThresholds((current) => ({ ...current, critical: Number(event.target.value) }))}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="warning" className="label">
                Preventivo (días)
              </label>
              <input
                id="warning"
                type="number"
                min="2"
                max="60"
                value={thresholds.warning}
                onChange={(event) => setThresholds((current) => ({ ...current, warning: Number(event.target.value) }))}
                className="field"
              />
            </div>
          </div>
          <div>
            <label htmlFor="csl" className="label">
              Nivel de servicio objetivo CSL* (%)
            </label>
            <input
              id="csl"
              type="number"
              min="1"
              max="99"
              value={thresholds.csl}
              onChange={(event) => setThresholds((current) => ({ ...current, csl: Number(event.target.value) }))}
              className="field"
            />
            <p className="mt-1 text-[10px] text-ink-400">
              Se recalcula desde Cu / (Cu + Co) para cada SKU y se usa en el cuantil de la demanda protegida.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] leading-relaxed text-ink-500">
            Nota: los umbrales mostrados son una referencia operativa. Para productos de vida útil corta (carnes
            frías), el semáforo se ajusta a 2 y 5 días; para lácteos, a 5 y 10 días.
          </div>
          <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-[11px] text-brand-900">
            <span>Alertas activas actualmente</span>
            <strong>{formatNumber(counts.all)}</strong>
          </div>
        </form>
      </Modal>
    </div>
  )
}
