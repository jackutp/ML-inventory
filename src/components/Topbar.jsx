import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, CalendarDays, ChevronDown, Menu, Search, Snowflake } from 'lucide-react'
import { formatLongDate } from '../lib/dates'
import { useAuth } from '../context/AuthContext'
import { useAlerts } from '../context/AlertsContext'
import { isMockMode } from '../services/api'
import { cn } from '../lib/utils'
import { routeTitles } from './Sidebar'

export default function Topbar({ onMenu }) {
  const location = useLocation()
  const { user } = useAuth()
  const { alerts } = useAlerts()
  const recent = alerts.slice(0, 4)
  const [open, setOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const popoverRef = useRef(null)

  const meta = routeTitles[location.pathname] || { title: 'FríoPredict', sub: '' }

  useEffect(() => {
    const onPointerDown = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-xl border border-slate-200 bg-white p-2 text-ink-600 shadow-sm transition hover:bg-slate-50 lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu size={18} />
        </button>

        <div className="flex min-w-0 items-center gap-2 lg:hidden">
          <Snowflake size={18} className="text-brand-600" />
          <span className="truncate text-sm font-extrabold text-ink-950">FríoPredict</span>
        </div>

        <div className="hidden min-w-0 md:block">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-ink-400">
            <span>Rico Alimentos S.A.C.</span>
            <span className="text-ink-300">/</span>
            <span className="text-ink-600">{meta.title}</span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-ink-400">{meta.sub}</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div
            className={cn(
              'relative hidden items-center overflow-hidden rounded-xl border bg-white transition-all duration-300 xl:flex',
              searchFocused ? 'w-72 border-brand-300 ring-4 ring-brand-500/10' : 'w-56 border-slate-200',
            )}
          >
            <Search size={15} className="ml-3 shrink-0 text-ink-400" />
            <input
              type="search"
              placeholder="Buscar SKU, lote o producto…"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="h-9 w-full bg-transparent px-2.5 text-xs text-ink-700 outline-none placeholder:text-ink-400"
              aria-label="Búsqueda global"
            />
          </div>

          {isMockMode && (
            <span className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Modo demo
            </span>
          )}

          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-ink-500 sm:flex">
            <CalendarDays size={14} className="text-ink-400" />
            {formatLongDate(new Date())}
          </div>

          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setOpen((current) => !current)}
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-ink-600 shadow-sm transition hover:bg-slate-50"
              aria-label="Notificaciones"
              aria-expanded={open}
            >
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            {open && (
              <div className="absolute right-0 top-12 w-[min(92vw,22rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <p className="text-sm font-bold text-ink-900">Alertas recientes</p>
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                    {recent.filter((alert) => alert.severity === 'critical').length} críticas
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {recent.map((alert) => (
                    <Link
                      key={alert.id}
                      to="/alertas"
                      onClick={() => setOpen(false)}
                      className="flex gap-3 border-b border-slate-50 px-4 py-3 transition last:border-0 hover:bg-slate-50"
                    >
                      <span
                        className={cn(
                          'mt-1 h-2 w-2 shrink-0 rounded-full',
                          alert.severity === 'critical' ? 'bg-rose-500' : 'bg-amber-400',
                        )}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-ink-800">{alert.title}</p>
                        <p className="mt-0.5 truncate text-[11px] text-ink-500">{alert.product}</p>
                        <p className="mt-1 text-[10px] text-ink-400">{alert.detail}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link
                  to="/alertas"
                  onClick={() => setOpen(false)}
                  className="block border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 text-center text-[11px] font-bold text-brand-700 transition hover:bg-slate-100"
                >
                  Ver todas las alertas
                </Link>
              </div>
            )}
          </div>

          <div className="ml-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2 shadow-sm">
            <span
              className={cn(
                'grid h-7 w-7 place-items-center rounded-lg text-[10px] font-bold text-white',
                user?.color || 'bg-brand-600',
              )}
            >
              {user?.initials || 'RA'}
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="max-w-28 truncate text-[11px] font-bold text-ink-800">{user?.name}</p>
              <p className="max-w-28 truncate text-[9px] text-ink-400">{user?.role}</p>
            </div>
            <ChevronDown size={13} className="hidden text-ink-400 sm:block" />
          </div>
        </div>
      </div>
    </header>
  )
}
