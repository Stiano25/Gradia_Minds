/**
 * Multiplication and division link: one picture (an array, or equal groups) gives a fact family. The picture stays the same:
 *   3 × 4 = 12   (3 groups of 4)
 *   4 × 3 = 12   (4 groups of 3)
 *   12 ÷ 3 = 4   (12 shared among 3 groups: 4 in each)
 *   12 ÷ 4 = 3   (12 put in groups of 4: 3 groups)
 * Grades 2 and 3 only. The two numbers differ (3 × 3 has only two facts). Exact divisions only. Pure logic.
 * Mirrors backend/engine/packs/maths/groups/factFamily.js (generated: npm run gen:engine).
 */
import { choose, fresh, gradeOf, inRange, numberOptions, pickThing, shuffled, watch, type NsStep, type NsThing } from '../numberSense/shared'
import { arrayRange, gpOffers, gpPick, type GpSceneBase, type GpSceneOptions } from './shared'

export type FamilyTask = 'family_array' | 'family_groups'
export const FAMILY_TASKS: FamilyTask[] = ['family_array', 'family_groups']

export const FAMILY_RULE = 'Multiplying and dividing go together. Three numbers make four facts.'

export type FamilyFact = { id: 'times_a' | 'times_b' | 'divide_a' | 'divide_b'; text: string; hidden: string; words: string }

export type FamilyScene = GpSceneBase & {
  tool: 'fact_family'
  task: FamilyTask
  /** Rows of an array, or groups. */
  n: number
  /** In each row or group. */
  b: number
  total: number
  thing: NsThing
  /** The four facts, in the order they are asked. `hidden` is the fact with its answer left out. */
  facts: FamilyFact[]
}

const FAMILY_THINGS = ['mango', 'orange', 'apple', 'egg', 'bottle_top', 'bead', 'block', 'counter', 'star']

/** The four facts for n groups of b. */
export const familyFacts = (n: number, b: number): FamilyFact[] => {
  const total = n * b
  return [
    { id: 'times_a', text: `${n} × ${b} = ${total}`, hidden: `${n} × ${b} = ?`, words: `${n} groups of ${b}` },
    { id: 'times_b', text: `${b} × ${n} = ${total}`, hidden: `${b} × ${n} = ?`, words: `${b} groups of ${n}` },
    { id: 'divide_a', text: `${total} ÷ ${n} = ${b}`, hidden: `${total} ÷ ${n} = ?`, words: `${total} shared among ${n} groups` },
    { id: 'divide_b', text: `${total} ÷ ${b} = ${n}`, hidden: `${total} ÷ ${b} = ?`, words: `${total} put in groups of ${b}` },
  ]
}

export const familyScene = (o: GpSceneOptions): FamilyScene => {
  const grade = gradeOf(o.grade)
  const asked = FAMILY_TASKS.includes(o.task as FamilyTask) ? (o.task as FamilyTask) : 'family_array'
  const task: FamilyTask = gpOffers('fact_family', asked, Math.max(2, grade)) ? asked : 'family_array'
  const level = Math.max(0, Math.min(1, Math.trunc(Number(o.level)) || 0))
  const r = arrayRange(grade)
  const n = inRange(o.n, r.n) ? (o.n as number) : gpPick(o.seed, `fam-n|${task}|${grade}`, r.n)
  let b = inRange(o.b, r.b) ? (o.b as number) : gpPick(o.seed, `fam-b|${task}|${grade}|${n}`, r.b)
  // with equal numbers the family has only two facts
  if (b === n) b = b === r.b.max ? b - 1 : b + 1
  const thing = pickThing(o.seed, 'fam-thing', FAMILY_THINGS)
  const total = n * b
  const facts = familyFacts(n, b)
  const array = task === 'family_array'
  const word = array ? 'rows' : 'groups'
  const steps: NsStep[] = []

  steps.push(
    watch(
      'fam_intro',
      array ? `${n} rows of ${b}. ${total} ${thing.many} altogether. The picture stays the same. It tells us four facts.` : `${n} groups of ${b}. ${total} ${thing.many} altogether. The picture stays the same. It tells us four facts.`,
      3400
    )
  )
  const timesA = numberOptions(total, [total - b, total + b, total + 1], 1)
  steps.push(
    choose({
      id: 'fam_times',
      prompt: `${n} ${word} of ${b}. ${n} × ${b} = ?`,
      options: timesA.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(total),
      reasons: Object.fromEntries(timesA.map((x) => [String(x), x === total ? `Yes. ${n} × ${b} = ${total}.` : `${n} ${word} of ${b} is ${total} altogether. Count ${word} of ${b}.`])),
      rule: 'Times means that many groups of the same size.',
      after: facts[0].text,
    })
  )
  const timesB = numberOptions(total, [total + n, total - n, total + 1], 1)
  steps.push(
    choose({
      id: 'fam_turned',
      prompt: array ? `Turn the picture: ${b} rows of ${n}. ${b} × ${n} = ?` : `Look the other way: ${b} groups of ${n}. ${b} × ${n} = ?`,
      options: timesB.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(total),
      reasons: Object.fromEntries(timesB.map((x) => [String(x), x === total ? `Yes. ${b} × ${n} = ${total}. It is the same picture, so the same total.` : `It is the same picture, so the total is still ${total}.`])),
      rule: 'The same things, so the same total. We can multiply in either order.',
      after: facts[1].text,
    })
  )
  const shareOptions = numberOptions(b, [n, b + 1, b - 1], 1)
  steps.push(
    choose({
      id: 'fam_share',
      prompt: `Share the ${total} ${thing.many} among ${n} groups. ${total} ÷ ${n} = ?`,
      options: shareOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(b),
      reasons: Object.fromEntries(
        shareOptions.map((x) => [String(x), x === b ? `Yes. ${n} × ${b} = ${total}, so ${total} ÷ ${n} = ${b}. Dividing undoes multiplying.` : x === n ? `${n} is how many groups there are. Each group has ${b}, so ${total} ÷ ${n} = ${b}.` : `${n} × ${b} = ${total}, so ${total} ÷ ${n} = ${b}.`])
      ),
      rule: 'Division undoes multiplication: think of the times fact.',
      after: facts[2].text,
    })
  )
  const groupOptions = numberOptions(n, [b, n + 1, n - 1], 1)
  steps.push(
    choose({
      id: 'fam_group',
      prompt: `Put the ${total} ${thing.many} in groups of ${b}. ${total} ÷ ${b} = ?`,
      options: groupOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(n),
      reasons: Object.fromEntries(
        groupOptions.map((x) => [String(x), x === n ? `Yes. ${n} × ${b} = ${total}, so ${total} ÷ ${b} = ${n}. There are ${n} groups of ${b}.` : x === b ? `${b} is how many are in each group. Count the groups: ${n}, so ${total} ÷ ${b} = ${n}.` : `${n} × ${b} = ${total}, so ${total} ÷ ${b} = ${n}.`])
      ),
      rule: 'Division undoes multiplication: think of the times fact.',
      after: facts[3].text,
    })
  )
  // which fact does not belong: a made-up fact that uses the same numbers the wrong way round
  const wrong = `${total} ÷ ${n} = ${n}`
  const odd = shuffled(fresh(o.seed, `fam-odd|${n}|${b}`), [
    { id: 'wrong', label: wrong },
    { id: 'divide_b', label: facts[3].text },
    { id: 'times_b', label: facts[1].text },
  ])
  steps.push(
    choose({
      id: 'fam_odd',
      prompt: `Which one does not belong in this family?`,
      options: odd,
      correct: 'wrong',
      reasons: {
        wrong: `Yes. ${total} ÷ ${n} = ${b}, not ${n}. It does not match the picture.`,
        divide_b: `${facts[3].text} is a fact from this picture. Look for the one that does not match.`,
        times_b: `${facts[1].text} is a fact from this picture. Look for the one that does not match.`,
      },
      rule: 'Every fact in the family uses the same three numbers.',
    })
  )
  steps.push(watch('fam_done', `${facts[0].text}, ${facts[1].text}, ${facts[2].text} and ${facts[3].text}. Three numbers, four facts.`, 3600))

  return { tool: 'fact_family', task, grade, level, seed: o.seed, n, b, total, thing, facts, steps }
}
