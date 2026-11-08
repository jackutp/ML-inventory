import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function StatCard({
  label,
  value,
  suffix,
  delta,
  deltaLabel = 'vs. periodo anterior',
  deltaSuffix = '%',
  positiveIsGood = true,
  icon: Icon,
  iconClass = 'bg-brand-50 text-brand-600',
  footer,
  className,
}) {
  const hasDelta = typeof delta === 'number'
  const isUp = hasDelta && delta > 0
  const isFlat = hasDelta && delta === 0
  const isGood = hasDelta && (positiveIsGood ? isUp : !isUp)
  const DeltaIcon = isFlat ? Minus : isUp ? ArrowUpRight : ArrowDownRight

  return (
    <div className={cn('card group relative overflow-hidden p-5 transition hover:shadow-lift', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-ink-500">{label}</p>
          <p className="mt-2.5 text-[26px] font-extrabold leading-none tracking-tight text-ink-950">
            {value}
            {suffix && <span className="ml-1 text-base font-bold text-ink-400">{suffix}</span>}
          </p>
        </div>
        {Icon && (
          <span
            className={cn(
              'grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ring-black/[0.03] transition group-hover:scale-105',
              iconClass,
            )}
          >
            <Icon size={19} strokeWidth={1.9} />
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {hasDelta && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-bold',
              isFlat
                ? 'bg-slate-100 text-ink-500'
                : isGood
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700',
            )}
          >
            <DeltaIcon size={13} />
            {Math.abs(delta).toFixed(1).replace('.', ',')} {deltaSuffix}
          </span>
        )}
        <span className="text-ink-400">{hasDelta ? deltaLabel : footer}</span>
      </div>
      {hasDelta && footer && <p className="mt-1 text-[11px] text-ink-400">{footer}</p>}
    </div>
  )
}
