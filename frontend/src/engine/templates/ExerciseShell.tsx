import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { VibeBubble, type VibeBubbleTone } from '@/components/learner/player/VibeBubble'
import type { ToolEvent } from '../tools/events'
import { VIBE_T } from '../vibe/timings'

/** demo: Vibe shows one. together: Vibe and the child do one. alone: the child does the rest. */
export type TurnPhase = 'demo' | 'together' | 'alone'

export type TurnCtx = {
  phase: TurnPhase
  /** 0 is the demo, 1 the turn together, 2 and up are on their own. */
  turn: number
  /** The turn is done: the shell moves on (after a short pause), or finishes after the last one. */
  finishTurn: () => void
  /** Say something short in the bubble (cleared when the next turn starts; empty text clears it now). */
  say: (text: string, tone?: VibeBubbleTone) => void
}

export type ExerciseShellProps = {
  /** Small title in the slim header. */
  title: string
  /** What Vibe says for each phase (keep it short). `done` is said after the last turn. */
  bubbles: { demo: string; together: string; alone: string; done?: string }
  /** The question. It shows only in the alone turns, never on the first turn. */
  question?: string | ((ctx: TurnCtx) => string)
  /** How many turns the child does alone (default 3). */
  turns?: number
  /** Controlled mode: the caller owns the phases (no turn controller; finishTurn does nothing). */
  phase?: TurnPhase
  /** Replaces the phase bubble (feedback from the caller in controlled mode). */
  bubbleText?: string
  bubbleTone?: VibeBubbleTone
  /** The exercise. Fill the space you are given. */
  stage: (ctx: TurnCtx) => ReactNode
  /** Under the stage (answer buttons, cards). */
  footer?: ReactNode
  /** Same events as the colour sorting game: step_done and finished when the last turn is done. */
  onEvent?: (e: ToolEvent) => void
}

const TONE: Record<TurnPhase, VibeBubbleTone> = { demo: 'hint', together: 'hint', alone: 'ask' }

/**
 * The exercise shell the number sense games share, shaped like the colour sorting game: a slim header (small title,
 * progress dots), a stage that takes the height it is given, Vibe with one short bubble, and a turn controller:
 * demo (Vibe shows one), together (one with the child), then `turns` on their own. The question shows only in the
 * alone turns. After the last turn it sends `step_done` and `finished` (mode alone), so EngineLessonBlock moves on.
 */
export const ExerciseShell = ({ title, bubbles, question, turns = 3, phase, bubbleText, bubbleTone, stage, footer, onEvent }: ExerciseShellProps) => {
  const total = turns + 2
  const [turn, setTurn] = useState(0)
  const [said, setSaid] = useState<{ text: string; tone?: VibeBubbleTone } | null>(null)
  const [ended, setEnded] = useState(false)
  const emit = useRef(onEvent)
  emit.current = onEvent
  const timer = useRef<number | undefined>(undefined)
  const finishing = useRef(-1)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const current: TurnPhase = phase ?? (turn === 0 ? 'demo' : turn === 1 ? 'together' : 'alone')

  const finishTurn = useCallback(() => {
    if (phase || finishing.current === turn) return
    const at = turn
    finishing.current = at
    timer.current = window.setTimeout(() => {
      setSaid(null)
      if (at + 1 >= total) {
        setEnded(true)
        emit.current?.({ type: 'step_done', step: 0, helped: false })
        emit.current?.({ type: 'finished', mode: 'alone' })
      } else setTurn(at + 1)
    }, VIBE_T.nextDelay.ms)
  }, [phase, turn, total])

  const say = useCallback((text: string, tone?: VibeBubbleTone) => setSaid(text ? { text, tone } : null), [])
  const ctx: TurnCtx = { phase: current, turn, finishTurn, say }
  const q = typeof question === 'function' ? question(ctx) : question
  const text = bubbleText ?? said?.text ?? (ended ? bubbles.done ?? '' : bubbles[current])

  return (
    <div className="flex h-full w-full min-w-0 flex-col bg-[#F3F0FA] font-lexend text-[#1E1B2E]">
      <header className="flex shrink-0 items-center justify-between gap-3 py-2 pl-20 pr-4 md:pl-24">
        <h2 className="truncate font-brand text-base font-bold">{title}</h2>
        {phase ? null : (
          <div className="flex items-center gap-2" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={Math.min(turn + 1, total)} aria-label={`Turn ${Math.min(turn + 1, total)} of ${total}`}>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} aria-hidden="true" className={`h-3 rounded-full ${i === turn && !ended ? 'w-8 bg-[#5B3FA8]' : `w-3 ${i < turn || ended ? 'bg-[#5B3FA8]' : 'bg-[#DED9EE]'}`}`} />
            ))}
          </div>
        )}
      </header>
      <div className="shrink-0 px-3 md:px-6">
        <VibeBubble text={text} tone={bubbleTone ?? said?.tone ?? (ended ? 'praise' : TONE[current])} />
        {current === 'alone' && q ? <p className="mt-2 font-brand text-lg font-bold text-[#5B3FA8]">{q}</p> : null}
      </div>
      <div className="min-h-0 flex-1 px-3 py-2 md:px-6">{ended ? null : stage(ctx)}</div>
      {footer ? <div className="shrink-0 px-3 pb-3 md:px-6">{footer}</div> : null}
    </div>
  )
}
