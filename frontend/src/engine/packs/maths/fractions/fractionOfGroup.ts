/**
 * A fraction of a group: half of 8 mangoes, a quarter of 12 sweets. The group is shared onto 2, 4 or 8 equal groups (plates, the
 * sharing plates idea) and one group is the answer: "one half of 8 is 4". Grade 3 only (the seed asks for 1/2, 1/4 and 1/8 as part of
 * a group in Grade 3). Always exact. Pure logic.
 * Mirrors backend/engine/packs/maths/fractions/fractionOfGroup.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a group is p0, p1, ... (a plate, as in sharing plates).
 */
import { pickThing, choose, numberOptions, watch, type NsStep, type NsThing } from '../numberSense/shared'
import { dealSteps } from '../groups/sharePlates'
import { shareChunks } from '../groups/shared'
import { GROUP_EACH, GROUP_PARTS, frCap, frNumWord, frOne, frPlural, frPickFrom, frUnit, type FrSceneBase, type FrSceneOptions } from './shared'

export type GroupFracTask = 'group_half' | 'group_quarter' | 'group_eighth'
export const GROUP_FRAC_TASKS: GroupFracTask[] = ['group_half', 'group_quarter', 'group_eighth']

export type GroupFracScene = FrSceneBase & {
  tool: 'fraction_of_group'
  task: GroupFracTask
  /** Equal groups (2, 4 or 8). */
  n: number
  /** How many in each group: the answer. */
  b: number
  total: number
  thing: NsThing
  /** How many go on each plate in each round. */
  chunks: number[]
}

const GROUP_THINGS = ['mango', 'orange', 'apple', 'banana', 'egg', 'bead', 'counter', 'star']

export const GROUP_RULE = 'To find a fraction of a group, share the group into that many equal groups. One group is the answer.'

export const groupFracScene = (o: FrSceneOptions): GroupFracScene => {
  const task: GroupFracTask = GROUP_FRAC_TASKS.includes(o.task as GroupFracTask) ? (o.task as GroupFracTask) : 'group_half'
  const d = GROUP_PARTS[task]
  const level = task === 'group_half' ? 0 : task === 'group_quarter' ? 1 : 2
  const range = GROUP_EACH[task]
  const each = Number.isInteger(o.b) && (o.b as number) >= range.min && (o.b as number) <= range.max
  const list = Array.from({ length: range.max - range.min + 1 }, (_, i) => range.min + i)
  const b = each ? (o.b as number) : frPickFrom(o.seed, `fg-b|${task}`, list)
  const thing = pickThing(o.seed, 'fg-thing', GROUP_THINGS)
  const total = d * b
  const chunks = shareChunks(b)
  const name = frOne(d)
  const steps: NsStep[] = []

  steps.push(watch('fg_intro', `${total} ${thing.many}. We want ${name} of them. A ${frUnit(d)} of a group means ${frNumWord(d)} equal groups.`, 3400))

  const groupOptions = numberOptions(d, [d / 2, d * 2, d + 1], 1)
  steps.push(
    choose({
      id: 'fg_groups',
      prompt: `To find ${name} of ${total}, how many equal groups do we make?`,
      options: groupOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(d),
      reasons: Object.fromEntries(
        groupOptions.map((x) => [
          String(x),
          x === d
            ? `Yes. ${frCap(frPlural(d))} need ${frNumWord(d)} equal groups.`
            : [2, 4, 8].includes(x)
              ? `${x} equal groups make ${frPlural(x)}. We want ${frPlural(d)}, so we need ${frNumWord(d)} equal groups.`
              : `We want ${name}. That needs ${frNumWord(d)} equal groups, not ${x}.`,
        ])
      ),
      rule: 'Half is 2 equal groups. A quarter is 4. An eighth is 8.',
      after: `${frCap(frNumWord(d))} equal groups.`,
    })
  )

  steps.push(...dealSteps(d, chunks, thing, 'fg_deal'))

  const answerOptions = numberOptions(b, [d, total, b + 1], 1)
  steps.push(
    choose({
      id: 'fg_answer',
      prompt: `${frCap(name)} of ${total} ${thing.many} is how many?`,
      options: answerOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(b),
      reasons: Object.fromEntries(
        answerOptions.map((x) => [
          String(x),
          x === b
            ? `Yes. ${total} shared into ${d} equal groups is ${b} in each group. ${frCap(name)} of ${total} is ${b}.`
            : x === total
              ? `${total} is all of the ${thing.many}. ${frCap(name)} is one group.`
              : x === d
                ? `${d} is how many groups there are. Count the ${thing.many} in one group: ${b}.`
                : `Count the ${thing.many} in one group. There are ${b}, not ${x}.`,
        ])
      ),
      rule: 'One group is the fraction of the group.',
      after: `${frCap(name)} of ${total} is ${b}.`,
    })
  )

  steps.push(watch('fg_done', `${frCap(name)} of ${total} is ${b}. ${total} shared into ${d} equal groups is ${b} in each. ${total} ÷ ${d} = ${b}.`, 3600))

  return { tool: 'fraction_of_group', task, grade: 3, level, seed: o.seed, n: d, b, total, thing, chunks, steps }
}
