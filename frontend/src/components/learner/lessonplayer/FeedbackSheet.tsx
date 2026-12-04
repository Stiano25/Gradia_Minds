import { useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import { playAnswerSound } from '@/lib/quizSound'
import { Hand } from './handwritten'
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

/** "3 in a row" with small chained dots. No flame, no crown. */
function Streak({ n }: { n: number }) {
  const dots = Math.min(n, 7)
  return (
    <p className="tl-streak">
      <span className="tl-chain" aria-hidden="true">
        {Array.from({ length: dots }, (_, i) => (
          <i key={i} style={{ animationDelay: `${420 + i * 70}ms` }} />
        ))}
      </span>
      {n} in a row
    </p>
  )
}

export interface CorrectSheetProps {
  /** Right answers in a row, this one included. */
  streak: number
  /** The buttons that go inside the sheet (a big Next first). */
  children?: ReactNode
}

/**
 * The right-answer sheet: springs up from the bottom in brand green with grain and a yellow glow. Fixed to the bottom,
 * so it comes with a spacer that lets the page scroll clear of it.
 */
export function CorrectSheet({ streak, children }: CorrectSheetProps) {
  const user = useAuthStore((s) => s.user)
  const { head, line } = useMemo(() => {
    const n = rotate++
    return { head: HEADLINES[n % HEADLINES.length], line: HAND_LINES[(n * 3 + 1) % HAND_LINES.length] }
  }, [])
  useEffect(() => {
    playAnswerSound(true)
  }, [])
  return (
    <>
      <div className="tl-sheet-spacer" aria-hidden="true" />
      <div className="tl-sheet tl-sheet-yes" role="status" aria-live="polite">
        <div className="tl-sheet-bg" aria-hidden="true">
          <span className="tl-sheet-glow" />
          <span className="tl-sheet-grain" />
        </div>
        <div className="tl-yes-avatar" aria-hidden="true">
          <Avatar id={user?.avatar} name={user?.name} size={76} />
        </div>
        <div className="tl-sheet-in">
          <div className="tl-yes-top">
            <CheckPop />
            <div className="tl-yes-text">
              <h2 className="tl-yes-head">{head}</h2>
              <p className="tl-yes-hand">{line}</p>
              {streak >= 3 && <Streak n={streak} />}
            </div>
          </div>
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

/** A right choice on an I do screen: the same pop and sparkle, in a compact green bar. */
export function InlineYes({ children, praise }: { children: ReactNode; praise?: string }) {
  useEffect(() => {
    playAnswerSound(true)
  }, [])
  return (
    <div role="status" className="tl-yesbar">
      <span className="tl-sheet-bg" aria-hidden="true">
        <span className="tl-sheet-glow" />
        <span className="tl-sheet-grain" />
      </span>
      <CheckPop small />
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
