import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { gpLevelOf } from '../../packs/maths/groups/items'
import { shareOrGroupScene } from '../../packs/maths/groups/shareOrGroup'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { ShareBoard, placedOnPlates } from './ShareBoard'
import { SumLine, WordsLine } from './art'

/**
 * Sharing or grouping? A short story is read and the child decides which it is, with the reason:
 *   sharing: we know how many groups (3 children), and find how many each gets;
 *   grouping: we know how many in each group (3 in each bag), and find how many bags.
 * Then it is modelled: sharing deals things onto plates, grouping fills bags from the pile. The story, the picture, the words and
 * the division sentence (12 ÷ 3 = 4) are on screen together. Grades 2 and 3.
 */
export const ShareOrGroupTool = ({ task = 'decide_model', n, b, grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? gpLevelOf('share_or_group', task as never)
  const scene = useMemo(() => shareOrGroupScene({ task, grade, level, seed: sd, n, b }), [task, grade, level, sd, n, b])
  const key = `share_or_group|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `share_or_group_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const share = scene.kind === 'share'
  const decided = run.done > idOf('sg_which')
  const known = run.done > idOf('sg_clue')
  const answered = run.done > idOf(share ? 'sg_each_gets' : 'sg_bags')
  const placed = share ? placedOnPlates(run.hist, scene.n, scene.chunks) : []
  const bagsFilled = share ? 0 : run.hist.length
  const started = run.idx >= 0
  // the plates only come out when we model it, so the picture does not give the answer to "sharing or grouping?"

  const title = decided ? (share ? 'Sharing' : 'Grouping') : 'Sharing or grouping?'
  const words = known ? (share ? `We know how many groups: ${scene.n} children` : `We know how many in each group: ${scene.b} in each bag`) : started ? 'Read the story. What do we know?' : 'Read the story'

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <p className="rounded-2xl border-2 border-brand-purple bg-white px-4 py-3 font-brand-body text-lg font-bold text-brand-ink">{scene.situation}</p>
      <WordsLine>{words}.</WordsLine>
      <ShareBoard kind={share ? 'plates' : 'bags'} n={scene.n} b={scene.b} total={scene.total} thing={scene.thing} placed={placed} bags={bagsFilled} run={run} target={target} showGroups={run.idx >= idOf('sg_model')} />
      {known && <SumLine>{`${scene.total} ÷ ${scene.divisor} = ${answered ? scene.answer : '?'}`}</SumLine>}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
