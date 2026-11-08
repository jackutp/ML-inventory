import { cn } from '../../lib/utils'

const variants = {
  primary:
    'bg-brand-600 text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 disabled:bg-brand-300 disabled:shadow-none',
  secondary:
    'border border-slate-200 bg-white text-ink-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 disabled:text-ink-300',
  ghost: 'text-ink-600 hover:bg-slate-100 hover:text-ink-900 disabled:text-ink-300',
  danger: 'bg-rose-600 text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700 disabled:bg-rose-300',
  dark: 'bg-ink-900 text-white shadow-sm hover:bg-ink-800 disabled:bg-ink-300',
}

const sizes = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
}

export default function Button({
  as: Tag = 'button',
  variant = 'primary',
  size = 'md',
  className,
  children,
  loading = false,
  disabled,
  ...props
}) {
  return (
    <Tag
      className={cn(
        'inline-flex select-none items-center justify-center font-semibold transition active:scale-[0.985] disabled:cursor-not-allowed disabled:active:scale-100',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={Tag === 'button' ? disabled || loading : undefined}
      {...props}
    >
      {loading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </Tag>
  )
}
