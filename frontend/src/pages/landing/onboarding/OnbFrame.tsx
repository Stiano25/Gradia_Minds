import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, ChevronLeft } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import './onboarding.css'

interface Props {
  /** 0 to 1; leave out to hide the bar. */
  progress?: number
  onBack?: () => void
  onSubmit: () => void
  /** The picture of the step. On short wide screens it sits beside the question. */
  pic?: ReactNode
  /** On phones the picture comes after the question instead of before it. */
  picAfter?: boolean
  button: string
  disabled?: boolean
  ghost?: { label: string; onClick: () => void }
  children: ReactNode
}

/** One thing per screen: dark stage, logo, centred question, one green button at the foot. */
export function OnbFrame({ progress, onBack, onSubmit, pic, picAfter, button, disabled, ghost, children }: Props) {
  const form = useRef<HTMLFormElement>(null)

  // Enter is the green button, also when nothing has the focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.repeat && document.activeElement === document.body) {
        e.preventDefault()
        form.current?.requestSubmit()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!disabled) onSubmit()
  }

  const picture = pic ? <div className="ob-pic">{pic}</div> : null

  return (
    <div className="ob">
      <header className="ob-top">
        {onBack ? (
          <button type="button" className="ob-back" onClick={onBack} aria-label="Back">
            <ChevronLeft size={28} aria-hidden />
          </button>
        ) : (
          <span />
        )}
        <Logo variant="mark" tone="dark" className="ob-logo" />
        <span />
      </header>
      <div className="ob-bar" aria-hidden="true">
        {progress !== undefined && <i style={{ width: `${Math.round(progress * 100)}%` }} />}
      </div>
      <main className="ob-main">
        <form ref={form} className={`ob-stage${pic ? ' has-pic' : ''}`} onSubmit={submit} noValidate>
          {!picAfter && picture}
          <div className="ob-q">{children}</div>
          {picAfter && picture}
          <div className="ob-foot">
            <button type="submit" className={`ob-btn${disabled ? ' off' : ''}`} disabled={disabled}>
              <span>{button}</span>
              {!disabled && (
                <i aria-hidden="true">
                  <ArrowRight size={20} strokeWidth={2.6} />
                </i>
              )}
            </button>
            {ghost && (
              <button type="button" className="ob-ghost" onClick={ghost.onClick}>
                {ghost.label}
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  )
}

export const ObError = ({ message }: { message?: string }) =>
  message ? (
    <p role="alert" className="ob-err">
      {message}
    </p>
  ) : null

/** The curved hand-drawn arrow of a note; it points up at what is above it. */
export const NoteArrow = () => (
  <svg width="34" height="40" viewBox="0 0 34 40" aria-hidden="true">
    <path d="M30 36C16 36 9 25 10 7" />
    <path d="M3 14l7-9 7 8" />
  </svg>
)
