/**
 * Skip counting and repeated addition on a number line this tool draws itself: hops of the group size, with every
 * landing said as text (4, 8, 12). Skip counting (Grade 1 by 2, 5 and 10, within 20) only counts. From Grade 2 the same
 * hops become repeated addition (4 + 4 + 4 = 12) and then multiplication (3 x 4 = 12). Pure logic.
 * Mirrors backend/engine/packs/maths/groups/skipLine.js (generated: npm run gen:engine).
 */
import { choose, fresh, gradeOf, numberOptions, watch, type NsStep } from '../numberSense/shared'
import { gpOffers, repeatedSum, skipCounts, skipFits, skipMaxHops, skipSteps, skipStepsAt, type GpSceneBase, type GpSceneOptions } from './shared'
import { pickInt, pickOne } from '../../../core/random'

export type SkipTask = 'skip_count' | 'skip_times'
export const SKIP_TASKS: SkipTask[] = ['skip_count', 'skip_times']

export const SKIP_RULE = 'Every hop is the same size. Add it on.'

/** How many hops are asked before the rest just play. */
export const SKIP_ASKED = 3

export type SkipScene = GpSceneBase & {
  tool: 'skip_line'
  task: SkipTask
  /** Hops. */
  n: number
  /** The size of a hop (and what we count by). */
  b: number
  total: number
}

export const skipScene = (o: GpSceneOptions): SkipScene => {
  const grade = gradeOf(o.grade)
  const asked = SKIP_TASKS.includes(o.task as SkipTask) ? (o.task as SkipTask) : 'skip_count'
  const task: SkipTask = gpOffers('skip_line', asked, grade) ? asked : 'skip_count'
  const level = Math.max(0, Math.min(3, Math.trunc(Number(o.level)) || 0))
  const given = Number.isInteger(o.n) ? (o.n as number) : undefined
  // the step: the one asked for if it fits, else one the ladder level uses (and that allows the hops asked for)
  const fitsN = (s: number) => given === undefined || (given >= 2 && given <= skipMaxHops(task, grade, s))
  const pool = skipStepsAt(task, grade, level).filter(fitsN)
  const any = skipSteps(task, grade).filter(fitsN)
  const b =
    Number.isInteger(o.b) && skipSteps(task, grade).includes(o.b as number) && fitsN(o.b as number)
      ? (o.b as number)
      : pickOne(fresh(o.seed, `skip-b|${task}|${grade}|${level}`), pool.length ? pool : any.length ? any : skipSteps(task, grade))
  const maxHops = skipMaxHops(task, grade, b)
  const n = given !== undefined && skipFits(task, grade, given, b) ? given : pickInt(fresh(o.seed, `skip-n|${task}|${grade}|${b}`), Math.min(3, maxHops), maxHops)
  const total = n * b
  const steps: NsStep[] = []

  steps.push(watch('sk_intro', task === 'skip_count' ? `We count in ${b}s. We start at 0. Every hop is ${b}.` : `We hop ${b} each time. We start at 0. We make ${n} hops.`, 2800))
  steps.push({ ...watch('sk_hop_1', `Hop ${b}. We land on ${b}.`, 1700), meta: { hop: 1 } })
  const askedUntil = Math.min(n, 1 + SKIP_ASKED)
  for (let i = 2; i <= n; i++) {
    const land = i * b
    const prev = (i - 1) * b
    if (i <= askedUntil) {
      const options = numberOptions(land, [prev, land + 1, land - 1, land + b], 1)
      steps.push(
        choose({
          id: 'skip_next',
          meta: { hop: i },
          prompt: `Hop ${b} more. Where do we land?`,
          options: options.map((x) => ({ id: String(x), label: String(x) })),
          correct: String(land),
          reasons: Object.fromEntries(
            options.map((x) => [
              String(x),
              x === land ? `Yes. ${prev} and ${b} more is ${land}. We say ${skipCounts(i, b)}.` : x === prev ? `${prev} is where we are now. Hop ${b} more to ${land}.` : x === land + b ? `That is one hop too far. One hop of ${b} from ${prev} lands on ${land}.` : `From ${prev}, hop ${b}. We land on ${land}, not ${x}.`,
            ])
          ),
          rule: SKIP_RULE,
          after: `${skipCounts(i, b)}`,
        })
      )
    } else {
      steps.push({ ...watch(`sk_hop_${i}`, `Hop ${b} more. We land on ${land}.`, 1200), meta: { hop: i } })
    }
  }
  if (task === 'skip_count') {
    steps.push(watch('sk_done', `We counted by ${b}s: ${skipCounts(n, b)}. ${n} hops.`, 3200))
  } else {
    const sum = repeatedSum(n, b)
    steps.push(watch('sk_add', `${sum} = ${total}. We added ${b} each hop, ${n} times.`, 3200))
    const options = numberOptions(total, [total - b, total + b, total + 1], 1)
    steps.push(
      choose({
        id: 'skip_times_fact',
        prompt: `${n} hops of ${b}. ${n} × ${b} = ?`,
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(total),
        reasons: Object.fromEntries(options.map((x) => [String(x), x === total ? `Yes. ${n} × ${b} is the same as ${sum}. It is ${total}.` : `${n} × ${b} means ${n} hops of ${b}: ${skipCounts(n, b)}. It is ${total}.`])),
        rule: 'Times means that many hops of the same size.',
        after: `${n} × ${b} = ${total}`,
      })
    )
    steps.push(watch('sk_done', `${sum} = ${total}. ${n} × ${b} = ${total}. We said ${skipCounts(n, b)}.`, 3400))
  }
  return { tool: 'skip_line', task, grade, level, seed: o.seed, n, b, total, steps }
}
