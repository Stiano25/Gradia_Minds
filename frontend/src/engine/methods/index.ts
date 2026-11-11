/**
 * Method registry: every method the engine can teach, in one list.
 * Mirrors backend/engine/methods/index.js (same rules; test/engine.test.js checks the server copy).
 *
 * numbers = { a, b, count? }. What a and b mean per method:
 *   count_all, take_away, count_on, count_back, make_ten, jump_*: a and b as in "a + b" / "a − b"
 *   count_up_missing: a + ? = b (b is the total)
 *   skip_count: a is the start, b the jump size, count the number of jumps
 * steps() are quantity steps { from, to, size }: hops on a number line, or how many
 * things are on the tray / in the ten frame after each stage.
 */
import * as jumpBackToTen from './jumpBackToTen'

export type EngineNumbers = { a: number; b: number; count?: number }
export type MethodStep = { from: number; to: number; size: number }
export type MethodOp = 'add' | 'sub' | 'count' | 'skip'
export type EngineToolId = 'number_line' | 'counting_tray' | 'ten_frame'
export type LineMistake = jumpBackToTen.JumpMistake | 'wrong_way' | 'too_far' | 'too_short'

/** Words a number line says while playing the method. */
export type LineWording = {
  intro: (n: EngineNumbers) => string
  hop: (s: MethodStep, i: number, plan: MethodStep[], n: EngineNumbers) => string
  ask: (s: MethodStep, i: number, plan: MethodStep[], n: EngineNumbers) => string
  done: (n: EngineNumbers) => string
}

export type EngineMethod = {
  id: string
  label: string
  op: MethodOp
  tool: EngineToolId
  grades: number[]
  isValid: (n: EngineNumbers, grade?: number) => boolean
  answer: (n: EngineNumbers) => number
  steps: (n: EngineNumbers) => MethodStep[]
  /** Text around the answer: before + answer + after, e.g. "27 + 5 = " 32. */
  title: (n: EngineNumbers) => { before: string; after: string }
  random: (rand?: () => number) => EngineNumbers
  /** Number line only. */
  line?: LineWording
}

const int = Number.isInteger
const isG1 = (g?: number) => Number(g) === 1
const within = (v: unknown, lo: number, hi: number) => int(v) && (v as number) >= lo && (v as number) <= hi
const pick = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1))
const hops = (from: number, dir: 1 | -1, times: number): MethodStep[] =>
  Array.from({ length: times }, (_, i) => ({ from: from + dir * i, to: from + dir * (i + 1), size: 1 }))
const nextTen = (a: number) => a + 10 - (a % 10)
const plus = (n: EngineNumbers) => ({ before: `${n.a} + ${n.b} = `, after: '' })
const minus = (n: EngineNumbers) => ({ before: `${n.a} − ${n.b} = `, after: '' })
const direction = (s: MethodStep) => (s.to > s.from ? 'on' : 'back')

const countAll: EngineMethod = {
  id: 'count_all',
  label: 'Count them all',
  op: 'add',
  tool: 'counting_tray',
  grades: [1, 2, 3],
  isValid: (n, g) => within(n.a, 1, 20) && within(n.b, 1, 20) && n.a + n.b <= (isG1(g) ? 10 : 20),
  answer: (n) => n.a + n.b,
  steps: (n) => [
    { from: 0, to: n.a, size: n.a },
    { from: n.a, to: n.a + n.b, size: n.b },
  ],
  title: plus,
  random: (r = Math.random) => ({ a: pick(r, 2, 6), b: pick(r, 2, 4) }),
}

const takeAway: EngineMethod = {
  id: 'take_away',
  label: 'Take away',
  op: 'sub',
  tool: 'counting_tray',
  grades: [1, 2, 3],
  isValid: (n, g) => within(n.a, 1, isG1(g) ? 10 : 20) && within(n.b, 1, n.a),
  answer: (n) => n.a - n.b,
  steps: (n) => [
    { from: 0, to: n.a, size: n.a },
    { from: n.a, to: n.a - n.b, size: n.b },
  ],
  title: minus,
  random: (r = Math.random) => {
    const a = pick(r, 5, 10)
    return { a, b: pick(r, 1, a - 1) }
  },
}

const countOn: EngineMethod = {
  id: 'count_on',
  label: 'Count on',
  op: 'add',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) => within(n.a, 1, 99) && within(n.b, 1, 9) && n.a + n.b <= (isG1(g) ? 20 : 100),
  answer: (n) => n.a + n.b,
  steps: (n) => hops(Math.max(n.a, n.b), 1, Math.min(n.a, n.b)),
  title: plus,
  random: (r = Math.random) => ({ a: pick(r, 5, 12), b: pick(r, 2, 4) }),
  line: {
    intro: (n) => `Start at ${Math.max(n.a, n.b)}, the bigger number. Hop on ${Math.min(n.a, n.b)}.`,
    hop: (s, i) => `Hop ${i + 1}: ${s.to}.`,
    ask: (s) => `Tap ${s.to}. Hop on 1.`,
    done: (n) => `Well done! ${n.a} + ${n.b} = ${n.a + n.b}.`,
  },
}

const countBack: EngineMethod = {
  id: 'count_back',
  label: 'Count back',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) => within(n.b, 1, 9) && within(n.a, n.b, isG1(g) ? 20 : 100),
  answer: (n) => n.a - n.b,
  steps: (n) => hops(n.a, -1, n.b),
  title: minus,
  random: (r = Math.random) => ({ a: pick(r, 8, 18), b: pick(r, 2, 4) }),
  line: {
    intro: (n) => `Start at ${n.a}. Hop back ${n.b}, one at a time.`,
    hop: (s, i) => `Hop back ${i + 1}: ${s.to}.`,
    ask: (s) => `Tap ${s.to}. Hop back 1.`,
    done: (n) => `Well done! ${n.a} − ${n.b} = ${n.a - n.b}.`,
  },
}

const makeTen: EngineMethod = {
  id: 'make_ten',
  label: 'Make a ten',
  op: 'add',
  tool: 'ten_frame',
  grades: [1, 2, 3],
  isValid: (n) => within(n.a, 2, 9) && within(n.b, 2, 9) && n.a + n.b >= 11 && n.a + n.b <= 18,
  answer: (n) => n.a + n.b,
  steps: (n) => [
    { from: n.a, to: 10, size: 10 - n.a },
    { from: 10, to: n.a + n.b, size: n.a + n.b - 10 },
  ],
  title: plus,
  random: (r = Math.random) => {
    const a = pick(r, 6, 9)
    return { a, b: pick(r, 11 - a, 9) }
  },
}

const jumpForwardToTen: EngineMethod = {
  id: 'jump_forward_to_ten',
  label: 'Jump to the next ten',
  op: 'add',
  tool: 'number_line',
  grades: [2, 3],
  isValid: (n) => within(n.a, 11, 99) && n.a % 10 !== 0 && within(n.b, 2, 9) && n.b > 10 - (n.a % 10) && n.a + n.b <= 100,
  answer: (n) => n.a + n.b,
  steps: (n) => {
    const ten = nextTen(n.a)
    return [
      { from: n.a, to: ten, size: ten - n.a },
      { from: ten, to: n.a + n.b, size: n.a + n.b - ten },
    ]
  },
  title: plus,
  random: (r = Math.random) => {
    const a = pick(r, 2, 8) * 10 + pick(r, 5, 9)
    return { a, b: pick(r, 11 - (a % 10), 9) }
  },
  line: {
    intro: (n) => `Start at ${n.a}. Add ${n.b} by jumping on to the next ten first.`,
    hop: (s, i) => (i === 0 ? `Jump on ${s.size} to reach ${s.to}, a ten.` : `Jump on ${s.size} more. We land on ${s.to}.`),
    ask: (s, i) => (i === 0 ? 'Tap the line: jump on to the next ten.' : `Yes! Now jump on ${s.size} more.`),
    done: (n) => `Well done! ${n.a} + ${n.b} = ${n.a + n.b}.`,
  },
}

const countUpMissing: EngineMethod = {
  id: 'count_up_missing',
  label: 'Count up to find the missing number',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) => within(n.a, 1, 99) && n.a % 10 !== 0 && within(n.b, 1, isG1(g) ? 20 : 100) && n.b > nextTen(n.a),
  answer: (n) => n.b - n.a,
  steps: (n) => {
    const ten = nextTen(n.a)
    return [
      { from: n.a, to: ten, size: ten - n.a },
      { from: ten, to: n.b, size: n.b - ten },
    ]
  },
  title: (n) => ({ before: `${n.a} + `, after: ` = ${n.b}` }),
  random: (r = Math.random) => {
    const a = pick(r, 1, 7) * 10 + pick(r, 1, 9)
    return { a, b: Math.min(100, nextTen(a) + pick(r, 1, 3) * 10 - pick(r, 0, 4)) }
  },
  line: {
    intro: (n) => `Start at ${n.a}. Hop up to ${n.b}. How far is the whole hop?`,
    hop: (s, i) => (i === 0 ? `Hop up ${s.size} to reach ${s.to}, a ten.` : `Hop up ${s.size} more to ${s.to}.`),
    ask: (s, i) => (i === 0 ? 'Tap the line: hop up to the next ten.' : `Yes! Now hop up to ${s.to}.`),
    done: (n) => `The hops are ${nextTen(n.a) - n.a} and ${n.b - nextTen(n.a)}. ${n.a} + ${n.b - n.a} = ${n.b}.`,
  },
}

const SKIP_STEPS = [2, 5, 10, 100]

const skipCount: EngineMethod = {
  id: 'skip_count',
  label: 'Skip counting',
  op: 'skip',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) => {
    if (!within(n.a, 0, 1000) || !SKIP_STEPS.includes(n.b) || !within(n.count, 2, 10)) return false
    if (n.b === 100 && isG1(g)) return false
    return n.a % n.b === 0 && n.a + n.b * (n.count as number) <= (n.b === 100 ? 1000 : 100)
  },
  answer: (n) => n.a + n.b * (n.count ?? 0),
  steps: (n) => Array.from({ length: n.count ?? 0 }, (_, i) => ({ from: n.a + n.b * i, to: n.a + n.b * (i + 1), size: n.b })),
  title: (n) => ({ before: `Count by ${n.b}s, ${n.count} times, from ${n.a}: `, after: '' }),
  random: (r = Math.random) => {
    const b = [2, 5, 10][pick(r, 0, 2)]
    return { a: b * pick(r, 0, 3), b, count: pick(r, 4, 6) }
  },
  line: {
    intro: (n) => `Count by ${n.b}s. Start at ${n.a}.`,
    hop: (s) => `Jump ${s.size}: ${s.to}.`,
    ask: (s) => `Tap ${s.to}. Hop ${s.size}.`,
    done: (n) => `We counted ${n.count} jumps of ${n.b}. We land on ${n.a + n.b * (n.count ?? 0)}.`,
  },
}

const jumpBack: EngineMethod = {
  id: jumpBackToTen.METHOD_ID,
  label: 'Jump back to a ten',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) => jumpBackToTen.isValid(n) && (!isG1(g) || n.a <= 20),
  answer: jumpBackToTen.answerOf,
  steps: jumpBackToTen.steps,
  title: minus,
  random: (r = Math.random) => jumpBackToTen.randomNumbers(r),
  line: {
    intro: (n) => `Start at ${n.a}. Take ${n.b} away by jumping back.`,
    hop: (s, i) => (i === 0 ? `Jump back ${s.size} to reach ${s.to}, a ten.` : `Jump back ${s.size} more. We land on ${s.to}.`),
    ask: (s, i) => (i === 0 ? 'Tap the line: jump back to the nearest ten.' : `Yes, ${s.from}! Now jump back ${s.size} more.`),
    done: (n) => `Well done! ${n.a} − ${n.b} = ${n.a - n.b}.`,
  },
}

export const METHODS: EngineMethod[] = [jumpBack, countAll, takeAway, countOn, countBack, makeTen, jumpForwardToTen, countUpMissing, skipCount]

export const getMethod = (id: string): EngineMethod => METHODS.find((m) => m.id === id) ?? jumpBack
export const methodsForGrade = (grade: number) => METHODS.filter((m) => m.grades.includes(grade))

/** Check where the child tapped on step `i`. jump_back_to_ten keeps its own mistake names. */
export const checkLineTap = (
  m: EngineMethod,
  n: EngineNumbers,
  i: number,
  from: number,
  tapped: number
): { correct: boolean; expected: number; mistake?: LineMistake } => {
  if (m.id === jumpBackToTen.METHOD_ID) return jumpBackToTen.checkJump(n, i, from, tapped)
  const step = m.steps(n)[i]
  if (tapped === step.to) return { correct: true, expected: step.to }
  const dir = step.to > step.from ? 1 : -1
  if ((tapped - from) * dir <= 0) return { correct: false, expected: step.to, mistake: 'wrong_way' }
  return { correct: false, expected: step.to, mistake: (tapped - step.to) * dir > 0 ? 'too_far' : 'too_short' }
}

/** Short help line after a wrong tap on a number line. */
export const lineHelp = (m: EngineMethod, n: EngineNumbers, i: number, tapped: number, mistake: LineMistake) => {
  const plan = m.steps(n)
  const s = plan[i]
  if (m.id === jumpBackToTen.METHOD_ID) return jumpBackToTen.mistakeHelp(n, i, tapped, mistake as jumpBackToTen.JumpMistake)
  if (mistake === 'wrong_way') return s.to > s.from ? 'This one goes on, to the right.' : 'This one goes back, to the left.'
  if (mistake === 'too_far') return `Too far. Hop ${direction(s)} to ${s.to}.`
  return `Not far enough. Hop ${direction(s)} to ${s.to}.`
}
