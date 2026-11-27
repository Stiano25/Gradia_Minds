/**
 * Method registry: every method the engine can teach, in one list.
 * Mirrors backend/engine/methods/index.js (same rules; test/engine.test.js checks the server copy
 * and that random(grade) / isValid(numbers, grade) agree with this file).
 *
 * numbers = { a, b, count?, c? }. What a and b mean per method:
 *   count_all, take_away, count_on, count_back, make_ten, jump_*: a and b as in "a + b" / "a − b"
 *   add_tens_ones, sub_tens_ones: a + b / a − b, b is a 2-digit number (tens first, then ones)
 *   count_up_missing: a + ? = b (b is the total)
 *   skip_count: a is the start, b the jump size, count the number of jumps
 *   add_three: a + b + c (three single digits; two of them often make 10)
 * steps() are quantity steps { from, to, size }: hops on a number line (only size 1, 10 or 100,
 * except skip_count), or how many things are on the tray / in the ten frame after each stage.
 * stages() (number-line methods) group the hops: { from, to, size, hops }; flattening them gives steps().
 *
 * Grade given: numbers must fit that grade's band, and the method must be offered in that grade.
 * Grade missing: numbers must fit the band of any grade the method supports; random() uses the
 * lowest grade the method supports.
 */
import * as jumpBackToTen from './jumpBackToTen'

export type EngineNumbers = { a: number; b: number; count?: number; c?: number }
export type MethodStep = { from: number; to: number; size: number }
export type MethodStage = { from: number; to: number; size: number; hops: number }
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
  /** Number line only: the hops grouped into runs of equal hops. */
  stages?: (n: EngineNumbers) => MethodStage[]
  /** Text around the answer: before + answer + after, e.g. "27 + 5 = " 32. */
  title: (n: EngineNumbers) => { before: string; after: string }
  /** Numbers that fit the grade (no grade: the lowest grade the method supports). */
  random: (grade?: number, rand?: () => number) => EngineNumbers
  /** Number line only. */
  line?: LineWording
}

const { stageOf, keepStages, flattenStages } = jumpBackToTen

const int = Number.isInteger
const within = (v: unknown, lo: number, hi: number) => int(v) && (v as number) >= lo && (v as number) <= hi
const pick = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1))
const hasGrade = (g?: number | string | null) => g !== undefined && g !== null && g !== '' && Number.isFinite(Number(g))
/** Does `test(grade)` hold for the given grade (or for any supported grade when none is given)? */
const fits = (grades: number[], grade: number | undefined, test: (gr: number) => boolean) =>
  hasGrade(grade) ? grades.includes(Number(grade)) && test(Number(grade)) : grades.some(test)
/** The grade to build random numbers for: the one asked for, else the lowest the method supports. */
const gradeFor = (grades: number[], grade?: number) => (hasGrade(grade) && grades.includes(Number(grade)) ? Number(grade) : grades[0])
const nextTen = (a: number) => a + 10 - (a % 10)
const unitStages = (from: number, to: number) => keepStages([stageOf(from, to, 1)])
const plus = (n: EngineNumbers) => ({ before: `${n.a} + ${n.b} = `, after: '' })
const minus = (n: EngineNumbers) => ({ before: `${n.a} − ${n.b} = `, after: '' })
const direction = (s: MethodStep) => (s.to > s.from ? 'on' : 'back')
const isTen = (v: number) => v % 10 === 0

const countAll: EngineMethod = {
  id: 'count_all',
  label: 'Count them all',
  op: 'add',
  tool: 'counting_tray',
  grades: [1],
  isValid: (n, g) => fits([1], g, () => within(n.a, 1, 10) && within(n.b, 1, 10) && n.a + n.b <= 10),
  answer: (n) => n.a + n.b,
  steps: (n) => [
    { from: 0, to: n.a, size: n.a },
    { from: n.a, to: n.a + n.b, size: n.b },
  ],
  title: plus,
  random: (_g, r = Math.random) => ({ a: pick(r, 2, 6), b: pick(r, 2, 4) }),
}

const takeAway: EngineMethod = {
  id: 'take_away',
  label: 'Take away',
  op: 'sub',
  tool: 'counting_tray',
  grades: [1],
  isValid: (n, g) => fits([1], g, () => within(n.a, 3, 10) && within(n.b, 1, n.a)),
  answer: (n) => n.a - n.b,
  steps: (n) => [
    { from: 0, to: n.a, size: n.a },
    { from: n.a, to: n.a - n.b, size: n.b },
  ],
  title: minus,
  random: (_g, r = Math.random) => {
    const a = pick(r, 5, 10)
    return { a, b: pick(r, 1, a - 1) }
  },
}

const COUNT_ON: Record<number, { big: [number, number]; small: [number, number]; cap: number }> = {
  1: { big: [5, 17], small: [1, 5], cap: 20 },
  2: { big: [20, 98], small: [2, 9], cap: 100 },
  3: { big: [100, 998], small: [2, 9], cap: 1000 },
}

const countOn: EngineMethod = {
  id: 'count_on',
  label: 'Count on',
  op: 'add',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) =>
    fits([1, 2, 3], g, (gr) => {
      const B = COUNT_ON[gr]
      return within(Math.max(n.a, n.b), B.big[0], B.big[1]) && within(Math.min(n.a, n.b), B.small[0], B.small[1]) && n.a + n.b <= B.cap
    }),
  answer: (n) => n.a + n.b,
  stages: (n) => unitStages(Math.max(n.a, n.b), Math.max(n.a, n.b) + Math.min(n.a, n.b)),
  steps: (n) => flattenStages(countOn.stages!(n)),
  title: plus,
  random: (g, r = Math.random) => {
    const B = COUNT_ON[gradeFor([1, 2, 3], g)]
    const big = pick(r, B.big[0], B.big[1])
    return { a: big, b: pick(r, B.small[0], Math.min(B.small[1], B.cap - big)) }
  },
  line: {
    intro: (n) => `Start at ${Math.max(n.a, n.b)}, the bigger number. Hop on ${Math.min(n.a, n.b)}.`,
    hop: (s, i) => `Hop ${i + 1}: ${s.to}.`,
    ask: (s) => `Tap ${s.to}. Hop on 1.`,
    done: (n) => `Well done! ${n.a} + ${n.b} = ${n.a + n.b}.`,
  },
}

const COUNT_BACK: Record<number, { a: [number, number]; b: [number, number] }> = {
  1: { a: [5, 20], b: [1, 5] },
  2: { a: [21, 100], b: [2, 9] },
  3: { a: [101, 1000], b: [2, 9] },
}

const countBack: EngineMethod = {
  id: 'count_back',
  label: 'Count back',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) => fits([1, 2, 3], g, (gr) => within(n.a, COUNT_BACK[gr].a[0], COUNT_BACK[gr].a[1]) && within(n.b, COUNT_BACK[gr].b[0], COUNT_BACK[gr].b[1])),
  answer: (n) => n.a - n.b,
  stages: (n) => unitStages(n.a, n.a - n.b),
  steps: (n) => flattenStages(countBack.stages!(n)),
  title: minus,
  random: (g, r = Math.random) => {
    const B = COUNT_BACK[gradeFor([1, 2, 3], g)]
    return { a: pick(r, B.a[0], B.a[1]), b: pick(r, B.b[0], B.b[1]) }
  },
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
  grades: [1, 2],
  isValid: (n, g) => fits([1, 2], g, () => within(n.a, 2, 9) && within(n.b, 2, 9) && n.a + n.b >= 11 && n.a + n.b <= 18),
  answer: (n) => n.a + n.b,
  steps: (n) => [
    { from: n.a, to: 10, size: 10 - n.a },
    { from: 10, to: n.a + n.b, size: n.a + n.b - 10 },
  ],
  title: plus,
  random: (_g, r = Math.random) => {
    const a = pick(r, 6, 9)
    return { a, b: pick(r, 11 - a, 9) }
  },
}

/** Three single digits per grade: the digits and the sum (Grade 1 sums to 10, Grade 2 from 11 to 20, Grade 3 from 15 to 27). */
const THREE: Record<number, { digit: [number, number]; sum: [number, number] }> = {
  1: { digit: [1, 8], sum: [3, 10] },
  2: { digit: [1, 9], sum: [11, 20] },
  3: { digit: [1, 9], sum: [15, 27] },
}

/**
 * How to add three numbers: find two that make 10 first (a full ten frame), then add the third.
 * When the sum is 10 or less (Grade 1) the friendly number is 5 (a full row). `makes` is null when no two make it.
 * first and second are the pair added first, third is what is left. Keep in step with addThreeDecision (packs/maths/decisions.ts).
 */
export const threePlan = (n: EngineNumbers) => {
  const v = [n.a, n.b, n.c as number]
  const total = v[0] + v[1] + v[2]
  const target = total <= 10 ? 5 : 10
  const pairs: [number, number, number][] = [[0, 1, 2], [0, 2, 1], [1, 2, 0]]
  const hit = pairs.find(([i, j]) => v[i] + v[j] === target)
  const [i, j, k] = hit ?? pairs[0]
  return { first: v[i], second: v[j], third: v[k], pair: [i, j] as [number, number], target, makes: hit ? target : null, total }
}

/** Put z in a random slot next to a pair. */
const threeOf = (pair: [number, number], z: number, rand: () => number): EngineNumbers => {
  const s = pick(rand, 0, 2)
  return s === 0 ? { a: z, b: pair[0], c: pair[1] } : s === 1 ? { a: pair[0], b: z, c: pair[1] } : { a: pair[0], b: pair[1], c: z }
}
const noTenPair = (n: EngineNumbers) => threePlan(n).makes === null

const addThree: EngineMethod = {
  id: 'add_three',
  label: 'Add three numbers: make a ten first',
  op: 'add',
  tool: 'ten_frame',
  grades: [1, 2, 3],
  isValid: (n, g) =>
    fits([1, 2, 3], g, (gr) => {
      const B = THREE[gr]
      const sum = n.a + n.b + (n.c as number)
      return within(n.a, B.digit[0], B.digit[1]) && within(n.b, B.digit[0], B.digit[1]) && within(n.c, B.digit[0], B.digit[1]) && sum >= B.sum[0] && sum <= B.sum[1]
    }),
  answer: (n) => n.a + n.b + (n.c as number),
  steps: (n) => {
    const p = threePlan(n)
    return [
      { from: p.first, to: p.first + p.second, size: p.second },
      { from: p.first + p.second, to: p.total, size: p.third },
    ]
  },
  title: (n) => ({ before: `${n.a} + ${n.b} + ${n.c} = `, after: '' }),
  random: (g, r = Math.random) => {
    const gr = gradeFor([1, 2, 3], g)
    if (gr === 1) {
      const x = pick(r, 1, 4)
      return threeOf([x, 5 - x], pick(r, 1, 5), r)
    }
    const x = pick(r, 1, 9)
    const pairFirst = r() < (gr === 2 ? 0.75 : 0.6)
    if (!pairFirst) {
      for (let k = 0; k < 40; k++) {
        const n = { a: pick(r, 2, 9), b: pick(r, 2, 9), c: pick(r, 2, 9) }
        if (n.a + n.b + n.c >= THREE[gr].sum[0] && n.a + n.b + n.c <= THREE[gr].sum[1] && noTenPair(n)) return n
      }
    }
    return threeOf([x, 10 - x], gr === 2 ? pick(r, 1, 9) : pick(r, 5, 9), r)
  },
}

const JUMP_FORWARD: Record<number, { a: [number, number]; cap: number }> = {
  2: { a: [11, 99], cap: 100 },
  3: { a: [101, 999], cap: 1000 },
}

const jumpForwardToTen: EngineMethod = {
  id: 'jump_forward_to_ten',
  label: 'Jump to the next ten',
  op: 'add',
  tool: 'number_line',
  grades: [2, 3],
  isValid: (n, g) =>
    fits([2, 3], g, (gr) => {
      const B = JUMP_FORWARD[gr]
      return within(n.a, B.a[0], B.a[1]) && n.a % 10 !== 0 && within(n.b, 2, 9) && n.b > 10 - (n.a % 10) && n.a + n.b <= B.cap
    }),
  answer: (n) => n.a + n.b,
  stages: (n) => {
    const ten = nextTen(n.a)
    return keepStages([stageOf(n.a, ten, 1), stageOf(ten, n.a + n.b, 1)])
  },
  steps: (n) => flattenStages(jumpForwardToTen.stages!(n)),
  title: plus,
  random: (g, r = Math.random) => {
    const gr = gradeFor([2, 3], g)
    const ones = pick(r, 4, 9)
    const a = gr === 2 ? pick(r, 1, 8) * 10 + ones : pick(r, 1, 9) * 100 + pick(r, 0, 8) * 10 + ones
    return { a, b: pick(r, 11 - ones, 9) }
  },
  line: {
    intro: (n) => `Start at ${n.a}. Add ${n.b} by hopping on to the next ten first.`,
    hop: (s) => `Hop on to ${s.to}${isTen(s.to) ? ', a ten' : ''}.`,
    ask: (s) => `Tap ${s.to}. Hop on 1.`,
    done: (n) => `Well done! ${n.a} + ${n.b} = ${n.a + n.b}.`,
  },
}

const COUNT_UP: Record<number, { a: [number, number]; bMax: number; gap: number }> = {
  1: { a: [1, 99], bMax: 20, gap: Infinity },
  2: { a: [11, 99], bMax: 100, gap: 40 },
  3: { a: [101, 999], bMax: 1000, gap: 50 },
}

const countUpMissing: EngineMethod = {
  id: 'count_up_missing',
  label: 'Count up to find the missing number',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) =>
    fits([1, 2, 3], g, (gr) => {
      const B = COUNT_UP[gr]
      return within(n.a, B.a[0], B.a[1]) && n.a % 10 !== 0 && within(n.b, 1, B.bMax) && n.b > nextTen(n.a) && n.b - n.a <= B.gap
    }),
  answer: (n) => n.b - n.a,
  stages: (n) => {
    const ten = nextTen(n.a)
    const tens = Math.floor((n.b - ten) / 10)
    return keepStages([stageOf(n.a, ten, 1), stageOf(ten, ten + tens * 10, 10), stageOf(ten + tens * 10, n.b, 1)])
  },
  steps: (n) => flattenStages(countUpMissing.stages!(n)),
  title: (n) => ({ before: `${n.a} + `, after: ` = ${n.b}` }),
  random: (g, r = Math.random) => {
    const gr = gradeFor([1, 2, 3], g)
    if (gr === 1) return { a: pick(r, 1, 9), b: pick(r, 11, 20) }
    let a: number
    if (gr === 2) a = pick(r, 1, 8) * 10 + pick(r, 1, 9)
    else {
      a = pick(r, 101, 989)
      if (a % 10 === 0) a += 1
    }
    const B = COUNT_UP[gr]
    return { a, b: pick(r, nextTen(a) + 1, Math.min(B.bMax, a + B.gap)) }
  },
  line: {
    intro: (n) => `Start at ${n.a}. Hop up to ${n.b}. How far is the whole hop?`,
    hop: (s) => `Hop up ${s.size} to ${s.to}${isTen(s.to) ? ', a ten' : ''}.`,
    ask: (s) => `Tap ${s.to}. Hop up ${s.size}.`,
    done: (n) => `The hops add up to ${n.b - n.a}. ${n.a} + ${n.b - n.a} = ${n.b}.`,
  },
}

const SKIP_STEPS = [2, 5, 10, 100]
const SMALL_STEPS = [2, 5, 10]

const skipCount: EngineMethod = {
  id: 'skip_count',
  label: 'Skip counting',
  op: 'skip',
  tool: 'number_line',
  grades: [1, 2, 3],
  isValid: (n, g) =>
    fits([1, 2, 3], g, (gr) => {
      if (!within(n.count, 3, 8) || !SKIP_STEPS.includes(n.b) || !int(n.a) || n.a < 0 || n.a % n.b !== 0) return false
      const end = n.a + n.b * (n.count as number)
      if (gr === 1) return SMALL_STEPS.includes(n.b) && n.a <= 20 && end <= 100
      if (gr === 2) return SMALL_STEPS.includes(n.b) && n.a >= 20 && n.a <= 80 && end <= 100
      return end <= 1000 && (n.b === 100 || n.a >= 100)
    }),
  answer: (n) => n.a + n.b * (n.count ?? 0),
  stages: (n) => [stageOf(n.a, n.a + n.b * (n.count ?? 0), n.b)],
  steps: (n) => flattenStages(skipCount.stages!(n)),
  title: (n) => ({ before: `Count by ${n.b}s, ${n.count} times, from ${n.a}: `, after: '' }),
  random: (g, r = Math.random) => {
    const gr = gradeFor([1, 2, 3], g)
    const count = pick(r, 3, 8)
    if (gr === 3) {
      const b = SKIP_STEPS[pick(r, 0, 3)]
      if (b === 100) return { a: 100 * pick(r, 1, 10 - count), b, count }
      return { a: b * pick(r, 100 / b, Math.floor((1000 - b * count) / b)), b, count }
    }
    const b = SMALL_STEPS[pick(r, 0, 2)]
    if (gr === 1) return { a: b * pick(r, 0, Math.floor(Math.min(20, 100 - b * count) / b)), b, count }
    return { a: b * pick(r, 20 / b, Math.floor(Math.min(80, 100 - b * count) / b)), b, count }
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
  isValid: (n, g) => fits([1, 2, 3], g, () => jumpBackToTen.isValidFor(n, g)),
  answer: jumpBackToTen.answerOf,
  stages: jumpBackToTen.stages,
  steps: jumpBackToTen.steps,
  title: minus,
  random: (g, r = Math.random) => jumpBackToTen.randomNumbers(r, gradeFor([1, 2, 3], g)),
  line: {
    intro: (n) => `Start at ${n.a}. Take ${n.b} away by hopping back to the ten first.`,
    hop: (s) => `Hop back to ${s.to}${isTen(s.to) ? ', a ten' : ''}.`,
    ask: (s) => `Tap ${s.to}. Hop back 1.`,
    done: (n) => `Well done! ${n.a} − ${n.b} = ${n.a - n.b}.`,
  },
}

/** b is 2-digit: tens 1 to 5, ones 0 to 6. */
const tensOnesB = (b: number) => int(b) && b >= 10 && b <= 99 && Math.floor(b / 10) <= 5 && b % 10 <= 6
const ADD_TENS: Record<number, { a: [number, number]; cap: number }> = { 2: { a: [11, 89], cap: 100 }, 3: { a: [100, 989], cap: 1000 } }
const SUB_TENS: Record<number, { a: [number, number] }> = { 2: { a: [30, 99] }, 3: { a: [120, 999] } }

const tensThenOnes = (from: number, b: number, dir: 1 | -1) =>
  keepStages([stageOf(from, from + dir * Math.floor(b / 10) * 10, 10), stageOf(from + dir * Math.floor(b / 10) * 10, from + dir * b, 1)])

const addTensOnes: EngineMethod = {
  id: 'add_tens_ones',
  label: 'Add the tens, then the ones',
  op: 'add',
  tool: 'number_line',
  grades: [2, 3],
  isValid: (n, g) => fits([2, 3], g, (gr) => within(n.a, ADD_TENS[gr].a[0], ADD_TENS[gr].a[1]) && tensOnesB(n.b) && n.a + n.b <= ADD_TENS[gr].cap),
  answer: (n) => n.a + n.b,
  stages: (n) => tensThenOnes(n.a, n.b, 1),
  steps: (n) => flattenStages(addTensOnes.stages!(n)),
  title: plus,
  random: (g, r = Math.random) => {
    const gr = gradeFor([2, 3], g)
    const b = pick(r, 1, 5) * 10 + pick(r, 0, 6)
    return { a: pick(r, ADD_TENS[gr].a[0], Math.min(ADD_TENS[gr].a[1], ADD_TENS[gr].cap - b)), b }
  },
  line: {
    intro: (n) => `Start at ${n.a}. Add ${n.b}: hop on the tens first, then the ones.`,
    hop: (s) => `Hop on ${s.size} to ${s.to}.`,
    ask: (s) => `Tap ${s.to}. Hop on ${s.size}.`,
    done: (n) => `Well done! ${n.a} + ${n.b} = ${n.a + n.b}.`,
  },
}

const subTensOnes: EngineMethod = {
  id: 'sub_tens_ones',
  label: 'Take away the tens, then the ones',
  op: 'sub',
  tool: 'number_line',
  grades: [2, 3],
  isValid: (n, g) => fits([2, 3], g, (gr) => within(n.a, SUB_TENS[gr].a[0], SUB_TENS[gr].a[1]) && tensOnesB(n.b) && n.a - n.b >= 0),
  answer: (n) => n.a - n.b,
  stages: (n) => tensThenOnes(n.a, n.b, -1),
  steps: (n) => flattenStages(subTensOnes.stages!(n)),
  title: minus,
  random: (g, r = Math.random) => {
    const gr = gradeFor([2, 3], g)
    const b = pick(r, 1, 5) * 10 + pick(r, 0, 6)
    return { a: pick(r, Math.max(SUB_TENS[gr].a[0], b), SUB_TENS[gr].a[1]), b }
  },
  line: {
    intro: (n) => `Start at ${n.a}. Take away ${n.b}: hop back the tens first, then the ones.`,
    hop: (s) => `Hop back ${s.size} to ${s.to}.`,
    ask: (s) => `Tap ${s.to}. Hop back ${s.size}.`,
    done: (n) => `Well done! ${n.a} − ${n.b} = ${n.a - n.b}.`,
  },
}

export const METHODS: EngineMethod[] = [
  jumpBack,
  countAll,
  takeAway,
  countOn,
  countBack,
  makeTen,
  addThree,
  jumpForwardToTen,
  countUpMissing,
  skipCount,
  addTensOnes,
  subTensOnes,
]

export const getMethod = (id: string): EngineMethod => METHODS.find((m) => m.id === id) ?? jumpBack
export const methodsForGrade = (grade: number) => METHODS.filter((m) => m.grades.includes(Number(grade)))

/** Check where the child tapped on step `i` (one hop on the line). */
export const checkLineTap = (
  m: EngineMethod,
  n: EngineNumbers,
  i: number,
  from: number,
  tapped: number
): { correct: boolean; expected: number; mistake?: LineMistake } => {
  const step = m.steps(n)[i]
  if (tapped === step.to) return { correct: true, expected: step.to }
  const dir = step.to > step.from ? 1 : -1
  if ((tapped - from) * dir <= 0) return { correct: false, expected: step.to, mistake: 'wrong_way' }
  return { correct: false, expected: step.to, mistake: (tapped - step.to) * dir > 0 ? 'too_far' : 'too_short' }
}

/** Short, kind help line after a wrong tap on a number line (one hop). */
export const lineHelp = (m: EngineMethod, n: EngineNumbers, i: number, _tapped: number, mistake: LineMistake) => {
  const plan = m.steps(n)
  const s = plan[i]
  if (mistake === 'wrong_way') return s.to > s.from ? 'This one goes on, to the right.' : 'This one goes back, to the left.'
  if (s.size === 1) return `Hop one at a time. Count ${s.to > s.from ? 'on' : 'back'} from ${s.from}.`
  return `Hop ${direction(s)} ${s.size}, from ${s.from} to ${s.to}.`
}

// ---- Words for a stage (a run of equal hops) --------------------------------

const unitWord = (size: number, many: boolean) => (size === 10 ? 'ten' : size === 100 ? 'hundred' : String(size)) + (many && (size === 10 || size === 100) ? 's' : '')
const reachesTen = (s: MethodStage) => s.size === 1 && s.to % 10 === 0 && s.from % 10 !== 0 && Math.abs(s.to - s.from) < 10
const stageDir = (s: { from: number; to: number }) => (s.to > s.from ? 'on' : 'back')

/** What a landing is called when it is a ten or a hundred, e.g. ", a ten". */
export const landingName = (v: number) => (v > 0 && v % 100 === 0 ? ', a hundred' : v > 0 && v % 10 === 0 ? ', a ten' : '')

/** Show me: one short sentence for a stage, without the counted numbers, e.g. "Start at 27. Hop on to the next ten". */
export const stageShowHead = (s: MethodStage, o: { first: boolean; skip: boolean }) => {
  const start = o.first ? `Start at ${s.from}. ` : ''
  const dir = stageDir(s)
  if (o.skip) return `${start}Count by ${s.size}s`
  if (s.size === 1) {
    if (reachesTen(s)) return `${start}${dir === 'on' ? 'Hop on to the next ten' : 'Hop back to the ten'}`
    return `${start}Hop ${dir} ${s.hops}${dir === 'on' && !o.first ? ' more' : ''}`
  }
  if (s.size === 10 || s.size === 100) return `${start}Hop ${dir} ${s.hops} ${unitWord(s.size, s.hops !== 1)}`
  return `${start}Hop ${dir} by ${s.size}`
}

/** Let me try: the instruction for the first hop of a stage (the stage's first hop is named; later hops say "Hop on 1 more"). */
export const stageTryLead = (s: MethodStage, o: { first: boolean; skip: boolean }) => {
  const dir = stageDir(s)
  if (o.skip) return o.first ? `Count by ${s.size}s` : `Keep counting by ${s.size}s`
  if (s.size === 1) {
    if (reachesTen(s)) return `${o.first ? 'Hop' : 'Now hop'} ${dir} one at a time to the ${dir === 'on' ? 'next ' : ''}ten`
    return o.first ? `Hop ${dir} one at a time` : `Now hop ${dir} ${s.hops} more`
  }
  return o.first ? `Hop ${dir} ${s.size} at a time` : `Now hop ${dir} ${s.hops} more ${unitWord(s.size, s.hops !== 1)}`
}

/** Let me try: the instruction for a hop that is not the first of its stage. */
export const nextHopLead = (s: MethodStep, skip: boolean) => (skip ? `Count by ${s.size}s again` : `Hop ${stageDir(s)} ${s.size} more`)

/** Words under a finished stage, e.g. "3 hops". */
export const stageTotal = (s: MethodStage, skip: boolean) =>
  skip ? `${s.hops} ${s.hops === 1 ? 'jump' : 'jumps'}` : s.size === 10 || s.size === 100 ? `${s.hops} ${unitWord(s.size, s.hops !== 1)}` : `${s.hops} ${s.hops === 1 ? 'hop' : 'hops'}`
