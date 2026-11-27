import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

const Liquid = () => (
  <span className="g-btn__liquid" aria-hidden="true">
    <i /><i /><i />
  </span>
)

type Common = { variant?: 'green' | 'yellow' | 'line'; full?: boolean; arrow?: boolean; className?: string }
const cls = (v?: string, full?: boolean, extra?: string) => `g-btn ${v === 'yellow' ? 'g-btn--yellow' : v === 'line' ? 'g-btn--line' : ''} ${full ? 'g-btn--full' : ''} ${extra ?? ''}`

export const GoLink = ({ to, children, variant, full, arrow = true, className }: Common & { to: string; children: ReactNode }) => (
  <Link to={to} className={cls(variant, full, className)}>
    <Liquid />
    <span className="g-btn__label">
      {children}
      {arrow && <ArrowRight size={22} strokeWidth={2} aria-hidden="true" className="g-btn__arrow" />}
    </span>
  </Link>
)

export const GoSubmit = ({ children, loading, done, variant, full = true, className }: Common & { children: ReactNode; loading?: boolean; done?: boolean }) => (
  <button type="submit" disabled={loading || done} data-loading={!!loading && !done} data-done={!!done} className={cls(variant, full, className)}>
    <Liquid />
    <span className="g-btn__label">{children}</span>
    <svg className="g-btn__check" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#14111F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  </button>
)
