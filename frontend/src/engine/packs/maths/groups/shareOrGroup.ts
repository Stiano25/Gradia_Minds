/**
 * Sharing or grouping? A short situation is read, and the child decides which kind of division it is, with the reason:
 *   sharing  ("12 mangoes shared among 3 children, how many each?"): we know how many groups, we find how many in each.
 *   grouping ("12 mangoes, 3 in each bag, how many bags?"):          we know how many in each group, we find how many groups.
 * Then it is modelled with plates (sharing) or bags (grouping) and written as one division sentence: 12 ÷ 3 = 4.
 * Grades 2 and 3 only (Grade 1 has no division). Exact divisions only. Pure logic.
 * Mirrors backend/engine/packs/maths/groups/shareOrGroup.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a plate is p0, p1, ... (sharing); the pile of things is "pile" (grouping touches it to fill the next bag).
 */
import { pickInt } from '../../../core/random'
import { choose, fresh, gradeOf, inRange, numberOptions, pickThing, tapPoint, watch, type NsStep, type NsThing } from '../numberSense/shared'
import { decideRange, divRange, gpOffers, gpPick, shareChunks, type GpSceneBase, type GpSceneOptions } from './shared'
import { dealSteps } from './sharePlates'

export type DecideTask = 'decide_model'
export const DECIDE_TASKS: DecideTask[] = ['decide_model']

export type DivisionKind = 'share' | 'group'

export const KIND_RULE = 'Sharing: we know how many groups. Grouping: we know how many in each group.'
export const BAG_RULE = 'Fill one bag at a time with the same number.'

export type ShareOrGroupScene = GpSceneBase & {
  tool: 'share_or_group'
  task: DecideTask
  /** Sharing or grouping (from the seed). */
  kind: DivisionKind
  /** Groups: the children (plates) when sharing, the bags when grouping. */
  n: number
  /** How many in each group: what each child gets when sharing, how many go in each bag when grouping. */
  b: number
  total: number
  thing: NsThing
  /** The situation, in words. */
  situation: string
  /** What the division sentence divides by: n when sharing, b when grouping. */
  divisor: number
  /** The answer to the question asked: b when sharing (each gets), n when grouping (bags). */
  answer: number
  /** Sharing: how many go on each plate in each round. */
  chunks: number[]
}

const DECIDE_THINGS = ['mango', 'orange', 'apple', 'banana', 'egg', 'bottle_top', 'bead', 'block', 'counter', 'star']

export const situationText = (kind: DivisionKind, n: number, b: number, thing: NsThing) =>
  kind === 'share' ? `${n * b} ${thing.many} are shared among ${n} children. How many does each child get?` : `${n * b} ${thing.many}. We put ${b} in each bag. How many bags do we need?`

export const shareOrGroupScene = (o: GpSceneOptions): ShareOrGroupScene => {
  const grade = gradeOf(o.grade)
  const asked = DECIDE_TASKS.includes(o.task as DecideTask) ? (o.task as DecideTask) : 'decide_model'
  const task: DecideTask = gpOffers('share_or_group', asked, Math.max(2, grade)) ? asked : 'decide_model'
  const level = Math.max(0, Math.min(1, Math.trunc(Number(o.level)) || 0))
  const full = divRange(grade)
  const start = decideRange(grade, level)
  const n = inRange(o.n, full.n) ? (o.n as number) : gpPick(o.seed, `sg-n|${grade}|${level}`, start.n)
  const b = inRange(o.b, full.b) ? (o.b as number) : gpPick(o.seed, `sg-b|${grade}|${level}|${n}`, start.b)
  const kind: DivisionKind = fresh(o.seed, `sg-kind|${n}|${b}`)() < 0.5 ? 'share' : 'group'
  const thing = pickThing(o.seed, 'sg-thing', DECIDE_THINGS)
  const total = n * b
  const situation = situationText(kind, n, b, thing)
  const share = kind === 'share'
  const divisor = share ? n : b
  const answer = share ? b : n
  const chunks = shareChunks(b)
  const steps: NsStep[] = []

  steps.push(watch('sg_read', `Read it. ${situation}`, 3800))
  steps.push(
    choose({
      id: 'sg_which',
      prompt: 'Is this sharing or grouping?',
      options: [
        { id: 'share', label: 'Sharing' },
        { id: 'group', label: 'Grouping' },
      ],
      correct: kind,
      reasons: share
        ? {
            share: `Yes. It is shared among ${n} children. We know how many groups.`,
            group: `In grouping we know how many go in each group. Here we know ${n} children, not how many each gets.`,
          }
        : {
            share: `In sharing we know how many groups. Here we do not know how many bags. We know ${b} go in each bag.`,
            group: `Yes. We know ${b} go in each bag. We find how many bags.`,
          },
      rule: KIND_RULE,
    })
  )
  steps.push(
    choose({
      id: 'sg_clue',
      prompt: 'What do we know?',
      options: [
        { id: 'groups', label: 'How many groups' },
        { id: 'each', label: 'How many in each group' },
      ],
      correct: share ? 'groups' : 'each',
      reasons: share
        ? {
            groups: `Yes. There are ${n} children. We find how many each gets.`,
            each: `We do not know how many each child gets. That is what we find. We know there are ${n} children.`,
          }
        : {
            groups: `We do not know how many bags. That is what we find. We know ${b} go in each bag.`,
            each: `Yes. ${b} go in each bag. We find how many bags.`,
          },
      rule: KIND_RULE,
      after: share ? `Sharing: we know ${n} groups.` : `Grouping: we know ${b} in each group.`,
    })
  )
  steps.push(watch('sg_model', share ? `Let us share them onto ${n} plates, one plate for each child.` : `Let us fill bags. Each bag gets ${b}. We touch the pile for each bag.`, 2800))

  if (share) {
    steps.push(...dealSteps(n, chunks, thing, 'sg_deal'))
    const options = numberOptions(b, [b - 1, b + 1, n], 1)
    steps.push(
      choose({
        id: 'sg_each_gets',
        prompt: `How many ${thing.many} does each child get?`,
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(b),
        reasons: Object.fromEntries(options.map((x) => [String(x), x === b ? `Yes. Each plate has ${b}. ${total} shared among ${n} is ${b}.` : x === n ? `${n} is how many children there are. Count one plate: ${b}.` : `Count the ${thing.many} on one plate. There are ${b}.`])),
        rule: 'Each plate has the same. Count one plate.',
        after: `${total} ÷ ${n} = ${b}`,
      })
    )
  } else {
    for (let i = 0; i < n; i++) {
      steps.push({
        id: `sg_bag_${i}`,
        kind: 'tap',
        say: i === 0 ? `Touch the pile. Put ${b} in a bag.` : `Touch the pile. Fill the next bag with ${b}.`,
        after: `${i + 1} ${i === 0 ? 'bag' : 'bags'} filled.`,
        point: tapPoint('share_bag_tap', 'What do we touch to fill the next bag?', BAG_RULE),
        target: () => 'pile',
        check: (id) => (id === 'pile' ? null : `Touch the pile of ${thing.many}. Take ${b} for the next bag.`),
        label: (_id, hist) => String(hist.length + 1),
      })
    }
    const options = numberOptions(n, [n - 1, n + 1, b], 1)
    steps.push(
      choose({
        id: 'sg_bags',
        prompt: `How many bags do we need?`,
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(n),
        reasons: Object.fromEntries(options.map((x) => [String(x), x === n ? `Yes. We filled ${n} bags with ${b} in each. ${total} put in groups of ${b} is ${n}.` : x === b ? `${b} is how many go in each bag. Count the bags: ${n}.` : `Count the bags. We filled ${n}.`])),
        rule: 'Count the bags we filled.',
        after: `${total} ÷ ${b} = ${n}`,
      })
    )
  }
  steps.push(
    watch(
      'sg_done',
      share ? `${total} shared among ${n} is ${b} each. ${total} ÷ ${n} = ${b}. We knew how many groups.` : `${total} in groups of ${b} is ${n} bags. ${total} ÷ ${b} = ${n}. We knew how many in each group.`,
      3600
    )
  )

  return { tool: 'share_or_group', task, grade, level, seed: o.seed, kind, n, b, total, thing, situation, divisor, answer, chunks, steps }
}

/**
 * Look-alike sets: the same numbers, a different question. 12 mangoes shared among 3 children (4 each) and 12 mangoes with
 * 3 in each bag (4 bags) both use 12 and 3, but one asks how many each and the other how many bags.
 */
export const shareGroupLookAlikes = (seed: number, grade?: number) => {
  const g = gradeOf(grade) === 1 ? 2 : gradeOf(grade)
  const r = divRange(g)
  const rand = fresh(seed, 'share-group-look-alike')
  const a = pickInt(rand, r.n.min, r.n.max)
  const options = [] as number[]
  for (let v = r.n.min; v <= Math.min(r.n.max, r.b.max); v++) if (v !== a) options.push(v)
  const c = options[pickInt(rand, 0, options.length - 1)]
  const t = a * c
  return {
    why: 'Look at what we know. Sharing: we know how many groups. Grouping: we know how many in each group. The same numbers can ask different questions.',
    items: [
      { item: { n: a, b: c }, note: `${t} shared among ${a} children: we know ${a} groups, and find ${c} each.` },
      { item: { n: c, b: a }, note: `${t} with ${a} in each bag: we know ${a} in each group, and find ${c} bags.` },
      { item: { n: c, b: a }, note: `${t} shared among ${c} children: we know ${c} groups, and find ${a} each.` },
    ] as { item: { n: number; b: number }; note: string }[],
  }
}
