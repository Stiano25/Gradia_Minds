import {
  ReactNode,
  Children,
  Fragment,
  isValidElement,
  ChangeEvent,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import { MagnifyingGlass, X, CaretDown, Check, ArrowUpRight, type Icon } from '@phosphor-icons/react'
import { Button } from './Button'

/* ---------- EduVibe Porcelain physics (mirrors the --adm-* CSS tokens in globals.css) ---------- */
type Bezier = [number, number, number, number]
export const motionTokens = {
  /** seconds, named by how often they happen */
  duration: { reflex: 0.12, action: 0.24, event: 0.6 },
  ease: {
    enter: [0.2, 0.8, 0.25, 1] as Bezier,
    exit: [0.55, 0, 0.85, 0.25] as Bezier,
    settle: [0.2, 0.9, 0.3, 1] as Bezier,
    press: [0.3, 0.7, 0.4, 1] as Bezier,
  },
  /** Arrivals only. Exits use ease.exit with no bounce (R6). */
  spring: { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 } as const,
  pressDepth: 1,
}

/**
 * Origin-aware popover motion: scale .96 to 1 + fade, 160ms in, 110ms out.
 * `skip` = keyboard open or reduced motion: no entry animation, instant exit (R12).
 */
export const popMotion = (origin: string, skip: boolean) =>
  skip
    ? {
        initial: false as const,
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, transition: { duration: 0 } },
        style: { transformOrigin: origin },
      }
    : {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1, transition: { duration: 0.16, ease: motionTokens.ease.enter } },
        exit: { opacity: 0, scale: 0.96, transition: { duration: 0.11, ease: motionTokens.ease.exit } },
        style: { transformOrigin: origin },
      }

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

/* ---------- Stat card: tinted icon tile + big number ---------- */
export const StatCard = ({
  label,
  value,
  note,
  icon: I,
  tint,
  deep,
}: {
  label: string
  value: string | number
  note?: string
  icon: Icon
  tint: string
  deep: string
}) => (
  <Panel className="flex items-center gap-4">
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: tint, color: deep }}>
      <I size={22} weight="fill" aria-hidden />
    </span>
    <div className="min-w-0">
      <p className="text-[13px] text-adm-muted">{label}</p>
      <p className="tnum font-display text-[28px] font-bold leading-[1.1]">{value}</p>
      {note && <p className="tnum truncate text-[12px] text-adm-muted">{note}</p>}
    </div>
  </Panel>
)

/* ---------- Quiet stat row: small figures on the page background ---------- */
export const StatRow = ({
  items,
}: {
  items: { label: string; value: string | number; note?: string }[]
}) => (
  <dl className="flex flex-wrap gap-x-8 gap-y-4">
    {items.map((k) => (
      <div key={k.label}>
        <dt className="text-[13px] text-adm-muted">{k.label}</dt>
        <dd className="tnum mt-1 font-display text-[20px] font-semibold leading-tight">{k.value}</dd>
        {k.note && <dd className="text-[12px] text-adm-muted">{k.note}</dd>}
      </div>
    ))}
  </dl>
)

/* ---------- Rolling number: digits roll when the value changes, never on first render ---------- */
export const RollingNumber = ({ value, className = '' }: { value: string | number; className?: string }) => {
  const reduce = useReducedMotion()
  const text = String(value)
  const prev = useRef(value)
  const dir = Number(value) >= Number(prev.current) ? 1 : -1
  useEffect(() => {
    prev.current = value
  }, [value])
  const chars = text.split('')
  return (
    <span role="img" aria-label={text} className={`inline-flex ${className}`}>
      {chars.map((ch, i) => (
        <span key={chars.length - 1 - i} aria-hidden className="relative inline-block">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={ch}
              className="inline-block"
              initial={reduce ? false : { y: dir > 0 ? '65%' : '-65%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1, transition: reduce ? { duration: 0 } : motionTokens.spring }}
              exit={{
                y: dir > 0 ? '-65%' : '65%',
                opacity: 0,
                transition: { duration: reduce ? 0 : motionTokens.duration.reflex, ease: motionTokens.ease.exit },
              }}
            >
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}

/* ---------- Stat tile: linked number tile with its own tint, lift and cursor-follow highlight ---------- */
const tileTones = {
  neutral: { bg: 'bg-white', chip: 'bg-brand-purple-10 text-brand-purple', num: 'text-brand-ink' },
  sky: { bg: 'bg-tint-sky', chip: 'bg-white/75 text-deep-sky', num: 'text-deep-sky' },
  mint: { bg: 'bg-tint-mint', chip: 'bg-white/75 text-deep-mint', num: 'text-deep-mint' },
  sun: { bg: 'bg-tint-sun', chip: 'bg-white/75 text-deep-sun', num: 'text-deep-sun' },
} as const

export const StatTile = ({
  to,
  label,
  value,
  note,
  icon: I,
  tone = 'neutral',
}: {
  to: string
  label: string
  value: string | number
  note?: string
  icon?: Icon
  /** Tint identity. Use sun only when the value signals a gap. The label and note carry the meaning too (R14). */
  tone?: keyof typeof tileTones
}) => {
  const reduce = useReducedMotion()
  const t = tileTones[tone]
  const follow = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <motion.div
      onPointerMove={reduce ? undefined : follow}
      whileHover={reduce ? undefined : { y: -2 }}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      transition={motionTokens.spring}
      className={`adm-lift group rounded-[16px] shadow-adm-card ${t.bg}`}
    >
      <span aria-hidden className="adm-glow-layer" />
      <Link to={to} className="relative block rounded-[inherit] p-[18px] sm:p-5">
        <ArrowUpRight
          size={16}
          aria-hidden
          className="absolute right-4 top-4 text-brand-ink/60 transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
        {I && (
          <span className={`mb-3 flex h-8 w-8 items-center justify-center rounded-[10px] ${t.chip}`}>
            <I size={18} weight="fill" aria-hidden />
          </span>
        )}
        <p className="pr-6 text-[13px] text-brand-ink/70">{label}</p>
        <p className={`tnum mt-1.5 font-display text-[32px] font-semibold leading-none tracking-tight ${t.num}`}>
          <RollingNumber value={value} />
        </p>
        {note && <p className="tnum mt-1.5 text-[12px] text-brand-ink/70">{note}</p>}
      </Link>
    </motion.div>
  )
}

/* ---------- Status pill ---------- */
const tones = {
  neutral: 'bg-brand-purple-10 text-brand-purple',
  success: 'bg-tint-mint text-deep-mint',
  warning: 'bg-tint-sun text-deep-sun',
  danger: 'bg-tint-coral text-deep-coral',
  info: 'bg-tint-sky text-deep-sky',
  berry: 'bg-tint-berry text-deep-berry',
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
  'h-11 w-full rounded-xl border border-transparent bg-adm-surface px-3.5 text-[14px] text-brand-ink placeholder:text-adm-muted/70 transition-colors hover:bg-[#EEECF4] focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-purple/10 disabled:opacity-60'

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
type Opt = { value: string; label: ReactNode; disabled?: boolean }

const collectOptions = (children: ReactNode): Opt[] => {
  const out: Opt[] = []
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return
    const el = c as React.ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>
    if (el.type === Fragment) out.push(...collectOptions(el.props.children))
    else if (el.type === 'option') {
      const label = el.props.children
      out.push({
        value: String(el.props.value ?? (typeof label === 'string' ? label : '')),
        label,
        disabled: el.props.disabled,
      })
    }
  })
  return out
}

/** Custom dropdown with the same props as a native select, so existing screens keep working. */
export const SelectInput = ({
  value,
  onChange,
  children,
  className = '',
  disabled,
  id,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const viaKeyboard = useRef(false)
  const reduce = useReducedMotion()
  const options = useMemo(() => collectOptions(children), [children])
  const current = options.find((o) => o.value === String(value ?? ''))

  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  const pick = (v: string) => {
    setOpen(false)
    const target = { value: v, name: rest.name }
    onChange?.({ target, currentTarget: target } as unknown as ChangeEvent<HTMLSelectElement>)
  }

  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={rest['aria-label']}
        onClick={(e) => {
          // detail 0 = opened from the keyboard: no animation (frequent action).
          viaKeyboard.current = e.detail === 0
          setOpen((o) => !o)
        }}
        className={`${controlCls} press flex items-center justify-between gap-2 text-left ${className}`}
      >
        <span className={`truncate ${current ? '' : 'text-adm-muted'}`}>{current?.label ?? 'Select'}</span>
        <CaretDown
          size={14}
          aria-hidden
          className={`shrink-0 text-adm-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <AnimatePresence>
      {open && (
        <motion.ul
          role="listbox"
          {...popMotion('top left', !!reduce || viaKeyboard.current)}
          className="absolute left-0 top-full z-40 mt-1.5 max-h-64 min-w-full overflow-y-auto rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(30,27,46,0.28),inset_0_1px_0_#fff]"
        >
          {options.map((o) => {
            const on = o.value === String(value ?? '')
            return (
              <li key={o.value + String(o.label)} role="option" aria-selected={on}>
                <button
                  type="button"
                  disabled={o.disabled}
                  onClick={() => pick(o.value)}
                  className={`press flex w-full items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-[14px] disabled:opacity-40 ${
                    on ? 'bg-brand-purple-10 font-medium text-brand-purple' : 'hover:bg-[#F7F6FA]'
                  }`}
                >
                  <span className="flex-1">{o.label}</span>
                  {on && <Check size={16} weight="bold" aria-hidden />}
                </button>
              </li>
            )
          })}
        </motion.ul>
      )}
      </AnimatePresence>
    </div>
  )
}
export const TextArea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...p} className={`${controlCls} h-auto min-h-24 py-2.5 ${p.className ?? ''}`} />
)

/* ---------- Toolbar (search + filters + count): plain row on the page, above the table card ---------- */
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
  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center">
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
        className={`${controlCls} !bg-white pl-10 ${search ? 'pr-10' : ''} [&::-webkit-search-cancel-button]:hidden`}
      />
      {search && (
        <button
          type="button"
          onClick={() => onSearch('')}
          aria-label="Clear search"
          className="press absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-adm-muted hover:bg-brand-purple-10 hover:text-brand-ink"
        >
          <X size={14} weight="bold" aria-hidden />
        </button>
      )}
    </div>
    {filters && <div className="flex flex-wrap items-center gap-3 [&_button]:!bg-white">{filters}</div>}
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
    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-purple-10 text-brand-purple">
      <I size={28} weight="fill" aria-hidden />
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
    className={`rounded-2xl px-4 py-3 text-[14px] ${
      tone === 'danger' ? 'bg-tint-coral text-deep-coral' : 'bg-brand-purple-10 text-brand-ink'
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

  const reduce = useReducedMotion()
  const w = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-6xl' }[width]

  const exitT = { duration: reduce ? 0 : 0.12, ease: motionTokens.ease.exit }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <div className="adm fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
            <motion.div
              className="absolute inset-0 bg-brand-ink/45 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: reduce ? 0 : 0.2, ease: motionTokens.ease.enter } }}
              exit={{ opacity: 0, transition: exitT }}
              onClick={() => !locked && onClose()}
              aria-hidden
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              initial={reduce ? false : { opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: reduce ? { duration: 0 } : motionTokens.spring }}
              exit={{ opacity: 0, scale: 0.98, y: 4, transition: exitT }}
              style={{ transformOrigin: 'center' }}
              className={`relative flex max-h-[92vh] w-full ${w} flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_-20px_rgba(30,27,46,0.45),inset_0_1px_0_#fff] sm:rounded-[24px]`}
            >
              <div className="flex items-start justify-between gap-4 px-6 pb-3 pt-6">
                <div>
                  <h2 className="font-display text-[22px] font-bold leading-tight">{title}</h2>
                  {description && <p className="mt-1 text-[14px] text-adm-muted">{description}</p>}
                </div>
                {!locked && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="press -mr-2 -mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-adm-surface text-adm-muted hover:bg-brand-purple-10 hover:text-brand-ink"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
              <div className="overflow-y-auto px-6 pb-5 pt-2">{children}</div>
              {footer && (
                <div className="flex flex-col-reverse gap-2 bg-[#FAF9FC] px-6 py-4 sm:flex-row sm:justify-end">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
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
