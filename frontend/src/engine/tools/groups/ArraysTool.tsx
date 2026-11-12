import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { arrayScene, rowId } from '../../packs/maths/groups/arrays'
import { gpLevelOf } from '../../packs/maths/groups/items'
import { Badge, Stage, SUN } from '../numberSense/art'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { Glide, RectHit, SumLine, WordsLine } from './art'

const W = 100
const H = 64
const CX = 50
const CY = 32

/**
 * Arrays: things in rows and columns.
 *   Read an array: "3 rows of 5". The child says how many rows and how many in each row, touches each row to count on
 *   (5, 10, 15) and finds the total: 3 × 5 = 15.
 *   Turn the array: the whole array turns a quarter turn (each thing glides to its new place) and it is 5 rows of 3.
 *   The total is the same, so 3 × 5 = 5 × 3.
 * Words, picture and symbols (× and =) are on screen together. Grades 2 and 3.
 */
export const ArraysTool = ({ task = 'array_read', n, b, grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? gpLevelOf('arrays', task as never)
  const scene = useMemo(() => arrayScene({ task, grade, level, seed: sd, n, b }), [task, grade, level, sd, n, b])
  const key = `arrays|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `arrays_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const { n: rows, b: cols, total } = scene
  const turnTask = scene.task === 'array_turn'
  // turned from the moment the turn step starts, and it stays turned when the run ends (until the child starts again)
  const turnIdx = idOf('ar_turn')
  const turned = turnTask && turnIdx >= 0 && (run.idx >= turnIdx || run.done > turnIdx)
  const factDone = turnTask && run.done > idOf('array_turned_fact')
  const allDone = run.done >= scene.steps.length
  const totalDone = !turnTask && run.done > idOf('array_total')

  const cell = Math.min(14, 56 / Math.max(rows, cols))
  const size = cell * 0.86
  const left = CX - (cols * cell) / 2
  const top = CY - (rows * cell) / 2
  const posA = (r: number, c: number) => ({ x: left + (c + 0.5) * cell, y: top + (r + 0.5) * cell })
  // turned a quarter turn (clockwise): the thing in row r, column c goes to row c, column rows - 1 - r
  const posB = (r: number, c: number) => ({ x: CX - (rows * cell) / 2 + (rows - 1 - r + 0.5) * cell, y: CY - (cols * cell) / 2 + (c + 0.5) * cell })

  const title = turnTask ? (turned ? `${cols} rows of ${rows}` : `${rows} rows of ${cols}`) : `${rows} rows of ${cols}`
  const sum = turnTask
    ? allDone
      ? `${rows} × ${cols} = ${cols} × ${rows} = ${total}`
      : turned
        ? `${cols} × ${rows} = ${factDone ? total : '?'}`
        : `${rows} × ${cols} = ${total}`
    : `${rows} × ${cols} = ${totalDone ? total : '?'}`
  const words = turnTask ? (turned ? `${cols} rows, ${rows} in each row` : `${rows} rows, ${cols} in each row`) : `${rows} rows, ${cols} in each row`

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      <Stage
        w={W}
        h={H}
        label={`${rows} rows of ${cols} ${scene.thing.many}`}
        hits={
          !turnTask &&
          Array.from({ length: rows }, (_, r) => (
            <RectHit key={rowId(r)} w={W} h={H} x={left} y={top + r * cell} width={cols * cell} height={cell} label={`Row ${r + 1}`} onClick={() => run.onTap(rowId(r))} refCb={run.refFor(rowId(r))} disabled={!run.tapping} />
          ))
        }
      >
        {!turnTask &&
          Array.from({ length: rows }, (_, r) => {
            const lit = run.labels[rowId(r)] !== undefined
            return (
              <g key={rowId(r)}>
                <rect x={left} y={top + r * cell} width={cols * cell} height={cell} rx={1.5} fill={lit ? '#FFF3D6' : '#fff'} stroke={target === rowId(r) ? SUN : '#CBD5E1'} strokeWidth={target === rowId(r) ? 1.2 : 0.4} strokeDasharray={target === rowId(r) ? '2.4 1.6' : undefined} />
                {lit && <Badge x={left + cols * cell + 5} y={top + (r + 0.5) * cell} text={run.labels[rowId(r)]} tone={r === rows - 1 ? 'sun' : 'purple'} />}
              </g>
            )
          })}
        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => {
            const a = posA(r, c)
            const t = posB(r, c)
            return <Glide key={`${r}-${c}`} id={scene.thing.id} x={a.x} y={a.y} size={size} dx={t.x - a.x} dy={t.y - a.y} moved={turned} />
          })
        )}
      </Stage>
      <SumLine>{sum}</SumLine>
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
