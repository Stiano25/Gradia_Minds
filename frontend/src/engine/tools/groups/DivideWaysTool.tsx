import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { divideScene } from '../../packs/maths/groups/divideWays'
import { gpLevelOf } from '../../packs/maths/groups/items'
import { GROUP_COLOURS, INK, PURPLE, Stage, SUN, ThingAt } from '../numberSense/art'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { PlateArt, SumLine, WordsLine, groupLayout } from './art'

const BAR_W = 120
const BAR_H = 40
const BAR_X0 = 6
const BAR_X1 = 114
const BAR_Y = 17
const BAR_HEIGHT = 15

/**
 * Divide three ways: one collection shared into equal groups, drawn once and written three ways. Grades 2 and 3.
 *   Say it:   12 shared into 3 equal groups is 4 in each group. 12 ÷ 3 = 4.
 *   Write it: touch the number tiles in order to write the sentence (12, ÷, 3, =, 4). A × tile and wrong numbers are on the tray too.
 *   Bar:      one bar for all 12, cut into 3 equal parts; each part is 4.
 * The picture, the words and the division sentence are on screen together.
 */
export const DivideWaysTool = ({ task = 'divide_say', n, b, grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? gpLevelOf('divide_ways', task as never)
  const scene = useMemo(() => divideScene({ task, grade, level, seed: sd, n, b }), [task, grade, level, sd, n, b])
  const key = `divide_ways|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'pictorial', toolLevel: level, methodId: `divide_ways_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const { n: groups, b: each, total, thing } = scene
  const started = run.idx >= 0
  const answerStep = scene.task === 'divide_bar' ? 'div_part' : 'div_each'
  const answered = run.done > idOf(answerStep)

  const L = useMemo(() => groupLayout(groups, each), [groups, each])
  const partW = (BAR_X1 - BAR_X0) / groups

  const title = `${total} ÷ ${groups} = ${answered ? each : '?'}`
  const words = answered ? `${each} in each group` : `${total} ${thing.many} into ${groups} groups`

  const used = run.hist
  const labelOf = (id: string) => scene.tiles.find((t) => t.id === id)?.label ?? ''

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      <Stage w={L.w} h={L.h} label={`${total} ${thing.many} shared into ${groups} equal groups of ${each}`}>
        {L.centres.map((c, i) => (
          <g key={i}>
            <PlateArt x={c.x} y={c.y} r={L.r} colour={GROUP_COLOURS[i % GROUP_COLOURS.length]} lit />
            {Array.from({ length: each }, (_, k) => {
              const p = L.slot(i, k)
              return <ThingAt key={k} id={thing.id} x={p.x} y={p.y} size={L.size} />
            })}
          </g>
        ))}
      </Stage>

      {scene.task === 'divide_bar' && (
        <Stage w={BAR_W} h={BAR_H} label={`A bar of ${total} cut into ${groups} equal parts${answered ? ` of ${each}` : ''}`}>
          <line x1={BAR_X0} y1={11} x2={BAR_X1} y2={11} stroke={INK} strokeWidth={0.8} />
          <line x1={BAR_X0} y1={9} x2={BAR_X0} y2={13} stroke={INK} strokeWidth={0.8} />
          <line x1={BAR_X1} y1={9} x2={BAR_X1} y2={13} stroke={INK} strokeWidth={0.8} />
          <text x={BAR_W / 2} y={8} textAnchor="middle" fontSize={6} fontWeight={700} fill={INK} className="font-encode">
            {total}
          </text>
          <rect x={BAR_X0} y={BAR_Y} width={BAR_X1 - BAR_X0} height={BAR_HEIGHT} rx={2} fill="#F3EEFC" stroke={PURPLE} strokeWidth={1} />
          {started &&
            Array.from({ length: groups }, (_, i) => (
              <g key={i}>
                {i > 0 && <line x1={BAR_X0 + i * partW} y1={BAR_Y} x2={BAR_X0 + i * partW} y2={BAR_Y + BAR_HEIGHT} stroke={PURPLE} strokeWidth={1} />}
                <text x={BAR_X0 + (i + 0.5) * partW} y={BAR_Y + BAR_HEIGHT / 2 + 2.2} textAnchor="middle" fontSize={6.4} fontWeight={700} fill={answered ? INK : SUN} className="font-encode">
                  {answered ? each : '?'}
                </text>
              </g>
            ))}
          {started && <text x={BAR_W / 2} y={BAR_Y + BAR_HEIGHT + 6} textAnchor="middle" fontSize={4.6} fontWeight={700} fill={PURPLE} className="font-encode">{`${groups} equal parts`}</text>}
        </Stage>
      )}

      {scene.task === 'divide_tiles' ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5" aria-label="The sentence so far">
            {scene.order.map((_, k) => {
              const placed = used[k]
              return (
                <span
                  key={k}
                  className={`flex min-h-14 min-w-12 items-center justify-center rounded-xl border-2 px-2 font-encode text-3xl font-bold ${placed ? 'border-[var(--gradia-green)] bg-white text-[var(--gradia-ink)]' : 'border-dashed border-slate-300 bg-white/60 text-slate-300'}`}
                >
                  {placed ? labelOf(placed) : ''}
                </span>
              )
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tiles to touch">
            <span className="text-sm font-bold text-slate-600">Tiles:</span>
            {scene.tiles.map((t) =>
              used.includes(t.id) ? null : (
                <button
                  key={t.id}
                  type="button"
                  ref={run.refFor(t.id)}
                  aria-label={`Tile ${t.label}`}
                  aria-disabled={!run.tapping}
                  onClick={() => run.onTap(t.id)}
                  className={`min-h-14 min-w-14 rounded-xl border-2 font-encode text-3xl font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60 ${target === t.id ? 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 text-[var(--gradia-ink)] ring-4 ring-[var(--gradia-yellow)]/60' : 'border-[var(--gradia-green)] bg-white text-[var(--gradia-ink)] hover:bg-[var(--gradia-mint)]'}`}
                >
                  {t.label}
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <SumLine>{`${total} ÷ ${groups} = ${answered ? each : '?'}`}</SumLine>
      )}
      {scene.task === 'divide_say' && run.done > idOf('div_read') && <WordsLine>{`${total} shared into ${groups} is ${each} each.`}</WordsLine>}

      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
