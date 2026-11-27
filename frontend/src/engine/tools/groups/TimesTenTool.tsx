import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { gpLevelOf } from '../../packs/maths/groups/items'
import { bundleId, timesTenScene } from '../../packs/maths/groups/timesTen'
import { BundleArt } from '../placeValue/art'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { SumLine, WordsLine } from './art'

/**
 * Times ten with bundles of ten sticks: n bundles is n tens, which is n × 10. The child touches each bundle and counts
 * in tens (10, 20, 30), says how many tens, and then how many sticks. The bundle drawing is the one the place value
 * tools use, so a bundle here is the same ten as there. Grades 2 and 3 (to 10 × 10 = 100 in Grade 2, 9 × 10 = 90 in Grade 3).
 */
export const TimesTenTool = ({ n, grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? gpLevelOf('times_ten', 'ten_bundles')
  const scene = useMemo(() => timesTenScene({ task: 'ten_bundles', grade, level, seed: sd, n }), [grade, level, sd, n])
  const key = `times_ten|${scene.task}|${grade}|${sd}|${scene.n}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `times_ten_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const tensDone = run.done > idOf('tens_how_many')
  const timesDone = run.done > idOf('tens_times')
  const { n: bundles, total } = scene
  const counted = Array.from({ length: bundles }, (_, i) => run.labels[bundleId(i)]).filter((v) => v !== undefined).length

  return (
    <div className="space-y-3">
      <ToolTitle title={`${bundles} bundles of ten`} say={run.S.sayNow} />
      <WordsLine>{`${bundles} bundles = ${tensDone ? bundles : '?'} tens${counted > 0 ? `, ${counted * 10} sticks so far` : ''}`}.</WordsLine>
      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-4" role="group" aria-label={`${bundles} bundles of ten sticks`}>
        {Array.from({ length: bundles }, (_, i) => {
          const id = bundleId(i)
          const label = run.labels[id]
          const lit = label !== undefined
          return (
            <button
              key={id}
              type="button"
              ref={run.refFor(id)}
              aria-label={`Bundle ${i + 1}`}
              aria-disabled={!run.tapping}
              onClick={() => run.onTap(id)}
              className={`relative flex h-20 w-20 items-center justify-center rounded-2xl border-2 p-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gradia-yellow/60 ${lit ? 'border-gradia-yellow bg-amber-50' : 'border-slate-200 bg-white'} ${target === id ? 'ring-4 ring-gradia-yellow' : ''}`}
            >
              <BundleArt className="h-full w-full" />
              {lit && (
                <span className="absolute -right-2 -top-2 rounded-full border-2 border-white bg-gradia-deep px-2 py-0.5 font-heading text-sm font-bold text-white">{label}</span>
              )}
            </button>
          )
        })}
      </div>
      <SumLine>{`${bundles} × 10 = ${timesDone ? total : '?'}`}</SumLine>
      {timesDone && total < 100 && (
        <div className="flex gap-2" aria-label={`${total} is ${bundles} tens and 0 ones`}>
          {[
            { head: 'Tens', value: bundles },
            { head: 'Ones', value: 0 },
          ].map((c) => (
            <div key={c.head} className="min-w-16 rounded-xl border-2 border-gradia-deep bg-white px-3 py-1 text-center">
              <div className="font-body text-xs font-bold text-gradia-deep">{c.head}</div>
              <div className="font-heading text-2xl font-bold text-gradia-ink">{c.value}</div>
            </div>
          ))}
        </div>
      )}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
