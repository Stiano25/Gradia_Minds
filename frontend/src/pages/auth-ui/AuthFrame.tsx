import { useMemo, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { GI } from '../landing/gradia/careers'
import { GradiaLogo, logoDarkSvg } from '../landing/gradia/GradiaLogo'
import { useDark } from './useDark'
import './auth-ui.css'

const Ico = ({ i, play = true, className = '' }: { i: number; play?: boolean; className?: string }) => {
  const html = useMemo(() => GI.svg(i), [i])
  return <span className={`ico${play ? ' play' : ''} ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
}

export interface SideStep {
  label: string
  state: 'done' | 'now' | 'next'
}

export interface AuthFrameProps {
  title: string
  lead?: ReactNode
  /** Career icon beside the title on phones (index into the landing icon set). */
  icon?: number | null
  /** Three icons above the title on tall phones and tablets. */
  cluster?: [number, number, number] | null
  /** Left panel on laptops. `green` is the word set in Baloo 2 green. */
  side: { head: string; green?: string; text?: string; steps?: SideStep[]; pile?: number[]; note?: string }
  back?: { label: string; to?: string; onClick?: () => void }
  overlay?: boolean
  /** Replaces the default heading block (used by the PIN screen). */
  heading?: ReactNode
  children: ReactNode
}

/** One shared frame: brand panel + form column on laptops, a single centred column on phones and tablets. */
export function AuthFrame({ title, lead, icon = 0, cluster = [0, 3, 2], side, back, overlay, heading, children }: AuthFrameProps) {
  const dark = useDark()
  const pile = side.pile ?? [7, 1, 3, 11, 5]
  return (
    <div className={`gm-auth${dark ? ' dark' : ''}${overlay ? ' ax-overlay' : ''}`}>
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
          <div className="ax-pile">
            {pile.map((p) => (
              <Ico key={p} i={p} />
            ))}
          </div>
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
          {cluster && (
            <div className="ax-cluster" aria-hidden="true">
              {cluster.map((c) => (
                <Ico key={c} i={c} />
              ))}
            </div>
          )}
          {heading ?? (
            <>
              <h1 className="ax-h">
                <span>{title}</span>
                {icon != null && <Ico i={icon} className="ax-ii" />}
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
          {on ? 'Hide' : 'Show'}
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
