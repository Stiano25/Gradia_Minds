import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { gpLevelOf } from '../../packs/maths/groups/items'
import { shareScene } from '../../packs/maths/groups/sharePlates'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { ShareBoard, placedOnPlates } from './ShareBoard'
import { SumLine, WordsLine } from './art'

/**
 * Sharing plates: share things onto plates so each plate has the same. Grades 2 and 3.
 *   Share one at a time: the child touches the plates in turn, one thing for each plate, again and again.
 *   Share by groups: put 2 (or more) on each plate at once. Faster, and each plate ends with the same.
 * The things, the plates, the words (shared among, each plate gets) and the division sentence (12 ÷ 3 = 4) are on screen together.
 */
export const SharingPlatesTool = ({ task = 'share_one', n, b, grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? gpLevelOf('sharing_plates', task as never)
  const scene = useMemo(() => shareScene({ task, grade, level, seed: sd, n, b }), [task, grade, level, sd, n, b])
  const key = `sharing_plates|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `sharing_plates_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const { n: plates, b: each, total, thing } = scene
  const placed = placedOnPlates(run.hist, plates, scene.chunks)
  const dealt = Math.min(...placed)
  const answered = run.done > idOf('share_each_has')

  const title = `Share ${total} among ${plates}`
  const words = answered ? `${total} ${thing.many} shared among ${plates} plates. Each plate gets ${each}` : dealt > 0 ? `${total} ${thing.many} shared among ${plates} plates. Each plate has ${dealt} so far` : `${total} ${thing.many} shared among ${plates} plates`

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      <ShareBoard kind="plates" n={plates} b={each} total={total} thing={thing} placed={placed} bags={0} run={run} target={target} />
      <SumLine>{`${total} ÷ ${plates} = ${answered ? each : '?'}`}</SumLine>
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
