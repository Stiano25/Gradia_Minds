import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { halfPartId, halfScene } from '../../packs/maths/fractions/isItAHalf'
import { frLevelOf } from '../../packs/maths/fractions/items'
import { FR_WHOLE_WORDS, frA, frNumWord, frOne } from '../../packs/maths/fractions/shared'
import { Hit, Stage } from '../numberSense/art'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { WordsLine } from '../groups/art'
import { FracStack, WholeArt, partShapes } from './art'
import { fracPicture } from './fracPicture'

const W = 100
const H = 62
const R = 19
const CY = 27
const LEFT = 26
const RIGHT = 74

/**
 * Is it a half? (or a quarter?) Two wholes of the same kind side by side: one is cut into equal parts, the other into the same number of
 * parts that are not the same size. The child decides which cut is fair and why the other one is not a half (the parts are not the same size).
 * Grades 2 and 3.
 */
export const IsItAHalfTool = ({ task = 'half_or_not', grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? frLevelOf('is_it_a_half', task as never)
  const scene = useMemo(() => halfScene({ task, grade, seed: sd }), [task, grade, sd])
  const key = `is_it_a_half|${scene.task}|${grade}|${sd}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `is_it_a_half_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const w = FR_WHOLE_WORDS[scene.whole]
  const n = scene.n
  const unequalSide = scene.equalSide === 'left' ? 'right' : 'left'
  const x = (side: 'left' | 'right') => (side === 'left' ? LEFT : RIGHT)
  const decided = run.done > idOf('fr_which_equal')
  const ring = target && target.startsWith('p') ? Number(target.slice(1)) : null
  const shapes = useMemo(() => partShapes(scene.whole, scene.unequal, x(unequalSide), CY, R), [scene.whole, scene.unequal, unequalSide])
  const tapping = idOf('fr_bigger')

  const words = decided ? `Equal parts make ${frOne(n)}. The other one is not ${frA(n)}` : `Two ${w.plural}, each cut into ${frNumWord(n)} parts`

  return (
    <div className="space-y-3">
      <ToolTitle title={task === 'quarter_or_not' ? 'Is it a quarter?' : 'Is it a half?'} say={run.S.sayNow} />
      <div className="flex flex-wrap items-center gap-3">
        <WordsLine>{words}.</WordsLine>
        {decided && <FracStack num={1} den={n} tone="green" className="text-3xl" />}
      </div>
      <Stage
        w={W}
        h={H}
        label={`Two ${w.plural}, each cut into ${n} parts`}
        hits={shapes.map((p, i) => (
          <Hit key={halfPartId(i)} w={W} h={H} x={p.x} y={p.y} size={Math.max(6, p.size)} label={`Part ${i + 1} of the cut on the ${unequalSide}`} onClick={() => run.onTap(halfPartId(i))} refCb={run.refFor(halfPartId(i))} disabled={!run.tapping || run.idx !== tapping} />
        ))}
      >
        <WholeArt kind={scene.whole} cut={scene.equalSide === 'left' ? scene.equal : scene.unequal} shaded={[0]} ring={unequalSide === 'left' ? ring : null} cx={LEFT} cy={CY} r={R} />
        <WholeArt kind={scene.whole} cut={scene.equalSide === 'right' ? scene.equal : scene.unequal} shaded={[0]} ring={unequalSide === 'right' ? ring : null} cx={RIGHT} cy={CY} r={R} />
        {decided && (
          <>
            <text x={x(scene.equalSide)} y={55} textAnchor="middle" fontSize={4.6} fontWeight={700} fill="#16A34A" className="font-heading">
              equal parts
            </text>
            <text x={x(unequalSide)} y={55} textAnchor="middle" fontSize={4.6} fontWeight={700} fill="#7A5C07" className="font-heading">
              not the same size
            </text>
          </>
        )}
      </Stage>
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} renderPicture={fracPicture} />
    </div>
  )
}

