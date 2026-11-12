import { useCallback, useEffect, useRef, useState } from 'react'
import { isChildTurn, type OfferedMode } from '../../core/modes'
import { usePulse } from '../../core/guide'
import { MAX_DECISION_MISSES, joinSentences, showSentence } from '../../core/decision'
import type { WalkStep } from '../../core/useWalkthrough'
import type { Representation } from '../../core/types'
import type { NsStep } from '../../packs/maths/numberSense/shared'
import { usePvSession } from '../placeValue/session'
import type { ToolEvent } from '../events'

/**
 * Plays a list of number sense steps (packs/maths/numberSense/shared.ts) in the three modes, so every number sense
 * tool teaches the same way:
 *   Show me (I do):  each step is said and played; a question is shown with the right answer lit, then its reason and rule.
 *   Let me try (we do): a question is asked (a wrong pick says why and the rule, then asks again; after two misses the tool
 *                    picks, with the reason). A tap step points at the next thing (pulse). Words come with every step.
 *   On my own (you do): the same, but nothing is said or pointed out until a miss.
 * The steps flow on by themselves: there is no Next or Pause, only "Watch again" at the end of Show me.
 */
export const useNsRun = ({
  steps,
  itemKey,
  seed,
  representation,
  toolLevel,
  methodId,
  modes,
  autoStart,
  onEvent,
  onMiss,
}: {
  steps: NsStep[]
  itemKey: string
  seed: number
  representation: Representation
  toolLevel: number
  methodId: string
  modes: OfferedMode[]
  autoStart: boolean
  onEvent?: (e: ToolEvent) => void
  /** A wrong answer or tap on this step (a tool may react: quick looks flash the dots again). */
  onMiss?: (step: NsStep) => void
}) => {
  const S = usePvSession({ itemKey, seed, representation, toolLevel, methodId, onEvent })
  const { mode, guide, decision, walk, later } = S
  const stepsRef = useRef(steps)
  stepsRef.current = steps
  const missRef = useRef(onMiss)
  missRef.current = onMiss
  const [idx, setIdx] = useState(-1)
  const [done, setDone] = useState(0)
  const [hist, setHist] = useState<string[]>([])
  const [labels, setLabels] = useState<Record<string, string>>({})
  const [showTarget, setShowTarget] = useState<string | null>(null)
  const idxRef = useRef(-1)
  const doneRef = useRef(0)
  const histRef = useRef<string[]>([])
  const missesRef = useRef(0)
  const startedAt = useRef(Date.now())
  const refs = useRef<Record<string, HTMLElement | null>>({})
  const clearAll = S.clear

  const reset = useCallback(() => {
    clearAll()
    idxRef.current = -1
    doneRef.current = 0
    histRef.current = []
    missesRef.current = 0
    setIdx(-1)
    setDone(0)
    setHist([])
    setLabels({})
    setShowTarget(null)
  }, [clearAll])

  const addLabels = (list: { id: string; label: string }[]) => setLabels((l) => ({ ...l, ...Object.fromEntries(list.map((m) => [m.id, m.label])) }))

  const accept = (st: NsStep, id: string) => {
    const label = st.label?.(id, histRef.current)
    histRef.current = [...histRef.current, id]
    setHist(histRef.current)
    if (label !== undefined) setLabels((l) => ({ ...l, [id]: label }))
  }

  const complete = (i: number, m: OfferedMode) => {
    const st = stepsRef.current[i]
    doneRef.current = i + 1
    setDone(i + 1)
    if (st.marks) addLabels(st.marks)
    if (st.after) S.setSay({ text: st.after, tone: 'good' })
    later(() => begin(i + 1, m), st.after ? Math.max(1100, st.after.length * 38) : 250)
  }

  const begin = (i: number, m: OfferedMode) => {
    const st = stepsRef.current[i]
    if (!st) {
      S.onEventRef.current?.({ type: 'step_done', step: 0, helped: false })
      S.finish(m)
      return
    }
    idxRef.current = i
    setIdx(i)
    missesRef.current = 0
    startedAt.current = Date.now()
    guide.clear()
    S.setSay({ text: st.say })
    if (st.kind === 'watch') {
      later(() => complete(i, m), st.ms ?? 2000)
      return
    }
    if (st.kind === 'choose' && st.decision) {
      const point = st.decision
      decision.open(point, {
        onPick: (pick, _id, ms) => {
          S.emitDecision(point, pick.outcome, pick.state.wrong.length, ms)
          S.setSay({ text: pick.say, tone: pick.outcome === 'wrong' ? 'bad' : 'good' })
          if (pick.outcome !== 'correct') {
            guide.miss()
            missRef.current?.(st)
          }
        },
        onSettled: () => {
          decision.close()
          complete(i, m)
        },
      })
    }
  }

  /** The child tapped a thing in the picture (try and alone). */
  const onTap = (id: string) => {
    const m = S.modeRef.current
    if (m !== 'try' && m !== 'alone') return
    const i = idxRef.current
    const st = stepsRef.current[i]
    if (!st || st.kind !== 'tap' || !st.point || doneRef.current > i) return
    const reason = st.check ? st.check(id, histRef.current) : id === st.target?.(histRef.current) ? null : 'Not that one.'
    const ms = Date.now() - startedAt.current
    if (reason === null) {
      S.emitDecision(st.point, missesRef.current > 0 ? 'helped' : 'correct', missesRef.current, ms)
      guide.clear()
      accept(st, id)
      complete(i, m)
      return
    }
    guide.miss()
    missesRef.current += 1
    missRef.current?.(st)
    S.setSay({ text: joinSentences(reason, st.point.rule), tone: 'bad' })
    if (missesRef.current >= MAX_DECISION_MISSES) {
      S.emitDecision(st.point, 'helped', missesRef.current, ms)
      accept(st, st.target ? st.target(histRef.current) : id)
      complete(i, m)
    } else S.emitDecision(st.point, 'wrong', missesRef.current, ms)
  }

  const showList = (): WalkStep[] =>
    stepsRef.current.map((st, i) => ({
      say: st.showSay ?? (st.kind === 'choose' && st.decision ? showSentence(st.decision) : st.say),
      pause: st.kind === 'tap' ? 350 : 1100,
      run: (finish) => {
        idxRef.current = i
        setIdx(i)
        const markMs = st.marks?.length ? 500 + st.marks.length * 600 + 400 : 0
        st.marks?.forEach((mk, k) => later(() => addLabels([mk]), 500 + k * 600))
        const end = () => {
          doneRef.current = i + 1
          setDone(i + 1)
          finish()
        }
        if (st.kind === 'watch') {
          later(end, Math.max(st.ms ?? 2200, markMs))
          return
        }
        if (st.kind === 'choose' && st.decision) {
          decision.present(st.decision)
          later(() => {
            decision.close()
            end()
          }, Math.max(3000, showSentence(st.decision).length * 55, markMs))
          return
        }
        const t = st.target ? st.target(histRef.current) : ''
        setShowTarget(t)
        later(() => {
          setShowTarget(null)
          accept(st, t)
          end()
        }, Math.max(900, markMs))
      },
    }))

  // the item a run was started for: when the item changes, nothing from the old run shows (caption, question card)
  const startedFor = useRef(itemKey)

  const startShow = () => {
    startedFor.current = itemKey
    reset()
    S.setModeNow('show')
    walk.start(showList())
  }

  const startChild = (as: 'try' | 'alone') => {
    startedFor.current = itemKey
    reset()
    S.setModeNow(as)
    begin(0, as)
  }

  useEffect(() => {
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey])

  useEffect(() => () => reset(), [reset])

  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') startChild('try')
    else if (modes.length === 1 && modes[0] === 'alone') startChild('alone')
    else if (modes.length === 1 && modes[0] === 'show') startShow()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, itemKey])

  // pointing out the next thing to touch: always in Show me and Let me try, and in On my own after a miss
  const cur = idx >= 0 ? stepsRef.current[idx] : undefined
  const tapOpen = !!cur && cur.kind === 'tap' && done <= idx && !S.solved
  const childTarget = tapOpen && isChildTurn(mode) && guide.on && cur?.target ? cur.target(hist) : null
  const target = mode === 'show' ? showTarget : childTarget
  usePulse(() => (target ? refs.current[`hit-${target}`] : null), !!target, `${target}-${idx}`)

  const refFor = (id: string) => (el: HTMLElement | null) => {
    refs.current[`hit-${id}`] = el
  }
  /** Can a tap do something right now? (a tap step is open and the child is acting) */
  const tapping = isChildTurn(mode) && tapOpen

  const stale = startedFor.current !== itemKey || mode === 'idle'
  const shown = stale ? { ...S, sayNow: { text: '' }, decision: { ...S.decision, active: null } } : S

  return { S: shown, mode, idx, done, hist, labels, showTarget, cur, tapping, startShow, startChild, onTap, refFor, reset }
}

export type NsRun = ReturnType<typeof useNsRun>
