import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  BellRing,
  Boxes,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  Snowflake,
  TrendingUp,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAlerts } from '../context/AlertsContext'
import { cn } from '../lib/utils'

export const navigation = [
  { to: '/', label: 'Panel general', icon: LayoutDashboard, permission: 'dashboard', end: true },
  { to: '/inventario', label: 'Inventario por lote', icon: Boxes, permission: 'inventory:read' },
  { to: '/pronosticos', label: 'Pronósticos', icon: TrendingUp, permission: 'forecast:read' },
  { to: '/reposicion', label: 'Reposición', icon: ShoppingCart, permission: 'orders:read' },
  { to: '/alertas', label: 'Alertas', icon: BellRing, permission: 'alerts' },
  { to: '/auditoria', label: 'Auditoría ML', icon: Activity, permission: 'audit:read' },
]

export const routeTitles = {
  '/': { title: 'Panel general', sub: 'Visión integral del almacén frigorífico' },
  '/inventario': { title: 'Inventario por lote', sub: 'Trazabilidad y control de caducidad' },
  '/pronosticos': { title: 'Pronósticos de demanda', sub: 'Modelo XGBoost · horizonte 14 días' },
  '/reposicion': { title: 'Reposición sugerida', sub: 'Política de costos asimétricos y ROP' },
  '/alertas': { title: 'Centro de alertas', sub: 'Semáforo de vencimiento y stock' },
  '/auditoria': { title: 'Auditoría del modelo', sub: 'Métricas fuera de muestra y MLOps' },
}

export default function Sidebar({ open, onClose }) {
  const { user, logout, can } = useAuth()
  const { alerts } = useAlerts()
  const criticalAlerts = useMemo(() => alerts.filter((alert) => alert.severity === 'critical'), [alerts])
  const navigate = useNavigate()
  const location = useLocation()
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const items = useMemo(() => navigation.filter((item) => can(item.permission)), [can])

  useEffect(() => {
    onClose()
    setNotificationsOpen(false)
  }, [location.pathname, onClose])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col overflow-hidden bg-ink-950 text-white transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Navegación principal"
      >
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.14]" />
        <div className="pointer-events-none absolute -left-24 top-16 h-56 w-56 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-0 h-56 w-56 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative flex h-20 items-center justify-between border-b border-white/[0.07] px-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-teal-600 text-white shadow-lg shadow-brand-900/40">
              <Snowflake size={22} strokeWidth={2} />
            </span>
            <div>
              <p className="text-[15px] font-extrabold leading-none tracking-tight">FríoPredict</p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/45">
                Rico Alimentos S.A.C.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <X size={18} />
          </button>
        </div>

        <div className="relative flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
            Operación
          </p>
          <nav className="space-y-1">
            {items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                    isActive
                      ? 'bg-white/[0.11] text-white shadow-inner ring-1 ring-inset ring-white/10'
                      : 'text-white/60 hover:bg-white/[0.06] hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      strokeWidth={1.9}
                      className={cn(
                        'shrink-0 transition',
                        isActive ? 'text-brand-300' : 'text-white/45 group-hover:text-white/80',
                      )}
                    />
                    <span className="flex-1 truncate">{label}</span>
                    {to === '/alertas' && criticalAlerts.length > 0 && (
                      <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                        {criticalAlerts.length}
                      </span>
                    )}
                    {isActive && <ChevronRight size={14} className="text-white/35" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.12)]" />
              <p className="text-xs font-bold text-white/85">Servicio predictivo activo</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
              XGBoost v1.4.2 · WAPE 8,4 % · última inferencia hace 12 min.
            </p>
            {can('audit:read') && (
              <button
                type="button"
                onClick={() => navigate('/auditoria')}
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-300 transition hover:text-brand-200"
              >
                Ver auditoría
                <ChevronRight size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="relative border-t border-white/[0.07] p-3">
          <div className="flex items-center gap-3 rounded-xl p-2">
            <span
              className={cn(
                'grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white ring-2 ring-white/10',
                user?.color || 'bg-brand-600',
              )}
            >
              {user?.initials || 'RA'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{user?.name}</p>
              <p className="truncate text-[10px] text-white/45">{user?.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg p-2 text-white/45 transition hover:bg-white/10 hover:text-white"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
