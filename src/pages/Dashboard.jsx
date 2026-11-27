import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CalendarClock,
  Coins,
  PackageX,
  Recycle,
  RefreshCcw,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Warehouse,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useResource } from '../hooks/useResource'
import { currentHour, formatDate, formatTime } from '../lib/dates'
import { getErrorMessage } from '../lib/errors'
import { formatNumber, formatSoles } from '../lib/format'
import { buildCategoryStock, summarizeRecommendations } from '../lib/inventory'
import {
  fetchDashboard,
  fetchForecast,
  fetchInventory,
  fetchModelInfo,
  fetchRecommendations,
} from '../services/api'
import { cn } from '../lib/utils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import StatCard from '../components/ui/StatCard'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import ExpiryBadge from '../components/ui/ExpiryBadge'
import ForecastChart from '../components/charts/ForecastChart'
import WeeklyTrendChart from '../components/charts/WeeklyTrendChart'
import CategoryDonut from '../components/charts/CategoryDonut'
import EmptyState from '../components/ui/EmptyState'
import ResourceBoundary from '../components/ui/ResourceBoundary'

const priorityTone = { alta: 'critical', media: 'warning', baja: 'neutral' }

const buildKpiCards = (dashboardKpis) => [
  {
    key: 'fillRate',
    label: 'Fill Rate',
    icon: Target,
    iconClass: 'bg-teal-50 text-teal-600',
    value: `${dashboardKpis.fillRate.value.toFixed(1).replace('.', ',')} %`,
    delta: dashboardKpis.fillRate.delta,
    deltaSuffix: 'pp',
    positiveIsGood: true,
    footer: `Meta ≥ ${dashboardKpis.fillRate.target} %`,
  },
  {
    key: 'wasteRate',
    label: 'Tasa de merma',
    icon: Recycle,
    iconClass: 'bg-rose-50 text-rose-600',
    value: `${dashboardKpis.wasteRate.value.toFixed(1).replace('.', ',')} %`,
    delta: dashboardKpis.wasteRate.delta,
    deltaSuffix: 'pp',
    positiveIsGood: false,
    footer: 'Meta ≤ 3,5 % del volumen',
  },
  {
    key: 'wasteCost',
    label: 'Costo por mermas',
    icon: Coins,
    iconClass: 'bg-amber-50 text-amber-600',
    value: formatSoles(dashboardKpis.wasteCost.value, 0),
    delta: dashboardKpis.wasteCost.delta,
    positiveIsGood: false,
    footer: 'Acumulado del mes en curso',
  },
  {
    key: 'rotation',
    label: 'Rotación de inventarios',
    icon: RefreshCcw,
    iconClass: 'bg-sky-50 text-sky-600',
    value: `${dashboardKpis.rotation.value.toFixed(1).replace('.', ',')}x`,
    delta: dashboardKpis.rotation.delta,
    deltaSuffix: 'x',
    positiveIsGood: true,
    footer: 'Costo de ventas / inventario promedio',
  },
  {
    key: 'occupancy',
    label: 'Ocupación frigorífica',
    icon: Warehouse,
    iconClass: 'bg-indigo-50 text-indigo-600',
    value: `${dashboardKpis.occupancy.value} %`,
    delta: dashboardKpis.occupancy.delta,
    deltaSuffix: 'pp',
    positiveIsGood: true,
    footer: `Capacidad útil · alerta en ${dashboardKpis.occupancy.target} %`,
  },
  {
    key: 'stockoutRate',
    label: 'Tasa de quiebre',
    icon: PackageX,
    iconClass: 'bg-brand-50 text-brand-600',
    value: `${dashboardKpis.stockoutRate.value.toFixed(1).replace('.', ',')} %`,
    delta: dashboardKpis.stockoutRate.delta,
    deltaSuffix: 'pp',
    positiveIsGood: false,
    footer: 'Solicitudes con faltantes',
  },
]

export default function Dashboard() {
  const summary = useResource(fetchDashboard)
  const inventory = useResource(fetchInventory)
  return (
    <ResourceBoundary resources={[summary, inventory]} label="Cargando panel general…">
      {(dashboard, { skus, lots }) => <DashboardView dashboard={dashboard} skus={skus} lots={lots} />}
    </ResourceBoundary>
  )
}

function DashboardView({ dashboard, skus, lots }) {
  const { user, can } = useAuth()
  const navigate = useNavigate()
  const [activeSku, setActiveSku] = useState(skus[0]?.sku ?? '')

  // Datos secundarios: no bloquean el panel y respetan los permisos del rol.
  const canForecast = can('forecast:read')
  const forecastRes = useResource(() => fetchForecast(activeSku, 14), [activeSku], {
    enabled: canForecast && Boolean(activeSku),
  })
  const modelRes = useResource(fetchModelInfo, [], { enabled: canForecast })
  const ordersRes = useResource(fetchRecommendations, [], { enabled: can('orders:read') })

  const forecast = forecastRes.data
  const recommendations = ordersRes.data ?? []
  const recommendationSummary = useMemo(() => summarizeRecommendations(recommendations), [recommendations])
  const kpiCards = useMemo(() => buildKpiCards(dashboard.kpis), [dashboard.kpis])
  const categoryStock = useMemo(() => buildCategoryStock(skus), [skus])
  const criticalLots = lots.filter((lot) => lot.status === 'critical')
  const preview = recommendations.slice(0, 5)
  const hour = currentHour()
  const greeting = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Panel general"
        title={`${greeting}, ${user?.name?.split(' ')[0] || 'equipo'}`}
        description="Resumen operativo del almacén frigorífico: nivel de servicio, mermas, ocupación y decisiones de reposición."
        actions={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-ink-500 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Actualizado {formatTime(dashboard.updatedAt)}
            </span>
            <Button
              as={Link}
              to={can('forecast:read') ? '/pronosticos' : '/alertas'}
              size="md"
              className="shadow-lift"
            >
              <TrendingUp size={16} />
              {can('forecast:run') ? 'Ejecutar pronóstico' : can('forecast:read') ? 'Ver pronósticos' : 'Ver alertas'}
            </Button>
          </>
        }
      />

      {criticalLots.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 via-rose-50/60 to-white p-4 sm:flex-row sm:items-center">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-100 text-rose-600">
            <CalendarClock size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-rose-900">
              {criticalLots.length} lotes críticos requieren rotación inmediata
            </p>
            <p className="mt-0.5 text-xs text-rose-700/80">
              {criticalLots
                .slice(0, 2)
                .map((lot) => `${lot.product} (${lot.daysLeft} d)`)
                .join(' · ')}
              {criticalLots.length > 2 ? ` y ${criticalLots.length - 2} más` : ''}
            </p>
          </div>
          <Button as={Link} to="/inventario" variant="danger" size="sm" className="shrink-0">
            Revisar lotes
            <ArrowRight size={14} />
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {kpiCards.map(({ key, ...card }) => (
          <StatCard key={key} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="p-5 xl:col-span-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-ink-950">Demanda real vs. pronóstico</h2>
                <Badge tone="brand">14 días</Badge>
              </div>
              <p className="mt-1 text-xs text-ink-500">
                Proyección del modelo seleccionado por menor WAPE en validación.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={activeSku}
                onChange={(event) => setActiveSku(event.target.value)}
                className="h-9 max-w-[220px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-ink-700 shadow-sm focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                aria-label="Seleccionar SKU"
              >
                {skus.map((sku) => (
                  <option key={sku.sku} value={sku.sku}>
                    {sku.sku} · {sku.name}
                  </option>
                ))}
              </select>
              <Link
                to={can('forecast:read') ? '/pronosticos' : '/alertas'}
                className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-ink-500 shadow-sm transition hover:bg-slate-50 hover:text-brand-700"
                aria-label={can('forecast:read') ? 'Ver pronósticos' : 'Ver alertas'}
              >
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          {forecast ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px]">
                <span className="font-semibold text-ink-700">{forecast.sku.name}</span>
                <span className="text-ink-400">WAPE {forecast.metrics.wape} %</span>
                <span className="text-ink-400">MAE {forecast.metrics.mae} unid.</span>
                <span className="text-ink-400">R² {forecast.metrics.r2}</span>
                {modelRes.data && (
                  <Badge tone="success" dot className="ml-auto">
                    {modelRes.data.version}
                  </Badge>
                )}
              </div>

              <div className={cn('mt-2 transition-opacity', forecastRes.loading && 'opacity-50')}>
                <ForecastChart forecast={forecast} height={296} />
              </div>
            </>
          ) : (
            <div className="mt-4">
              {!canForecast ? (
                <EmptyState
                  icon={TrendingUp}
                  title="Pronósticos no disponibles para tu rol"
                  description="Consulta con un administrador si necesitas acceso a las proyecciones de demanda."
                />
              ) : forecastRes.error ? (
                <EmptyState
                  icon={TriangleAlert}
                  title="No se pudo cargar el pronóstico"
                  description={getErrorMessage(forecastRes.error)}
                  action={
                    <Button size="sm" variant="secondary" onClick={forecastRes.reload}>
                      Reintentar
                    </Button>
                  }
                />
              ) : (
                <div role="status" className="grid h-[300px] place-items-center text-xs font-semibold text-ink-400">
                  Calculando pronóstico…
                </div>
              )}
            </div>
          )}
        </Card>

        <Card className="flex flex-col p-5 xl:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-ink-950">Lotes críticos</h2>
              <p className="mt-1 text-xs text-ink-500">Semáforo de vencimiento · &lt; 7 días</p>
            </div>
            <Badge tone="critical">{criticalLots.length}</Badge>
          </div>

          <div className="mt-4 flex-1 space-y-2.5">
            {criticalLots.map((lot) => (
              <div
                key={lot.id}
                className="group rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition hover:border-rose-200 hover:bg-rose-50/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink-800">{lot.product}</p>
                    <p className="mt-0.5 text-[10px] text-ink-400">
                      {lot.code} · {lot.location}
                    </p>
                  </div>
                  <ExpiryBadge daysLeft={lot.daysLeft} />
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px]">
                  <span className="text-ink-500">
                    <strong className="text-ink-800">{formatNumber(lot.current)}</strong> {lot.unit} en riesgo
                  </span>
                  <span className="font-semibold text-rose-600">{formatDate(lot.expiry)}</span>
                </div>
              </div>
            ))}
          </div>

          <Button as={Link} to="/inventario" variant="secondary" size="sm" className="mt-4 w-full">
            Gestionar inventario
            <ArrowRight size={14} />
          </Button>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="p-5 xl:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink-950">Impacto operativo semanal</h2>
              <p className="mt-1 text-xs text-ink-500">Costo de mermas vs. Fill Rate en las últimas 7 semanas.</p>
            </div>
            <Badge tone="success">
              <TrendingDown size={12} />
              HE2
            </Badge>
          </div>
          <div className="mt-4">
            <WeeklyTrendChart data={dashboard.weeklyKpis} height={256} />
          </div>
        </Card>

        <Card className="p-5 xl:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink-950">Composición del stock</h2>
              <p className="mt-1 text-xs text-ink-500">Unidades disponibles por categoría perecedera.</p>
            </div>
            <Boxes size={18} className="text-ink-300" />
          </div>
          <div className="mt-3">
            <CategoryDonut data={categoryStock} height={198} />
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
            <span className="text-ink-500">Valorizado a costo</span>
            <span className="font-bold text-ink-900">
              {formatSoles(
                skus.reduce((sum, sku) => sum + sku.stock * sku.cost, 0),
                0,
              )}
            </span>
          </div>
        </Card>
      </div>

      <div className="rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-950 via-brand-900 to-teal-900 p-5 text-white shadow-lift">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-200">
            <Sparkles size={21} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">
              {dashboard.kpis.wasteCost.delta < 0 && dashboard.kpis.fillRate.value >= dashboard.kpis.fillRate.target
                ? 'Mermas a la baja con nivel de servicio en meta'
                : 'Revisa el equilibrio entre mermas y nivel de servicio'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">
              El costo de mermas varió{' '}
              <strong className="text-brand-200">{formatNumber(dashboard.kpis.wasteCost.delta, 1)} %</strong> respecto
              al periodo anterior y el Fill Rate se ubica en{' '}
              <strong className="text-brand-200">{formatNumber(dashboard.kpis.fillRate.value, 1)} %</strong>. Mantén la
              revisión semanal de ROP y stock de seguridad.
            </p>
          </div>
          <Button as={Link} to={can('orders:read') ? '/reposicion' : '/alertas'} variant="secondary" size="sm" className="shrink-0 border-white/15 bg-white/10 text-white hover:bg-white/15">
            {can('orders:read') ? 'Ver reposición' : 'Gestionar alertas'}
            <ArrowRight size={14} />
          </Button>
        </div>
      </div>

      {can('orders:read') && ordersRes.data && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-ink-950">Reposición sugerida</h2>
              <Badge tone="warning">{recommendationSummary.count} SKU bajo ROP</Badge>
            </div>
            <p className="mt-1 text-xs text-ink-500">
              Inversión estimada {formatSoles(recommendationSummary.total, 0)} · {recommendationSummary.units} unidades
              sugeridas.
            </p>
          </div>
          <Button as={Link} to="/reposicion" variant="secondary" size="sm">
            Revisar y aprobar
            <ArrowRight size={14} />
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="table-head">
              <tr>
                <th className="px-5 py-3 font-semibold">SKU / Producto</th>
                <th className="px-4 py-3 font-semibold">Stock / ROP</th>
                <th className="px-4 py-3 font-semibold">Cobertura</th>
                <th className="px-4 py-3 font-semibold">Sugerido</th>
                <th className="px-4 py-3 font-semibold">Prioridad</th>
                <th className="px-5 py-3 text-right font-semibold">Costo estimado</th>
              </tr>
            </thead>
            <tbody>
              {preview.map((item) => (
                <tr key={item.id} className="table-row">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-[9px] font-bold text-ink-500">
                        {item.sku.split('-')[0]}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink-800">{item.product}</p>
                        <p className="text-[10px] text-ink-400">
                          {item.sku} · {item.category}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-semibold text-ink-800">{item.stock}</span>
                    <span className="text-ink-400"> / {item.reorderPoint}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        'font-semibold',
                        item.coverage <= 3 ? 'text-rose-600' : item.coverage <= 6 ? 'text-amber-600' : 'text-ink-600',
                      )}
                    >
                      {item.coverage.toString().replace('.', ',')} días
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-ink-800">
                    {formatNumber(item.quantity)} {item.unit}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={priorityTone[item.priority]}>{item.priority}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-ink-900">{formatSoles(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </Card>
      )}
    </div>
  )
}
