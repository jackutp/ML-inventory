import { useMemo, useState } from 'react'
import {
  ArrowDownToLine,
  BadgeCheck,
  CheckCheck,
  ClipboardList,
  PackageCheck,
  PackagePlus,
  ShieldCheck,
  ShoppingCart,
  Sigma,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useResource } from '../hooks/useResource'
import { formatDate } from '../lib/dates'
import { getErrorMessage } from '../lib/errors'
import { formatSoles } from '../lib/format'
import { summarizeRecommendations } from '../lib/inventory'
import { approveOrderSuggestions, fetchRecommendations } from '../services/api'
import { cn, downloadCsv } from '../lib/utils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import ResourceBoundary from '../components/ui/ResourceBoundary'

const priorityTone = { alta: 'critical', media: 'warning', baja: 'neutral' }

export default function Reposicion() {
  const resource = useResource(fetchRecommendations)
  return (
    <ResourceBoundary resource={resource} label="Calculando sugerencias de reposición…">
      {(recommendations) => <ReposicionView recommendations={recommendations} />}
    </ResourceBoundary>
  )
}

function ReposicionView({ recommendations }) {
  const { can } = useAuth()
  const { push } = useToast()
  const recommendationSummary = useMemo(() => summarizeRecommendations(recommendations), [recommendations])
  const [selected, setSelected] = useState(() => new Set(recommendations.map((item) => item.id)))
  const [approved, setApproved] = useState(() => new Set())
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const selectedItems = useMemo(
    () => recommendations.filter((item) => selected.has(item.id)),
    [selected],
  )
  const selectedTotal = selectedItems.reduce((sum, item) => sum + item.total, 0)
  const selectedUnits = selectedItems.reduce((sum, item) => sum + item.quantity, 0)

  const toggle = (id) => {
    if (approved.has(id)) return
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const allSelectable = recommendations.filter((item) => !approved.has(item.id))
  const allSelected = allSelectable.length > 0 && allSelectable.every((item) => selected.has(item.id))

  const toggleAll = () => {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(allSelectable.map((item) => item.id)))
  }

  const confirmApproval = async () => {
    setLoading(true)
    try {
      await approveOrderSuggestions([...selected])
      setApproved((current) => new Set([...current, ...selected]))
      setSelected(new Set())
      setConfirmOpen(false)
      push(
        `${selectedItems.length} órdenes registradas por ${formatSoles(selectedTotal, 0)}.`,
        'success',
        'Reposición aprobada',
      )
    } catch (error) {
      push(getErrorMessage(error, 'No se pudieron aprobar las órdenes.'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    const rows = (selectedItems.length ? selectedItems : recommendations).map((item) => [
      item.id,
      item.sku,
      item.product,
      item.category,
      item.stock,
      item.reorderPoint,
      item.safetyStock,
      item.csl,
      item.quantity,
      item.unitCost,
      item.total,
      item.priority,
      item.suggestedDate,
    ])
    downloadCsv(
      'sugerencias-reposicion.csv',
      rows,
      [
        'Orden',
        'SKU',
        'Producto',
        'Categoría',
        'Stock actual',
        'ROP',
        'Stock de seguridad',
        'CSL*',
        'Cantidad sugerida',
        'Costo unitario',
        'Costo total',
        'Prioridad',
        'Fecha sugerida',
      ],
    )
    push('Sugerencias de reposición exportadas.', 'info', 'Archivo generado')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="RF-05 · RF-06 · CU-05 / CU-06"
        title="Reposición sugerida"
        description="Órdenes calculadas con el punto de reposición (ROP) y el stock de seguridad (SS) bajo una política de costos asimétricos."
        actions={
          <>
            <Button variant="secondary" onClick={handleExport}>
              <ArrowDownToLine size={16} />
              Exportar
            </Button>
            <Button
              onClick={() => setConfirmOpen(true)}
              disabled={!can('orders:approve') || selectedItems.length === 0}
              title={can('orders:approve') ? 'Aprobar órdenes seleccionadas' : 'Solo el Jefe de Almacén puede aprobar'}
            >
              <CheckCheck size={16} />
              Aprobar {selectedItems.length > 0 ? `(${selectedItems.length})` : ''}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'SKU bajo ROP', value: recommendationSummary.count, hint: 'requieren reposición', icon: PackagePlus, tone: 'bg-rose-50 text-rose-600' },
          { label: 'Unidades sugeridas', value: recommendationSummary.units, hint: 'para cubrir 14 días', icon: ShoppingCart, tone: 'bg-sky-50 text-sky-600' },
          { label: 'Inversión estimada', value: formatSoles(recommendationSummary.total, 0), hint: 'al costo unitario', icon: Wallet, tone: 'bg-amber-50 text-amber-600' },
          { label: 'CSL* promedio', value: `${(recommendationSummary.avgCsl * 100).toFixed(1).replace('.', ',')} %`, hint: 'nivel de servicio objetivo', icon: ShieldCheck, tone: 'bg-brand-50 text-brand-600' },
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

      <div className="relative overflow-hidden rounded-2xl border border-brand-900/10 bg-gradient-to-br from-ink-950 via-brand-950 to-teal-950 p-5 text-white shadow-lift sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.12]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-300">
              Política de reposición
            </p>
            <h2 className="mt-1.5 text-lg font-extrabold tracking-tight">Costos asimétricos: enfriar cuesta, faltar cuesta más</h2>
            <p className="mt-1.5 max-w-2xl text-[11px] leading-relaxed text-white/55">
              El nivel de servicio se fija con el cuantil óptimo del modelo de vendedor de periódicos. La demanda
              durante el periodo de protección se estima con el pronóstico y su error de validación.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
              {['Revisión semanal', 'Lead time 2 días', 'Protección 9 días', 'Intervalo normal al 80 %'].map((item) => (
                <span key={item} className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 font-semibold text-white/70">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
              <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-white/40">
                <Sigma size={11} /> Nivel de servicio
              </p>
              <p className="mt-2 font-mono text-[13px] font-bold text-brand-200">CSL* = Cu / (Cu + Co)</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
              <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-white/40">
                <Sigma size={11} /> Punto de reposición
              </p>
              <p className="mt-2 font-mono text-[13px] font-bold text-brand-200">S = μ + Z · σ</p>
            </div>
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-ink-950">Órdenes sugeridas</h2>
              <Badge tone="critical">{recommendationSummary.count} pendientes</Badge>
              {approved.size > 0 && <Badge tone="success">{approved.size} aprobadas</Badge>}
            </div>
            <p className="mt-1 text-xs text-ink-500">
              Selecciona las órdenes que deseas registrar. La cantidad cubre 14 días de demanda más el stock de seguridad.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="text-ink-400">
              Seleccionadas: <strong className="text-ink-800">{selectedItems.length}</strong>
            </span>
            <span className="text-ink-300">·</span>
            <span className="font-bold text-brand-700">{formatSoles(selectedTotal, 0)}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-xs">
            <thead className="table-head">
              <tr>
                <th className="w-12 px-5 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-slate-300 accent-brand-600"
                    aria-label="Seleccionar todas las órdenes pendientes"
                  />
                </th>
                <th className="px-3 py-3 font-semibold">SKU / Producto</th>
                <th className="px-3 py-3 font-semibold">Stock / ROP</th>
                <th className="px-3 py-3 font-semibold">SS</th>
                <th className="px-3 py-3 font-semibold">CSL*</th>
                <th className="px-3 py-3 font-semibold">Cobertura</th>
                <th className="px-3 py-3 font-semibold">Cantidad</th>
                <th className="px-3 py-3 font-semibold">Costo total</th>
                <th className="px-3 py-3 font-semibold">Prioridad</th>
                <th className="px-5 py-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody>
              {recommendations.map((item) => {
                const isApproved = approved.has(item.id)
                const isSelected = selected.has(item.id)
                return (
                  <tr
                    key={item.id}
                    className={cn('table-row', isApproved && 'bg-emerald-50/30', !isSelected && !isApproved && 'opacity-90')}
                  >
                    <td className="px-5 py-3.5">
                      <input
                        type="checkbox"
                        checked={isSelected || isApproved}
                        disabled={isApproved}
                        onChange={() => toggle(item.id)}
                        className="h-4 w-4 rounded border-slate-300 accent-brand-600 disabled:opacity-40"
                        aria-label={`Seleccionar orden ${item.id}`}
                      />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-[9px] font-bold text-ink-500">
                          {item.sku.split('-')[0]}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-800">{item.product}</p>
                          <p className="text-[10px] text-ink-400">
                            {item.id} · {item.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="font-bold text-ink-900">{item.stock}</span>
                      <span className="text-ink-400"> / {item.reorderPoint}</span>
                      <p className="text-[10px] text-rose-500">{item.reorderPoint - item.stock} bajo ROP</p>
                    </td>
                    <td className="px-3 py-3.5 text-ink-600">{item.safetyStock}</td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${item.csl * 100}%` }} />
                        </div>
                        <span className="font-semibold text-ink-700">{(item.csl * 100).toFixed(0)} %</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={cn(
                          'font-semibold',
                          item.coverage <= 3 ? 'text-rose-600' : item.coverage <= 6 ? 'text-amber-600' : 'text-ink-600',
                        )}
                      >
                        {item.coverage.toString().replace('.', ',')} días
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-ink-900">{item.quantity}</p>
                      <p className="text-[10px] text-ink-400">{item.unit}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-ink-900">{formatSoles(item.total)}</p>
                      <p className="text-[10px] text-ink-400">{formatSoles(item.unitCost)} / {item.unit}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <Badge tone={priorityTone[item.priority]}>{item.priority}</Badge>
                      <p className="mt-1 text-[10px] text-ink-400">Pedir {formatDate(item.suggestedDate)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      {isApproved ? (
                        <Badge tone="success">
                          <BadgeCheck size={12} /> Aprobada
                        </Badge>
                      ) : (
                        <Badge tone={isSelected ? 'info' : 'neutral'}>{isSelected ? 'Seleccionada' : 'Pendiente'}</Badge>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-ink-500">
            {selectedUnits} unidades seleccionadas · {formatSoles(selectedTotal, 0)} de inversión estimada.
          </p>
          <Button
            size="sm"
            onClick={() => setConfirmOpen(true)}
            disabled={!can('orders:approve') || selectedItems.length === 0}
          >
            <ClipboardList size={14} />
            Registrar órdenes de compra
          </Button>
        </div>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Aprobar órdenes de reposición"
        description={`${selectedItems.length} órdenes · ${selectedUnits} unidades · ${formatSoles(selectedTotal)}`}
        icon={PackageCheck}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={confirmApproval} loading={loading} disabled={selectedItems.length === 0}>
              <CheckCheck size={15} />
              Confirmar aprobación
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-800">
            Se registrará la orden en <span className="font-mono font-semibold">ordenes_compra</span> y quedará pendiente
            de emisión al proveedor. El stock y el ROP se recalcularán en la próxima inferencia.
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Producto</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Cantidad</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Costo</th>
                </tr>
              </thead>
              <tbody>
                {selectedItems.map((item) => (
                  <tr key={item.id} className="border-t border-slate-100">
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-ink-800">{item.product}</p>
                      <p className="text-[10px] text-ink-400">{item.sku}</p>
                    </td>
                    <td className="px-3 py-2.5 text-right text-ink-700">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-ink-900">{formatSoles(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs">
            <span className="font-semibold text-ink-500">Total de la inversión</span>
            <span className="text-base font-extrabold text-ink-950">{formatSoles(selectedTotal)}</span>
          </div>
        </div>
      </Modal>
    </div>
  )
}
