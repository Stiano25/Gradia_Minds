/**
 * Equal groups: "Are the groups equal?" (count each group, then say yes or no with the reason), making groups equal by
 * moving a thing, and "3 groups of 4" (count all, in the words groups of, in each group and altogether). Grade 1 only
 * compares and makes groups equal (no times sign); Grades 2 and 3 also count all and meet 3 x 4 = 12. Pure logic.
 * Mirrors backend/engine/packs/maths/groups/equalGroups.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a group is g0, g1, ...; a thing in a group is t{group}-{place}.
 */
import { pickInt } from '../../../core/random'
import { choose, fresh, gradeOf, inRange, numberOptions, pickThing, tapPoint, watch, type NsStep, type NsThing } from '../numberSense/shared'
import { equalRange, gpOffers, gpPick, repeatedSum, skipCounts, type GpSceneBase, type GpSceneOptions } from './shared'

export type EqualGroupsTask = 'groups_equal' | 'groups_make' | 'groups_count'
export const EQUAL_TASKS: EqualGroupsTask[] = ['groups_equal', 'groups_make', 'groups_count']

export const EQUAL_RULE = 'Equal groups have the same number in each group.'
export const COUNT_GROUPS_RULE = 'Count one group, then count the groups.'

export type EqualGroupsScene = GpSceneBase & {
  tool: 'equal_groups'
  task: EqualGroupsTask
  n: number
  b: number
  /** How many things are in each group when the picture starts. */
  sizes: number[]
  thing: NsThing
  /** groups_equal: are the groups equal? */
  equal: boolean
  /** The group that is different (groups_equal), or the one with too many (groups_make); -1 when none. */
  odd: number
  /** groups_make: the group that needs one more. */
  to: number
  /** groups_make: the thing that moves. */
  moveId: string
  /** groups_count: the total. */
  total: number
}

export const groupId = (i: number) => `g${i}`
export const thingId = (g: number, k: number) => `t${g}-${k}`

const GROUP_THINGS = ['mango', 'orange', 'apple', 'banana', 'egg', 'bottle_top', 'bead', 'block', 'counter', 'star']

const yesNo = (right: 'yes' | 'no', reasons: { yes: string; no: string }) => ({
  options: [
    { id: 'yes', label: 'Yes, equal' },
    { id: 'no', label: 'No, not equal' },
  ],
  correct: right,
  reasons,
})

export const equalGroupsScene = (o: GpSceneOptions): EqualGroupsScene => {
  const grade = gradeOf(o.grade)
  const asked = EQUAL_TASKS.includes(o.task as EqualGroupsTask) ? (o.task as EqualGroupsTask) : 'groups_equal'
  const task: EqualGroupsTask = gpOffers('equal_groups', asked, grade) ? asked : 'groups_equal'
  const level = Math.max(0, Math.min(2, Math.trunc(Number(o.level)) || 0))
  const r = equalRange(grade)
  const n = inRange(o.n, r.n) ? (o.n as number) : gpPick(o.seed, `eg-n|${task}|${grade}`, r.n)
  const b = inRange(o.b, r.b) ? (o.b as number) : gpPick(o.seed, `eg-b|${task}|${grade}|${n}`, r.b)
  const thing = pickThing(o.seed, 'eg-thing', GROUP_THINGS)
  const rand = fresh(o.seed, `eg-shape|${n}|${b}`)
  const total = n * b
  const steps: NsStep[] = []
  let sizes = Array.from({ length: n }, () => b)
  let equal = true
  let odd = -1
  let to = -1
  let moveId = ''

  const others = n === 2 ? `the other has ${b}` : `the others have ${b}`

  if (task === 'groups_equal') {
    equal = rand() < 0.5
    if (!equal) {
      odd = pickInt(rand, 0, n - 1)
      // one group has one thing fewer or one more (Grade 1 stays within 20)
      const up = !(grade === 1 && total >= 20) && rand() < 0.5
      sizes = sizes.map((s, i) => (i === odd ? s + (up ? 1 : -1) : s))
    }
    steps.push(watch('eg_intro', `Here are ${n} groups. Let us count what is in each group.`, 2400))
    sizes.forEach((size, i) => {
      steps.push({
        id: `eg_count_${i}`,
        kind: 'tap',
        say: `Touch group ${i + 1}. Count the ${thing.many} in it.`,
        after: `Group ${i + 1} has ${size}.`,
        point: tapPoint('group_count_each', 'Which group do we count next?', 'Count every group, one at a time.'),
        target: () => groupId(i),
        check: (id) => (id === groupId(i) ? null : `Not that one. Touch group ${i + 1}.`),
        label: () => String(size),
      })
    })
    const rest = equal
      ? yesNo('yes', { yes: `Yes. Every group has ${b}.`, no: `Look again. Every group has ${b}, so the groups are equal.` })
      : yesNo('no', {
          yes: `Not quite. Group ${odd + 1} has ${sizes[odd]}, but ${others}.`,
          no: `No. Group ${odd + 1} has ${sizes[odd]}, but ${others}.`,
        })
    steps.push(choose({ id: 'group_equal', prompt: 'Are the groups equal?', rule: EQUAL_RULE, after: equal ? `Equal: ${b} in each group.` : `Not equal: group ${odd + 1} has ${sizes[odd]}.`, ...rest }))
    steps.push(
      watch(
        'eg_done',
        equal ? `${n} groups, and ${b} in each group. They are equal groups.` : `Group ${odd + 1} has ${sizes[odd]}, ${others}. These are not equal groups.`,
        2800
      )
    )
  } else if (task === 'groups_make') {
    // one group has one too many and another has one too few: move one thing to make them equal
    odd = pickInt(rand, 0, n - 1)
    to = (odd + 1 + pickInt(rand, 0, n - 2)) % n
    sizes = sizes.map((s, i) => (i === odd ? s + 1 : i === to ? s - 1 : s))
    moveId = thingId(odd, sizes[odd] - 1)
    equal = false
    steps.push(watch('eg_intro', `These groups are not equal. Let us move one ${thing.one} so the groups are equal.`, 2800))
    steps.push(
      choose({
        id: 'group_too_many',
        prompt: 'Which group has too many?',
        options: sizes.map((_, i) => ({ id: groupId(i), label: `Group ${i + 1}` })),
        correct: groupId(odd),
        reasons: Object.fromEntries(
          sizes.map((s, i) => [
            groupId(i),
            i === odd ? `Yes. Group ${i + 1} has ${s}. That is one more than ${b}.` : i === to ? `Group ${i + 1} has only ${s}. It needs one more, not one less.` : `Group ${i + 1} has ${s}. That is the same as most groups.`,
          ])
        ),
        rule: 'Count each group. Find the group that has more than the rest.',
      })
    )
    steps.push({
      id: 'eg_move_from',
      kind: 'tap',
      say: `Touch one ${thing.one} in group ${odd + 1}.`,
      showSay: `Touch one ${thing.one} in group ${odd + 1}, the group with too many.`,
      point: tapPoint('group_move_from', 'Which thing do we move?', 'Move a thing from the group with too many.'),
      target: () => moveId,
      check: (id) => {
        const g = Number(id.slice(1).split('-')[0])
        if (g === odd) return null
        return g === to ? `Group ${g + 1} has only ${sizes[g]}. Take a ${thing.one} from group ${odd + 1}, which has ${sizes[odd]}.` : `Group ${g + 1} has ${sizes[g]}, the same as most groups. Take one from group ${odd + 1}.`
      },
      after: `We pick up one ${thing.one} from group ${odd + 1}.`,
    })
    steps.push({
      id: 'eg_move_to',
      kind: 'tap',
      say: `Now touch group ${to + 1}. It needs one more.`,
      point: tapPoint('group_move_to', 'Which group needs one more?', 'Give it to the group that has fewer.'),
      target: () => groupId(to),
      check: (id) => (id === groupId(to) ? null : id === groupId(odd) ? `It came from group ${odd + 1}. Put it in group ${to + 1}, which has ${sizes[to]}.` : `Group ${Number(id.slice(1)) + 1} has ${b}. Put it in group ${to + 1}, which has only ${sizes[to]}.`),
      after: `Group ${to + 1} now has ${b}, and group ${odd + 1} has ${b}.`,
    })
    steps.push(
      choose({
        id: 'group_equal_now',
        prompt: 'Are the groups equal now?',
        rule: EQUAL_RULE,
        after: `Equal: ${b} in each group.`,
        ...yesNo('yes', { yes: `Yes. Every group has ${b} now.`, no: `Count again. Every group has ${b} now, so they are equal.` }),
      })
    )
    steps.push(watch('eg_done', `${n} groups, and ${b} in each group. We made equal groups.`, 2800))
  } else {
    // groups_count: n groups of b, count all
    steps.push(watch('eg_intro', `${n} groups of ${b}. That is ${n} groups, with ${b} in each group.`, 3000))
    const nOptions = numberOptions(n, [n - 1, n + 1], 1)
    steps.push(
      choose({
        id: 'group_how_many',
        prompt: 'How many groups are there?',
        options: nOptions.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(n),
        reasons: Object.fromEntries(nOptions.map((x) => [String(x), x === n ? `Yes. Count the rings: ${n} groups.` : x === b ? `${b} is how many are in each group. Count the rings: ${n} groups.` : `Count the rings, not the ${thing.many}. There are ${n} groups.`])),
        rule: COUNT_GROUPS_RULE,
      })
    )
    const bOptions = numberOptions(b, [b - 1, b + 1, n], 1)
    steps.push(
      choose({
        id: 'group_in_each',
        prompt: 'How many are in each group?',
        options: bOptions.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(b),
        reasons: Object.fromEntries(bOptions.map((x) => [String(x), x === b ? `Yes. There are ${b} in each group.` : x === n ? `${n} is how many groups there are. Count the ${thing.many} in one group: ${b}.` : `Count the ${thing.many} in one group. There are ${b}, not ${x}.`])),
        rule: COUNT_GROUPS_RULE,
      })
    )
    for (let i = 0; i < n; i++) {
      steps.push({
        id: `eg_total_${i}`,
        kind: 'tap',
        say: i === 0 ? 'Touch the first group. How many so far?' : `Touch the next group. Count on from ${i * b}.`,
        after: i === 0 ? `${b} so far.` : `${i * b} and ${b} more is ${(i + 1) * b}.`,
        point: tapPoint('group_total_tap', 'Which group do we add next?', 'Add one group at a time.'),
        target: () => groupId(i),
        check: (id) => (id === groupId(i) ? null : `Not that one. Touch group ${i + 1}.`),
        label: () => String((i + 1) * b),
      })
    }
    const tOptions = numberOptions(total, [total - b, total + b, total + 1], 1)
    steps.push(
      choose({
        id: 'group_total',
        prompt: `${n} groups of ${b}. How many altogether?`,
        options: tOptions.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(total),
        reasons: Object.fromEntries(
          tOptions.map((x) => [String(x), x === total ? `Yes. ${repeatedSum(n, b)} = ${total}. So ${n} × ${b} = ${total}.` : `Count on in groups of ${b}: ${skipCounts(n, b)}. Altogether there are ${total}.`])
        ),
        rule: 'Altogether means all the groups together.',
        after: `${repeatedSum(n, b)} = ${total}`,
      })
    )
    steps.push(watch('eg_done', `${n} groups of ${b} is ${total} altogether. ${n} × ${b} = ${total}.`, 3200))
  }

  return { tool: 'equal_groups', task, grade, level, seed: o.seed, n, b, sizes, thing, equal, odd, to, moveId, total, steps }
}

/** Look-alike sets: the same two numbers turned round. 3 groups of 4 is not 4 groups of 3 (the groups look different, the total is the same). */
export const equalGroupLookAlikes = (seed: number, grade?: number) => {
  const g = gradeOf(grade) === 1 ? 2 : gradeOf(grade)
  const r = equalRange(g)
  const rand = fresh(seed, 'group-look-alike')
  const a = pickInt(rand, r.n.min, Math.min(r.n.max, r.b.max))
  const c = a === 2 ? 3 : a - 1
  return {
    why: 'Groups of and in each group are different numbers. Read it as: how many groups, how many in each group.',
    items: [
      { item: { n: a, b: c }, note: `${a} groups of ${c}: ${a} groups, with ${c} in each group.` },
      { item: { n: c, b: a }, note: `${c} groups of ${a}: ${c} groups, with ${a} in each group. It looks different, but the total is the same.` },
      { item: { n: a, b: a }, note: `${a} groups of ${a}: the number of groups and the number in each group match.` },
    ] as { item: { n: number; b: number }; note: string }[],
  }
}
