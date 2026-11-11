import { useMemo, useState } from 'react'
import { NumberLineTool } from '../tools/NumberLineTool'
import { groupEngineItems, type EngineLessonItem, type EngineLessonPlan } from '../lessonPlan'

type Step = { item: EngineLessonItem; kind: 'watch' | 'turn' }

/**
 * Plays a lesson's engine items in order: for each outcome, watch the worked
 * example (I do), then take turns (we do). Calls onDone when every step is done.
 */
export const EngineLessonBlock = ({ plan, onDone }: { plan: EngineLessonPlan; onDone?: () => void }) => {
  const steps = useMemo<Step[]>(() => {
    const out: Step[] = []
    for (const g of groupEngineItems(plan)) {
      if (g.show) out.push({ item: g.show, kind: 'watch' })
      for (const t of g.tries) out.push({ item: t, kind: 'turn' })
    }
    return out
  }, [plan])
  const [index, setIndex] = useState(0)
  const [finished, setFinished] = useState(false)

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
          {step.kind === 'watch' ? 'Watch me' : 'Your turn'} · {index + 1} of {steps.length}
        </span>
      </div>
      {story ? <p className="text-lg font-semibold text-slate-800">{story}</p> : null}
      <NumberLineTool
        key={step.item.id}
        thingId={step.item.thing}
        numbers={step.item.numbers}
        modes={step.kind === 'watch' ? ['show'] : ['try']}
        allowNew={false}
        autoStart
        onEvent={(e) => {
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
