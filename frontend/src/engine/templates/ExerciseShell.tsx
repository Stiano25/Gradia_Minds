import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { FeedbackTone } from '@/components/learner/player/FeedbackBubble'
import type { ToolEvent } from '../tools/events'
import { BrainBreak } from './BrainBreak'
import { ActivityBar, useActivityProgress } from '../core/ActivityProgress'
import { celebrateAt, shakeGently } from '../motion/feedback'

/** demo: one is shown. together: the child does one with help. alone: the child does the rest. */
export type TurnPhase = 'demo' | 'together' | 'alone'

/** How an answer is met: right = praise, close = a hint (one off), wrong = a gentle message. */
export type ReactKind = 'right' | 'close' | 'wrong'

export type TurnCtx = {
  phase: TurnPhase
  /** 0 is the demo, 1 the turn together, 2 and up are on their own. */
  turn: number
  /** The turn is done: the shell moves on (after a short pause), or finishes after the last one. */
  finishTurn: () => void
  /** Say something short in the bubble (cleared when the next turn starts; empty text clears it now). A 'soft' tone is a wrong answer. */
  say: (text: string, tone?: FeedbackTone) => void
  /** Reacts to an answer with at most a few words. Shown once, never repeated in the bubble. */
  react: (kind: ReactKind, text?: string) => void
  /** The round summary line ("68 is 6 tens and 8 ones"), shown until the next turn. Empty clears it. */
  summary: (text: string) => void
}

export type ExerciseShellProps = {
  /** Small title in the slim header. */
  title: string
  /** What is said for each phase (keep it short). `done` is said after the last turn. */
  bubbles: { demo: string; together: string; alone: string; done?: string }
  /** The question: one short line. Put the key word in *stars* or <b>tags</b> and it is highlighted ("Which has *more*?"). It shows only in the alone turns. */
  question?: string | ((ctx: TurnCtx) => string)
  /** How many turns the child does alone (default 3, never more than 3). */
  turns?: number
  /** Controlled mode: the caller owns the phases (no turn controller; finishTurn does nothing). */
  phase?: TurnPhase
  /** Replaces the phase bubble (feedback from the caller in controlled mode). */
  bubbleText?: string
  bubbleTone?: FeedbackTone
  /** The exercise. Fill the space you are given. */
  stage: (ctx: TurnCtx) => ReactNode
  /** Under the stage (answer buttons, cards). */
  footer?: ReactNode
  /** Same events as the colour sorting game: step_done and finished when the last turn is done. */
  onEvent?: (e: ToolEvent) => void
  /** The lesson intro with a big Start button, before the "I do" demo. Default on (off in controlled mode). */
  intro?: boolean
  /** Is this turn a trickier one? A note warns before it. */
  harder?: (turn: number) => boolean
  /** What is said before a harder turn. */
  harderSay?: string
  /** A short (3 to 5 s) break after the last turn, before `finished`. true = 4 s, or the milliseconds. */
  brainBreak?: boolean | number
  /** Start at this turn (default 0). 2 = skip the demo and the turn together: the child does the questions alone (section 3 of an activity). */
  startTurn?: number
  /** Hold the celebration this long (ms) after the last turn, before `finished`. Default 0. */
  celebrateMs?: number
}

const BUBBLE: Record<FeedbackTone, string> = {
  ask: 'border-gradia-grey-200 bg-white',
  hint: 'border-gradia-grey-200 bg-gradia-grey-100',
  soft: 'border-gradia-yellow/60 bg-gradia-warning-soft',
  praise: 'border-gradia-green/50 bg-gradia-mint',
}

/** How long (ms) each moment holds. */
const NEXT_DELAY_MS = 1200
const CHEER_MS = 1600
const SOFT_MS = 2200

const KEY = /(<b>.*?<\/b>|\*[^*]+\*)/g

/** A question line with its key word highlighted. */
export const Highlight = ({ text }: { text: string }) => (
  <>
    {text.split(KEY).map((p, i) =>
      i % 2 === 1 ? (
        <span key={i} className="rounded-[10px] bg-gradia-yellow/40 px-1.5 text-gradia-ink">
          {p.startsWith('<b>') ? p.slice(3, -4) : p.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{p}</span>
      )
    )}
  </>
)

/** `corner`: the message shows in the strip; otherwise it shows as a caption in the centre. */
type Beat = { text: string; tone: FeedbackTone; ask?: boolean; corner?: boolean }

/**
 * The exercise shell the number sense games share. A slim header (small title, progress dots) and a stage that takes the
 * height it is given. The lesson opens with an intro (a big Start button), then demo (one is shown), together (one with the
 * child), then `turns` on their own. The question is one short line with the key word highlighted. Each answer gets a short
 * text message: praise when right, a hint when close, a gentle note when wrong. Before a harder turn a note warns. After the last turn (and an optional brain break) it sends `step_done` and `finished` (mode alone).
 */
export const ExerciseShell = ({ title, bubbles, question, turns = 3, phase, bubbleText, bubbleTone, stage, footer, onEvent, intro, harder, harderSay = 'Ooh, a trickier one!', brainBreak, startTurn = 0, celebrateMs = 0 }: ExerciseShellProps) => {
  const alone = Math.max(1, Math.min(3, turns))
  const total = alone + 2
  const introOn = intro ?? !phase
  const [started, setStarted] = useState(!introOn)
  const [turn, setTurn] = useState(startTurn)
  const activity = useActivityProgress()
  const stageRef = useRef<HTMLDivElement>(null)
  const lastPoint = useRef<{ x: number; y: number } | null>(null)
  const rights = useRef(0)
  const [said, setSaid] = useState<{ text: string; tone?: FeedbackTone } | null>(null)
  const [line, setLine] = useState('')
  const [beat, setBeat] = useState<Beat | null>(null)
  const [ended, setEnded] = useState(false)
  const [breaking, setBreaking] = useState(false)
  const emit = useRef(onEvent)
  emit.current = onEvent
  const timer = useRef<number | undefined>(undefined)
  const beatTimer = useRef<number | undefined>(undefined)
  const finishing = useRef(-1)
  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
      window.clearTimeout(beatTimer.current)
    },
    []
  )

  const current: TurnPhase = phase ?? (turn === 0 ? 'demo' : turn === 1 ? 'together' : 'alone')
  // the questions that count in this game: the turn together and the alone turns (or only the alone turns when it starts at 2)
  const firstCounted = startTurn === 0 ? 1 : startTurn
  const counted = total - firstCounted

  const complete = useCallback(() => {
    emit.current?.({ type: 'step_done', step: 0, helped: false })
    emit.current?.({ type: 'finished', mode: 'alone' })
  }, [])

  const finishTurn = useCallback(() => {
    if (phase || finishing.current === turn) return
    const at = turn
    finishing.current = at
    timer.current = window.setTimeout(() => {
      setSaid(null)
      setLine('')
      if (at + 1 >= total) {
        setEnded(true)
        if (brainBreak) setBreaking(true)
        else if (celebrateMs > 0) timer.current = window.setTimeout(complete, celebrateMs)
        else complete()
      } else setTurn(at + 1)
    }, NEXT_DELAY_MS)
  }, [phase, turn, total, brainBreak, complete, celebrateMs])

  const showBeat = useCallback((b: Beat, ms: number) => {
    window.clearTimeout(beatTimer.current)
    setBeat(b)
    beatTimer.current = window.setTimeout(() => setBeat(null), ms)
  }, [])

  const say = useCallback((text: string, tone?: FeedbackTone) => setSaid(text ? { text, tone } : null), [])
  // Right and wrong are shown as a text message and on the object (a sparkle or "Yay!", a gentle shake), never in the centre.
  const react = useCallback(
    (kind: ReactKind, text = '') => {
      const host = stageRef.current
      if (kind === 'right') {
        showBeat({ text, tone: 'praise', corner: true }, CHEER_MS)
        if (host) {
          const box = host.getBoundingClientRect()
          const p = lastPoint.current
          rights.current += 1
          celebrateAt(host, p ? p.x - box.left : box.width / 2, p ? p.y - box.top : box.height / 2, rights.current % 4 === 0)
        }
      } else if (kind === 'close') showBeat({ text, tone: 'hint', corner: true }, 1400)
      else {
        showBeat({ text, tone: 'soft', corner: true }, SOFT_MS)
        shakeGently(host)
      }
    },
    [showBeat]
  )
  const summary = useCallback((text: string) => setLine(text), [])

  const ctx: TurnCtx = { phase: current, turn, finishTurn, say, react, summary }
  const q = typeof question === 'function' ? question(ctx) : question

  // a harder turn is announced, then the question is asked
  const ask = current === 'alone' && q ? q : ''
  useEffect(() => {
    if (!started || ended) return
    const ts: number[] = []
    let at = 0
    if (current !== 'demo' && harder?.(turn)) {
      showBeat({ text: harderSay, tone: 'hint' }, 1800)
      at = 1900
    }
    if (ask) ts.push(window.setTimeout(() => showBeat({ text: ask, tone: 'ask', ask: true }, 2400), at))
    return () => ts.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, turn, current, ended])

  const tone: FeedbackTone = bubbleTone ?? said?.tone ?? (ended ? 'praise' : current === 'alone' ? 'ask' : 'hint')
  const centre = !started || (!!beat && !beat.corner) || (ended && !brainBreak)

  // one line in the strip: the summary, a message, the question or the phase bubble. Never blank, never the same text twice.
  const stripText = bubbleText || line || said?.text || (ended ? bubbles.done ?? '' : '') || (beat?.corner && beat.text ? beat.text : '') || (current === 'alone' && q ? '' : bubbles[current])
  const stripQuestion = !bubbleText && !line && !said?.text && !ended && current === 'alone' && q ? q : ''
  const caption = beat && !beat.corner ? beat.text : ''
  const dupe = !!caption && stripText === caption

  return (
    <div className="relative flex h-full w-full min-w-0 flex-col overflow-hidden bg-gradia-grey-100 font-body text-gradia-ink">
      <header className="flex h-10 shrink-0 items-center justify-between gap-3 px-4 md:px-6">
        <h2 className="truncate font-heading text-sm">{title}</h2>
        {phase || !started ? null : (
          <ActivityBar
            answered={(activity?.before ?? 0) + (ended ? counted : Math.max(0, turn - firstCounted))}
            total={activity?.total ?? counted}
            marks={activity?.marks ?? []}
          />
        )}
      </header>
      <div className="flex h-24 shrink-0 items-center justify-center px-3 md:px-6" aria-live="polite">
        {!started || (beat && !beat.corner) || dupe ? null : stripQuestion ? (
          <p className="text-center font-heading text-xl">
            <Highlight text={stripQuestion} />
          </p>
        ) : stripText ? (
          <p data-feedback-bubble={tone} className={`flex-1 rounded-[16px] border-2 px-4 py-2 font-body text-base font-bold ${BUBBLE[tone]}`}>
            {stripText}
          </p>
        ) : null}
      </div>
      <div
        ref={stageRef}
        onPointerUpCapture={(e) => {
          lastPoint.current = { x: e.clientX, y: e.clientY }
        }}
        className={`relative min-h-0 flex-1 px-3 pb-2 transition-opacity duration-500 md:px-6 ${centre ? 'opacity-40' : ''}`}
      >{started && !ended ? stage(ctx) : null}</div>
      {footer && started ? <div className="shrink-0 px-3 pb-3 md:px-6">{footer}</div> : null}

      <div className="pointer-events-none absolute inset-0">
        {!started ? (
          <div className="absolute left-1/2 flex -translate-x-1/2 flex-col items-center gap-4 text-center" style={{ top: '40%' }}>
            <p className="font-heading text-lg">{title}</p>
            <button
              type="button"
              autoFocus
              onClick={() => setStarted(true)}
              className="pointer-events-auto min-h-14 rounded-[16px] bg-gradia-green px-14 font-accent text-2xl text-gradia-ink shadow-[0_4px_0_#038A43]"
            >
              Start
            </button>
          </div>
        ) : beat && caption ? (
          <p
            role="status"
            className="absolute left-1/2 w-[92%] max-w-xl -translate-x-1/2 text-center font-heading text-2xl"
            style={{ top: '40%' }}
          >
            {beat.ask ? <Highlight text={caption} /> : caption}
          </p>
        ) : null}
        {breaking ? (
          <BrainBreak
            onDone={() => {
              setBreaking(false)
              complete()
            }}
            ms={typeof brainBreak === 'number' ? brainBreak : 4000}
          />
        ) : null}
      </div>
    </div>
  )
}
