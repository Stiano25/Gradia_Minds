import { useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { GradiaLogo, logoDarkSvg } from '../landing/gradia/GradiaLogo'
import { useDark } from './useDark'
import './auth-ui.css'

export interface SideStep {
  label: string
  state: 'done' | 'now' | 'next'
}

export interface AuthFrameProps {
  title: string
  lead?: ReactNode
  /** No longer drawn; kept so existing callers still type-check. */
  icon?: number | null
  /** Left panel on laptops. `green` is the word set in Baloo 2 green. */
  side: { head: string; green?: string; text?: string; steps?: SideStep[]; note?: string }
  back?: { label: string; to?: string; onClick?: () => void }
  overlay?: boolean
  /** Extra class on the root (used for the sign-up hierarchy). */
  className?: string
  /** Replaces the default heading block (used by the PIN screen). */
  heading?: ReactNode
  children: ReactNode
}

/** One shared frame: brand panel + form column on laptops, a single centred column on phones and tablets. */
export function AuthFrame({ title, lead, side, back, overlay, className, heading, children }: AuthFrameProps) {
  const dark = useDark()
  return (
    <div className={`gm-auth${dark ? ' dark' : ''}${overlay ? ' ax-overlay' : ''}${className ? ` ${className}` : ''}`}>
      <aside className="ax-side" aria-hidden={false}>
        <div>
          <Link to="/" aria-label="Gradia Minds home" className="ax-sidelogo">
            <span className="lgD" dangerouslySetInnerHTML={{ __html: logoDarkSvg }} />
          </Link>
          <p className="ax-sh">
            {side.head}
            {side.green && (
              <>
                {' '}
                <span className="g">{side.green}</span>
              </>
            )}
          </p>
          {side.text && <p className="ax-st">{side.text}</p>}
          {side.steps && (
            <ol className="ax-steps">
              {side.steps.map((s, n) => (
                <li key={s.label} className={s.state}>
                  <span className="n">
                    {s.state === 'done' ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 13 L9.5 18.5 L20 6" />
                      </svg>
                    ) : (
                      n + 1
                    )}
                  </span>
                  {s.label}
                  {s.state === 'done' && <span className="ax-sr"> (done)</span>}
                  {s.state === 'now' && <span className="ax-sr"> (now)</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div>
          {side.note && <p className="ax-pile-note">{side.note}</p>}
        </div>
      </aside>
      <main className="ax-main">
        <header className="ax-top">
          <Link to="/" aria-label="Gradia Minds home" className="ax-logo">
            <GradiaLogo />
          </Link>
          {back &&
            (back.to ? (
              <Link to={back.to} className="ax-back">
                {back.label}
              </Link>
            ) : (
              <button type="button" className="ax-back" onClick={back.onClick}>
                {back.label}
              </button>
            ))}
        </header>
        <div className="ax-body">
          {heading ?? (
            <>
              <h1 className="ax-h">
                <span>{title}</span>
              </h1>
              {lead && <p className="ax-lead">{lead}</p>}
            </>
          )}
          {children}
        </div>
      </main>
    </div>
  )
}

export type AxNoteState = 'rule' | 'ok' | 'bad'
export type AxNoteItem = { text: string; state?: AxNoteState }

const NoteIcon = ({ state }: { state: AxNoteState }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {state === 'ok' ? (
      <path d="M2.5 7.5l3 3 6-7" />
    ) : state === 'bad' ? (
      <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />
    ) : (
      <circle cx="7" cy="7" r="4.5" />
    )}
  </svg>
)

/** Plain rule text under a field. Each rule is stated as it is and marked live: green tick = met, ink circle = not yet, ink cross = wrong. */
export function AxNote({ text, state = 'rule', items }: { text?: string; state?: AxNoteState; items?: AxNoteItem[] }) {
  const rows = items ?? (text ? [{ text, state }] : [])
  if (!rows.length) return null
  return (
    <ul className="ax-hint-list" role="status" aria-live="polite">
      {rows.map((r) => (
        <li key={r.text} className={`ax-hint ${r.state ?? 'rule'}`}>
          <NoteIcon state={r.state ?? 'rule'} />
          <span>{r.text}</span>
        </li>
      ))}
    </ul>
  )
}

/** Field with its label inside the box. */
export function AxField({
  id,
  label,
  className = '',
  trailing,
  size,
  ...input
}: { id: string; label: string; trailing?: ReactNode; size?: 'big' | 'txt' } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'size'>) {
  return (
    <div className={`ax-f ${size ?? ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} className={`ax-in ${size ?? ''} ${trailing ? 'pw' : ''} ${className}`} {...input} />
      {trailing}
    </div>
  )
}

/** Password field with the Show / Hide button. Pass `shown` and `onToggle` to share one switch between two fields. */
export function AxPassword({
  shown,
  onToggle,
  ...props
}: { id: string; label: string; shown?: boolean; onToggle?: () => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type' | 'size'>) {
  const [own, setOwn] = useState(false)
  const on = shown ?? own
  const toggle = onToggle ?? (() => setOwn((v) => !v))
  return (
    <AxField
      {...props}
      type={on ? 'text' : 'password'}
      trailing={
        <button type="button" className="ax-show" onClick={toggle} aria-label={on ? 'Hide password' : 'Show password'}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {on ? (
              <>
                <path d="M3 3l18 18" />
                <path d="M10.6 6.2A9.7 9.7 0 0 1 12 6c5 0 8.5 4.2 9.5 6a11 11 0 0 1-2.6 3.1M6.4 7.5A11.5 11.5 0 0 0 2.5 12C3.5 13.8 7 18 12 18c1.4 0 2.7-.3 3.8-.9" />
                <path d="M9.9 10A3 3 0 0 0 14 14" />
              </>
            ) : (
              <>
                <path d="M2.5 12C3.5 10.2 7 6 12 6s8.5 4.2 9.5 6c-1 1.8-4.5 6-9.5 6s-8.5-4.2-9.5-6z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </svg>
        </button>
      }
    />
  )
}

export const AxTick = ({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  children: ReactNode
}) => (
  <label className="ax-tick">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} required />
    <span className="bx" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path pathLength={1} d="M4 13 L9.5 18.5 L20 6" />
      </svg>
    </span>
    <span>{children}</span>
  </label>
)

export const AxError = ({ message }: { message?: string | null }) =>
  message ? (
    <div role="alert" className="ax-err">
      {message}
    </div>
  ) : null
