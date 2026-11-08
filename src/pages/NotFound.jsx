import { Link } from 'react-router-dom'
import { ArrowLeft, Snowflake } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-950 px-6 text-white">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.15]" />
      <div className="relative text-center">
        <span className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-teal-600 shadow-lg shadow-brand-900/40">
          <Snowflake size={28} />
        </span>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-300">Error 404</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Esta ruta no existe</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/50">
          La página que buscas salió del almacén. Vuelve al panel general para continuar con la operación.
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-brand-50"
        >
          <ArrowLeft size={16} />
          Volver al panel
        </Link>
      </div>
    </div>
  )
}
