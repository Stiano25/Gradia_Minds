import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { familyScene } from '../../packs/maths/groups/factFamily'
import { gpLevelOf } from '../../packs/maths/groups/items'
import { GROUP_COLOURS, Stage, ThingAt } from '../numberSense/art'
import { useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { WordsLine, groupLayout } from './art'

const W = 100
const H = 64
const CX = 50
const CY = 32

const FACT_STEPS = ['fam_times', 'fam_turned', 'fam_share', 'fam_group']

/**
 * Multiplication and division link: one picture (an array, or equal groups) gives four facts, and the picture stays the same.
 *   3 × 4 = 12, 4 × 3 = 12, 12 ÷ 3 = 4, 12 ÷ 4 = 3.
 * Each fact has its words beside it (3 groups of 4, 12 shared among 3 groups, 12 put in groups of 4). Grades 2 and 3.
 */
export const FactFamilyTool = ({ task = 'family_array', n, b, grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? gpLevelOf('fact_family', task as never)
  const scene = useMemo(() => familyScene({ task, grade, level, seed: sd, n, b }), [task, grade, level, sd, n, b])
  const key = `fact_family|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `fact_family_${scene.task}`, modes, autoStart, onEvent })
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const { n: rows, b: cols, total, thing } = scene
  const array = scene.task === 'family_array'
  const L = useMemo(() => groupLayout(rows, cols), [rows, cols])

  const cell = Math.min(14, 56 / Math.max(rows, cols))
  const size = cell * 0.86
  const left = CX - (cols * cell) / 2
  const top = CY - (rows * cell) / 2

  const doneCount = FACT_STEPS.filter((id) => run.done > idOf(id)).length
  const title = array ? `${rows} rows of ${cols}` : `${rows} groups of ${cols}`
  const words = doneCount === 4 ? 'Three numbers, four facts' : `${total} ${thing.many} altogether`

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      {array ? (
        <Stage w={W} h={H} label={`${rows} rows of ${cols} ${thing.many}`}>
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => <ThingAt key={`${r}-${c}`} id={thing.id} x={left + (c + 0.5) * cell} y={top + (r + 0.5) * cell} size={size} />)
          )}
        </Stage>
      ) : (
        <Stage w={L.w} h={L.h} label={`${rows} groups of ${cols} ${thing.many}`}>
          {L.centres.map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={L.r} fill="#fff" stroke={GROUP_COLOURS[i % GROUP_COLOURS.length]} strokeWidth={1.2} />
          ))}
          {L.centres.flatMap((_, g) =>
            Array.from({ length: cols }, (_, k) => {
              const p = L.slot(g, k)
              return <ThingAt key={`${g}-${k}`} id={thing.id} x={p.x} y={p.y} size={L.size} />
            })
          )}
        </Stage>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="The fact family">
        {scene.facts.map((f, i) => {
          const done = run.done > idOf(FACT_STEPS[i])
          const asking = run.idx === idOf(FACT_STEPS[i]) && !done
          return (
            <div key={f.id} className={`rounded-2xl border-2 bg-white px-3 py-2 ${asking ? 'border-[var(--gradia-yellow)]' : done ? 'border-[var(--gradia-green)]' : 'border-slate-200'}`}>
              <p className="font-encode text-2xl font-bold text-[var(--gradia-ink)]">{done ? f.text : f.hidden}</p>
              <p className="font-lexend text-base font-bold text-[var(--gradia-ink)]">{f.words}</p>
            </div>
          )
        })}
      </div>
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
