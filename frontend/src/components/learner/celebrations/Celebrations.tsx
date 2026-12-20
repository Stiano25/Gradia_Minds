import type { CSSProperties, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { BookOpen, Check } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import { StatusIcon, type AnswerStatus } from '@/components/learner/lessonplayer/FeedbackSheet'
import { EarnedCardStage } from './CardMoments'
import './celebrations.css'

/*
 * The celebration screens agreed in the states and feedback board (chunk 2):
 *   RoundDoneStage  round done, "Score in a star"
 *   BigWinStage     lesson complete, level up, mastered, badge earned ("Earned, then next")
 *   UnlockRow       the unlock celebration for a locked row, and PlanCard for "This needs a plan"
 * Copy, sizes and timings come from handover/mockups/states-feedback/src2.html.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>

/** The drawn objects, all on a 120 x 120 box. */
const ART = {
  star: <path className="fy" d="M60 20l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" />,
  ladder: (
    <>
      <rect className="fm" x="26" y="4" width="14" height="112" rx="7" />
      <rect className="fm" x="80" y="4" width="14" height="112" rx="7" />
      <path className="hi" d="M33 12v96M87 12v96" />
      <rect className="fy" x="40" y="86" width="40" height="11" rx="4" />
      <rect className="fy" x="40" y="62" width="40" height="11" rx="4" />
      <rect className="fy" x="40" y="38" width="40" height="11" rx="4" />
      <rect className="fy lit" x="40" y="14" width="40" height="11" rx="4" />
    </>
  ),
  rosette: (
    <>
      <path className="fg" d="M38 72L24 116l26-13 10 13 6-48z" />
      <path className="fg" d="M82 72l14 44-26-13-10 13-6-48z" />
      <circle className="fy" cx="60" cy="48" r="40" />
      <path className="hi" d="M30 34a32 32 0 0 1 24-20" />
      <circle className="fw" cx="60" cy="48" r="26" />
      <path className="fy" d="M60 30l5.500 11.500 12.500 1.500-9.200 8.700 2.400 12.400L60 57.800l-11.200 6 2.400-12.400-9.200-8.700 12.500-1.500z" />
    </>
  ),
  badge: (
    <>
      <path className="fy" d="M60 6l44 15v33c0 29-19 48-44 58C35 102 16 83 16 54V21z" />
      <path className="hi" d="M26 28v26c0 18 8 32 20 42" />
      <path className="fg" d="M60 32l8 16 17.500 2.500-12.600 12.300 3 17.400L60 72l-15.900 8.200 3-17.400L34.500 50.500 52 48z" />
    </>
  ),
}

function Drawn({ kind, sw }: { kind: keyof typeof ART; sw?: number }) {
  return (
    <svg className="cel-dr" viewBox="0 0 120 120" style={sw ? ({ '--sw': sw } as Vars) : undefined} aria-hidden="true">
      {ART[kind]}
    </svg>
  )
}

/** Maths symbols tumbling down the stage. Strong and mixed rounds and the big wins only. */
function Confetti() {
  const S = ['2', '×', '³', '=', '+', '8']
  const C = ['#FFC81E', '#fff', '#7FE0A8', '#FFC81E']
  return (
    <div className="cel-conf" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          style={{
            '--l': `${(i * 41 + 7) % 100}%`,
            '--s': `${20 + ((i * 7) % 16)}px`,
            '--c': C[i % 4],
            '--d': `${0.2 + (i % 8) * 0.06}s`,
            '--t': `${1.2 + (i % 4) * 0.12}s`,
            '--r': `${(i % 2 ? 1 : -1) * (120 + i * 14)}deg`,
          } as Vars}
        >
          {S[i % 6]}
        </i>
      ))}
    </div>
  )
}

function Disc({ status, size }: { status: AnswerStatus; size: number }) {
  return (
    <i className={`cel-dk ${status === 'right' ? '' : status === 'close' ? 'c' : 'w'}`} style={{ '--z': `${size}px` } as Vars} aria-hidden="true">
      <StatusIcon status={status} size={Math.round(size * 0.62)} />
    </i>
  )
}

/* ---------------------------------------------------------------- round done */

export type RoundTier = 'strong' | 'mixed' | 'tough'

/** Pass bands from the project notes: 80 and over strong, 60 to 79 mixed, below 60 tough. */
export function roundTier(score: number, total: number): RoundTier {
  const r = total > 0 ? score / total : 0
  return r >= 0.8 ? 'strong' : r >= 0.6 ? 'mixed' : 'tough'
}

const ROUND_HEAD: Record<RoundTier, string> = { strong: 'Strong round!', mixed: 'Good round!', tough: "Let's look again" }

export interface RoundDoneProps {
  score: number
  total: number
  /** Real result of each counted question in the order asked. When missing, right ones show first, then wrong. */
  marks?: ('right' | 'wrong' | 'close')[]
  /** 1-based number of the first step that needed practice, when known. */
  practiseStepNo?: number | null
  /** Show "How was this round?" instead of the primary button. */
  askCheckin?: boolean
  onRate?: (rating: 'too_easy' | 'just_right' | 'too_hard') => void
  /** Primary button: Next step (strong), Practise step N (mixed). */
  onPrimary: () => void
  /** Primary button for a tough round ("Show me again"). */
  onShowAgain: () => void
  /** Back to lessons. */
  onBack: () => void
}

export function RoundDoneStage({ score, total, marks: realMarks, practiseStepNo, askCheckin = false, onRate, onPrimary, onShowAgain, onBack }: RoundDoneProps) {
  const tier = roundTier(score, total)
  const line =
    tier === 'strong'
      ? "You've got this step. Ready for harder ones."
      : tier === 'mixed'
        ? practiseStepNo
          ? `Step ${practiseStepNo} needs one more go.`
          : 'A few questions need one more go.'
        : "You're getting there. Let's look at the idea again first."
  const primary = tier === 'strong' ? 'Next step' : tier === 'mixed' ? (practiseStepNo ? `Practise step ${practiseStepNo}` : 'Practise again') : 'Show me again'
  const wrong = Math.max(0, total - score)
  const marks: AnswerStatus[] = realMarks && realMarks.length === total ? realMarks : [...Array<AnswerStatus>(Math.min(score, total)).fill('right'), ...Array<AnswerStatus>(wrong).fill('wrong')]
  const content = (
    <div className="cel" role="dialog" aria-modal="true" aria-label={ROUND_HEAD[tier]}>
      <div className={`cel-wn a cel-rd${tier === 'tough' ? ' cel-calm' : ''}`}>
        {tier !== 'tough' && <Confetti />}
        <div className="cel-rays" />
        <div className="cel-in">
          <div className="cel-rdst" role="img" aria-label={`${score} out of ${total}`}>
            <Drawn kind="star" />
            <b className="cel-cnt" style={{ '--to': score } as Vars} aria-hidden="true" />
          </div>
          <div className="cel-rdm" aria-hidden="true">
            {marks.map((m, i) => (
              <span key={i} style={{ animationDelay: `${1.2 + i * 0.12}s` }}>
                <Disc status={m} size={40} />
              </span>
            ))}
          </div>
          <h2>{ROUND_HEAD[tier]}</h2>
          <p className="cel-cvw">{line}</p>
          {askCheckin ? (
            <div className="cel-ask">
              <h3>How was this round?</h3>
              <div className="cel-rate">
                {(['too_easy', 'just_right', 'too_hard'] as const).map((rating) => (
                  <button key={rating} type="button" onClick={() => onRate?.(rating)}>
                    {rating === 'too_easy' ? 'Too easy' : rating === 'just_right' ? 'Just right' : 'Too hard'}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button type="button" className="cel-gb" onClick={tier === 'tough' ? onShowAgain : onPrimary}>
              {primary}
            </button>
          )}
          <button type="button" className="cel-gb cel-gh" onClick={onBack}>
            Back to lessons
          </button>
        </div>
      </div>
    </div>
  )
  return createPortal(content, document.body)
}

/* ---------------------------------------------------------------- big wins */

export type WinKind = 'lesson' | 'level' | 'mastered' | 'badge'

export interface NextUp {
  title: string
  meta?: string
}

const WIN_HEAD: Record<WinKind, string> = { lesson: 'Lesson done!', level: 'Level up!', mastered: 'Mastered!', badge: 'New badge' }

/**
 * The line under the headline. `detail` is what the caller knows: what the learner can now do (lesson), the new level (level),
 * the skill name (mastered) or the badge name and reason (badge). Without it a plain line is used.
 */
export function winLine(kind: WinKind, detail?: string): string {
  if (kind === 'lesson') return detail ? `You can now ${detail}.` : 'You finished this lesson.'
  if (kind === 'level') return detail ?? "You're ready for harder questions."
  if (kind === 'mastered') return detail ? `${detail}. You got it right on different days, so it's yours now.` : "You got it right on different days, so it's yours now."
  return detail ?? 'A new badge is in your collection.'
}

export interface BigWinProps {
  kind: WinKind
  /** See winLine. */
  detail?: string
  /** The lesson to do next. Missing: the white bottom shows only the button. */
  next?: NextUp | null
  primaryLabel?: string
  onPrimary: () => void
  secondaryLabel?: string
  onSecondary?: () => void
  /**
   * The lesson's card, for 'lesson' and 'mastered'. These two use the approved finishing moment (the card inked in by a pen,
   * "Add to my deck"); for 'mastered' the card's level row reaches the top. Without it a 'lesson' win keeps the plain screen,
   * and 'mastered' makes the card from `detail`. Then `onPrimary` runs after the card has gone into the deck.
   */
  card?: { title: string; family?: string; grade?: string; steps?: string[]; context?: string }
}

export function BigWinStage({ kind, detail, next, primaryLabel, onPrimary, secondaryLabel, onSecondary, card }: BigWinProps) {
  const user = useAuthStore((s) => s.user)
  if ((kind === 'lesson' && card) || kind === 'mastered') {
    return (
      <EarnedCardStage
        kind={kind === 'mastered' ? 'mastered' : 'learned'}
        title={card?.title ?? detail ?? 'This lesson'}
        family={card?.family}
        grade={card?.grade}
        steps={card?.steps}
        context={card?.context}
        onAdd={onPrimary}
        addLabel={primaryLabel}
        secondaryLabel={secondaryLabel}
        onSecondary={onSecondary}
      />
    )
  }
  const head = WIN_HEAD[kind]
  const obj =
    kind === 'lesson' ? (
      <div className="cel-atile">
        <div className="cel-av">
          <Avatar id={user?.avatar} name={user?.name} size={130} />
        </div>
        <i className="cel-atk">
          <Check size={18} strokeWidth={3.4} aria-hidden="true" />
        </i>
      </div>
    ) : (
      <Drawn kind={kind === 'level' ? 'ladder' : 'badge'} />
    )
  const content = (
    <div className="cel" role="dialog" aria-modal="true" aria-label={head}>
      <div className={`cel-wn cc${secondaryLabel && onSecondary ? ' cel-two' : ''}`}>
        <div className="cel-top">
          <Confetti />
          <div className="cel-rays" />
          <div className="cel-in">
            <div className="cel-obj">{obj}</div>
            <h2>{head}</h2>
            <p className="cel-cvw">{winLine(kind, detail)}</p>
          </div>
        </div>
        <div className="cel-bot">
          {next ? (
            <div className="cel-nxt">
              <small>Next up</small>
              <div className="cel-row">
                <i className="cel-ri">
                  <BookOpen size={24} strokeWidth={2.2} aria-hidden="true" />
                </i>
                <div>
                  <b>{next.title}</b>
                  {next.meta && <small>{next.meta}</small>}
                </div>
              </div>
              <div className="cel-chs" aria-hidden="true">
                <span>Show me</span>
                <span>Try together</span>
                <span>On my own</span>
              </div>
            </div>
          ) : (
            <span />
          )}
          <div>
            <button type="button" className="cel-gb" onClick={onPrimary}>
              {primaryLabel ?? (next ? 'Start' : 'Back home')}
            </button>
            {secondaryLabel && onSecondary && (
              <button type="button" className="cel-gb cel-gh" onClick={onSecondary}>
                {secondaryLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
  return createPortal(content, document.body)
}

/* ---------------------------------------------------------------- locks */

/** A padlock whose shackle can open: the shackle is its own group so the unlock animation can lift it. */
function Padlock() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="18" height="11" x="3" y="11" rx="2" />
      <g className="shk">
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </g>
    </svg>
  )
}

const BURST: Array<[number, number, number, string]> = [
  [-90, -60, 9, '#FFC81E'],
  [-40, -96, 12, '#14111F'],
  [30, -90, 9, '#05BE55'],
  [86, -56, 12, '#FFC81E'],
  [-120, -10, 8, '#05BE55'],
  [120, 0, 9, '#14111F'],
  [0, -120, 8, '#FFC81E'],
]

export interface LockRowProps {
  icon: ReactNode
  /** Round ink icon tile (practice rows) instead of the yellow square. */
  round?: boolean
  title: string
  sub: string
  /** Small progress bar text on the locked row, for example "0/1". */
  progress?: string
}

/** A grey row with an ink padlock badge. */
export function LockedRow({ icon, round, title, sub, progress }: LockRowProps) {
  return (
    <div className="cel-lr lk0">
      <div className="cel-lr-in">
        <div className="cel-row">
          <i className={`cel-ri${round ? ' k' : ''}`}>{icon}</i>
          <div className="cel-rtx">
            <div className="t1">
              <b>{title}</b>
              <small>{sub}</small>
              {progress && (
                <div className="mb">
                  <i />
                  <em>{progress}</em>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <span className="cel-lkb">
        <Padlock />
      </span>
    </div>
  )
}

export interface UnlockRowProps extends LockRowProps {
  unlockedTitle: string
  unlockedSub: string
  tryLabel?: string
  onTry: () => void
}

/**
 * The unlock celebration: no toast. The padlock pops off the row towards the centre with a small burst,
 * the row fills with colour and the Try it button pulses once. Mount it when the row has just unlocked.
 */
export function UnlockRow({ icon, round, title, sub, unlockedTitle, unlockedSub, tryLabel = 'Try it', onTry }: UnlockRowProps) {
  return (
    <>
      <div className="cel-lcw">
        <div className="cel-lr unl">
          <div className="cel-lr-in">
            <div className="cel-row">
              <i className={`cel-ri${round ? ' k' : ''}`}>{icon}</i>
              <div className="cel-rtx">
                <div className="t1">
                  <b>{title}</b>
                  <small>{sub}</small>
                </div>
                <div className="t2">
                  <b>{unlockedTitle}</b>
                  <small>{unlockedSub}</small>
                </div>
              </div>
            </div>
          </div>
          <span className="cel-lkb">
            <Padlock />
          </span>
        </div>
        <span className="cel-sp" aria-hidden="true">
          {BURST.map(([x, y, s, c], i) => (
            <i key={i} style={{ '--x': `${x}px`, '--y': `${y}px`, '--s': `${s}px`, '--c': c, '--d': `${1.25 + i * 0.03}s` } as Vars} />
          ))}
        </span>
      </div>
      <button type="button" className="cel-gb cel-try" onClick={onTry}>
        {tryLabel}
      </button>
    </>
  )
}

export interface PlanCardProps {
  icon: ReactNode
  title: string
  sub: string
  onAsk: () => void
}

/** "This needs a plan": the lesson card stays locked, with the plan message and one button under it. */
export function PlanCard({ icon, title, sub, onAsk }: PlanCardProps) {
  return (
    <>
      <LockedRow icon={icon} title={title} sub={sub} />
      <div className="cel-lkn">
        <h2>This needs a plan</h2>
        <p>Ask your parent to pick a plan to keep learning.</p>
        <button type="button" className="cel-gb" onClick={onAsk}>
          Ask your parent
        </button>
      </div>
    </>
  )
}
