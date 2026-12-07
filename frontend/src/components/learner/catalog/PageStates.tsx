import type { CSSProperties, ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { EmptyPage, ProblemPage, useSlow, type DrawnKind, type EmptyProps } from '@/components/learner/states/States'
import '@/styles/learner-pages.css'

/** A piece of the screen that has not arrived yet (loading C: pieces arrive, one after another). */
export const Pulse = ({ className = '', style }: { className?: string; style?: CSSProperties }) => (
  <div className={`lp-pulse ${className}`.trim()} style={style} aria-hidden />
)

/** Couldn't load: the board's "Problems A" page (drawing in a mint circle, one line, ink button, Go home link, a 5 second countdown). */
export const StateError = ({
  title,
  text,
  onRetry,
}: {
  title?: string
  text?: string
  onRetry: () => void
}) => <ProblemPage kind="load" title={title} text={text} onRetry={onRetry} />

/** Empty C: a drawing, one headline, how close you are to the first reward, then the button. */
export const StateEmpty = ({
  art,
  title,
  text,
  progress,
  action,
}: {
  art: DrawnKind
  title: string
  text?: string
  progress?: EmptyProps['progress']
  action?: { label: string; to?: string; onClick?: () => void }
}) => <EmptyPage art={art} title={title} text={text} progress={progress} action={action} />

/** The "Getting your lesson ready…" words, shown once loading has taken about 3 seconds. */
export const SlowNote = ({ label = 'Getting your lesson ready…' }: { label?: string }) => {
  const slow = useSlow(3000)
  return slow ? <p className="st-root st-slow">{label}</p> : null
}

/** Yellow button with an ink arrow chip. */
export const Cta = ({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) => (
  <button type="button" className="lp-cta" onClick={onClick} disabled={disabled}>
    {children}
    <span className="ar">
      <ArrowRight strokeWidth={2.4} aria-hidden />
    </span>
  </button>
)
