import '../auth.css'
import { Link } from 'react-router-dom'
import type { CSSProperties, InputHTMLAttributes, ReactNode } from 'react'
import { AlertCircle, ArrowRight, Check, Eye, EyeOff } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Avatar } from '@/components/avatars'
import { ProfilesStage } from '@/components/profiles/ProfilesStage'

const STAGE_AVATARS = ['engineer-f', 'doctor-m', 'pilot-f', 'coder-m', 'artist-f']

const rise = (i: number): CSSProperties => ({ ['--i' as string]: i })

// Shared layout for login and sign-up: green stage on the left (a band on phones), white form on the right.
export const AuthShell = ({
  line,
  note,
  title,
  wide = false,
  children,
}: {
  line: string
  note: string
  title: string
  wide?: boolean
  children: ReactNode
}) => (
  <div className="au-root">
    <ProfilesStage className="au-stage">
      <Link to="/" aria-label="Gradia Minds home" className="au-mark">
        <Logo variant="mark" tone="white" alt="" />
      </Link>
      <div className="au-stage-copy">
        <h1 className="au-line">{line}</h1>
        <p className="au-note">{note}</p>
      </div>
      <div className="au-tiles" aria-hidden="true">
        {STAGE_AVATARS.map((id, i) => (
          <div key={id} className="au-tile" style={rise(i)}>
            <Avatar id={id} size={128} />
          </div>
        ))}
      </div>
    </ProfilesStage>
    <main className="au-pane">
      <div className={`au-form-wrap${wide ? ' au-wide' : ''}`}>
        <h2 className="au-title au-rise" style={rise(0)}>{title}</h2>
        {children}
      </div>
    </main>
  </div>
)

interface AuthFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id: string
  label: string
  icon: LucideIcon
  /** Stagger position (60ms steps). */
  index?: number
  /** Extra content at the right end of the field, such as the show/hide button. */
  trailing?: ReactNode
  wide?: boolean
}

export const AuthField = ({ id, label, icon: Icon, index = 0, trailing, wide, className = '', ...input }: AuthFieldProps) => (
  <div className={`au-rise ${wide ? 'au-span-2' : ''} ${className}`} style={rise(index)}>
    <label htmlFor={id} className="au-label">{label}</label>
    <div className="au-field">
      <Icon className="au-field-icon" size={22} strokeWidth={2} aria-hidden="true" />
      <input id={id} className="au-input" {...input} />
      {trailing}
    </div>
  </div>
)

export const AuthEye = ({ shown, onToggle }: { shown: boolean; onToggle: () => void }) => (
  <button
    type="button"
    onClick={onToggle}
    className="au-eye"
    aria-label={shown ? 'Hide password' : 'Show password'}
    tabIndex={-1}
  >
    {shown ? <EyeOff size={22} strokeWidth={2} /> : <Eye size={22} strokeWidth={2} />}
  </button>
)

export const AuthTick = ({
  checked,
  onChange,
  index = 0,
  children,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  index?: number
  children: ReactNode
}) => (
  <label className="au-tick au-rise" style={rise(index)}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} required />
    <span className="au-tick-box" aria-hidden="true">
      <Check size={20} strokeWidth={3.5} />
    </span>
    <span className="au-tick-text">{children}</span>
  </label>
)

export const AuthError = ({ message }: { message: string }) =>
  message ? (
    <div key={message} role="alert" className="au-error">
      <AlertCircle size={22} strokeWidth={2.25} aria-hidden="true" />
      <span>{message}</span>
    </div>
  ) : null

export const AuthSubmit = ({
  loading,
  done,
  index = 0,
  label,
  loadingLabel,
  doneLabel = 'All set',
}: {
  loading: boolean
  done: boolean
  index?: number
  label: string
  loadingLabel: string
  doneLabel?: string
}) => (
  <button type="submit" disabled={loading || done} className="au-go au-rise" style={rise(index)}>
    <span className="au-go-label" aria-live="polite">
      {loading && !done && <span className="au-spin" aria-hidden="true" />}
      {done ? doneLabel : loading ? loadingLabel : label}
    </span>
    <span className="au-chip" aria-hidden="true">
      {done ? <Check size={24} strokeWidth={3} /> : <ArrowRight size={24} strokeWidth={2.5} />}
    </span>
  </button>
)

export const AuthLinks = ({ children, index = 0 }: { children: ReactNode; index?: number }) => (
  <p className="au-links au-rise" style={rise(index)}>{children}</p>
)
