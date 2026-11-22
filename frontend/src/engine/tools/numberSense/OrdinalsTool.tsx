import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { ladderLevelOf } from '../../packs/maths/numberSense/items'
import { ordinalBoth, ordinalNumeral, ordinalScene, ordinalWord } from '../../packs/maths/numberSense/ordinals'
import { FlagAt, Hit, INK, PURPLE, Stage, ThingAt } from './art'
import { Glow, Ring, nextTarget, useSeed } from './parts'
import { NsFooter, ToolTitle, type NsToolProps } from './Shell'
import { useNsRun } from './useNsRun'

/**
 * Ordinal positions in a line (a queue or a race): first, second, third ... with the numerals 1st, 2nd, 3rd. The flag
 * marks the front, and the front is where counting starts, whichever way the line faces. Long lines (11 to 20) wrap onto
 * a second row and keep going the same way.
 * Who is 3rd?: touch the one. What position is the goat?: pick the position (the numeral comes with its word).
 */
export const OrdinalsTool = ({ task = 'ordinal_who', n, b, flip, grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? ladderLevelOf('ordinals', task as never)
  const scene = useMemo(() => ordinalScene({ task, grade, level, seed: sd, n, b, flip }), [task, grade, level, sd, n, b, flip])
  const key = `ordinals|${scene.task}|${grade}|${sd}|${scene.n}|${scene.k}|${scene.facing}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `ordinals_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const who = scene.task === 'ordinal_who'
  const me = scene.racers[scene.k - 1]
  const perRow = scene.n > 10 ? Math.ceil(scene.n / 2) : scene.n
  const rows = Math.ceil(scene.n / perRow)
  const sp = 88 / perRow
  const size = Math.min(11, sp * 0.82)
  const W = 100
  const H = rows * 26 + 24
  const pos = (i: number) => {
    const col = i % perRow
    const x = scene.facing === 'left' ? 6 + sp / 2 + col * sp : 94 - sp / 2 - col * sp
    return { x, y: 28 + Math.floor(i / perRow) * 26 }
  }
  const answered = run.done >= 2
  const title = who ? (answered ? `${ordinalBoth(scene.k)}: the ${me.name}` : `Who is ${ordinalBoth(scene.k)}?`) : answered ? `The ${me.name} is ${ordinalBoth(scene.k)}` : `What position is the ${me.name}?`
  const frontX = scene.facing === 'left' ? 4 : 96

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <Stage
        w={W}
        h={H}
        label={`A line of ${scene.n}, facing ${scene.facing}`}
        hits={who && scene.racers.map((r, i) => <Hit key={r.id} w={W} h={H} x={pos(i).x} y={pos(i).y} size={Math.max(size * 1.25, 7)} label={`${r.name}, place ${i + 1} in the picture`} onClick={() => run.onTap(r.id)} refCb={run.refFor(r.id)} disabled={!run.tapping} />)}
      >
        <FlagAt x={frontX} y={34} facing={scene.facing} />
        <text x={frontX} y={13} textAnchor={scene.facing === 'left' ? 'start' : 'end'} fontSize={4.6} fontWeight={700} fill={INK} className="font-encode">
          Front
        </text>
        {scene.racers.map((r, i) => {
          const { x, y } = pos(i)
          const label = scene.labels ? ordinalNumeral(i + 1) : run.labels[r.id]
          const lit = (!who && r.id === scene.target) || (who && answered && r.id === me.id)
          return (
            <g key={r.id}>
              {lit && <Glow x={x} y={y} r={size * 0.7} />}
              <ThingAt id={r.thing} x={x} y={y} size={size} />
              {label && (
                <text x={x} y={y + size / 2 + 4.6} textAnchor="middle" fontSize={Math.min(4, sp * 0.4)} fontWeight={700} fill={PURPLE} className="font-encode">
                  {label}
                </text>
              )}
              {target === r.id && <Ring x={x} y={y} r={size * 0.72} />}
            </g>
          )
        })}
      </Stage>
      {answered && (
        <p className="font-lexend text-lg font-bold text-[var(--gradia-ink)]">
          {ordinalNumeral(scene.k)} is {ordinalWord(scene.k)}. We count from the front.
        </p>
      )}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
