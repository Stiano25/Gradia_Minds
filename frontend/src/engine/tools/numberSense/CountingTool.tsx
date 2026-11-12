import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { countScene } from '../../packs/maths/numberSense/counting'
import { ladderLevelOf } from '../../packs/maths/numberSense/items'
import { numberToWords } from '../../packs/maths/placeValue/numbers'
import { Badge, Hit, Stage, ThingAt } from './art'
import { Glow, Ring, Tally, nextTarget, useSeed } from './parts'
import { NsFooter, ToolTitle, type NsToolProps } from './Shell'
import { useNsRun } from './useNsRun'

/**
 * Counting one to one. The child touches each thing once. Each touched thing lights and gets its number (the numeral on
 * the thing, the number word in the title). The last number said tells how many. Then "So how many are there?".
 *
 * Show me (I do): the tool touches each thing in turn and says the number.
 * Let me try (we do): the next thing pulses and is outlined; a thing touched twice, or out of order in a line, says why.
 * On my own (you do): nothing is pointed out until a miss.
 */
export const CountingTool = ({ task = 'count_line', n, grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? ladderLevelOf('counting', task as never)
  const scene = useMemo(() => countScene({ task, grade, level, seed: sd, n }), [task, grade, level, sd, n])
  const key = `counting|${scene.task}|${grade}|${sd}|${scene.n}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `counting_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const said = run.hist.length
  // Show me names the next thing before it lights, so the title counts it as soon as the caption says its number
  const now = run.mode === 'show' && run.showTarget && !run.hist.includes(run.showTarget) ? said + 1 : said
  const counted = said >= scene.n
  const { w, h, size } = scene
  const title = now === 0 ? 'Count them' : `${now} · ${numberToWords(now)}`

  return (
    <div className="space-y-3">
      <ToolTitle title={counted ? `${said} · ${numberToWords(said)} ${scene.thing.many}` : title} say={run.S.sayNow} />
      <Stage
        w={w}
        h={h}
        label={`${scene.n} ${scene.thing.many}`}
        hits={scene.ids.map((id, i) => (
          <Hit key={id} w={w} h={h} x={scene.pos[i].x} y={scene.pos[i].y} size={size * 1.2} label={`${scene.thing.one} ${i + 1}`} onClick={() => run.onTap(id)} refCb={run.refFor(id)} disabled={!run.tapping} />
        ))}
      >
        {scene.ids.map((id, i) => {
          const { x, y } = scene.pos[i]
          const lit = run.hist.includes(id)
          return (
            <g key={id}>
              {lit && <Glow x={x} y={y} r={size * 0.66} />}
              <ThingAt id={scene.thing.id} x={x} y={y} size={size} />
              {lit && run.labels[id] && <Badge x={x + size * 0.46} y={y - size * 0.46} text={run.labels[id]} tone={counted && i === scene.n - 1 ? 'sun' : 'purple'} />}
              {target === id && <Ring x={x} y={y} r={size * 0.72} />}
            </g>
          )
        })}
      </Stage>
      <Tally filled={said} label={`${said} touched`} />
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
