import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { groupFracScene } from '../../packs/maths/fractions/fractionOfGroup'
import { frLevelOf } from '../../packs/maths/fractions/items'
import { frCap, frNumWord, frOne } from '../../packs/maths/fractions/shared'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { WordsLine } from '../groups/art'
import { ShareBoard, placedOnPlates } from '../groups/ShareBoard'
import { FracStack } from './art'
import { fracPicture } from './fracPicture'

/**
 * A fraction of a group: half of 8 mangoes, a quarter of 12 sweets. The group is shared onto 2, 4 or 8 equal groups (plates) and one
 * group is the answer: "one half of 8 is 4". The things (concrete), the plates (picture), the fraction written stacked (symbol) and
 * the words are on screen together. Grade 3.
 */
export const FractionOfGroupTool = ({ task = 'group_half', n, b, grade = 3, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? frLevelOf('fraction_of_group', task as never)
  const scene = useMemo(() => groupFracScene({ task, grade, level: toolLevel ?? undefined, seed: sd, n, b }), [task, grade, toolLevel, sd, n, b])
  const key = `fraction_of_group|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `fraction_of_group_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const { n: groups, b: each, total, thing, chunks } = scene
  const placed = placedOnPlates(run.hist, groups, chunks)
  const dealt = Math.min(...placed)
  const sharing = run.done > idOf('fg_groups')
  const answered = run.done > idOf('fg_answer')
  const name = frOne(groups)

  const words = answered
    ? `${frCap(name)} of ${total} ${thing.many} is ${each}`
    : dealt > 0
      ? `${total} ${thing.many} shared into ${frNumWord(groups)} equal groups. Each group has ${dealt} so far`
      : sharing
        ? `${total} ${thing.many} to share into ${frNumWord(groups)} equal groups`
        : `${frCap(name)} of ${total} ${thing.many}`

  return (
    <div className="space-y-3">
      <ToolTitle title={`${frCap(name)} of ${total}`} say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      <ShareBoard kind="plates" n={groups} b={each} total={total} thing={thing} placed={placed} bags={0} run={run} target={target} showGroups={sharing} />
      <div className="flex items-center gap-3 font-encode text-2xl font-bold text-[var(--gradia-ink)]" aria-label={`${name} of ${total} is ${answered ? each : 'not yet known'}`}>
        <FracStack num={1} den={groups} tone="purple" className="text-3xl" />
        <span>{`of ${total} = ${answered ? each : '?'}`}</span>
      </div>
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} renderPicture={fracPicture} />
    </div>
  )
}
