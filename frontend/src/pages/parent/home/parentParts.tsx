import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { splitRaised } from '@/pages/learner/player/mathFraction'
import { Fragment, useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Flag } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { SubscriptionBanner } from '@/components/parent/SubscriptionBanner'
import '@/styles/parent-home.css'
import { mathPieces } from './mathRuns'
import { isSampleMode, loadChildHome, loadFamily, pipsOf, roundsByToday, subjectLine, type ChildHome, type Pace, type SubjectSummary } from './parentHomeData'
import { BackButton, MainButton } from '@/components/ui/MainButton'

const WIDE_QUERY = '(min-width: 768px)'
const watchWide = (onChange: () => void) => {
  const media = window.matchMedia(WIDE_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** Tablet and laptop. Below this the phone layouts are used unchanged. */
export const useWide = () => useSyncExternalStore(watchWide, () => window.matchMedia(WIDE_QUERY).matches)

/** Enter presses the green button, Esc cancels or goes back. Fields and focused controls keep their own behaviour. */
const useStageKeys = () => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return
      const target = event.target as HTMLElement
      let button: HTMLElement | null = null
      if (event.key === 'Enter') {
        if (target.closest('a, button, input, select, textarea')) return
        button = document.querySelector('.ph-stage .ph-main')
      } else if (event.key === 'Escape') {
        const all = document.querySelectorAll<HTMLElement>('.ph-stage .ph-back')
        button = document.querySelector<HTMLElement>('.ph-stage [data-esc]') || all[all.length - 1] || null
      }
      if (!button) return
      event.preventDefault()
      button.click()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

/** Two panels side by side on wide screens. */
export const Split = ({ left, right, className = '' }: { left: ReactNode; right: ReactNode; className?: string }) => (
  <div className={`ph-split ${className}`}>
    <div className="ph-pane ph-pane-left">{left}</div>
    <div className="ph-pane ph-pane-right">{right}</div>
  </div>
)

/** Dark ink stage used by every parent screen in the redesign. Renders the plan banner on top. */
export const Stage = ({ children, wide, className }: { children: ReactNode; wide?: boolean; className?: string }) => {
  const sample = isSampleMode(useLocation().search)
  useStageKeys()
  return (
    <div className="ph-stage">
      <SubscriptionBanner />
      <div className={wide ? 'ph-report-col' : className ? `ph-col ${className}` : 'ph-col'}>
        {sample && <span className="ph-sample ph-noprint">Sample data (dev preview)</span>}
        {children}
      </div>
    </div>
  )
}

const fractions = (text: string): ReactNode[] =>
  splitRaised(text).flatMap<ReactNode>((p, i) => (p.sup ? [<sup key={`s${i}`}>{p.text}</sup>] : stacked(p.text, i)))

const stacked = (text: string, at: number) => {
  const parts: ReactNode[] = []
  const re = /(\d+)\/(\d+)/g
  let last = 0
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    parts.push(<span key={`${at}.${match.index}`} className="ph-frac"><span>{match[1]}</span><span>{match[2]}</span></span>)
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

/** Writes "2/3 + 1 1/2" with the fractions stacked, the way the lesson draws them, and keeps each expression on one line. */
export const Maths = ({ text }: { text: string }) => (
  <>
    {mathPieces(text).map((piece, i) => piece.math
      ? <span key={i} className={piece.long ? 'ph-run is-long' : 'ph-run'}>{fractions(piece.text)}</span>
      : <Fragment key={i}>{fractions(piece.text)}</Fragment>)}
  </>
)

/** The child's line with the slipped sign circled, the note above it and the arrow pointing down at it. */
export const Marked = ({ text, note }: { text: string; note: string }) => {
  const match = text.match(/^(.*?) ([+×÷−]) (.*)$/)
  if (!match) return <><Maths text={text} /><span className="ph-note-hand is-after">{note}</span></>
  return (
    <>
      <Maths text={match[1]} />
      <span className="ph-mark">
        {match[2]}
        <span className="ph-note-hand">
          <svg viewBox="0 0 26 34" aria-hidden="true"><path d="M24 7 C12 7 7 16 9 30 M9 30 l-5 -7 M9 30 l6 -6" fill="none" stroke="#946800" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>{note}</span>
        </span>
      </span>
      <Maths text={match[3]} />
    </>
  )
}

/** The one main button, fixed at the bottom. `to` makes it a link. */
export const Dock = ({
  label, to, onClick, disabled, arrow = true, ghost, sub, submit, tone, above,
}: {
  label: string
  to?: string
  onClick?: () => void
  disabled?: boolean
  arrow?: boolean
  ghost?: ReactNode
  /** Small second line inside the button. */
  sub?: string
  /** Submit the form the button sits in. */
  submit?: boolean
  /** Yellow is for removing things for good. */
  tone?: 'yellow'
  /** One short line over the button. */
  above?: ReactNode
}) => {
  return (
    <div className="ph-dock">
      <div className="ph-dock-in">
        {above}
        <MainButton
          to={to}
          type={submit ? 'submit' : 'button'}
          className="ph-main"
          tone={tone}
          arrow={arrow}
          onClick={onClick}
          disabled={disabled}
        >
          <span className="ph-main-text"><span className="ph-main-label">{label}</span>{sub && <small className="ph-main-sub"><Fx text={sub} /></small>}</span>
        </MainButton>
        {ghost}
      </div>
    </div>
  )
}

export const BackLink = ({ to, label }: { to: string; label: string }) => (
  <BackButton to={to} label={label} className="ph-back" />
)

export const Skeleton = () => (
  <div aria-busy="true" aria-live="polite" style={{ paddingTop: 48 }}>
    <div className="ph-skel" style={{ width: '70%', height: 28 }} />
    <div className="ph-skel" style={{ width: '85%' }} />
    <div className="ph-skel" style={{ width: '100%', height: 140, borderRadius: 26, marginTop: 32 }} />
  </div>
)

/** Page did not load: what happened and one button that fixes it. Errors stay red (Stiano, 20 Dec). */
export const LoadError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <>
    <div className="ph-center" role="alert">
      <p className="ph-h ph-error">{message}</p>
    </div>
    <Dock label="Try again" onClick={onRetry} arrow={false} />
  </>
)

type ChildState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'missing' }
  | { status: 'ready'; home: ChildHome }

/** Loads one child's home data by id (cached for a minute). Used by the subject, walk-through and report screens. */
export const useChildHome = (childId: string | undefined): [ChildState, () => void] => {
  const sample = isSampleMode(useLocation().search)
  const [state, setState] = useState<ChildState>({ status: 'loading' })
  const [tick, setTick] = useState(0)
  const retry = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    let active = true
    setState({ status: 'loading' })
    loadFamily(sample, tick > 0)
      .then(async (family) => {
        const child = family.children.find((item) => item.id === childId)
        if (!child) return active && setState({ status: 'missing' })
        const home = await loadChildHome(child, sample, tick > 0)
        if (active) setState(home.reportFailed ? { status: 'error' } : { status: 'ready', home })
      })
      .catch((error) => {
        console.error('Failed to load child data:', error)
        if (active) setState({ status: 'error' })
      })
    return () => { active = false }
  }, [childId, sample, tick])

  return [state, retry]
}

/** One small pip per started lesson: bright green mastered, dark green learned and settling in, yellow needs help. */
export const Pips = ({ subject }: { subject: SubjectSummary }) => {
  const pips = pipsOf(subject)
  if (!pips.length) return null
  const cap = 30
  // Too many to fit: shorten the dark middle run, keep every mastered and every needs-help pip.
  let shown = pips
  if (pips.length > cap) {
    const keep = pips.filter((p) => p !== 'learned')
    shown = [...pips.filter((p) => p === 'mastered'), ...Array(Math.max(0, cap - keep.length)).fill('learned'), ...pips.filter((p) => p === 'help')]
  }
  return (
    <span className="ph-pips" role="img" aria-label={`${subject.started} lessons started, ${subject.mastered} mastered`}>
      {shown.map((kind, index) => <i key={index} className={`ph-pip is-${kind}`} />)}
    </span>
  )
}

/** A subject line: name, what it means for the child, the strip. Used on the home tray and the all-subjects screen. */
export const SubjectRow = ({ subject, to }: { subject: SubjectSummary; to: string }) => {
  const line = subjectLine(subject)
  return (
    <Link to={to} className="ph-subj">
      <span className="ph-subj-top">
        <span className="ph-subj-name">{subject.name}</span>
        <ChevronRight className="ph-chev" aria-hidden="true" />
      </span>
      <p className="ph-subj-line">
        {line.lead}
        {line.mark && <span className="ph-yellow">{line.mark}</span>}
        {line.rest}
      </p>
      <Pips subject={subject} />
    </Link>
  )
}

/** The pace track: the child stands where this week's rounds reached; the hatched stretch is where they should be by today. */
export const PaceTrack = ({ pace, avatar, name, to }: { pace: Pace; avatar?: string | null; name: string; to?: string }) => {
  const reached = Math.min(1, pace.rounds / pace.target)
  // The "by today" stretch covers the whole round either side of today's share.
  const zoneStart = Math.min(Math.floor(roundsByToday(pace)), pace.target - 1)
  const dayFrom = zoneStart / pace.target
  const dayTo = (zoneStart + 1) / pace.target
  const who = Math.min(0.94, Math.max(0.06, reached))
  // "by today" sits under its stretch. Near either end it gets its own line so it does not run into the counts.
  const byAt = Math.min(0.91, Math.max(0.09, (dayFrom + dayTo) / 2))
  const byOwnLine = byAt < 0.38 || byAt > 0.66
  const inner = (
    <>
      <div className="ph-pace-track">
        <i className="ph-pace-fill" style={{ width: `${reached * 100}%` }} />
        <i className="ph-pace-zone" style={{ left: `${dayFrom * 100}%`, width: `${(dayTo - dayFrom) * 100}%` }} />
        <span className="ph-pace-who" style={{ left: `${who * 100}%` }}><span className="ph-pace-av"><Avatar id={avatar || undefined} name={name} size={30} /></span></span>
        {reached < 1 && <Flag className="ph-pace-flag" size={18} fill="currentColor" aria-hidden="true" />}
      </div>
      <div className={byOwnLine ? 'ph-pace-labels is-below' : 'ph-pace-labels'}>
        <span>{pace.rounds} this week</span>
        <span className="ph-pace-by" style={{ left: `${byAt * 100}%` }}>by today</span>
        <span>{pace.target} a week</span>
      </div>
    </>
  )
  const label = `${name} finished ${pace.rounds} of ${pace.target} rounds this week`
  return to
    ? <Link to={to} className="ph-pace" aria-label={`${label}. What this pace means`}>{inner}</Link>
    : <div className="ph-pace" role="img" aria-label={label}>{inner}</div>
}
