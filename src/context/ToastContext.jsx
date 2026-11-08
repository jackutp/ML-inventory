import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '../lib/utils'

const ToastContext = createContext(null)

const tones = {
  success: {
    icon: CheckCircle2,
    wrap: 'border-emerald-200 bg-white',
    iconWrap: 'bg-emerald-50 text-emerald-600',
  },
  error: {
    icon: AlertTriangle,
    wrap: 'border-rose-200 bg-white',
    iconWrap: 'bg-rose-50 text-rose-600',
  },
  info: {
    icon: Info,
    wrap: 'border-sky-200 bg-white',
    iconWrap: 'bg-sky-50 text-sky-600',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timer = timers.current.get(id)
    if (timer) clearTimeout(timer)
    timers.current.delete(id)
  }, [])

  const push = useCallback(
    (message, tone = 'success', title) => {
      const id = `${Date.now()}-${Math.random()}`
      setToasts((current) => [...current, { id, message, tone, title }])
      const timer = setTimeout(() => dismiss(id), 4_500)
      timers.current.set(id, timer)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={{ push, dismiss }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[70] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2">
        {toasts.map((toast) => {
          const tone = tones[toast.tone] || tones.info
          const Icon = tone.icon
          return (
            <div
              key={toast.id}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-lift animate-slide-in',
                tone.wrap,
              )}
              role="status"
            >
              <span className={cn('mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl', tone.iconWrap)}>
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-900">
                  {toast.title || (toast.tone === 'error' ? 'No se pudo completar' : 'Listo')}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="rounded-lg p-1 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
                aria-label="Cerrar notificación"
              >
                <X size={15} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast debe usarse dentro de ToastProvider')
  return context
}
