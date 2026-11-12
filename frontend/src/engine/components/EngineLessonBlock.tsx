import { useMemo, useRef, useState } from 'react'
import { EngineTool } from './EngineTool'
import { api } from '@/lib/api'
import type { StepResult } from '../core/types'
import { groupEngineItems, type EngineLessonItem, type EngineLessonPlan } from '../lessonPlan'

type Step = { item: EngineLessonItem; kind: 'watch' | 'turn' | 'solo' }

/**
 * Plays a lesson's engine items in order: for each outcome, watch the worked
 * example (I do), take turns with help (we do), then do the last one alone (you do: no hints
 * until a miss). A lesson item saved with mode "alone" is played alone too. Calls onDone when every step is done.
 */
export const EngineLessonBlock = ({ plan, onDone, grade, lessonId }: { plan: EngineLessonPlan; onDone?: () => void; grade?: number; lessonId?: string }) => {
  const steps = useMemo<Step[]>(() => {
    const out: Step[] = []
    for (const g of groupEngineItems(plan)) {
      if (g.show) out.push({ item: g.show, kind: 'watch' })
      g.tries.forEach((t, k) => out.push({ item: t, kind: t.mode === 'alone' || (g.tries.length >= 2 && k === g.tries.length - 1) ? 'solo' : 'turn' }))
    }
    return out
  }, [plan])
  const [index, setIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const results = useRef<StepResult[]>([])
  const mistakes = useRef(0)
  const sent = useRef<Set<string>>(new Set())

  const sendEvidence = (item: EngineLessonItem) => {
    const rs = results.current
    const missed = mistakes.current
    results.current = []
    mistakes.current = 0
    if (!lessonId || sent.current.has(item.id)) return
    sent.current.add(item.id)
    const last = rs[rs.length - 1]
    api.learner
      .submitEngineEvidence(lessonId, {
        itemId: item.id,
        correct: rs.length > 0 ? rs.every((r) => r.outcome === 'correct') : missed === 0,
        hintsUsed: rs.reduce((n, r) => n + (r.hintsUsed || 0), 0),
        errorKind: rs.find((r) => r.errorKind)?.errorKind ?? null,
        toolLevel: last?.toolLevel ?? null,
        methodId: last?.methodId ?? null,
        ms: rs.length > 0 ? rs.reduce((n, r) => n + (r.ms || 0), 0) : null,
      })
      .catch((err) => console.warn('Could not save engine step result:', err))
  }

  if (steps.length === 0) return null
  const step = steps[Math.min(index, steps.length - 1)]
  const isLast = index >= steps.length - 1
  const story = step.item.story || steps.find((s) => s.item.outcomeIndex === step.item.outcomeIndex && s.item.story)?.item.story

  const next = () => {
    setFinished(false)
    if (isLast) onDone?.()
    else setIndex((i) => i + 1)
  }

  return (
    <div className="space-y-4" data-engine-step={step.kind}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-bold text-violet-800">
          {step.kind === 'watch' ? 'Watch me' : step.kind === 'solo' ? 'On your own' : 'Your turn'} · {index + 1} of {steps.length}
        </span>
      </div>
      {story ? <p className="text-lg font-semibold text-slate-800">{story}</p> : null}
      <EngineTool
        key={step.item.id}
        item={step.item}
        modes={step.kind === 'watch' ? ['show'] : step.kind === 'solo' ? ['alone'] : ['try']}
        autoStart
        grade={grade}
        onEvent={(e) => {
          if (step.kind !== 'watch') {
            if (e.type === 'step_result') results.current.push(e.result)
            else if (e.type === 'mistake') mistakes.current += 1
            else if (e.type === 'finished') sendEvidence(step.item)
          }
          if (e.type === 'finished') setFinished(true)
        }}
      />
      {finished ? (
        <button
          type="button"
          onClick={next}
          className="min-h-12 rounded-full bg-emerald-600 px-6 text-lg font-bold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          {isLast ? 'Done' : step.kind === 'watch' ? 'Now you try' : 'Next one'}
        </button>
      ) : null}
    </div>
  )
}
