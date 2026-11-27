import { useState } from 'react'
import { groupEngineItems, type EngineLessonPlan } from '../lessonPlan'
import { EngineTool, itemSum } from './EngineTool'
import { getMethod } from '../methods'
import { thingName } from '../things/catalog'

/** Admin review: what the engine will teach in this lesson, playable, plus outcomes left to AI questions. */
export const EngineReviewPanel = ({ plan }: { plan: EngineLessonPlan }) => {
  const groups = groupEngineItems(plan)
  const [open, setOpen] = useState<number | null>(groups.length ? 0 : null)

  return (
    <div className="space-y-3 rounded-[16px] border-2 border-gradia-mint-dark bg-gradia-mint p-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
      <p className="text-xs font-bold uppercase tracking-wide text-gradia-deep">Teaching engine</p>
      {groups.length === 0 ? (
        <p className="text-sm text-slate-700">The engine had no method for this lesson's outcomes. It uses AI questions only.</p>
      ) : (
        groups.map((g, i) => (
          <div key={i} className="rounded-xl border border-gradia-mint-dark bg-white p-3 space-y-2">
            <button
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-start justify-between gap-2 text-left"
              aria-expanded={open === i}
            >
              <span className="text-sm font-semibold text-slate-900">{g.outcome}</span>
              <span className="shrink-0 text-xs font-bold text-gradia-deep">{open === i ? 'Hide' : 'Play'}</span>
            </button>
            <p className="text-xs text-slate-600">
              {g.show ? `Watch me: ${itemSum(g.show)}` : ''}
              {g.tries.length ? ` · Your turn: ${g.tries.map((t) => itemSum(t)).join(', ')}` : ''}
              {g.show ? ` · ${thingName(g.show.thing, 2)} · ${g.show.storyType ? 'Word problem' : g.show.task ? 'Place value' : getMethod(g.show.method).label}` : ''}
            </p>
            {g.show?.story ? <p className="text-sm italic text-slate-700">“{g.show.story}”</p> : null}
            {open === i && g.show ? (
              <EngineTool item={g.show} allowNew={false} />
            ) : null}
          </div>
        ))
      )}
      {plan.failed && <p className="text-xs font-bold text-red-700">Engine planning failed. This lesson uses the old way for every outcome.</p>}
      {!plan.failed && (plan.coverage?.oldWayOutcomes?.length ?? plan.notEngine.length) > 0 && (
        <div className="text-xs text-slate-600">
          <p className="font-bold">Not taught by the engine (uses the old way):</p>
          <ul className="list-disc pl-5">
            {(plan.coverage?.oldWayOutcomes?.length
              ? plan.coverage.oldWayOutcomes
              : plan.notEngine.map((o) => ({ ...o, reason: '' }))
            ).map((o) => (
              <li key={o.outcomeIndex}>
                {o.outcome}
                {o.reason ? ` (${o.reason})` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
