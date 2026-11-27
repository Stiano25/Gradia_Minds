/**
 * Counting one to one: the child touches each thing once and each touched thing gets its number. The last number
 * tells how many. Then the question "So how many are there?" with a reason for every wrong number. Things in a line
 * are counted from the left; scattered things are marked as you go, in any order, each once.
 * Pure logic. Mirrors backend/engine/packs/maths/numberSense/counting.js (generated: npm run gen:engine).
 */
import { pickInt } from '../../../core/random'
import { numberWord } from '../storyMaker'
import { choose, fresh, gradeOf, inRange, numberOptions, pickThing, shuffled, tapPoint, type NsRange, type NsSceneBase, type NsSceneOptions, type NsStep, type NsThing } from './shared'

export type CountTask = 'count_line' | 'count_scattered'
export const COUNT_TASKS: CountTask[] = ['count_line', 'count_scattered']

export const COUNT_RULE = 'Touch each one once. The last number tells how many.'

/** Every counting set is 2 to 20 things. */
export const COUNT_ANY: NsRange = { min: 2, max: 20 }

/** The size of a set at a ladder level: 3 to 6, then 5 to 10, then 11 to 20. */
export const countRange = (level: number): NsRange => (level <= 0 ? { min: 3, max: 6 } : level === 1 ? { min: 5, max: 10 } : { min: 11, max: 20 })

export type CountScene = NsSceneBase & {
  tool: 'counting'
  layout: 'line' | 'scatter'
  n: number
  thing: NsThing
  ids: string[]
  /** x and y of each thing, in a picture w by h. */
  pos: { x: number; y: number }[]
  size: number
  w: number
  h: number
}

const linePositions = (n: number) => {
  const per = Math.min(10, n)
  const rows = Math.ceil(n / per)
  const pos = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / per)
    const inRow = Math.min(per, n - row * per)
    const x0 = (100 - inRow * 9.6) / 2 + 4.8
    return { x: x0 + (i % per) * 9.6, y: 14 + row * 18 }
  })
  return { pos, size: 8.4, w: 100, h: rows * 18 + 10 }
}

const scatterPositions = (n: number, seed: number) => {
  const rand = fresh(seed, `scatter|${n}`)
  const cols = Math.max(3, Math.ceil(Math.sqrt(n * 1.7)))
  const rows = Math.ceil(n / cols)
  const cw = 100 / cols
  const ch = 64 / rows
  const size = Math.min(10, cw * 0.78, ch * 0.78)
  const cells = shuffled(rand, Array.from({ length: cols * rows }, (_, i) => i)).slice(0, n)
  const pos = cells.map((c) => ({
    x: (c % cols) * cw + cw / 2 + (rand() - 0.5) * (cw - size) * 0.7,
    y: Math.floor(c / cols) * ch + ch / 2 + 2 + (rand() - 0.5) * (ch - size) * 0.7,
  }))
  return { pos, size, w: 100, h: 68 }
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Counting a line or a scatter of things. */
export const countScene = (o: NsSceneOptions): CountScene => {
  const grade = gradeOf(o.grade)
  const task = (COUNT_TASKS.includes(o.task as CountTask) ? o.task : 'count_line') as CountTask
  const layout = task === 'count_line' ? 'line' : 'scatter'
  const level = Math.max(0, Math.min(2, Math.trunc(Number(o.level)) || 0))
  const range = countRange(level)
  const n = inRange(o.n, COUNT_ANY) ? (o.n as number) : pickInt(fresh(o.seed, `count-n|${task}|${level}`), range.min, range.max)
  const thing = pickThing(o.seed, `count-thing|${n}`)
  const ids = Array.from({ length: n }, (_, i) => `t${i}`)
  const placed = layout === 'line' ? linePositions(n) : scatterPositions(n, o.seed)
  // the sweep Show me follows through scattered things: row by row, left to right
  const order = layout === 'line' ? ids : ids.slice().sort((a, b) => {
    const pa = placed.pos[ids.indexOf(a)]
    const pb = placed.pos[ids.indexOf(b)]
    const band = (y: number) => Math.round(y / 17)
    return band(pa.y) - band(pb.y) || pa.x - pb.x
  })
  const steps: NsStep[] = ids.map((_, i) => ({
    id: `touch-${i}`,
    kind: 'tap',
    say: i === 0 ? `Touch each ${thing.one} once. Say a number as you touch.` : 'Touch the next one.',
    showSay: i === 0 ? `Touch each one once. ${capital(numberWord(i + 1) ?? String(i + 1))}.` : `${capital(numberWord(i + 1) ?? String(i + 1))}.`,
    after: i === n - 1 ? `The last number is ${n}.` : undefined,
    point: tapPoint('count_touch_once', 'Touch each one once.', COUNT_RULE),
    target: (hist) => (layout === 'line' ? ids[hist.length] : (order.find((id) => !hist.includes(id)) ?? ids[0])),
    check: (id, hist) => {
      if (hist.includes(id)) return 'You touched this one already. Touch each one once.'
      if (layout === 'line' && id !== ids[hist.length]) return 'Start at the first one and go along the line. This one is not next.'
      return null
    },
    label: (_id, hist) => String(hist.length + 1),
  }))
  const options = numberOptions(n, [n - 1, n + 1], 1)
  const reasons: Record<string, string> = {}
  for (const x of options) {
    reasons[String(x)] =
      x === n
        ? `Yes. The last number we said was ${n}, so there are ${n} ${thing.many}.`
        : x < n
          ? `${x} is too few. The last number we said was ${n}.`
          : `${x} is too many. We touched ${n} and the last number was ${n}.`
  }
  steps.push(
    choose({
      id: 'count_how_many',
      prompt: 'So how many are there?',
      options: options.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(n),
      reasons,
      rule: COUNT_RULE,
      after: `There are ${n} ${thing.many}.`,
    })
  )
  return { tool: 'counting', task, grade, level, seed: o.seed, layout, n, thing, ids, steps, ...placed }
}
