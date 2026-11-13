/**
 * Repeated subtraction on a number line this tool draws itself: start at the total and take away the same group again and
 * again, hop by hop back to 0 (12 − 3 − 3 − 3 − 3 = 0). Four hops, so 12 ÷ 3 = 4. Every landing is said as text.
 * Grades 2 and 3 only (Grade 1 has no division). At most 5 hops. Exact divisions only. Pure logic.
 * Mirrors backend/engine/packs/maths/groups/backHops.js (generated: npm run gen:engine).
 */
import { pickInt, pickOne } from '../../../core/random'
import { choose, fresh, gradeOf, numberOptions, watch, type NsStep } from '../numberSense/shared'
import { BACK_MAX_HOPS, backFits, backSteps, backStepsAt, gpOffers, repeatedTake, type GpSceneBase, type GpSceneOptions } from './shared'

export type BackTask = 'back_hops'
export const BACK_TASKS: BackTask[] = ['back_hops']

export const BACK_RULE = 'Every hop takes away the same. Take it away again.'

/** How many hops are asked before the rest just play. */
export const BACK_ASKED = 3

export type BackScene = GpSceneBase & {
  tool: 'repeated_subtraction'
  task: BackTask
  /** Hops back (also the answer to the division). */
  n: number
  /** The size of a hop: how many we take away each time. */
  b: number
  /** Where we start. */
  total: number
}

export const backScene = (o: GpSceneOptions): BackScene => {
  const grade = gradeOf(o.grade)
  const task: BackTask = gpOffers('repeated_subtraction', o.task, Math.max(2, grade)) ? (o.task as BackTask) : 'back_hops'
  const level = Math.max(0, Math.min(1, Math.trunc(Number(o.level)) || 0))
  const given = Number.isInteger(o.n) && (o.n as number) >= 2 && (o.n as number) <= BACK_MAX_HOPS ? (o.n as number) : undefined
  const b =
    Number.isInteger(o.b) && backSteps(grade).includes(o.b as number)
      ? (o.b as number)
      : pickOne(fresh(o.seed, `back-b|${grade}|${level}`), backStepsAt(grade, level))
  const n = given !== undefined && backFits(grade, given, b) ? given : pickInt(fresh(o.seed, `back-n|${grade}|${b}`), 2, BACK_MAX_HOPS)
  const total = n * b
  const steps: NsStep[] = []

  steps.push(watch('bk_intro', `We start at ${total}. We take away ${b} again and again, until we get to 0.`, 3000))
  steps.push({ ...watch('bk_hop_1', `Take away ${b}. We land on ${total - b}.`, 1800), meta: { hop: 1 } })
  const askedUntil = Math.min(n, 1 + BACK_ASKED)
  for (let i = 2; i <= n; i++) {
    const land = total - i * b
    const prev = total - (i - 1) * b
    if (i <= askedUntil) {
      const options = numberOptions(land, [prev, land + 1, land - 1, land - b], 0)
      steps.push(
        choose({
          id: 'back_next',
          meta: { hop: i },
          prompt: `Take away ${b} more. Where do we land?`,
          options: options.map((x) => ({ id: String(x), label: String(x) })),
          correct: String(land),
          reasons: Object.fromEntries(
            options.map((x) => [
              String(x),
              x === land ? `Yes. ${prev} take away ${b} is ${land}.` : x === prev ? `${prev} is where we are now. Take away ${b} to land on ${land}.` : `From ${prev}, take away ${b}. We land on ${land}, not ${x}.`,
            ])
          ),
          rule: BACK_RULE,
          after: land === 0 ? `We reached 0.` : `${prev} − ${b} = ${land}`,
        })
      )
    } else {
      steps.push({ ...watch(`bk_hop_${i}`, `Take away ${b} more. We land on ${land}.`, 1300), meta: { hop: i } })
    }
  }
  steps.push(watch('bk_sum', `${repeatedTake(n, b)}. We took away ${b}, ${n} times.`, 3200))
  const hopOptions = numberOptions(n, [n - 1, n + 1, b], 1)
  steps.push(
    choose({
      id: 'back_hops_count',
      prompt: `How many hops did it take to get to 0?`,
      options: hopOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(n),
      reasons: Object.fromEntries(hopOptions.map((x) => [String(x), x === n ? `Yes. ${n} hops. Each hop took away ${b}.` : x === b ? `${b} is the size of each hop. Count the hops: ${n}.` : `Count the hops. There are ${n}.`])),
      rule: 'Count the hops back to 0.',
    })
  )
  const divOptions = numberOptions(n, [n - 1, n + 1, b], 1)
  steps.push(
    choose({
      id: 'back_divide',
      prompt: `${total} take away ${b}, ${n} times, makes 0. So ${total} ÷ ${b} = ?`,
      options: divOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(n),
      reasons: Object.fromEntries(divOptions.map((x) => [String(x), x === n ? `Yes. ${n} groups of ${b} fit into ${total}. ${total} ÷ ${b} = ${n}.` : `Count the hops, not the size of a hop. ${n} hops of ${b}, so ${total} ÷ ${b} = ${n}.`])),
      rule: 'The number of hops back to 0 is the answer to the division.',
      after: `${total} ÷ ${b} = ${n}`,
    })
  )
  steps.push(watch('bk_done', `${repeatedTake(n, b)}. ${n} hops, so ${total} ÷ ${b} = ${n}.`, 3400))
  return { tool: 'repeated_subtraction', task, grade, level, seed: o.seed, n, b, total, steps }
}
