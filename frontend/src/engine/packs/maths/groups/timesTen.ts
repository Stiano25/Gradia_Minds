/**
 * Times ten with bundles: n bundles of ten sticks is n tens, which is n x 10. The child counts the bundles in tens
 * (10, 20, 30), says how many tens, and then how many sticks: 4 bundles = 4 tens = 4 x 10 = 40. Grades 2 and 3
 * (Grade 2 to 10 x 10 = 100, Grade 3 to 9 x 10 = 90). Pure logic.
 * Mirrors backend/engine/packs/maths/groups/timesTen.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a bundle is b0, b1, ...
 */
import { choose, gradeOf, inRange, numberOptions, tapPoint, watch, type NsStep } from '../numberSense/shared'
import { gpPick, tenRange, type GpSceneBase, type GpSceneOptions } from './shared'

export type TenTask = 'ten_bundles'
export const TEN_TASKS: TenTask[] = ['ten_bundles']

export const TEN_RULE = 'One bundle is one ten. Count in tens.'

export type TimesTenScene = GpSceneBase & {
  tool: 'times_ten'
  task: TenTask
  /** Bundles of ten. */
  n: number
  total: number
}

export const bundleId = (i: number) => `b${i}`

export const timesTenScene = (o: GpSceneOptions): TimesTenScene => {
  const grade = gradeOf(o.grade) === 1 ? 2 : gradeOf(o.grade)
  const level = Math.max(0, Math.min(1, Math.trunc(Number(o.level)) || 0))
  const range = tenRange(grade, level)
  const n = inRange(o.n, tenRange(grade, 1)) ? (o.n as number) : gpPick(o.seed, `tt-n|${grade}|${level}`, range)
  const total = n * 10
  const steps: NsStep[] = []
  steps.push(watch('tt_intro', `${n} bundles. Each bundle has 10 sticks.`, 2600))
  for (let i = 0; i < n; i++) {
    steps.push({
      id: `tt_tap_${i}`,
      kind: 'tap',
      say: i === 0 ? 'Touch the first bundle. It has 10 sticks.' : `Touch the next bundle. Count on from ${i * 10}.`,
      after: i === 0 ? '10 sticks so far.' : `${i * 10} and 10 more is ${(i + 1) * 10}.`,
      point: tapPoint('bundle_tap', 'Which bundle do we count next?', TEN_RULE),
      target: () => bundleId(i),
      check: (id) => (id === bundleId(i) ? null : `Not that one. Touch bundle ${i + 1}.`),
      label: () => String((i + 1) * 10),
    })
  }
  const tensOptions = numberOptions(n, [n - 1, n + 1], 1)
  steps.push(
    choose({
      id: 'tens_how_many',
      prompt: 'How many tens are there?',
      options: tensOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(n),
      reasons: Object.fromEntries(tensOptions.map((x) => [String(x), x === n ? `Yes. Each bundle is one ten. ${n} bundles is ${n} tens.` : `Each bundle is one ten. Count the bundles: ${n} tens.`])),
      rule: TEN_RULE,
      after: `${n} tens`,
    })
  )
  const options = numberOptions(total, [total - 10, total + 10, total + 1], 1)
  steps.push(
    choose({
      id: 'tens_times',
      prompt: `${n} tens is ${n} × 10. How many sticks?`,
      options: options.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(total),
      reasons: Object.fromEntries(
        options.map((x) => [
          String(x),
          x === total ? `Yes. ${n} tens is ${total}. So ${n} × 10 = ${total}.` : x === n ? `${n} is how many tens. Each ten is 10 sticks, so ${n} tens is ${total}.` : `Count in tens: ${Array.from({ length: n }, (_, k) => (k + 1) * 10).join(', ')}. It is ${total}.`,
        ])
      ),
      rule: 'n tens is n × 10. Count in tens.',
      after: `${n} × 10 = ${total}`,
    })
  )
  steps.push(
    watch(
      'tt_done',
      n === 10 ? `10 bundles of ten make 100 sticks. 10 × 10 = 100.` : `${n} bundles of ten are ${n} tens. ${n} × 10 = ${total}. The ones place is 0.`,
      3200
    )
  )
  return { tool: 'times_ten', task: 'ten_bundles', grade, level, seed: o.seed, n, total, steps }
}
