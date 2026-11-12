/**
 * Number bonds for 5, 10 and (at the end of Grade 1) up to 20: part and part make the whole. The child sees things in a
 * ten frame and a bond diagram, finds the whole or the missing part, and lists all the ways to make a number in order
 * (the first part goes up by 1, the other goes down by 1). Pure logic.
 * Mirrors backend/engine/packs/maths/numberSense/bonds.js (generated: npm run gen:engine).
 */
import { pickInt } from '../../../core/random'
import { patternChoices, patternHelp, patternSentence, type PatternStep } from '../../../core/pattern'
import { choose, fresh, gradeOf, inRange, numberOptions, otherThing, pickThing, watch, type NsRange, type NsSceneBase, type NsSceneOptions, type NsStep, type NsThing } from './shared'

export type BondTask = 'bond_whole' | 'bond_missing' | 'bond_ways'
export const BOND_TASKS: BondTask[] = ['bond_whole', 'bond_missing', 'bond_ways']

export const BOND_RULE = 'Part and part make the whole.'

/** Any whole the tool can play: 3 to 20 (a whole of 2 is only 1 and 1). */
export const BOND_ANY: NsRange = { min: 3, max: 20 }

/** The whole at a ladder level: 5, then 10 (two levels), then 11 to 20. */
export const bondRange = (level: number): NsRange => (level <= 0 ? { min: 5, max: 5 } : level <= 2 ? { min: 10, max: 10 } : { min: 11, max: 20 })

export type BondScene = NsSceneBase & {
  tool: 'number_bonds'
  whole: number
  partA: number
  partB: number
  /** What the child does not see: the whole, the second part, or nothing. */
  hide: 'whole' | 'b' | 'none'
  thingA: NsThing
  thingB: NsThing
  /** All the ways, in order: [first part, other part]. */
  ways: [number, number][]
  /** How many ways are given before the child predicts (all_ways). */
  given: number
}

const BOND_THINGS = ['mango', 'apple', 'bead', 'bottle_top', 'egg', 'block', 'counter', 'orange']

/** Every way to make n with two parts, in order: 0 and n, 1 and n-1, ... n and 0. */
export const allWays = (n: number): [number, number][] => Array.from({ length: n + 1 }, (_, k) => [k, n - k] as [number, number])

/** Is this a true bond? */
export const isBond = (a: number, b: number, whole: number) => Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0 && a + b === whole

export const bondScene = (o: NsSceneOptions): BondScene => {
  const grade = gradeOf(o.grade)
  const task = (BOND_TASKS.includes(o.task as BondTask) ? o.task : 'bond_whole') as BondTask
  const level = Math.max(0, Math.min(3, Math.trunc(Number(o.level)) || 0))
  const range = bondRange(level)
  const whole = inRange(o.n, BOND_ANY) ? (o.n as number) : pickInt(fresh(o.seed, `bond-whole|${task}|${level}`), range.min, range.max)
  const rand = fresh(o.seed, `bond-part|${whole}`)
  // above 10, half the time a part is 10 (10 and a few more: the way to 20)
  const partA = whole > 10 && rand() < 0.5 ? 10 : pickInt(rand, 1, whole - 1)
  const partB = whole - partA
  const thingA = pickThing(o.seed, 'bond-a', BOND_THINGS)
  const thingB = otherThing(o.seed, 'bond-b', thingA.id, BOND_THINGS)
  const A = partA
  const B = partB
  const steps: NsStep[] = []
  const join = `${A} and ${B} make ${whole}.`

  const roleStep = (find: 'whole' | 'part') =>
    choose({
      id: 'bond_role',
      prompt: find === 'whole' ? 'We know both parts. What do we find?' : 'We know the whole and one part. What do we find?',
      options: [
        { id: 'whole', label: 'The whole (all together)' },
        { id: 'part', label: 'A part (some of it)' },
      ],
      correct: find,
      reasons: {
        whole: find === 'whole' ? 'Yes. We put the two parts together to find the whole.' : 'We already know the whole. The part is missing.',
        part: find === 'part' ? 'Yes. The whole is given. We find the part that is missing.' : 'We already know both parts. The whole is missing.',
      },
      rule: BOND_RULE,
    })

  if (task === 'bond_whole') {
    steps.push(roleStep('whole'))
    const options = numberOptions(whole, [partA, whole + 1, whole - 1], 1)
    const reasons: Record<string, string> = {}
    for (const x of options) {
      reasons[String(x)] =
        x === whole
          ? `Yes. ${join}`
          : x === partA || x === partB
            ? `${x} is only one part. The whole is all of it: ${join}`
            : `Not ${x}. Put the parts together: ${join}`
    }
    steps.push(
      choose({
        id: 'bond_altogether',
        prompt: `${A} and ${B} make how many?`,
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(whole),
        reasons,
        rule: BOND_RULE,
        after: join,
      })
    )
    steps.push(watch('bond_done', `The whole is ${whole}. The parts are ${A} and ${B}.`, 2600))
  } else if (task === 'bond_missing') {
    steps.push(roleStep('part'))
    const options = numberOptions(partB, [whole, partA, partB + 1], 1)
    const reasons: Record<string, string> = {}
    for (const x of options) {
      reasons[String(x)] =
        x === partB
          ? `Yes. The empty places show ${partB}. ${join}`
          : x === whole
            ? `${whole} is the whole. We want the missing part.`
            : x === partA
              ? `${partA} is the part we can see. We want the other part.`
              : `Count the empty places. There are ${partB}, not ${x}.`
    }
    steps.push(
      choose({
        id: 'bond_missing',
        prompt: `${whole} is the whole. ${A} is one part. What is the other part?`,
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(partB),
        reasons,
        rule: BOND_RULE,
        after: join,
      })
    )
    steps.push(watch('bond_done', `Check: ${A} and ${B} make ${whole}.`, 2600))
  } else {
    steps.push(watch('ways_intro', `Let us find every way to make ${whole}. We go in order. ${allWays(whole)[0].join(' and ')}, then ${allWays(whole)[1].join(' and ')}.`, 3200))
    const asked = Math.min(3, whole - 1)
    for (let k = 2; k < 2 + asked; k++) {
      const shown = Array.from({ length: k }, (_, i) => whole - i)
      const p: PatternStep = { shown, note: 'The first part goes up by 1. The other part goes down by 1', next: whole - k }
      const options = patternChoices(p, 3)
      const reasons: Record<string, string> = {}
      for (const x of options) reasons[String(x)] = x === p.next ? `Yes. ${k} and ${p.next} make ${whole}. ${patternSentence(p)}` : `${patternHelp(p)} ${k} and ${p.next} make ${whole}.`
      steps.push(
        choose({
          id: 'bond_next_way',
          meta: { row: k },
          prompt: `${k} and ___ make ${whole}.`,
          options: options.map((x) => ({ id: String(x), label: String(x) })),
          correct: String(p.next),
          reasons,
          rule: 'The first part goes up by 1. The other part goes down by 1.',
          after: `${k} and ${p.next} make ${whole}.`,
        })
      )
    }
    const turn = Math.min(2, Math.floor(whole / 2))
    steps.push(watch('ways_done', `That is every way to make ${whole}. They turn around: ${turn} and ${whole - turn} is the same as ${whole - turn} and ${turn}.`, 4200))
  }
  return {
    tool: 'number_bonds',
    task,
    grade,
    level,
    seed: o.seed,
    whole,
    partA,
    partB,
    hide: task === 'bond_whole' ? 'whole' : task === 'bond_missing' ? 'b' : 'none',
    thingA,
    thingB,
    ways: allWays(whole),
    given: 2,
    steps,
  }
}
