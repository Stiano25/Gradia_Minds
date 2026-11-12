import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { sortScene } from '../../packs/maths/numberSense/sorting'
import { ladderLevelOf } from '../../packs/maths/numberSense/items'
import { Hit, INK, PURPLE, PieceAt, Stage } from './art'
import { Glow, Ring, nextTarget, useSeed } from './parts'
import { NsFooter, ToolTitle, type NsToolProps } from './Shell'
import { useNsRun } from './useNsRun'

/**
 * Sorting by a rule. Sort: things go into two labelled boxes (by colour, size or what they are); the rule is told first
 * and named again at the end. What was my rule?: a sorted set is shown and the child names the rule. Odd one out: touch
 * the one that is different, then say what the other three share.
 */
export const SortingTool = ({ task = 'sort_rule', grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? ladderLevelOf('sorting', task as never)
  const scene = useMemo(() => sortScene({ task, grade, level, seed: sd }), [task, grade, level, sd])
  const key = `sorting|${scene.task}|${grade}|${sd}|${scene.attr}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `sorting_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const odd = scene.task === 'sort_odd'
  const count = scene.pieces.length
  const attrWord = scene.attr === 'kind' ? 'what they are' : scene.attr
  const W = 100
  const H = odd ? 52 : 76
  const size = odd ? 15 : 11

  // where each piece sits
  const trayX = (i: number) => (count > 1 ? 10 + i * (80 / (count - 1)) : 50)
  const oddX = (i: number) => 14 + i * 24
  const sortedIds = scene.presorted ? scene.pieces.map((p) => p.id) : scene.steps.slice(0, run.done).map((s) => s.meta?.piece as string).filter(Boolean)
  const slotOf = (id: string) => {
    const box = scene.home[id]
    const before = (scene.presorted ? scene.pieces.map((p) => p.id) : sortedIds).filter((x) => scene.home[x] === box)
    return before.indexOf(id)
  }
  const place = (id: string, i: number) => {
    if (odd) return { x: oddX(i), y: 24 }
    if (!sortedIds.includes(id)) return { x: trayX(i), y: 13 }
    const s = slotOf(id)
    const bx = scene.home[id] === 'x' ? 4 : 52
    return { x: bx + 9 + (s % 3) * 13, y: 51 + Math.floor(s / 3) * 13 }
  }
  const curPiece = scene.task === 'sort_rule' && run.mode !== 'idle' && run.mode !== 'show' ? (scene.steps[run.idx]?.meta?.piece as string | undefined) : undefined
  const showPiece = scene.task === 'sort_rule' && run.mode === 'show' ? (scene.steps[run.idx]?.meta?.piece as string | undefined) : undefined
  const subject = curPiece ?? showPiece
  const piecesDone = scene.task === 'sort_rule' ? run.done >= count : scene.task === 'sort_find_rule' ? run.done >= 1 : run.done >= scene.steps.length
  const title =
    scene.task === 'sort_rule'
      ? piecesDone
        ? `The rule: ${attrWord}`
        : `Sort by ${attrWord}`
      : scene.task === 'sort_find_rule'
        ? piecesDone
          ? `The rule: ${attrWord}`
          : 'What was my rule?'
        : 'Find the odd one out'

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <Stage
        w={W}
        h={H}
        label={odd ? 'Four things, one is different' : `Things sorted into ${scene.boxes.map((b) => b.label).join(' and ')}`}
        hits={odd && scene.pieces.map((p, i) => <Hit key={p.id} w={W} h={H} x={oddX(i)} y={24} size={size * 1.2} label={p.name} onClick={() => run.onTap(p.id)} refCb={run.refFor(p.id)} disabled={!run.tapping} />)}
      >
        {!odd &&
          scene.boxes.map((b) => {
            const bx = b.id === 'x' ? 4 : 52
            return (
              <g key={b.id}>
                <rect x={bx} y={28} width={44} height={44} rx={4} fill="#fff" stroke={PURPLE} strokeWidth={0.9} />
                <text x={bx + 22} y={37} textAnchor="middle" fontSize={5.4} fontWeight={700} fill={PURPLE} className="font-brand">
                  {b.label}
                </text>
              </g>
            )
          })}
        {scene.pieces.map((p, i) => {
          const { x, y } = place(p.id, i)
          const lit = subject === p.id || (odd && run.hist.includes(p.id))
          return (
            <g key={p.id}>
              {lit && <Glow x={x} y={y} r={size * 0.68} />}
              <PieceAt piece={p} x={x} y={y} size={size} />
            </g>
          )
        })}
        {odd && target && (() => {
          const i = scene.pieces.findIndex((p) => p.id === target)
          return i >= 0 ? <Ring x={oddX(i)} y={24} r={size * 0.72} /> : null
        })()}
        {odd && run.hist.length > 0 && (
          <text x={50} y={46} textAnchor="middle" fontSize={4.6} fontWeight={700} fill={INK} className="font-brand">
            The odd one out
          </text>
        )}
      </Stage>
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
