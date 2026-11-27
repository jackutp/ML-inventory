import { useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Boxes,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Snowflake,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useResource } from '../hooks/useResource'
import { getErrorMessage } from '../lib/errors'
import { fetchDemoUsers, isMockMode } from '../services/api'
import { cn } from '../lib/utils'
import Button from '../components/ui/Button'

const roleCopy = {
  Administrador: 'Acceso total y MLOps',
  'Jefe de Almacén': 'Aprueba reposición',
  'Analista de Compras': 'Pronósticos e ingesta',
  'Operador de Cámara': 'Registro de lotes',
}

export default function Login() {
  const { login, loading, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  // Perfiles de demostración: solo existen en modo demo (VITE_USE_MOCK=true).
  const demoUsers = useResource(fetchDemoUsers).data ?? []

  const [profile, setProfile] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  // Al cargar los perfiles demo, precarga el primero (sin pisar lo que el usuario ya escribió).
  useEffect(() => {
    if (!demoUsers.length) return
    setProfile((current) => current || demoUsers[0].role)
    setEmail((current) => current || demoUsers[0].email)
    setPassword((current) => current || demoUsers[0].demoPassword)
  }, [demoUsers])

  const selected = useMemo(
    () => demoUsers.find((user) => user.role === profile) ?? null,
    [demoUsers, profile],
  )

  if (isAuthenticated) return <Navigate to={from} replace />

  const selectProfile = (user) => {
    setProfile(user.role)
    setEmail(user.email)
    setPassword(user.demoPassword)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await login({ email, password, role: profile })
      navigate(from, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo iniciar sesión.'))
    }
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.04fr_1fr]">
      {/* Panel de marca */}
      <section className="relative hidden overflow-hidden bg-ink-950 px-10 py-9 text-white lg:flex lg:flex-col xl:px-14">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.18]" />
        <div className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-28 bottom-0 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-teal-600 shadow-lg shadow-brand-900/40">
            <Snowflake size={24} strokeWidth={2} />
          </span>
          <div>
            <p className="text-base font-extrabold tracking-tight">FríoPredict</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/45">
              Rico Alimentos S.A.C.
            </p>
          </div>
        </div>

        <div className="relative my-auto max-w-xl py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-brand-200">
            <Sparkles size={13} />
            Machine Learning aplicado a la cadena de frío
          </span>
          <h1 className="mt-6 text-balance text-[40px] font-extrabold leading-[1.08] tracking-tight xl:text-[46px]">
            Anticipa la demanda.
            <br />
            <span className="bg-gradient-to-r from-brand-300 to-sky-300 bg-clip-text text-transparent">
              Reduce la merma.
            </span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/55">
            Pronósticos a 14 días, punto de reposición con costos asimétricos y alertas por
            vencimiento para decidir en menos de tres minutos.
          </p>

          <div className="mt-9 rounded-2xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-400/15 text-brand-300">
                  <TrendingUp size={16} />
                </span>
                <div>
                  <p className="text-xs font-bold">Pronóstico · Chorizo parrillero</p>
                  <p className="text-[10px] text-white/40">XGBoost · próximos 14 días</p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                WAPE 8,4 %
              </span>
            </div>

            <div className="mt-4 flex h-24 items-end gap-1.5">
              {[38, 52, 44, 61, 58, 70, 64, 76, 69, 82, 74, 88, 79, 92].map((height, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex-1 rounded-t-[4px] transition-all',
                    index > 9
                      ? 'bg-gradient-to-t from-brand-500/40 to-brand-300'
                      : 'bg-white/15',
                  )}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] text-white/35">
              <span>Histórico</span>
              <span className="flex items-center gap-1 text-brand-300">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-300" /> Proyección
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { icon: TrendingDown, value: '−18,4 %', label: 'costo de mermas' },
              { icon: Boxes, value: '94,2 %', label: 'fill rate' },
              { icon: ShieldCheck, value: '99,7 %', label: 'disponibilidad' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3">
                <Icon size={14} className="text-brand-300" />
                <p className="mt-2 text-lg font-extrabold leading-none">{value}</p>
                <p className="mt-1 text-[10px] text-white/40">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-[10px] leading-relaxed text-white/25">
          Proyecto de investigación · Ingeniería de Sistemas e Informática · Universidad Tecnológica del Perú
        </p>
      </section>

      {/* Formulario */}
      <section className="flex flex-col bg-white px-5 py-7 sm:px-10 lg:px-14">
        <div className="flex items-center gap-2.5 lg:hidden">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
            <Snowflake size={19} />
          </span>
          <div>
            <p className="text-sm font-extrabold text-ink-950">FríoPredict</p>
            <p className="text-[9px] uppercase tracking-widest text-ink-400">Rico Alimentos S.A.C.</p>
          </div>
        </div>

        <div className="my-auto w-full max-w-md self-center py-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600">Acceso seguro</p>
          <h2 className="mt-2 text-[28px] font-extrabold tracking-tight text-ink-950">Bienvenido de nuevo</h2>
          <p className="mt-1.5 text-sm text-ink-500">
            Ingresa con tu cuenta corporativa para gestionar el almacén frigorífico.
          </p>

          {demoUsers.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-400">
              Perfil de demostración
            </p>
            <div className="grid grid-cols-2 gap-2">
              {demoUsers.map((user) => {
                const active = user.role === profile
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => selectProfile(user)}
                    className={cn(
                      'relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition',
                      active
                        ? 'border-brand-300 bg-brand-50/60 ring-4 ring-brand-500/10'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                    )}
                    aria-pressed={active}
                  >
                    <span
                      className={cn(
                        'grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[10px] font-bold text-white',
                        user.color,
                      )}
                    >
                      {user.initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-bold text-ink-800">{user.role}</span>
                      <span className="block truncate text-[10px] text-ink-400">{roleCopy[user.role]}</span>
                    </span>
                    {active && (
                      <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-brand-600 text-white">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label">
                Correo corporativo
              </label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="field pl-10"
                  placeholder="nombre@ricoalimentos.pe"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="label">
                  Contraseña
                </label>
                <button
                  type="button"
                  className="mb-1.5 text-[11px] font-semibold text-brand-700 hover:text-brand-800"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="relative">
                <LockKeyhole
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="field pl-10 pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-400 transition hover:bg-slate-100 hover:text-ink-700"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" loading={loading} className="w-full">
              {selected ? `Ingresar como ${selected.role}` : 'Ingresar'}
              {!loading && <ArrowRight size={16} />}
            </Button>
          </form>

          {isMockMode && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand-600" />
              <p className="text-[11px] leading-relaxed text-ink-500">
                <span className="font-semibold text-ink-700">Acceso demo:</span> cualquier contraseña de 4 o más
                caracteres es válida. La sesión se simula con JWT y permisos por rol (RF-01).
              </p>
            </div>
          )}

          <p className="mt-8 text-center text-[10px] leading-relaxed text-ink-400">
            Al continuar aceptas la política de protección de datos personales.
            <br />
            {isMockMode ? 'Datos de demostración · Arequipa, 2026' : 'Arequipa, 2026'}
          </p>
        </div>
      </section>
    </div>
  )
}
