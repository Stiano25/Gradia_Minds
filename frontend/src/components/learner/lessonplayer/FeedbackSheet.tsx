import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import type { SlipLine } from '@/pages/learner/player/marking'
import type { Feedback } from '@/pages/learner/player/useLessonPlayer'
import { Hand } from './handwritten'
import { MathText } from './MathText'
import { Fx } from './mathFraction'
import './player.css'

/** A short rotating set. Picked once per sheet, so back-to-back right answers rarely repeat. */
const HEADLINES = ['Yes!', 'You got it!', 'Nice thinking!', "That's the one!", 'Spot on!']
/** Generic on purpose: true whatever the question was. */
const HAND_LINES = ['you really thought that through', 'that took careful thinking', 'you stuck with it and it paid off', 'your mind is getting stronger']
let rotate = 0

/** The three verdicts the answer box can show. */
export type AnswerStatus = 'right' | 'close' | 'wrong'

/** What the answer box shows for this feedback: right, close, wrong, or nothing (no verdict yet). */
export function answerStatus(f: Feedback | null): AnswerStatus | null {
  if (!f) return null
  if (f.kind === 'correct') return 'right'
  if (f.kind === 'close') return 'close'
  if (f.kind === 'wrong' || f.kind === 'reveal') return 'wrong'
  return null
}

/** The close mark: a pen circle (open ring, drawn by hand), never a tick. White on the yellow disc. */
export function PenCircle({ size = 22, strokeWidth = 3.2 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4.2C9 3.4 4 6.6 4 12c0 4.6 3.6 8 8 8s8-3.4 8-8c0-3.2-1.8-5.8-4.6-7.2" />
    </svg>
  )
}

/** The white icon inside a status disc (right: Check, close: pen circle, wrong: X). */
export function StatusIcon({ status, size = 22 }: { status: AnswerStatus; size?: number }) {
  if (status === 'right') return <Check size={size} strokeWidth={3.2} aria-hidden="true" />
  if (status === 'close') return <PenCircle size={size} />
  return <X size={size} strokeWidth={3.2} aria-hidden="true" />
}

export interface CorrectSheetProps {
  /** The answer to name in the headline ("Yes, it's 8!"). Missing: a short headline from the rotating set. */
  answer?: string
  /** One line on what the learner understood. Missing: the effort lines. */
  why?: string
  /** Unit reminder flag: the right answer came without a unit chip (never a wrong answer). */
  flag?: string
  /** The buttons that go inside the sheet (a big Next first). */
  children?: ReactNode
}

/** Display only: put commas in whole numbers of 5 or more digits (10000000 shows as 10,000,000). */
const withCommas = (t: string) => t.replace(/(?<![\d.,])\d{5,}/g, (d) => d.replace(/\B(?=(\d{3})+$)/g, ','))

/**
 * The right-answer sheet (Teacher's mark): rises from the bottom in brand green, names the answer, draws a yellow underline,
 * then a handwritten line on what the learner understood. The status disc and tab on the answer box are the tick. Fixed to
 * the bottom, so it comes with a spacer that lets the page scroll clear of it.
 */
export function CorrectSheet({ answer, why, flag, children }: CorrectSheetProps) {
  const { head, line } = useMemo(() => {
    const n = rotate++
    return { head: HEADLINES[n % HEADLINES.length], line: HAND_LINES[(n * 3 + 1) % HAND_LINES.length] }
  }, [])
  const named = answer?.trim() && answer.trim().length <= 24 ? `Yes, it's ${withCommas(pp(answer.trim()))}!` : null
  const title = named ?? head
  return (
    <>
      <div className="tl-sheet-spacer" aria-hidden="true" />
      <div className="tl-sheet tl-sheet-yes" role="status" aria-live="polite">
        <div className="tl-sheet-bg" aria-hidden="true">
          <span className="tl-sheet-glow" />
          <span className="tl-sheet-grain" />
        </div>
        <div className="tl-sheet-in">
          <h2 className={`tl-yes-head ${title.length > 16 ? 'sm' : ''}`}><Fx text={title} /></h2>
          <svg className="tl-uline" viewBox="0 0 170 16" aria-hidden="true">
            <path d="M6 10 C50 4 110 4 164 9" />
          </svg>
          <p className="tl-yes-hand">
            <Hand text={withCommas(pp(why?.trim() || line))} />
          </p>
          {flag && <p className="tl-unitflag">{flag}</p>}
          {children && <div className="tl-yes-actions">{children}</div>}
        </div>
      </div>
    </>
  )
}

/** The big yellow Next that sits inside the sheet. */
export function SheetNext({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="tl-yes-next" onClick={onClick}>
      {label}
      <ArrowRight size={22} strokeWidth={3} aria-hidden="true" />
    </button>
  )
}

/** Shrinks long labels so neighbours on the line never touch. */
const labelSize = (...labels: string[]) => Math.min(14, 58 / (Math.max(...labels.map((l) => l.length)) * 0.62))

/** The small number line on the close sheet, drawn from the learner's own numbers: a sign slip or a rounding slip. */
function NumberLine({ line }: { line: SlipLine }) {
  if (line.kind === 'sign') {
    const low = `\u2212${line.size}`
    const style = { fontSize: labelSize(low, line.size) }
    const dot = line.typedNegative ? 30 : 170
    return (
      <svg className="tl-nlx" viewBox="0 0 200 100" aria-hidden="true">
        <path className="ln" d="M8 62h184" />
        <path className="ln" d="M30 54v16M100 54v16M170 54v16" />
        <text x="30" y="90" textAnchor="middle" style={style}>{low}</text>
        <text x="100" y="90" textAnchor="middle" style={style}>0</text>
        <text x="170" y="90" textAnchor="middle" style={style}>{line.size}</text>
        <circle cx={200 - dot} cy="62" r="9" fill="none" stroke="#14111F" strokeWidth="2.5" strokeDasharray="4 4" />
        <circle cx={dot} cy="62" r="9" fill="#14111F" />
        <path
          className="ln"
          strokeDasharray="4 5"
          transform={line.typedNegative ? 'matrix(-1 0 0 1 200 0)' : undefined}
          d="M165 46C140 14 70 14 40 44M46 36l-6 8 9 3"
        />
      </svg>
    )
  }
  const style = { fontSize: labelSize(line.low, line.half, line.high) }
  const x = 40 + line.at * 120
  const half = (line.exact.length * 0.62 * 14) / 2
  return (
    <svg className="tl-nlx" viewBox="0 0 200 100" aria-hidden="true">
      <path className="ln" d="M8 62h184" />
      <path className="ln" d="M40 50v24M160 50v24" />
      <path className="ln" strokeDasharray="3 4" d="M100 54v16" />
      <text x="40" y="92" textAnchor="middle" style={style}>{line.low}</text>
      <text x="100" y="92" textAnchor="middle" style={style}>{line.half}</text>
      <text x="160" y="92" textAnchor="middle" style={style}>{line.high}</text>
      <circle cx={x} cy="62" r="9" fill="#14111F" />
      <text x={Math.min(200 - half, Math.max(half, x))} y="38" textAnchor="middle">{line.exact}</text>
    </svg>
  )
}

/**
 * The close sheet (So close): yellow, rises after the pen circle has been drawn on the answer. "So close!", one hint line,
 * a small number line when a picture helps, and an ink Fix it button. Laptop: words left, picture right. Phone: stacked and centred.
 * No disc and no tick: the circle on the learner's own answer is the mark.
 */
export function CloseSheet({ hint, line, onFix }: { hint: string; line?: SlipLine; onFix: () => void }) {
  return (
    <>
      <div className="tl-sheet-spacer" aria-hidden="true" />
      <div className={`tl-sheet tl-sheet-close ${line ? 'with-pic' : ''}`} role="status" aria-live="polite">
        <div className="tl-close-t">
          <h2 className="tl-close-head">So close!</h2>
          <p className="tl-close-hint">
            <MathText text={hint} />
          </p>
        </div>
        {line && (
          <div className="tl-close-v">
            <NumberLine line={line} />
          </div>
        )}
        <button type="button" className="tl-yes-next ink" onClick={onFix}>
          Fix it
        </button>
      </div>
    </>
  )
}

/** A right choice on an I do screen: one plain, centred line of why, and an optional line of praise. The mark and the word are in the bar below. */
export function InlineYes({ children, praise }: { children: ReactNode; praise?: string }) {
  return (
    <div role="status" className="tl-yesbar">
      <div className="tl-yesbar-text">
        <p className="tl-yes-hand">{children}</p>
        {praise && (
          <p className="tl-yes-hand sm">
            <Hand text={praise} />
          </p>
        )}
      </div>
    </div>
  )
}

/**
 * Quick checks (slim bar): one slim bar with the mark, the word and Next. Right is green, wrong is red (follows the signals).
 * There is no close state here. `onNext` is given once the screen is ready to move on.
 */
export function QuickBar({ ok, onNext }: { ok: boolean; onNext?: () => void }) {
  return (
    <div className={`tl-ckbar ${ok ? 'ok' : 'no'}`} role="status">
      <i className="tl-ckmark">
        <StatusIcon status={ok ? 'right' : 'wrong'} size={22} />
      </i>
      <b>{ok ? 'Yes!' : 'Not that one'}</b>
      {ok && onNext && (
        <button type="button" className="tl-cknext" onClick={onNext}>
          Next
          <ArrowRight size={20} strokeWidth={3} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
