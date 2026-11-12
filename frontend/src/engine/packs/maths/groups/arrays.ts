/**
 * Arrays: things in rows and columns. The child reads "3 rows of 5", counts on row by row, and finds the total
 * (3 x 5 = 15). Then the array is turned a quarter turn and it is 5 rows of 3: the total is the same, so 3 x 5 = 5 x 3.
 * Grades 2 and 3 only (Grade 1 has no multiplication). Pure logic.
 * Mirrors backend/engine/packs/maths/groups/arrays.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a row is r0, r1, ... (counted before the turn).
 */
import { choose, gradeOf, inRange, numberOptions, pickThing, tapPoint, watch, type NsStep, type NsThing } from '../numberSense/shared'
import { arrayRange, gpOffers, gpPick, repeatedSum, type GpSceneBase, type GpSceneOptions } from './shared'

export type ArrayTask = 'array_read' | 'array_turn'
export const ARRAY_TASKS: ArrayTask[] = ['array_read', 'array_turn']

export const ARRAY_RULE = 'Rows go across. Count the rows, then count along one row.'

export type ArrayScene = GpSceneBase & {
  tool: 'arrays'
  task: ArrayTask
  /** Rows. */
  n: number
  /** In each row (columns). */
  b: number
  thing: NsThing
  total: number
}

export const rowId = (i: number) => `r${i}`

const ARRAY_THINGS = ['mango', 'orange', 'apple', 'egg', 'bottle_top', 'bead', 'block', 'counter', 'star']

export const arrayScene = (o: GpSceneOptions): ArrayScene => {
  const grade = gradeOf(o.grade)
  const asked = ARRAY_TASKS.includes(o.task as ArrayTask) ? (o.task as ArrayTask) : 'array_read'
  const task: ArrayTask = gpOffers('arrays', asked, Math.max(2, grade)) ? asked : 'array_read'
  const level = Math.max(0, Math.min(1, Math.trunc(Number(o.level)) || 0))
  const r = arrayRange(grade)
  const n = inRange(o.n, r.n) ? (o.n as number) : gpPick(o.seed, `ar-n|${task}|${grade}`, r.n)
  let b = inRange(o.b, r.b) ? (o.b as number) : gpPick(o.seed, `ar-b|${task}|${grade}|${n}`, r.b)
  // a turn only teaches something when rows and columns differ
  if (task === 'array_turn' && b === n) b = b === r.b.max ? b - 1 : b + 1
  const thing = pickThing(o.seed, 'ar-thing', ARRAY_THINGS)
  const total = n * b
  const sum = repeatedSum(n, b)
  const steps: NsStep[] = []

  if (task === 'array_read') {
    steps.push(watch('ar_intro', 'This is an array. The things are in rows and columns. A row goes across.', 2800))
    const rowOptions = numberOptions(n, [n - 1, n + 1, b], 1)
    steps.push(
      choose({
        id: 'array_rows',
        prompt: 'How many rows are there?',
        options: rowOptions.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(n),
        reasons: Object.fromEntries(rowOptions.map((x) => [String(x), x === n ? `Yes. Rows go across. There are ${n} rows.` : x === b ? `${b} is how many are in each row. Count the rows going down: ${n}.` : `Rows go across. Count them going down: ${n}, not ${x}.`])),
        rule: ARRAY_RULE,
      })
    )
    const colOptions = numberOptions(b, [b - 1, b + 1, n], 1)
    steps.push(
      choose({
        id: 'array_in_row',
        prompt: 'How many are in each row?',
        options: colOptions.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(b),
        reasons: Object.fromEntries(colOptions.map((x) => [String(x), x === b ? `Yes. Each row has ${b}.` : x === n ? `${n} is how many rows there are. Count along one row: ${b}.` : `Count along one row. It has ${b}, not ${x}.`])),
        rule: ARRAY_RULE,
        after: `${n} rows of ${b}.`,
      })
    )
    for (let i = 0; i < n; i++) {
      steps.push({
        id: `ar_tap_${i}`,
        kind: 'tap',
        say: i === 0 ? 'Touch the first row. How many so far?' : `Touch the next row. Count on from ${i * b}.`,
        after: i === 0 ? `${b} so far.` : `${i * b} and ${b} more is ${(i + 1) * b}.`,
        point: tapPoint('array_row_tap', 'Which row do we add next?', 'Add one row at a time.'),
        target: () => rowId(i),
        check: (id) => (id === rowId(i) ? null : `Not that one. Touch row ${i + 1}.`),
        label: () => String((i + 1) * b),
      })
    }
    const options = numberOptions(total, [total - b, total + b, total + 1], 1)
    steps.push(
      choose({
        id: 'array_total',
        prompt: `${n} rows of ${b}. How many altogether?`,
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(total),
        reasons: Object.fromEntries(options.map((x) => [String(x), x === total ? `Yes. ${sum} = ${total}. So ${n} × ${b} = ${total}.` : `Add the rows: ${sum}. Altogether there are ${total}.`])),
        rule: 'Altogether means every row added together.',
        after: `${sum} = ${total}`,
      })
    )
    steps.push(watch('ar_done', `${n} rows of ${b} is ${total} altogether. ${n} × ${b} = ${total}.`, 3200))
  } else {
    steps.push(watch('ar_intro', `${n} rows of ${b}. ${n} × ${b} = ${total}.`, 2600))
    steps.push(watch('ar_turn', 'Now we turn it a quarter turn.', 2600))
    const rowOptions = numberOptions(b, [n, b + 1, b - 1], 1)
    steps.push(
      choose({
        id: 'array_turned_rows',
        prompt: 'How many rows are there now?',
        options: rowOptions.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(b),
        reasons: Object.fromEntries(rowOptions.map((x) => [String(x), x === b ? `Yes. Now there are ${b} rows, with ${n} in each row.` : x === n ? `${n} is how many are in each row now. Count the rows going down: ${b}.` : `Count the rows going down. There are ${b} now.`])),
        rule: ARRAY_RULE,
        after: `${b} rows of ${n}.`,
      })
    )
    steps.push(
      choose({
        id: 'array_same_total',
        prompt: `Is the total still ${total}?`,
        options: [
          { id: 'same', label: `Yes, still ${total}` },
          { id: 'changed', label: 'No, it changed' },
        ],
        correct: 'same',
        reasons: {
          same: `Yes. We only turned it. Nothing was added or taken away.`,
          changed: `Nothing was added or taken away. We only turned it, so the total is still ${total}.`,
        },
        rule: 'Turning an array does not change how many.',
      })
    )
    const options = numberOptions(total, [total + b, total - n, total + n], 1)
    steps.push(
      choose({
        id: 'array_turned_fact',
        prompt: `${n} × ${b} = ${total}. So ${b} × ${n} = ?`,
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(total),
        reasons: Object.fromEntries(options.map((x) => [String(x), x === total ? `Yes. ${b} × ${n} = ${total}. It is the same array, turned.` : `It is the same array, turned. The total stays ${total}.`])),
        rule: 'Turning an array does not change how many.',
      })
    )
    steps.push(watch('ar_done', `${n} × ${b} = ${b} × ${n} = ${total}. We can multiply in either order.`, 3400))
  }

  return { tool: 'arrays', task, grade, level, seed: o.seed, n, b, thing, total, steps }
}
