import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CircleAlert, RefreshCw, type LucideIcon } from 'lucide-react'
import '@/styles/learner-pages.css'

/** Calm grey pulse shape (loading). */
export const Pulse = ({ className = '', style }: { className?: string; style?: CSSProperties }) => (
  <div className={`lp-pulse ${className}`.trim()} style={style} aria-hidden />
)

/** Calm ink-on-yellow panel with an alert icon and a Try again button. */
export const StateError = ({
  title = "We couldn't load this.",
  text = 'Check your internet and try again.',
  onRetry,
}: {
  title?: string
  text?: string
  onRetry: () => void
}) => (
  <div className="lp-state lp-err" role="alert">
    <span className="lp-sti">
      <CircleAlert strokeWidth={2} aria-hidden />
    </span>
    <h2>{title}</h2>
    {text ? <p>{text}</p> : null}
    <button type="button" className="lp-btn" onClick={onRetry}>
      <RefreshCw strokeWidth={2.2} aria-hidden />
      Try again
    </button>
  </div>
)

/** Icon, one short line and a button. */
export const StateEmpty = ({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon
  title: string
  text?: string
  action?: { label: string; to?: string; onClick?: () => void }
}) => (
  <div className="lp-state lp-empty">
    <span className="lp-sti">
      <Icon strokeWidth={2} aria-hidden />
    </span>
    <h2>{title}</h2>
    {text ? <p>{text}</p> : null}
    {action?.to ? (
      <Link to={action.to} className="lp-btn2">
        {action.label}
        <ArrowRight strokeWidth={2.2} aria-hidden />
      </Link>
    ) : action ? (
      <button type="button" className="lp-btn2" onClick={action.onClick}>
        {action.label}
        <ArrowRight strokeWidth={2.2} aria-hidden />
      </button>
    ) : null}
  </div>
)

/** Yellow button with an ink arrow chip. */
export const Cta = ({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) => (
  <button type="button" className="lp-cta" onClick={onClick} disabled={disabled}>
    {children}
    <span className="ar">
      <ArrowRight strokeWidth={2.4} aria-hidden />
    </span>
  </button>
)
