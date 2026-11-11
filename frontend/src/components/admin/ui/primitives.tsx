import { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, useEffect } from 'react'
import { MagnifyingGlass, X, type Icon } from '@phosphor-icons/react'
import { Button } from './Button'

/* ---------- Panel ---------- */
export const Panel = ({
  children,
  className = '',
  padded = true,
}: {
  children: ReactNode
  className?: string
  padded?: boolean
}) => (
  <section className={`rounded-[18px] bg-white shadow-adm-card ${padded ? 'p-5 sm:p-[22px]' : ''} ${className}`}>
    {children}
  </section>
)

export const SectionTitle = ({ children, aside }: { children: ReactNode; aside?: ReactNode }) => (
  <div className="mb-4 flex items-center justify-between gap-3">
    <h2 className="text-[18px] font-semibold">{children}</h2>
    {aside}
  </div>
)

/* ---------- Status pill ---------- */
const tones = {
  neutral: 'bg-brand-purple-10 text-brand-purple',
  success: 'bg-[#E3F5F3] text-[#13766C]',
  warning: 'bg-brand-sun-20 text-[#8A5A00]',
  danger: 'bg-[#FBE6EC] text-[#A11D3C]',
  info: 'bg-[#E4EFFA] text-[#245E9E]',
  muted: 'bg-[#F0EFF4] text-adm-muted',
} as const

export const StatusPill = ({
  tone = 'neutral',
  children,
}: {
  tone?: keyof typeof tones
  children: ReactNode
}) => (
  <span
    className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium ${tones[tone]}`}
  >
    {children}
  </span>
)

/* ---------- Form controls ---------- */
export const controlCls =
  'h-10 w-full rounded-lg border border-adm-line-strong bg-white px-3 text-[14px] text-brand-ink placeholder:text-adm-muted/70 transition-colors hover:border-brand-purple-60 focus:border-brand-purple focus:outline-none focus:ring-2 focus:ring-brand-purple/20 disabled:bg-adm-surface disabled:text-adm-muted'

export const Field = ({
  label,
  hint,
  children,
  required,
}: {
  label: string
  hint?: string
  children: ReactNode
  required?: boolean
}) => (
  <label className="block">
    <span className="mb-1.5 block text-[13px] font-medium">
      {label}
      {required && <span className="text-brand-berry"> *</span>}
    </span>
    {children}
    {hint && <span className="mt-1.5 block text-[12px] text-adm-muted">{hint}</span>}
  </label>
)

export const TextInput = (p: InputHTMLAttributes<HTMLInputElement>) => (
  <input {...p} className={`${controlCls} ${p.className ?? ''}`} />
)
export const SelectInput = (p: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...p} className={`${controlCls} pr-8 ${p.className ?? ''}`} />
)
export const TextArea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...p} className={`${controlCls} h-auto min-h-24 py-2.5 ${p.className ?? ''}`} />
)

/* ---------- Toolbar (search + filters + count) ---------- */
export const Toolbar = ({
  search,
  onSearch,
  placeholder = 'Search',
  filters,
  count,
}: {
  search: string
  onSearch: (v: string) => void
  placeholder?: string
  filters?: ReactNode
  count?: string
}) => (
  <div className="flex flex-col gap-3 border-b border-adm-line p-4 sm:flex-row sm:items-center">
    <div className="relative sm:w-72">
      <MagnifyingGlass
        size={18}
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-adm-muted"
      />
      <input
        type="search"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`${controlCls} pl-10`}
      />
    </div>
    {filters && <div className="flex flex-wrap items-center gap-2">{filters}</div>}
    {count && <p className="tnum text-[13px] text-adm-muted sm:ml-auto">{count}</p>}
  </div>
)

/* ---------- Empty state ---------- */
export const EmptyState = ({
  icon: I,
  title,
  body,
  action,
}: {
  icon: Icon
  title: string
  body?: string
  action?: ReactNode
}) => (
  <div className="flex flex-col items-center px-6 py-16 text-center">
    <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-purple-10 text-brand-purple">
      <I size={24} aria-hidden />
    </span>
    <p className="font-display text-[18px] font-semibold">{title}</p>
    {body && <p className="mt-1.5 max-w-sm text-[14px] text-adm-muted">{body}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

/* ---------- Notice (inline message) ---------- */
export const Notice = ({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'danger'
  children: ReactNode
}) => (
  <div
    role={tone === 'danger' ? 'alert' : 'status'}
    className={`rounded-lg border px-4 py-3 text-[14px] ${
      tone === 'danger'
        ? 'border-[#F1C4CF] bg-[#FBE6EC] text-[#7E1530]'
        : 'border-brand-purple-20 bg-brand-purple-10 text-brand-ink'
    }`}
  >
    {children}
  </div>
)

/* ---------- Dialog ---------- */
export const Dialog = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 'md',
  locked = false,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  width?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** Disable close while a long operation runs. */
  locked?: boolean
}) => {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !locked && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [open, locked, onClose])

  if (!open) return null
  const w = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-6xl' }[width]

  return (
    <div className="adm fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div
        className="adm-fade absolute inset-0 bg-brand-ink/50"
        onClick={() => !locked && onClose()}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`adm-pop relative flex max-h-[92vh] w-full ${w} flex-col overflow-hidden rounded-t-2xl bg-white shadow-[0_24px_64px_rgba(30,27,46,0.25)] sm:rounded-2xl`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-adm-line px-6 py-5">
          <div>
            <h2 className="text-[20px] font-semibold">{title}</h2>
            {description && <p className="mt-1 text-[14px] text-adm-muted">{description}</p>}
          </div>
          {!locked && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="press -mr-2 -mt-1 rounded-lg p-2 text-adm-muted hover:bg-brand-purple-10 hover:text-brand-ink"
            >
              <X size={20} />
            </button>
          )}
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-adm-line bg-adm-surface px-6 py-4 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel = 'Delete',
  loading,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  body: ReactNode
  confirmLabel?: string
  loading?: boolean
}) => (
  <Dialog
    open={open}
    onClose={onClose}
    title={title}
    width="sm"
    locked={loading}
    footer={
      <>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </>
    }
  >
    <p className="text-[14px] text-adm-muted">{body}</p>
  </Dialog>
)

/* ---------- Skeleton ---------- */
export const Skel = ({ className = '' }: { className?: string }) => (
  <div className={`adm-skel ${className}`} aria-hidden />
)
