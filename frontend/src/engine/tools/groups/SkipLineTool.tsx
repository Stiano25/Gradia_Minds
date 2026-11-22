import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { gpLevelOf } from '../../packs/maths/groups/items'
import { repeatedSum } from '../../packs/maths/groups/shared'
import { skipScene } from '../../packs/maths/groups/skipLine'
import { INK, PURPLE, Stage, SUN } from '../numberSense/art'
import { useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { SumLine, WordsLine } from './art'

const W = 134
const H = 52
const X0 = 10
const X1 = 124
const Y = 36

/**
 * Skip counting and repeated addition on a simple number line this tool draws itself (it only has the landings of the
 * hops, evenly spaced, each one labelled when we land). Hops are the size of a group.
 *   Skip count: hops of 2, 5 or 10 (and more from Grade 2). The counts are said as text: 4, 8, 12.
 *   Hops and times (Grades 2 and 3): the same hops become 4 + 4 + 4 = 12, then 3 × 4 = 12.
 * Grade 1 only counts (no times sign).
 */
export const SkipLineTool = ({ task = 'skip_count', n, b, grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? gpLevelOf('skip_line', task as never)
  const scene = useMemo(() => skipScene({ task, grade, level, seed: sd, n, b }), [task, grade, level, sd, n, b])
  const key = `skip_line|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `skip_line_${scene.task}`, modes, autoStart, onEvent })
  const { n: hops, b: step, total } = scene
  const times = scene.task === 'skip_times'
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const hopSteps = scene.steps.map((s, i) => ({ i, hop: s.meta?.hop as number | undefined })).filter((h) => h.hop !== undefined) as { i: number; hop: number }[]
  const started = run.idx >= 0
  const shown = started ? hopSteps.filter((h) => run.idx >= h.i).length : 0
  // Show me says the landing as soon as a hop starts, so the title and the line count it then; the child's modes wait for the answer
  const landed = started ? hopSteps.filter((h) => (run.mode === 'show' ? run.idx >= h.i : run.done > h.i)).length : 0
  const pos = (v: number) => X0 + (v / total) * (X1 - X0)
  const counts = Array.from({ length: landed }, (_, i) => (i + 1) * step)
  const factAt = idOf('skip_times_fact')
  const factShown = times && started && run.idx >= factAt
  const factDone = times && run.done > factAt

  const title = times ? `${hops} hops of ${step}` : counts.length ? counts.join(', ') : `Count by ${step}s`
  const sumNow = times && landed > 0 ? `${repeatedSum(landed, step)} = ${landed * step}` : ''

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <WordsLine>{times ? `${hops} hops, ${step} in each hop` : `Hops of ${step}. We count by ${step}s`}.</WordsLine>
      <Stage w={W} h={H} label={`A number line with ${shown} hops of ${step}`}>
        <line x1={X0 - 4} y1={Y} x2={X1 + 4} y2={Y} stroke={INK} strokeWidth={0.8} />
        <g>
          <line x1={pos(0)} y1={Y - 2} x2={pos(0)} y2={Y + 2} stroke={INK} strokeWidth={0.8} />
          <text x={pos(0)} y={Y + 8} textAnchor="middle" fontSize={5} fontWeight={700} fill={INK} className="font-encode">
            0
          </text>
        </g>
        {Array.from({ length: shown }, (_, k) => {
          const from = pos(k * step)
          const to = pos((k + 1) * step)
          const done = k < landed
          const mid = (from + to) / 2
          return (
            <g key={k}>
              <path d={`M ${from} ${Y} Q ${mid} ${Y - 22} ${to} ${Y}`} fill="none" stroke={PURPLE} strokeWidth={1.1} />
              <path d={`M ${to} ${Y} l -1.7 -2.4 l 3.4 0 z`} fill={PURPLE} aria-hidden />
              <text x={mid} y={Y - 12.5} textAnchor="middle" fontSize={4.4} fontWeight={700} fill={PURPLE} className="font-encode">
                +{step}
              </text>
              <line x1={to} y1={Y - 2} x2={to} y2={Y + 2} stroke={INK} strokeWidth={0.8} />
              <text x={to} y={Y + 8} textAnchor="middle" fontSize={5} fontWeight={700} fill={done ? INK : SUN} className="font-encode">
                {done ? (k + 1) * step : '?'}
              </text>
            </g>
          )
        })}
        <circle cx={pos(landed * step)} cy={Y} r={2.2} fill={SUN} stroke={INK} strokeWidth={0.6} aria-hidden />
      </Stage>
      {counts.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="The counts so far">
          {counts.map((c) => (
            <span key={c} className="rounded-full border-2 border-[var(--gradia-green)] bg-white px-3 py-1 font-encode text-base font-bold text-[var(--gradia-ink)]">
              {c}
            </span>
          ))}
        </div>
      )}
      {times && (
        <div className="space-y-1">
          {sumNow && <SumLine>{sumNow}</SumLine>}
          {factShown && <SumLine>{`${hops} × ${step} = ${factDone ? total : '?'}`}</SumLine>}
        </div>
      )}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
