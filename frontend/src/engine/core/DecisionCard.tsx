import { useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { newDecisionState, pickDecision, type DecisionPick, type DecisionPoint, type DecisionState } from './decision'
import { SystemDrivenContext } from './SystemDriven'
import { useChildLine, useIsNonReader } from './childText'

/**
 * Draws a decision point (see core/decision.ts for the behaviour) and the hook a tool uses to run one.
 * Subject-neutral: a tool says when to open a decision (try: when the choice comes up; alone: only after a
 * miss; show: it presents the decision with the right option highlighted).
 */

/** How long the right option stays lit once a decision is settled (ms). */
export const SETTLE_MS = 1300

export type ActiveDecision = {
  point: DecisionPoint
  state: DecisionState
  /** The option that is lit (the right one, once settled or when shown). */
  highlight: string | null
  /** The child can pick (try, and alone after a miss). In show the card is only a picture of the choice. */
  interactive: boolean
}

type OpenOptions = {
  /** Show me presents the decision; the child cannot pick. */
  interactive?: boolean
  /** Every pick (right or wrong): the tool says what to say and sends the step result. `ms` since the card opened. */
  onPick?: (pick: DecisionPick, pickedId: string, ms: number) => void
  /** The decision is settled (right, or the tool picked) and the right option has been lit for a moment. */
  onSettled?: (pick: DecisionPick) => void
}

export const useDecision = () => {
  const [active, setActive] = useState<ActiveDecision | null>(null)
  const live = useRef<{ active: ActiveDecision | null; opts: OpenOptions; startedAt: number; timer: number }>({ active: null, opts: {}, startedAt: 0, timer: 0 })

  const set = (a: ActiveDecision | null) => {
    live.current.active = a
    setActive(a)
  }

  const close = useCallback(() => {
    window.clearTimeout(live.current.timer)
    live.current.active = null
    setActive(null)
  }, [])

  const open = useCallback((point: DecisionPoint, opts: OpenOptions = {}) => {
    window.clearTimeout(live.current.timer)
    live.current.opts = opts
    live.current.startedAt = Date.now()
    const a: ActiveDecision = { point, state: newDecisionState(), highlight: null, interactive: opts.interactive !== false }
    live.current.active = a
    setActive(a)
  }, [])

  /** Show me: put the decision on screen with the right option lit. */
  const present = useCallback((point: DecisionPoint) => {
    window.clearTimeout(live.current.timer)
    live.current.opts = {}
    const a: ActiveDecision = { point, state: { ...newDecisionState(), asked: true, resolved: true }, highlight: point.correct, interactive: false }
    live.current.active = a
    setActive(a)
  }, [])

  const pick = useCallback((id: string) => {
    const cur = live.current.active
    if (!cur || !cur.interactive || cur.state.resolved) return
    const result = pickDecision(cur.point, cur.state, id)
    set({ ...cur, state: result.state, highlight: result.highlight })
    live.current.opts.onPick?.(result, id, Date.now() - live.current.startedAt)
    if (result.state.resolved) {
      const settled = live.current.opts.onSettled
      live.current.timer = window.setTimeout(() => settled?.(result), SETTLE_MS)
    }
  }, [])

  useEffect(() => () => window.clearTimeout(live.current.timer), [])

  return { active, open, present, pick, close }
}

export const DecisionCard = ({
  active,
  onPick,
  refFor,
  renderPicture,
  showRule = true,
}: {
  active: ActiveDecision
  onPick: (id: string) => void
  /** Lets a tool point at one option (core/guide usePulse). */
  refFor?: (id: string) => (el: HTMLButtonElement | null) => void
  /** Draw an option's picture (options with a `picture`). */
  renderPicture?: (picture: string) => ReactNode
  /** The rule shows in show and try always; in alone only after a miss. */
  showRule?: boolean
}) => {
  const { point, state, highlight, interactive } = active
  // System driven: the line above the picture already asks the question, so ask it once. After a miss that line
  // shows the reason instead, so the question comes back here.
  const systemDriven = useContext(SystemDrivenContext)
  const askHere = !systemDriven || state.wrong.length > 0
  // Word caps for the grade (Grade 1: 5, Grades 2-3: 8). Grade 1 never sees the rule paragraph (it goes to the parent view).
  const prompt = useChildLine(point.prompt)
  const rule = useChildLine(point.rule)
  const nonReader = useIsNonReader()
  return (
    <div className="space-y-2 rounded-2xl border-2 border-brand-purple bg-white p-3" role="group" aria-label={prompt || point.prompt}>
      {askHere && prompt && <p className="font-brand text-xl font-bold text-brand-ink sm:text-2xl">{prompt}</p>}
      <div className="flex flex-wrap gap-2">
        {point.options.map((o) => {
          const lit = highlight === o.id
          const out = state.wrong.includes(o.id)
          return (
            <button
              key={o.id}
              type="button"
              ref={refFor?.(o.id)}
              aria-disabled={!interactive || out}
              disabled={out}
              onClick={() => onPick(o.id)}
              className={`flex min-h-14 items-center gap-2 rounded-full border-2 px-4 font-brand text-lg font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60 ${
                lit
                  ? 'border-brand-sun bg-brand-sun-soft text-brand-ink ring-4 ring-brand-sun/60'
                  : out
                    ? 'border-slate-200 bg-white text-slate-300'
                    : 'border-brand-purple bg-white text-brand-purple hover:bg-brand-purple-soft'
              }`}
            >
              {o.picture && renderPicture ? renderPicture(o.picture) : null}
              {o.label}
            </button>
          )
        })}
      </div>
      {showRule && !nonReader && rule && <p className="font-brand-body text-base font-bold text-brand-purple">{rule}</p>}
    </div>
  )
}
