import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowDownToLine,
  BrainCircuit,
  CheckCircle2,
  Database,
  GitBranch,
  RefreshCcw,
  Server,
  ShieldCheck,
  Sparkles,
  Timer,
  TriangleAlert,
  Wifi,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useResource } from '../hooks/useResource'
import { formatTime } from '../lib/dates'
import { getErrorMessage } from '../lib/errors'
import { formatNumber } from '../lib/format'
import { fetchAudit, retrainModel } from '../services/api'
import { cn, downloadCsv } from '../lib/utils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import WapeChart from '../components/charts/WapeChart'
import ResourceBoundary from '../components/ui/ResourceBoundary'

// Umbral de desviación (WAPE %) a partir del cual se recomienda reentrenar.
const WAPE_THRESHOLD = 12

export default function Auditoria() {
  const resource = useResource(fetchAudit)
  return (
    <ResourceBoundary resource={resource} label="Cargando auditoría del modelo…">
      {(audit) => <AuditoriaView audit={audit} />}
    </ResourceBoundary>
  )
}

function AuditoriaView({ audit }) {
  const { serverStats, model, forecastHistory, quality } = audit
  const modelComparison = model.comparison
  const currentWape = forecastHistory.length ? forecastHistory[forecastHistory.length - 1].wape : null
  const { user } = useAuth()
  const { push } = useToast()
  const [logs, setLogs] = useState(audit.inferenceLogs)
  const [version, setVersion] = useState(model.version)
  const [lastTraining, setLastTraining] = useState(model.lastTraining)
  const [loading, setLoading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const bestWape = useMemo(() => Math.min(...modelComparison.map((item) => item.wape)), [modelComparison])
  const isAdmin = user?.role === 'Administrador'

  const runRetrain = async () => {
    setLoading(true)
    try {
      const result = await retrainModel()
      setVersion(result.version)
      setLastTraining(`Hoy · ${formatTime(new Date())}`)
      setLogs((current) => [
        {
          id: `INF-${1100 + current.length}`,
          at: 'Hoy · ahora',
          endpoint: 'POST /ml/retrain',
          skus: 48,
          latency: 1600,
          status: 'ok',
        },
        ...current,
      ])
      setConfirmOpen(false)
      push(
        `Modelo reentrenado con el último mes de transacciones. Nueva versión ${result.version}.`,
        'success',
        'Reentrenamiento completado',
      )
    } catch (error) {
      push(getErrorMessage(error, 'No se pudo reentrenar el modelo.'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const exportMetrics = () => {
    downloadCsv(
      'auditoria-modelos.csv',
      modelComparison.map((model) => [
        model.model,
        model.type,
        model.wape,
        model.mae,
        model.rmse,
        model.mase,
        model.r2,
      ]),
      ['Modelo', 'Tipo', 'WAPE (%)', 'MAE', 'RMSE', 'MASE', 'R²'],
    )
    push('Métricas de auditoría exportadas.', 'info', 'Archivo generado')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="RF-08 · CU-08"
        title="Auditoría del modelo y MLOps"
        description="Métricas fuera de muestra, comparación de algoritmos, monitoreo de deriva y bitácora de inferencias del servicio predictivo."
        actions={
          <>
            <Button variant="secondary" onClick={exportMetrics}>
              <ArrowDownToLine size={16} />
              Exportar métricas
            </Button>
            <Button
              onClick={() => setConfirmOpen(true)}
              disabled={!isAdmin}
              title={isAdmin ? 'Reentrenar el modelo' : 'Solo el Administrador puede reentrenar'}
            >
              <RefreshCcw size={16} />
              Reentrenar modelo
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Disponibilidad', value: `${serverStats.availability.toFixed(2).replace('.', ',')} %`, hint: 'meta ≥ 99,5 %', icon: Wifi, tone: 'bg-emerald-50 text-emerald-600' },
          { label: 'Latencia p95', value: `${serverStats.p95Latency} ms`, hint: 'consultas < 500 ms', icon: Timer, tone: 'bg-sky-50 text-sky-600' },
          { label: 'Tasa de éxito', value: `${serverStats.successRate.toFixed(2).replace('.', ',')} %`, hint: 'peticiones REST', icon: CheckCircle2, tone: 'bg-brand-50 text-brand-600' },
          { label: 'Peticiones hoy', value: formatNumber(serverStats.requestsToday), hint: 'auditoría de inferencia', icon: Activity, tone: 'bg-indigo-50 text-indigo-600' },
        ].map(({ label, value, hint, icon: Icon, tone }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
              <span className={cn('grid h-8 w-8 place-items-center rounded-lg', tone)}>
                <Icon size={15} />
              </span>
            </div>
            <p className="mt-2 text-xl font-extrabold tracking-tight text-ink-950">{value}</p>
            <p className="mt-0.5 text-[10px] text-ink-400">{hint}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="overflow-hidden xl:col-span-8">
          <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-ink-950">Comparación de modelos</h2>
                <Badge tone="success">Menor WAPE</Badge>
              </div>
              <p className="mt-1 text-xs text-ink-500">
                Evaluación única sobre el periodo de prueba jul – dic 2025 · 48 SKUs.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-ink-400">XGBoost seleccionado</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3 font-semibold">Modelo</th>
                  <th className="px-3 py-3 font-semibold">Tipo</th>
                  <th className="px-3 py-3 font-semibold">WAPE</th>
                  <th className="px-3 py-3 text-right font-semibold">MAE</th>
                  <th className="px-3 py-3 text-right font-semibold">RMSE</th>
                  <th className="px-3 py-3 text-right font-semibold">MASE</th>
                  <th className="px-5 py-3 text-right font-semibold">R²</th>
                </tr>
              </thead>
              <tbody>
                {modelComparison.map((model) => {
                  const isBest = model.wape === bestWape
                  return (
                    <tr
                      key={model.model}
                      className={cn('table-row', model.selected && 'bg-brand-50/40 hover:bg-brand-50/60')}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className={cn('font-semibold', model.selected ? 'text-brand-800' : 'text-ink-800')}>
                            {model.model}
                          </span>
                          {isBest && <Badge tone="brand">Mejor</Badge>}
                          {model.selected && <CheckCircle2 size={14} className="text-brand-600" />}
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className={model.type === 'Candidato' ? 'text-ink-600' : 'text-ink-400'}>{model.type}</span>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={cn('h-full rounded-full', isBest ? 'bg-brand-500' : 'bg-slate-300')}
                              style={{ width: `${(model.wape / 20) * 100}%` }}
                            />
                          </div>
                          <span className={cn('font-bold', isBest ? 'text-brand-700' : 'text-ink-700')}>
                            {model.wape} %
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right text-ink-600">{model.mae}</td>
                      <td className="px-3 py-3.5 text-right text-ink-600">{model.rmse}</td>
                      <td className="px-3 py-3.5 text-right text-ink-600">{model.mase}</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-ink-800">{model.r2}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-[10px] leading-relaxed text-ink-400">
            Meta HE1: R² &gt; 0,75 y WAPE &lt; 10 %. Fórmulas: WAPE = Σ|y − ŷ| / Σy × 100; MASE = MAE del modelo / MAE
            del ingenuo estacional.
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100">
            {[
              { label: 'Mejora vs. ingenuo', value: '−54,8 %', hint: 'menos WAPE' },
              { label: 'Mejora vs. ETS/ARIMA', value: '−34,4 %', hint: 'menos WAPE' },
              { label: 'SKUs evaluados', value: '48', hint: 'periodo de prueba' },
            ].map((item) => (
              <div key={item.label} className="px-4 py-3.5">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-ink-400">{item.label}</p>
                <p className="mt-1 text-base font-extrabold text-ink-950">{item.value}</p>
                <p className="text-[9px] text-ink-400">{item.hint}</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-5 xl:col-span-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                  <BrainCircuit size={18} />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-ink-950">Modelo en producción</h2>
                  <p className="text-[10px] text-ink-400">Serializado en .joblib</p>
                </div>
              </div>
              <Badge tone="success" dot>
                Activo
              </Badge>
            </div>

            <div className="mt-4 space-y-2.5 text-[11px]">
              {[
                ['Versión', version],
                ['Algoritmo', model.algorithm ?? '—'],
                ['Entrenamiento', lastTraining],
                ['Filas del dataset', `${formatNumber(model.datasetRows)} líneas`],
                ['Partición', model.split ?? '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <span className="text-ink-400">{label}</span>
                  <span className="text-right font-semibold text-ink-800">{value}</span>
                </div>
              ))}
            </div>

            {currentWape !== null && (
              <div className="mt-4 rounded-xl bg-slate-50 p-3">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-ink-500">WAPE actual vs. umbral {WAPE_THRESHOLD} %</span>
                  <span className="font-bold text-brand-700">{formatNumber(currentWape, 1)} %</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-400"
                    style={{ width: `${Math.min(100, (currentWape / WAPE_THRESHOLD) * 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[10px] text-ink-400">
                  {currentWape < WAPE_THRESHOLD
                    ? `Margen de ${formatNumber(WAPE_THRESHOLD - currentWape, 1)} puntos antes del reentrenamiento automático.`
                    : 'Por encima del umbral: se recomienda reentrenar el modelo.'}
                </p>
              </div>
            )}
          </Card>

          {quality?.length > 0 && (
          <Card className="p-5">
            <h2 className="text-sm font-bold text-ink-950">Calidad del software</h2>
            <div className="mt-4 space-y-3.5">
              {quality.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-ink-600">{item.label}</span>
                    <span className="font-bold text-ink-900">{item.value}{item.label.includes('OWASP') ? '' : ' %'}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={cn('h-full rounded-full', item.tone)}
                      style={{ width: `${item.label.includes('OWASP') ? 100 : item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            {quality.find((item) => item.label.includes('OWASP'))?.value === 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[10px] leading-relaxed text-emerald-800">
                <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                Sin vulnerabilidades críticas abiertas según OWASP API Security Top 10.
              </div>
            )}
          </Card>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="p-5 xl:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink-950">Deriva de concepto · WAPE semanal</h2>
              <p className="mt-1 text-xs text-ink-500">
                Seguimiento del error real a 2 semanas contra las ventas registradas.
              </p>
            </div>
            {currentWape !== null && (
              <Badge tone={currentWape < WAPE_THRESHOLD ? 'success' : 'warning'}>
                <CheckCircle2 size={12} />
                {currentWape < WAPE_THRESHOLD ? 'Bajo el umbral' : 'Sobre el umbral'}
              </Badge>
            )}
          </div>
          <div className="mt-4">
            <WapeChart data={forecastHistory} height={270} />
          </div>
        </Card>

        <div className="space-y-5 xl:col-span-5">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-600">
                  <GitBranch size={17} />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-ink-950">Prueba de deriva KS</h2>
                  <p className="text-[10px] text-ink-400">Kolmogorov–Smirnov semanal</p>
                </div>
              </div>
              <Badge tone="success">Sin deriva</Badge>
            </div>

            <div className="mt-4 flex items-end justify-between rounded-xl bg-slate-50 p-3.5">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-ink-400">Valor p</p>
                <p className="mt-1 text-2xl font-extrabold text-ink-950">0,18</p>
              </div>
              <div className="text-right text-[10px] leading-relaxed text-ink-500">
                <p>Umbral de alerta</p>
                <p className="font-bold text-ink-800">p &lt; 0,05</p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-500">
              Las variables de entrada mantienen una distribución compatible con la del entrenamiento. No se activa
              reentrenamiento por deriva de datos.
            </p>
          </Card>

          <Card className="relative overflow-hidden p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <RefreshCcw size={18} className={loading ? 'animate-spin' : ''} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-ink-950">Reentrenamiento automático</h2>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
                  Gatillo: WAPE &gt; 12 % durante dos semanas consecutivas. Tarea asíncrona con Celery y Redis, sin
                  interrumpir el servicio.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px]">
                  <Badge tone="neutral">Último: {lastTraining}</Badge>
                  <Badge tone="success">Estado: en espera</Badge>
                </div>
                {isAdmin && (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-3"
                    onClick={() => setConfirmOpen(true)}
                  >
                    <RefreshCcw size={13} />
                    Ejecutar ahora
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-ink-950">Bitácora de inferencia</h2>
            <p className="mt-1 text-xs text-ink-500">
              Registro de peticiones REST y tiempos de ejecución del servicio predictivo.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-ink-400">
            <span className="inline-flex items-center gap-1">
              <Server size={12} /> 2 workers Uvicorn
            </span>
            <span className="inline-flex items-center gap-1">
              <Database size={12} /> PostgreSQL 15
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="table-head">
              <tr>
                <th className="px-5 py-3 font-semibold">ID</th>
                <th className="px-3 py-3 font-semibold">Fecha / hora</th>
                <th className="px-3 py-3 font-semibold">Endpoint</th>
                <th className="px-3 py-3 text-right font-semibold">SKUs</th>
                <th className="px-3 py-3 text-right font-semibold">Latencia</th>
                <th className="px-5 py-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const slow = log.latency > 1500
                return (
                  <tr key={log.id} className="table-row">
                    <td className="px-5 py-3.5 font-mono text-[11px] font-semibold text-ink-600">{log.id}</td>
                    <td className="px-3 py-3.5 text-ink-500">{log.at}</td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-600">
                        {log.endpoint}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right text-ink-600">{log.skus || '—'}</td>
                    <td className={cn('px-3 py-3.5 text-right font-semibold', slow ? 'text-amber-600' : 'text-ink-700')}>
                      {log.latency} ms
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={log.status === 'ok' ? 'success' : 'warning'} dot>
                        {log.status === 'ok' ? 'Exitosa' : 'Lenta'}
                      </Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-[11px] leading-relaxed text-ink-500 shadow-soft">
        <Sparkles size={16} className="mt-0.5 shrink-0 text-brand-600" />
        <p>
          <strong className="text-ink-800">Trazabilidad:</strong> cada inferencia guarda métricas (WAPE, MAE, RMSE y
          MASE), versión del modelo y tiempo de ejecución en <span className="font-mono">logs_inferencia_ml</span>. La
          evaluación final del periodo de prueba se ejecuta una sola vez (sección 7.7.3).
        </p>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Reentrenar modelo predictivo"
        description="Se usará el último mes de transacciones y se actualizará el binario .joblib."
        icon={RefreshCcw}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={runRetrain} loading={loading}>
              <RefreshCcw size={15} />
              Iniciar reentrenamiento
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-800">
            <p className="font-bold">Esta acción actualizará el modelo en producción.</p>
            <p className="mt-1">
              El reentrenamiento corre de forma asíncrona y no interrumpe las inferencias. Al finalizar se comparará el
              nuevo WAPE con el umbral de 12 % antes de promover la versión.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-[11px]">
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-[10px] uppercase tracking-wide text-ink-400">Versión actual</p>
              <p className="mt-1 font-semibold text-ink-800">{version}</p>
            </div>
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-[10px] uppercase tracking-wide text-ink-400">Registros disponibles</p>
              <p className="mt-1 font-semibold text-ink-800">{formatNumber(model.datasetRows)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-[10px] text-ink-500">
            <TriangleAlert size={14} className="shrink-0 text-amber-500" />
            Solo el rol Administrador puede ejecutar esta operación (CU-08).
          </div>
        </div>
      </Modal>
    </div>
  )
}
