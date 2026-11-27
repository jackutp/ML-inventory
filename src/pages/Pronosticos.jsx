import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownToLine,
  BrainCircuit,
  CalendarRange,
  CheckCircle2,
  Clock3,
  Database,
  Gauge,
  Play,
  ShieldCheck,
  Sigma,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useResource } from '../hooks/useResource'
import { formatDate, formatTime } from '../lib/dates'
import { getErrorMessage } from '../lib/errors'
import { formatNumber } from '../lib/format'
import { fetchForecast, fetchInventory, fetchModelInfo } from '../services/api'
import { cn, downloadCsv } from '../lib/utils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import ForecastChart from '../components/charts/ForecastChart'
import EmptyState from '../components/ui/EmptyState'
import ResourceBoundary, { PageError, PageLoading } from '../components/ui/ResourceBoundary'

const metricCards = [
  { key: 'wape', label: 'WAPE', suffix: '%', icon: Gauge, tone: 'bg-brand-50 text-brand-600', hint: 'Meta < 10 %' },
  { key: 'mae', label: 'MAE', suffix: ' unid.', icon: Sigma, tone: 'bg-sky-50 text-sky-600', hint: 'Error absoluto medio' },
  { key: 'rmse', label: 'RMSE', suffix: ' unid.', icon: TrendingUp, tone: 'bg-indigo-50 text-indigo-600', hint: 'Penaliza errores grandes' },
  { key: 'mase', label: 'MASE', suffix: '', icon: Clock3, tone: 'bg-amber-50 text-amber-600', hint: 'Vs. ingenuo estacional' },
  { key: 'r2', label: 'R²', suffix: '', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600', hint: 'Meta > 0,75' },
]

const features = [
  'Rezagos t−1, t−2, t−4',
  'Medias móviles 2/4/8 sem.',
  'Desviación móvil',
  'Estacionalidad semanal',
  'Feriados y promociones',
]

export default function Pronosticos() {
  const inventory = useResource(fetchInventory)
  const modelInfo = useResource(fetchModelInfo)
  return (
    <ResourceBoundary resources={[inventory, modelInfo]} label="Cargando catálogo y modelo…">
      {({ skus }, model) =>
        skus.length ? (
          <PronosticosView skus={skus} model={model} />
        ) : (
          <Card>
            <EmptyState
              icon={TrendingUp}
              title="No hay SKU para proyectar"
              description="El catálogo está vacío. Registra productos para generar pronósticos."
            />
          </Card>
        )
      }
    </ResourceBoundary>
  )
}

function PronosticosView({ skus, model }) {
  const { can } = useAuth()
  const { push } = useToast()
  const modelComparison = model.comparison
  const [skuId, setSkuId] = useState(skus[0].sku)
  const [horizon, setHorizon] = useState(14)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [lastRun, setLastRun] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError(null)
    fetchForecast(skuId, horizon)
      .then((data) => {
        if (!active) return
        setForecast(data)
        setLastRun(new Date())
      })
      .catch((error) => {
        if (active) setLoadError(error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [skuId, horizon, attempt])

  // La proyección se deriva de los propios datos (posiciones con pronóstico), no
  // del `horizon` del estado: así nunca se desfasa mientras llega una respuesta.
  const projection = useMemo(() => {
    if (!forecast) return []
    return forecast.labels
      .map((label, index) => ({
        date: label,
        value: forecast.forecast[index],
        lower: forecast.lower[index],
        upper: forecast.upper[index],
      }))
      .filter((item) => item.value !== null && item.value !== undefined)
  }, [forecast])

  const projectedDays = projection.length
  const totalProjected = projection.reduce((sum, item) => sum + (item.value || 0), 0)
  const averageProjected = totalProjected / (projectedDays || 1)

  const runForecast = async () => {
    setLoading(true)
    try {
      const data = await fetchForecast(skuId, horizon)
      setForecast(data)
      setLastRun(new Date())
      push(
        `Pronóstico recalculado para ${data.sku.name} (${horizon} días). WAPE ${data.metrics.wape} %.`,
        'success',
        'Inferencia completada',
      )
    } catch (error) {
      push(getErrorMessage(error, 'No se pudo ejecutar el pronóstico.'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const exportForecast = () => {
    downloadCsv(
      `pronostico-${skuId}-${horizon}d.csv`,
      projection.map((item) => [item.date, item.value, item.lower, item.upper]),
      ['Fecha', 'Pronóstico (unid.)', 'Límite inferior', 'Límite superior'],
    )
    push('Pronóstico exportado en formato CSV.', 'info', 'Archivo generado')
  }

  if (!forecast) {
    return loadError ? (
      <PageError
        error={loadError}
        title="No se pudo calcular el pronóstico"
        onRetry={() => setAttempt((value) => value + 1)}
      />
    ) : (
      <PageLoading label="Calculando pronóstico…" />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="RF-04 · CU-04"
        title="Pronóstico de demanda"
        description="Proyección a 1 y 2 semanas por SKU con el modelo seleccionado por menor WAPE en validación."
        actions={
          <>
            <Button variant="secondary" onClick={exportForecast}>
              <ArrowDownToLine size={16} />
              Exportar
            </Button>
            <Button
              onClick={runForecast}
              loading={loading}
              disabled={!can('forecast:run')}
              title={can('forecast:run') ? 'Ejecutar inferencia' : 'Tu rol no permite ejecutar inferencias'}
            >
              <Play size={15} />
              Ejecutar pronóstico
            </Button>
          </>
        }
      />

      {loadError && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            No se pudo actualizar el pronóstico solicitado ({getErrorMessage(loadError)}). Se muestran los datos de{' '}
            <strong>{forecast.sku.sku}</strong>.
          </span>
          <Button size="sm" variant="secondary" onClick={() => setAttempt((value) => value + 1)}>
            Reintentar
          </Button>
        </div>
      )}

      <Card className="p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <CalendarRange size={17} />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">SKU a proyectar</p>
                <select
                  value={skuId}
                  onChange={(event) => setSkuId(event.target.value)}
                  className="mt-0.5 w-full max-w-[280px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-ink-800 focus:border-brand-400 focus:outline-none"
                  aria-label="Seleccionar SKU"
                >
                  {skus.map((sku) => (
                    <option key={sku.sku} value={sku.sku}>
                      {sku.sku} · {sku.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="h-px w-full bg-slate-100 sm:h-9 sm:w-px" />

            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-ink-400">Horizonte</p>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                {[7, 14].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setHorizon(days)}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-[11px] font-bold transition',
                      horizon === days
                        ? 'bg-white text-brand-700 shadow-sm'
                        : 'text-ink-500 hover:text-ink-800',
                    )}
                  >
                    {days} días
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-ink-500">
              <Database size={13} className="text-ink-400" />
              {formatNumber(model.datasetRows)} filas históricas
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink-500">
              <Clock3 size={13} className="text-ink-400" />
              Última ejecución {lastRun ? formatTime(lastRun) : '—'}
            </span>
            <Badge tone="success" dot>
              {model.version}
            </Badge>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {metricCards.map(({ key, label, suffix, icon: Icon, tone, hint }) => (
          <div key={key} className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p>
              <span className={cn('grid h-7 w-7 place-items-center rounded-lg', tone)}>
                <Icon size={14} />
              </span>
            </div>
            <p className="mt-2 text-xl font-extrabold tracking-tight text-ink-950">
              {String(forecast.metrics[key]).replace('.', ',')}
              <span className="ml-0.5 text-[11px] font-semibold text-ink-400">{suffix}</span>
            </p>
            <p className="mt-0.5 text-[10px] text-ink-400">{hint}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="relative p-5 xl:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink-950">{forecast.sku.name}</h2>
              <p className="mt-1 text-xs text-ink-500">
                {forecast.sku.sku} · {forecast.sku.category} · demanda diaria promedio{' '}
                {forecast.sku.avgDaily} unid.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="indigo">Intervalo 80 %</Badge>
              <Badge tone="brand">XGBoost</Badge>
            </div>
          </div>

          <div className="mt-4">
            <ForecastChart forecast={forecast} height={330} />
          </div>

          {loading && (
            <div className="absolute inset-0 grid place-items-center rounded-2xl bg-white/55 backdrop-blur-[1px]">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-ink-600 shadow-soft">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                Ejecutando inferencia…
              </div>
            </div>
          )}
        </Card>

        <div className="space-y-5 xl:col-span-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <BrainCircuit size={18} />
              </span>
              <div>
                <h2 className="text-sm font-bold text-ink-950">Modelo seleccionado</h2>
                <p className="text-[10px] text-ink-400">Menor WAPE en validación</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {modelComparison
                .filter((model) => model.type === 'Candidato')
                .sort((a, b) => a.wape - b.wape)
                .map((model) => (
                  <div key={model.model}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className={cn('font-semibold', model.selected ? 'text-brand-700' : 'text-ink-600')}>
                        {model.model}
                        {model.selected && <span className="ml-1.5 text-[9px] font-bold text-brand-600">SELECCIONADO</span>}
                      </span>
                      <span className="font-bold text-ink-800">{model.wape} %</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={cn('h-full rounded-full', model.selected ? 'bg-brand-500' : 'bg-slate-300')}
                        style={{ width: `${(model.wape / 12) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>

            <Link
              to="/auditoria"
              className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:text-brand-800"
            >
              Ver comparación completa
              <TrendingUp size={12} />
            </Link>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink-950">Resumen de la proyección</h2>
              <Badge tone="neutral">{projectedDays} d</Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Demanda total</p>
                <p className="mt-1 text-lg font-extrabold text-ink-950">{formatNumber(totalProjected)}</p>
                <p className="text-[10px] text-ink-400">unidades proyectadas</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Promedio diario</p>
                <p className="mt-1 text-lg font-extrabold text-ink-950">{formatNumber(averageProjected, 1)}</p>
                <p className="text-[10px] text-ink-400">unidades / día</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50/60 p-3 text-[11px] text-brand-900">
              <ShieldCheck size={16} className="shrink-0 text-brand-600" />
              El ROP se recalcula automáticamente con la demanda del periodo de protección de 9 días.
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-sm font-bold text-ink-950">Detalle diario del pronóstico</h2>
              <p className="mt-1 text-xs text-ink-500">Límites inferior y superior del intervalo de confianza al 80 %.</p>
            </div>
            <Badge tone="brand">{projection.length} días</Badge>
          </div>
          <div className="max-h-[360px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="table-head sticky top-0 z-10">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">Fecha</th>
                  <th className="px-4 py-2.5 font-semibold">Día</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Pronóstico</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Intervalo 80 %</th>
                </tr>
              </thead>
              <tbody>
                {projection.map((item) => (
                  <tr key={item.date} className="table-row">
                    <td className="px-5 py-2.5 font-semibold text-ink-700">{formatDate(item.date)}</td>
                    <td className="px-4 py-2.5 capitalize text-ink-500">
                      {new Intl.DateTimeFormat('es-PE', { weekday: 'long' }).format(new Date(`${item.date}T12:00:00`))}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-ink-900">{item.value} unid.</td>
                    <td className="px-5 py-2.5 text-right text-ink-500">
                      {item.lower} – {item.upper}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-5 xl:col-span-5">
          <Card className="p-5">
            <h2 className="text-sm font-bold text-ink-950">Variables del modelo</h2>
            <p className="mt-1 text-xs text-ink-500">Ingeniería de características sin fuga de información.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {features.map((feature) => (
                <span
                  key={feature}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-ink-600"
                >
                  {feature}
                </span>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-[10px] uppercase tracking-wide text-ink-400">Entrenamiento</p>
                <p className="mt-1 font-semibold text-ink-800">ene 2024 – jun 2025</p>
              </div>
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-[10px] uppercase tracking-wide text-ink-400">Prueba</p>
                <p className="mt-1 font-semibold text-ink-800">jul – dic 2025</p>
              </div>
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-[10px] uppercase tracking-wide text-ink-400">Algoritmo</p>
                <p className="mt-1 font-semibold text-ink-800">XGBoost · .joblib</p>
              </div>
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-[10px] uppercase tracking-wide text-ink-400">Último reentrenamiento</p>
                <p className="mt-1 font-semibold text-ink-800">{model.lastTraining}</p>
              </div>
            </div>
          </Card>

          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-ink-950 to-brand-950 p-5 text-white">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-brand-300" />
              <p className="text-xs font-bold">Lectura del analista</p>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-white/60">
              La demanda proyectada de <strong className="text-white">{forecast.sku.name}</strong> es de{' '}
              <strong className="text-brand-200">{formatNumber(totalProjected)} unidades</strong> en {projectedDays} días.
              {totalProjected > forecast.sku.avgDaily * projectedDays * 1.08
                ? ' Se observa una presión al alza: conviene adelantar el pedido.'
                : totalProjected < forecast.sku.avgDaily * projectedDays * 0.92
                  ? ' La proyección está por debajo del promedio: evita compras en exceso.'
                  : ' La proyección se mantiene alineada al promedio histórico del SKU.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
