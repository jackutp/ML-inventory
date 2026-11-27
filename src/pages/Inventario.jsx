import { useMemo, useState } from 'react'
import {
  ArrowDownToLine,
  Boxes,
  CalendarClock,
  ChevronRight,
  CircleDollarSign,
  Filter,
  Layers,
  MapPin,
  Plus,
  Search,
  Snowflake,
  Thermometer,
  TriangleAlert,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { categories, categoryMeta, expiryMeta } from '../config/domain'
import { useResource } from '../hooks/useResource'
import { addDaysISO, daysUntil, formatDate, isValidISODate, todayLocal } from '../lib/dates'
import { getErrorMessage } from '../lib/errors'
import { formatNumber, formatSoles } from '../lib/format'
import { createLot, fetchInventory } from '../services/api'
import { cn, downloadCsv } from '../lib/utils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import ExpiryBadge from '../components/ui/ExpiryBadge'
import EmptyState from '../components/ui/EmptyState'
import ResourceBoundary from '../components/ui/ResourceBoundary'

const makeInitialForm = (skus) => {
  const today = todayLocal()
  return {
    sku: skus[0]?.sku ?? '',
    code: '',
    production: today,
    expiry: addDaysISO(today, 15),
    quantity: '',
    location: 'Cámara A · Rack 1',
    temperature: '-2.0',
  }
}

const locations = [
  'Cámara A · Rack 1',
  'Cámara A · Rack 2',
  'Cámara A · Rack 3',
  'Cámara B · Rack 1',
  'Cámara B · Rack 2',
  'Cámara B · Rack 3',
  'Cámara C · Rack 1',
  'Cámara C · Rack 2',
  'Antecámara',
]

const statusOptions = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'critical', label: 'Críticos · < 7 días' },
  { value: 'warning', label: 'Por vencer · 7 a 14 días' },
  { value: 'ok', label: 'Óptimos · > 14 días' },
]

export default function Inventario() {
  const inventory = useResource(fetchInventory)
  return (
    <ResourceBoundary resource={inventory} label="Cargando inventario…">
      {({ skus, lots }) =>
        skus.length ? (
          <InventarioView skus={skus} lots={lots} />
        ) : (
          <Card>
            <EmptyState
              icon={Boxes}
              title="El catálogo de SKU está vacío"
              description="Registra productos en el catálogo para poder ingresar lotes."
            />
          </Card>
        )
      }
    </ResourceBoundary>
  )
}

function InventarioView({ skus, lots }) {
  const { can } = useAuth()
  const { push } = useToast()
  const [lotList, setLotList] = useState(lots)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [registerOpen, setRegisterOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState(() => makeInitialForm(skus))
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const skuById = useMemo(() => new Map(skus.map((item) => [item.sku, item])), [skus])

  const summary = useMemo(() => {
    const units = lotList.reduce((sum, lot) => sum + lot.current, 0)
    const value = lotList.reduce((sum, lot) => {
      const sku = skuById.get(lot.sku)
      return sum + lot.current * (sku?.cost || 0)
    }, 0)
    return {
      lots: lotList.length,
      units,
      value,
      critical: lotList.filter((lot) => lot.status === 'critical').length,
      warning: lotList.filter((lot) => lot.status === 'warning').length,
    }
  }, [lotList])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return lotList.filter((lot) => {
      const matchesTerm =
        !term ||
        [lot.product, lot.sku, lot.code, lot.location]
          .join(' ')
          .toLowerCase()
          .includes(term)
      const matchesCategory = category === 'all' || lot.category === category
      const matchesStatus = status === 'all' || lot.status === status
      return matchesTerm && matchesCategory && matchesStatus
    })
  }, [lotList, search, category, status])

  const selectedSku = skuById.get(form.sku)

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFormError('')
  }

  const handleRegister = async (event) => {
    event.preventDefault()

    const code = form.code.trim().toUpperCase()
    const quantity = Number(form.quantity)
    const temperature = Number(form.temperature)

    if (!code) {
      setFormError('Ingresa el código de lote para mantener la trazabilidad.')
      return
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setFormError('La cantidad inicial debe ser un número entero mayor a cero.')
      return
    }
    if (!isValidISODate(form.production) || !isValidISODate(form.expiry)) {
      setFormError('Ingresa fechas de producción y vencimiento válidas.')
      return
    }
    if (form.production > todayLocal()) {
      setFormError('La fecha de producción no puede ser futura.')
      return
    }
    if (form.expiry <= form.production) {
      setFormError('La fecha de vencimiento debe ser posterior a la de producción.')
      return
    }
    if (daysUntil(form.expiry) <= 0) {
      setFormError('El lote ya está vencido y no puede ingresar como stock disponible.')
      return
    }
    if (form.temperature === '' || !Number.isFinite(temperature)) {
      setFormError('Ingresa una temperatura de cámara válida.')
      return
    }

    setSubmitting(true)
    try {
      const created = await createLot({
        sku: form.sku,
        code,
        production: form.production,
        expiry: form.expiry,
        quantity,
        location: form.location,
        temperature,
      })
      setLotList((current) => [created, ...current])
      setRegisterOpen(false)
      setForm(makeInitialForm(skus))
      push(`${created.product} · lote ${created.code} registrado correctamente.`, 'success', 'Lote ingresado')
    } catch (error) {
      setFormError(getErrorMessage(error, 'No se pudo registrar el lote.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleExport = () => {
    downloadCsv(
      `inventario-lotes-${todayLocal()}.csv`,
      filtered.map((lot) => [
        lot.sku,
        lot.product,
        lot.category,
        lot.code,
        lot.production,
        lot.expiry,
        lot.current,
        lot.initial,
        lot.location,
        lot.temperature,
        lot.status,
      ]),
      [
        'SKU',
        'Producto',
        'Categoría',
        'Lote',
        'Producción',
        'Vencimiento',
        'Cantidad actual',
        'Cantidad inicial',
        'Ubicación',
        'Temperatura (°C)',
        'Estado',
      ],
    )
    push(`${filtered.length} lotes exportados en CSV.`, 'info', 'Exportación lista')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="RF-02 · RF-07"
        title="Inventario por lote"
        description="Registra ingresos, consulta la trazabilidad por lote y prioriza la rotación según el semáforo de vencimiento."
        actions={
          <>
            <Button variant="secondary" onClick={handleExport}>
              <ArrowDownToLine size={16} />
              Exportar
            </Button>
            <Button
              onClick={() => setRegisterOpen(true)}
              disabled={!can('inventory:write')}
              title={can('inventory:write') ? 'Registrar un nuevo lote' : 'Tu rol no permite registrar lotes'}
            >
              <Plus size={16} />
              Registrar lote
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Lotes activos', value: formatNumber(summary.lots), icon: Layers, tone: 'text-sky-600 bg-sky-50' },
          { label: 'Unidades en stock', value: formatNumber(summary.units), icon: Boxes, tone: 'text-brand-600 bg-brand-50' },
          { label: 'Valor a costo', value: formatSoles(summary.value, 0), icon: CircleDollarSign, tone: 'text-amber-600 bg-amber-50' },
          { label: 'Lotes críticos', value: formatNumber(summary.critical), icon: TriangleAlert, tone: 'text-rose-600 bg-rose-50' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card flex items-center gap-3 p-4">
            <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', tone)}>
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
              <p className="mt-0.5 truncate text-lg font-extrabold tracking-tight text-ink-950">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="space-y-3 border-b border-slate-100 p-4">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por producto, SKU, lote o ubicación…"
                className="field pl-10"
                aria-label="Buscar en inventario"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex">
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="field lg:w-44"
                aria-label="Filtrar por categoría"
              >
                <option value="all">Todas las categorías</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="field lg:w-52"
                aria-label="Filtrar por vencimiento"
              >
                {statusOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <Button
                variant="ghost"
                onClick={() => {
                  setSearch('')
                  setCategory('all')
                  setStatus('all')
                }}
                className="col-span-2 sm:col-span-1"
              >
                <Filter size={15} />
                Limpiar
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-ink-400">{filtered.length} lotes encontrados</span>
            <span className="text-ink-300">·</span>
            <span className="inline-flex items-center gap-1 text-rose-600">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> {summary.critical} críticos
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> {summary.warning} por vencer
            </span>
            <span className="ml-auto inline-flex items-center gap-1 text-ink-400">
              <Snowflake size={12} /> Temperatura monitoreada
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead className="table-head">
              <tr>
                <th className="px-5 py-3 font-semibold">Producto / SKU</th>
                <th className="px-4 py-3 font-semibold">Lote</th>
                <th className="px-4 py-3 font-semibold">Categoría</th>
                <th className="px-4 py-3 font-semibold">Vencimiento</th>
                <th className="px-4 py-3 font-semibold">Cantidad</th>
                <th className="px-4 py-3 font-semibold">Ubicación</th>
                <th className="px-4 py-3 font-semibold">Temp.</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((lot) => {
                const meta = categoryMeta(lot.category)
                return (
                  <tr
                    key={lot.id}
                    onClick={() => setDetail(lot)}
                    className="table-row cursor-pointer"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') setDetail(lot)
                    }}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink-800">{lot.product}</p>
                      <p className="mt-0.5 text-[10px] text-ink-400">
                        {lot.sku} · {lot.unit}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] font-semibold text-ink-600">{lot.code}</td>
                    <td className="px-4 py-3.5">
                      <span className={cn('inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ring-inset', meta.soft)}>
                        {lot.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-ink-700">{formatDate(lot.expiry)}</span>
                        <ExpiryBadge daysLeft={lot.daysLeft} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-ink-900">{formatNumber(lot.current)}</span>
                      <span className="text-ink-400"> / {formatNumber(lot.initial)}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-ink-600">
                        <MapPin size={12} className="text-ink-400" />
                        {lot.location}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 text-ink-600">
                        <Thermometer size={12} className="text-sky-500" />
                        {lot.temperature.toFixed(1).replace('.', ',')} °C
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={lot.status === 'critical' ? 'critical' : lot.status === 'warning' ? 'warning' : 'success'}>
                        {expiryMeta(lot.daysLeft).label}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <ChevronRight size={16} className="ml-auto text-ink-300" />
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-14 text-center">
                    <p className="text-sm font-semibold text-ink-700">Sin lotes que coincidan con los filtros</p>
                    <p className="mt-1 text-xs text-ink-400">Prueba con otro producto, categoría o estado.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal de registro */}
      <Modal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Registrar lote perecedero"
        description="RF-02 · Asocia el lote a una ubicación frigorífica y una fecha de caducidad."
        icon={Boxes}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRegisterOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="lot-form" loading={submitting}>
              <Plus size={15} />
              Registrar lote
            </Button>
          </>
        }
      >
        <form id="lot-form" onSubmit={handleRegister} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="sku" className="label">
              Producto / SKU
            </label>
            <select
              id="sku"
              value={form.sku}
              onChange={(event) => updateForm('sku', event.target.value)}
              className="field"
            >
              {skus.map((sku) => (
                <option key={sku.sku} value={sku.sku}>
                  {sku.sku} · {sku.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[10px] text-ink-400">
              Categoría {selectedSku.category} · vida útil recomendada {selectedSku.sku.startsWith('CAR') ? '7' : '21'}{' '}
              días · temperatura {selectedSku.temperature.toFixed(1).replace('.', ',')} °C
            </p>
          </div>

          <div>
            <label htmlFor="code" className="label">
              Código de lote
            </label>
            <input
              id="code"
              value={form.code}
              onChange={(event) => updateForm('code', event.target.value)}
              className="field uppercase"
              placeholder="Ej. LT-2611-C"
            />
          </div>

          <div>
            <label htmlFor="quantity" className="label">
              Cantidad inicial
            </label>
            <input
              id="quantity"
              type="number"
              min="1"
              value={form.quantity}
              onChange={(event) => updateForm('quantity', event.target.value)}
              className="field"
              placeholder="0"
            />
          </div>

          <div>
            <label htmlFor="production" className="label">
              Fecha de producción
            </label>
            <input
              id="production"
              type="date"
              value={form.production}
              onChange={(event) => updateForm('production', event.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="expiry" className="label">
              Fecha de vencimiento
            </label>
            <input
              id="expiry"
              type="date"
              value={form.expiry}
              onChange={(event) => updateForm('expiry', event.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="location" className="label">
              Ubicación frigorífica
            </label>
            <select
              id="location"
              value={form.location}
              onChange={(event) => updateForm('location', event.target.value)}
              className="field"
            >
              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="temperature" className="label">
              Temperatura de cámara (°C)
            </label>
            <input
              id="temperature"
              type="number"
              step="0.1"
              value={form.temperature}
              onChange={(event) => updateForm('temperature', event.target.value)}
              className="field"
            />
          </div>

          {formError && (
            <div className="sm:col-span-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {formError}
            </div>
          )}
        </form>
      </Modal>

      {/* Detalle de lote */}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.product || 'Detalle de lote'}
        description={`${detail?.sku} · ${detail?.code}`}
        icon={Layers}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDetail(null)}>
              Cerrar
            </Button>
            <Button
              onClick={() => {
                push(`Rotación programada para el lote ${detail?.code}.`, 'success', 'Acción registrada')
                setDetail(null)
              }}
            >
              <CalendarClock size={15} />
              Programar rotación
            </Button>
          </>
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Estado del lote</p>
                <Badge
                  tone={detail.status === 'critical' ? 'critical' : detail.status === 'warning' ? 'warning' : 'success'}
                  className="mt-1"
                  dot
                >
                  {expiryMeta(detail.daysLeft).label} · vence en {detail.daysLeft} días
                </Badge>
              </div>
              <ExpiryBadge daysLeft={detail.daysLeft} date={detail.expiry} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                ['Categoría', detail.category],
                ['Ubicación', detail.location],
                ['Stock actual', `${formatNumber(detail.current)} ${detail.unit}`],
                ['Cantidad inicial', `${formatNumber(detail.initial)} ${detail.unit}`],
                ['Producción', formatDate(detail.production)],
                ['Vencimiento', formatDate(detail.expiry)],
                ['Temperatura', `${detail.temperature.toFixed(1).replace('.', ',')} °C`],
                ['Código de lote', detail.code],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-slate-100 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
                  <p className="mt-1 font-semibold text-ink-800">{value}</p>
                </div>
              ))}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-ink-600">Unidades disponibles</span>
                <span className="text-ink-400">
                  {Math.round((detail.current / detail.initial) * 100)} % del lote
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={cn(
                    'h-full rounded-full',
                    detail.status === 'critical'
                      ? 'bg-rose-500'
                      : detail.status === 'warning'
                        ? 'bg-amber-400'
                        : 'bg-emerald-500',
                  )}
                  style={{ width: `${Math.max(4, (detail.current / detail.initial) * 100)}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3.5 text-xs leading-relaxed text-brand-900">
              <p className="font-bold">Acción recomendada</p>
              <p className="mt-1 text-brand-800/80">
                {detail.status === 'critical'
                  ? 'Priorizar el despacho del lote y evaluar una promoción antes de su vencimiento para evitar merma.'
                  : detail.status === 'warning'
                    ? 'Programar la rotación del lote esta semana y revisar la cobertura del SKU.'
                    : 'Sin acciones inmediatas. Mantener el monitoreo de temperatura y la rotación FIFO.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
