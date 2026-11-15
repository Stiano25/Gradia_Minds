import { useCallback, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { reducedMotion, useGuide } from '../../core/guide'
import { ALONE_LINE, type OfferedMode, type ToolMode } from '../../core/modes'
import { useDecision } from '../../core/DecisionCard'
import { decisionResult, type DecisionPick, type DecisionPoint } from '../../core/decision'
import { useWalkthrough } from '../../core/useWalkthrough'
import type { Representation, StepErrorKind, StepOutcome } from '../../core/types'
import type { ToolEvent, ToolSay } from '../events'

/**
 * What the three place value tools share: the mode, the guide (pulse and outline after a miss), what is said,
 * the decision card, the walkthrough for Show me, timers, and the step_result events. Each tool keeps its own
 * pieces and moves; this keeps the teaching rules (I do, we do, you do) the same in all of them.
 */
export const usePvSession = ({
  itemKey,
  seed,
  representation,
  toolLevel,
  methodId,
  onEvent,
}: {
  /** What this item is, for the step results (tool, task and numbers). */
  itemKey: string
  seed: number
  representation: Representation
  toolLevel: number
  methodId: string
  onEvent?: (e: ToolEvent) => void
}) => {
  const [mode, setMode] = useState<ToolMode>('idle')
  const modeRef = useRef<ToolMode>('idle')
  const guide = useGuide(mode)
  const [say, setSay] = useState<ToolSay>({ text: '' })
  const [solved, setSolved] = useState(false)
  const decision = useDecision()
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent
  const timers = useRef<number[]>([])
  const startedAt = useRef(Date.now())

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  const finish = useCallback((m: ToolMode) => {
    setSolved(true)
    onEventRef.current?.({ type: 'finished', mode: m })
  }, [])

  const walk = useWalkthrough(() => finish('show'))
  const stopWalk = walk.stop
  const closeDecision = decision.close
  const clearGuide = guide.clear

  const setModeNow = useCallback((m: ToolMode) => {
    modeRef.current = m
    setMode(m)
    startedAt.current = Date.now()
  }, [])

  /** Forget everything that is in progress (a tool calls this from its own reset). */
  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    stopWalk()
    closeDecision()
    clearGuide()
    setSay({ text: '' })
    setSolved(false)
    modeRef.current = 'idle'
    setMode('idle')
  }, [stopWalk, closeDecision, clearGuide])

  /** A decision's step_result. Only the child's own modes report. */
  const emitDecision = (point: DecisionPoint, outcome: DecisionPick['outcome'], hints: number, ms: number) => {
    const md = modeRef.current
    if (md !== 'try' && md !== 'alone') return
    onEventRef.current?.({
      type: 'step_result',
      result: decisionResult(point, { itemId: itemKey, seed, mode: md as OfferedMode, representation, outcome, hintsUsed: hints, ms, toolLevel, methodId }),
    })
  }

  /** A step_result for something that is not a decision (a trade, a read number). */
  const emitStep = (o: { step: 'build' | 'check'; outcome: StepOutcome; errorKind: StepErrorKind | null; hints?: number; mistake?: string }) => {
    const md = modeRef.current
    if (md !== 'try' && md !== 'alone') return
    onEventRef.current?.({
      type: 'step_result',
      result: {
        itemId: itemKey,
        seed,
        mode: md as OfferedMode,
        representation,
        ladderLevel: 0,
        storyType: '',
        routineStep: o.step,
        outcome: o.outcome,
        errorKind: o.errorKind,
        ...(o.mistake ? { mistake: o.mistake } : {}),
        toolLevel,
        methodId,
        hintsUsed: o.hints ?? 0,
        ms: Date.now() - startedAt.current,
      },
    })
  }

  const raw: ToolSay = mode === 'show' ? { text: walk.say, tone: walk.current?.tone } : say
  // On my own: no instructions until a miss. Feedback (good or bad) always shows.
  const sayNow: ToolSay = mode === 'alone' && !guide.missed && !raw.tone ? { text: ALONE_LINE } : raw

  return { mode, modeRef, setModeNow, guide, say, setSay, sayNow, solved, setSolved, decision, walk, later, finish, clear, emitDecision, emitStep, onEventRef }
}

/** A new piece pops in (a trade, a tie). With reduced motion it simply appears. */
export const popIn = (el: Element | null | undefined) => {
  if (!el || reducedMotion()) return
  gsap.fromTo(el, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)', transformOrigin: '50% 50%', clearProps: 'transform,opacity' })
}
