import { Fragment, useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { frLevelOf } from '../../packs/maths/fractions/items'
import { stripId, stripsScene } from '../../packs/maths/fractions/strips'
import { Stage } from '../numberSense/art'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { RectHit, WordsLine } from '../groups/art'
import { FracStack, StripRow } from './art'
import { fracPicture } from './fracPicture'

const W = 100
const X = 4
const SW = 92
const RH = 9
const GAP = 2.4
const TOP = 3

const rowLetter = (n: number) => (n === 2 ? 'h' : n === 4 ? 'q' : 'e')

/**
 * Fraction strips: a whole strip with strips for halves, quarters (and eighths in Grade 3) stacked below it, all lined up. The child
 * touches parts and sees that parts of different strips can be the same length: 2 quarters = 1 half, 4 eighths = 1 half.
 * The strips (picture), the fractions written stacked (symbol) and the words are on screen together.
 */
export const FractionStripsTool = ({ task = 'strips_quarters', grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? frLevelOf('fraction_strips', task as never)
  const scene = useMemo(() => stripsScene({ task, grade, seed: sd }), [task, grade, sd])
  const key = `fraction_strips|${scene.task}|${grade}|${sd}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `fraction_strips_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const eighths = scene.task === 'strips_eighths'
  const H = TOP * 2 + scene.rows.length * RH + (scene.rows.length - 1) * GAP
  const rowY = (row: number) => TOP + scene.rows.indexOf(row) * (RH + GAP)

  const touched = run.hist
  const shadedIn = (n: number) => touched.filter((id) => id.startsWith(rowLetter(n))).map((id) => Number(id.slice(1)))
  const ringIn = (n: number) => (target && target.startsWith(rowLetter(n)) ? Number(target.slice(1)) : null)

  // what lines up so far
  const h = scene.half
  const q = scene.quarter
  const quartersDone = !eighths && run.done > idOf('fs_quarters_in_half')
  const inQuarterDone = eighths && run.done > idOf('fs_eighths_in_quarter')
  const inHalfDone = eighths && run.done > idOf('fs_eighths_in_half')
  const lit: Record<number, number[]> = { 2: [], 4: [], 8: [] }
  if (quartersDone) {
    lit[2] = [h]
    lit[4] = [2 * h, 2 * h + 1]
  } else if (inHalfDone) {
    lit[2] = [h]
    lit[8] = [4 * h, 4 * h + 1, 4 * h + 2, 4 * h + 3]
  } else if (inQuarterDone) {
    lit[4] = [q]
    lit[8] = [2 * q, 2 * q + 1]
  }
  const equation: number[][] | null = quartersDone ? [[4, 4], [2]] : inHalfDone ? [[8, 8, 8, 8], [2]] : inQuarterDone ? [[8, 8], [4]] : null

  const words = equation
    ? quartersDone
      ? '2 quarters are as long as 1 half'
      : inHalfDone
        ? '4 eighths are as long as 1 half'
        : '2 eighths are as long as 1 quarter'
    : eighths
      ? 'One whole strip, and the same whole cut into halves, quarters and eighths'
      : 'One whole strip, and the same whole cut into halves and quarters'

  return (
    <div className="space-y-3">
      <ToolTitle title="Fraction strips" say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      <Stage
        w={W}
        h={H}
        label={eighths ? 'A whole strip with strips of halves, quarters and eighths under it' : 'A whole strip with strips of halves and quarters under it'}
        hits={scene.rows
          .filter((n) => n > 1)
          .flatMap((n) =>
            Array.from({ length: n }, (_, i) => (
              <RectHit
                key={stripId(n, i)}
                w={W}
                h={H}
                x={X + (i * SW) / n}
                y={rowY(n)}
                width={SW / n}
                height={RH}
                label={`${n === 2 ? 'Half' : n === 4 ? 'Quarter' : 'Eighth'} ${i + 1}`}
                onClick={() => run.onTap(stripId(n, i))}
                refCb={run.refFor(stripId(n, i))}
                disabled={!run.tapping}
              />
            ))
          )}
      >
        {scene.rows.map((n) =>
          n === 1 ? (
            <g key={n} aria-hidden>
              <rect x={X} y={rowY(1)} width={SW} height={RH} fill="#E7F9EE" stroke="#05BE55" strokeWidth={0.6} />
              <text x={X + SW / 2} y={rowY(1) + RH / 2 + 1.7} textAnchor="middle" fontSize={5} fontWeight={700} fill="#14111F" className="font-encode">
                1 whole
              </text>
            </g>
          ) : (
            <StripRow key={n} n={n} x={X} y={rowY(n)} w={SW} h={RH} shaded={shadedIn(n)} lit={lit[n]} ring={ringIn(n)} label />
          )
        )}
      </Stage>
      {equation && (
        <div className="flex flex-wrap items-center gap-2 font-encode text-2xl font-bold text-[var(--gradia-ink)]" aria-label="The fractions that are the same length">
          {equation[0].map((d, i) => (
            <Fragment key={i}>
              {i > 0 && <span>+</span>}
              <FracStack num={1} den={d} tone="purple" className="text-2xl" />
            </Fragment>
          ))}
          <span>=</span>
          <FracStack num={1} den={equation[1][0]} tone="purple" className="text-2xl" />
        </div>
      )}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} renderPicture={fracPicture} />
    </div>
  )
}
