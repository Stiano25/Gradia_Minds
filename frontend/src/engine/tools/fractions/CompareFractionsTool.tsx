import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { compareScene } from '../../packs/maths/fractions/compare'
import { frLevelOf } from '../../packs/maths/fractions/items'
import { FR_WHOLE_WORDS, frCap, frNumWord, frOne } from '../../packs/maths/fractions/shared'
import { Hit, Stage } from '../numberSense/art'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { WordsLine } from '../groups/art'
import { FracStack, SvgFrac, WholeArt } from './art'
import { fracPicture } from './fracPicture'

const W = 100
const H = 62
const R = 19
const CY = 25
const LEFT = 26
const RIGHT = 74

/**
 * Comparing unit fractions of the same whole (Grade 3): two wholes the same size, one cut into more equal parts than the other, one part
 * shaded in each. The child sees which shaded part is bigger and why: more parts means smaller parts.
 */
export const CompareFractionsTool = ({ task = 'compare_unit', n, b, grade = 3, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? frLevelOf('compare_fractions', task as never)
  const scene = useMemo(() => compareScene({ task, grade, level: toolLevel ?? undefined, seed: sd, n, b }), [task, grade, toolLevel, sd, n, b])
  const key = `compare_fractions|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `compare_fractions_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const w = FR_WHOLE_WORDS[scene.whole]
  const found = run.done > idOf('fc_bigger')
  const decided = run.done > idOf('fc_which_more')
  const small = Math.min(scene.n, scene.b)
  const large = Math.max(scene.n, scene.b)
  const cutLeft = useMemo(() => Array.from({ length: scene.n }, () => 24 / scene.n), [scene.n])
  const cutRight = useMemo(() => Array.from({ length: scene.b }, () => 24 / scene.b), [scene.b])

  const words = decided
    ? `${frCap(frOne(small))} is more than ${frOne(large)}. More parts means smaller parts`
    : `Two ${w.plural} the same size. One is cut into ${frNumWord(scene.n)} equal parts, the other into ${frNumWord(scene.b)}`

  return (
    <div className="space-y-3">
      <ToolTitle title="Which is more?" say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      <Stage
        w={W}
        h={H}
        label={`Two ${w.plural} the same size, cut into ${scene.n} and ${scene.b} equal parts, one part shaded in each`}
        hits={
          <>
            <Hit w={W} h={H} x={LEFT} y={CY} size={30} label="The shaded part on the left" onClick={() => run.onTap('left')} refCb={run.refFor('left')} disabled={!run.tapping} />
            <Hit w={W} h={H} x={RIGHT} y={CY} size={30} label="The shaded part on the right" onClick={() => run.onTap('right')} refCb={run.refFor('right')} disabled={!run.tapping} />
          </>
        }
      >
        <WholeArt kind={scene.whole} cut={cutLeft} shaded={[scene.shadedLeft]} ring={target === 'left' ? scene.shadedLeft : null} cx={LEFT} cy={CY} r={R} />
        <WholeArt kind={scene.whole} cut={cutRight} shaded={[scene.shadedRight]} ring={target === 'right' ? scene.shadedRight : null} cx={RIGHT} cy={CY} r={R} />
        <SvgFrac x={LEFT} y={53} num={1} den={scene.n} size={6.5} colour="#05BE55" />
        <SvgFrac x={RIGHT} y={53} num={1} den={scene.b} size={6.5} colour="#05BE55" />
        {found && (
          <text x={scene.bigger === 'left' ? LEFT : RIGHT} y={4} textAnchor="middle" fontSize={3.8} fontWeight={700} fill="#16A34A" className="font-encode">
            bigger
          </text>
        )}
      </Stage>
      {decided && (
        <div className="flex items-center gap-2 font-encode text-2xl font-bold text-[var(--gradia-ink)]" aria-label={`${frOne(small)} is more than ${frOne(large)}`}>
          <FracStack num={1} den={small} tone="purple" className="text-3xl" />
          <span>is more than</span>
          <FracStack num={1} den={large} tone="purple" className="text-3xl" />
        </div>
      )}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} renderPicture={fracPicture} />
    </div>
  )
}
