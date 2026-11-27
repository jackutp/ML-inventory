import { AlertTriangle, ShieldCheck, Timer } from 'lucide-react'
import { cn } from '../../lib/utils'
import { expiryMeta } from '../../config/domain'
import { formatDate } from '../../lib/dates'

export default function ExpiryBadge({ daysLeft, date, withIcon = true, className }) {
  const meta = expiryMeta(daysLeft)
  const Icon = meta.tone === 'critical' ? AlertTriangle : meta.tone === 'warning' ? Timer : ShieldCheck
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset',
        meta.tone === 'critical' && 'bg-rose-50 text-rose-700 ring-rose-200',
        meta.tone === 'warning' && 'bg-amber-50 text-amber-700 ring-amber-200',
        meta.tone === 'ok' && 'bg-emerald-50 text-emerald-700 ring-emerald-200',
        className,
      )}
    >
      {withIcon && <Icon size={12} />}
      {daysLeft <= 0 ? 'Vencido' : `${daysLeft} d`}
      {date && <span className="font-medium opacity-70">· {formatDate(date)}</span>}
    </span>
  )
}
