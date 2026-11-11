import { toolButtonMain, toolButtonQuiet } from './events'
import type { Walkthrough } from './useWalkthrough'

/**
 * The steps of a "Show me" walkthrough, revealed one by one like a teacher
 * writing on the board, plus Pause / Next step / Watch again.
 */
export const ShowSteps = ({ walk, onReplay }: { walk: Walkthrough; onReplay: () => void }) => {
  if (!walk.active) return null
  const shown = walk.steps.slice(0, walk.index + 1)
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="font-brand text-sm font-bold text-brand-purple">
          Step {walk.index + 1} of {walk.steps.length}
        </span>
        <div className="flex gap-1.5" aria-hidden>
          {walk.steps.map((_, i) => (
            <span
              key={i}
              className={`h-2 w-6 rounded-full ${i < walk.index || (i === walk.index && walk.stepDone) ? 'bg-brand-purple' : i === walk.index ? 'bg-brand-sun' : 'bg-slate-200'}`}
            />
          ))}
        </div>
      </div>
      <ol className="space-y-1.5">
        {shown.map((s, i) => (
          <li key={i} className="flex items-start gap-2 font-brand-body">
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                i === walk.index ? 'bg-brand-purple text-white' : 'bg-brand-purple-soft text-brand-purple'
              }`}
            >
              {i + 1}
            </span>
            <span className={i === walk.index ? 'font-bold text-brand-ink' : 'text-slate-500'}>{s.say}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        {walk.finished ? (
          <button type="button" onClick={onReplay} className={toolButtonQuiet}>
            Watch again
          </button>
        ) : (
          <>
            <button type="button" onClick={walk.playing ? walk.pause : walk.play} className={toolButtonQuiet}>
              {walk.playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={walk.next} disabled={!walk.stepDone} className={`${toolButtonMain} disabled:opacity-40`}>
              Next step
            </button>
          </>
        )}
      </div>
    </div>
  )
}
