import { useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import { playAnswerSound, playSignalSound } from '@/lib/quizSound'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import type { Feedback } from '@/pages/learner/player/useLessonPlayer'
import { Hand } from './handwritten'
import { MathText } from './MathText'
import './player.css'

/** A short rotating set. Picked once per sheet, so back-to-back right answers rarely repeat. */
const HEADLINES = ['Yes!', 'You got it!', 'Nice thinking!', "That's the one!", 'Spot on!']
/** Generic on purpose: true whatever the question was. */
const HAND_LINES = ['you really thought that through', 'that took careful thinking', 'you stuck with it and it paid off', 'your mind is getting stronger']
let rotate = 0

/** One burst of light dots and four-point sparkles. Fixed positions (no random) so it looks the same on every render. */
const SPARKS = [
  { dx: -118, dy: -62, s: 9, d: 0, k: 'dot', c: 'y' },
  { dx: -86, dy: -108, s: 14, d: 40, k: 'star', c: 'w' },
  { dx: -30, dy: -126, s: 8, d: 80, k: 'dot', c: 'm' },
  { dx: 34, dy: -122, s: 12, d: 20, k: 'star', c: 'y' },
  { dx: 92, dy: -98, s: 8, d: 110, k: 'dot', c: 'w' },
  { dx: 124, dy: -44, s: 12, d: 60, k: 'star', c: 'm' },
  { dx: 128, dy: 22, s: 7, d: 130, k: 'dot', c: 'y' },
  { dx: 96, dy: 82, s: 10, d: 30, k: 'star', c: 'w' },
  { dx: 40, dy: 112, s: 8, d: 90, k: 'dot', c: 'm' },
  { dx: -36, dy: 112, s: 12, d: 50, k: 'star', c: 'y' },
  { dx: -98, dy: 84, s: 8, d: 120, k: 'dot', c: 'w' },
  { dx: -130, dy: 18, s: 11, d: 70, k: 'star', c: 'm' },
  { dx: -64, dy: -28, s: 6, d: 150, k: 'dot', c: 'y' },
  { dx: 70, dy: -20, s: 6, d: 160, k: 'dot', c: 'w' },
] as const

function Sparks() {
  return (
    <span className="tl-sparks" aria-hidden="true">
      {SPARKS.map((p, i) => (
        <span
          key={i}
          className={`tl-spark ${p.k} c-${p.c}`}
          style={{ ['--dx' as string]: `${p.dx}px`, ['--dy' as string]: `${p.dy}px`, width: p.s, height: p.s, animationDelay: `${p.d + 120}ms` }}
        >
          {p.k === 'star' && (
            <svg viewBox="0 0 24 24" width="100%" height="100%">
              <path d="M12 0 C12.8 7.2 16.8 11.2 24 12 C16.8 12.8 12.8 16.8 12 24 C11.2 16.8 7.2 12.8 0 12 C7.2 11.2 11.2 7.2 12 0 Z" fill="currentColor" />
            </svg>
          )}
        </span>
      ))}
    </span>
  )
}

/** Big white check in a yellow circle, popping in with a ripple ring and a burst of sparkles. */
export function CheckPop({ small = false }: { small?: boolean }) {
  return (
    <span className={`tl-check ${small ? 'sm' : ''}`} aria-hidden="true">
      <span className="tl-ripple" />
      <span className="tl-ripple r2" />
      <Sparks />
      <span className="tl-check-disc">
        <Check size={small ? 26 : 46} strokeWidth={3.5} />
      </span>
    </span>
  )
}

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
  /** The buttons that go inside the sheet (a big Next first). */
  children?: ReactNode
}

/**
 * The right-answer sheet (Teacher's mark): rises from the bottom in brand green, names the answer, draws a yellow underline,
 * then a handwritten line on what the learner understood. The status disc and tab on the answer box are the tick. Fixed to
 * the bottom, so it comes with a spacer that lets the page scroll clear of it.
 */
export function CorrectSheet({ answer, why, children }: CorrectSheetProps) {
  const { head, line } = useMemo(() => {
    const n = rotate++
    return { head: HEADLINES[n % HEADLINES.length], line: HAND_LINES[(n * 3 + 1) % HAND_LINES.length] }
  }, [])
  useEffect(() => {
    playAnswerSound(true)
  }, [])
  const named = answer?.trim() && answer.trim().length <= 24 ? `Yes, it's ${pp(answer.trim())}!` : null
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
          <h2 className={`tl-yes-head ${title.length > 16 ? 'sm' : ''}`}>{title}</h2>
          <svg className="tl-uline" viewBox="0 0 170 16" aria-hidden="true">
            <path d="M6 10 C50 4 110 4 164 9" />
          </svg>
          <p className="tl-yes-hand">
            <Hand text={pp(why?.trim() || line)} />
          </p>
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

/** The small number line on the close sheet: a sign slip (-8, 0, 8) or a rounding slip (3.4, 3.45, 3.5). */
function NumberLine({ kind }: { kind: 'sign' | 'rounding' }) {
  return kind === 'sign' ? (
    <svg className="tl-nlx" viewBox="0 0 200 100" aria-hidden="true">
      <path className="ln" d="M8 62h184" />
      <path className="ln" d="M30 54v16M100 54v16M170 54v16" />
      <text x="30" y="90" textAnchor="middle">&#8722;8</text>
      <text x="100" y="90" textAnchor="middle">0</text>
      <text x="170" y="90" textAnchor="middle">8</text>
      <circle cx="30" cy="62" r="9" fill="none" stroke="#14111F" strokeWidth="2.5" strokeDasharray="4 4" />
      <circle cx="170" cy="62" r="9" fill="#14111F" />
      <path className="ln" strokeDasharray="4 5" d="M165 46C140 14 70 14 40 44M46 36l-6 8 9 3" />
    </svg>
  ) : (
    <svg className="tl-nlx" viewBox="0 0 200 100" aria-hidden="true">
      <path className="ln" d="M8 62h184" />
      <path className="ln" d="M40 50v24M160 50v24" />
      <path className="ln" strokeDasharray="3 4" d="M100 54v16" />
      <text x="40" y="92" textAnchor="middle">3.4</text>
      <text x="100" y="92" textAnchor="middle">3.45</text>
      <text x="160" y="92" textAnchor="middle">3.5</text>
      <circle cx="116" cy="62" r="9" fill="#14111F" />
      <text x="116" y="38" textAnchor="middle">3.46</text>
    </svg>
  )
}

/**
 * The close sheet (So close): yellow, rises after the pen circle has been drawn on the answer. "So close!", one hint line,
 * a small number line when a picture helps, and an ink Fix it button. Laptop: words left, picture right. Phone: stacked and centred.
 * No disc and no tick: the circle on the learner's own answer is the mark.
 */
export function CloseSheet({ hint, picture, onFix }: { hint: string; picture?: 'sign' | 'rounding'; onFix: () => void }) {
  useEffect(() => {
    playSignalSound('close')
  }, [])
  return (
    <>
      <div className="tl-sheet-spacer" aria-hidden="true" />
      <div className={`tl-sheet tl-sheet-close ${picture ? 'with-pic' : ''}`} role="status" aria-live="polite">
        <div className="tl-close-t">
          <h2 className="tl-close-head">So close!</h2>
          <p className="tl-close-hint">
            <MathText text={hint} />
          </p>
        </div>
        {picture && (
          <div className="tl-close-v">
            <NumberLine kind={picture} />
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
  useEffect(() => {
    playSignalSound(ok ? 'right' : 'wrong')
  }, [ok])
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
