/**
 * Block D — Method "jump back to a ten" (subtraction across a ten on a number line).
 * Pure logic, no drawing: the same code can run in the app (to play) and on the
 * server (to score), so they never disagree.
 *
 * Example: 34 − 8 → back 1, 1, 1, 1 to 30, then 1, 1, 1, 1 to 26 (one hop at a time).
 */

export type JumpBackNumbers = { a: number; b: number }

export type JumpStep = { from: number; to: number; size: number }

/** A group of equal hops: `hops` hops of `size` from `from` to `to`. */
export type JumpStage = { from: number; to: number; size: number; hops: number }

export type JumpMistake =
  | 'jumped_forward' // tapped at or after where they are: went the wrong way
  | 'not_a_ten' // step 1: landed on a number that is not a ten
  | 'skipped_past_ten' // step 1: landed on a ten further back than the nearest one
  | 'jumped_too_far' // step 2: went back more than needed
  | 'jumped_too_short' // step 2: went back less than needed

export const METHOD_ID = 'jump_back_to_ten'

/** The method only fits when the subtraction crosses a ten (any size of number, so old saved plans still play). */
export const isValid = ({ a, b }: JumpBackNumbers) =>
  Number.isInteger(a) && Number.isInteger(b) && a > 10 && a % 10 !== 0 && b > a % 10 && b < 10 && a - b >= 0

export const answerOf = ({ a, b }: JumpBackNumbers) => a - b

export const stageOf = (from: number, to: number, size: number): JumpStage => ({ from, to, size, hops: Math.abs(to - from) / size })

/** Drop empty groups. */
export const keepStages = (list: JumpStage[]) => list.filter((s) => s.hops > 0)

/** Every hop of every group, in order. */
export const flattenStages = (stages: JumpStage[]): JumpStep[] =>
  stages.flatMap((s) => {
    const dir = s.to > s.from ? 1 : -1
    return Array.from({ length: s.hops }, (_, i) => ({
      from: s.from + dir * s.size * i,
      to: s.from + dir * s.size * (i + 1),
      size: s.size,
    }))
  })

/** Two groups of one-at-a-time hops: back to the ten, then on to the answer. */
export const stages = (n: JumpBackNumbers): JumpStage[] => {
  if (!isValid(n)) throw new Error(`jump_back_to_ten does not fit ${n.a} − ${n.b}`)
  const ten = n.a - (n.a % 10)
  return keepStages([stageOf(n.a, ten, 1), stageOf(ten, n.a - n.b, 1)])
}

export const steps = (n: JumpBackNumbers): JumpStep[] => flattenStages(stages(n))

/** Number line range: from the ten below the answer to the ten above the start. */
export const lineRange = (n: JumpBackNumbers) => ({
  min: Math.floor(answerOf(n) / 10) * 10,
  max: (Math.floor(n.a / 10) + 1) * 10,
})

/** Where the two jumps of the method land: the ten, then the answer. */
const jumpTargets = (n: JumpBackNumbers) => {
  if (!isValid(n)) throw new Error(`jump_back_to_ten does not fit ${n.a} − ${n.b}`)
  return [n.a - (n.a % 10), n.a - n.b]
}

/** a (the start number) per grade. */
export const GRADE_BANDS: Record<number, { min: number; max: number }> = {
  1: { min: 11, max: 20 },
  2: { min: 21, max: 99 },
  3: { min: 101, max: 999 },
}
const GRADES = [1, 2, 3]
const hasGrade = (g?: number | string | null) => g !== undefined && g !== null && g !== '' && Number.isFinite(Number(g))
const inBand = (n: JumpBackNumbers, gr: number) => n.a >= GRADE_BANDS[gr].min && n.a <= GRADE_BANDS[gr].max

/** Fits the method AND the grade (no grade given: fits any grade). */
export const isValidFor = (n: JumpBackNumbers, grade?: number) =>
  isValid(n) && (hasGrade(grade) ? GRADES.includes(Number(grade)) && inBand(n, Number(grade)) : GRADES.some((gr) => inBand(n, gr)))

export type JumpCheck = { correct: boolean; expected: number; mistake?: JumpMistake }

/** Check where the child chose to jump on jump 0 (the ten) or 1 (the answer). */
export const checkJump = (n: JumpBackNumbers, stepIndex: number, from: number, tapped: number): JumpCheck => {
  const expected = jumpTargets(n)[stepIndex]
  if (tapped === expected) return { correct: true, expected }
  if (tapped >= from) return { correct: false, expected, mistake: 'jumped_forward' }
  if (stepIndex === 0) {
    return { correct: false, expected, mistake: tapped % 10 === 0 ? 'skipped_past_ten' : 'not_a_ten' }
  }
  return { correct: false, expected, mistake: tapped < expected ? 'jumped_too_far' : 'jumped_too_short' }
}

/** Short help line for each mistake (English). */
export const mistakeHelp = (n: JumpBackNumbers, stepIndex: number, tapped: number, mistake: JumpMistake) => {
  const [ten, answer] = jumpTargets(n)
  const second = ten - answer
  switch (mistake) {
    case 'jumped_forward':
      return 'Taking away means jumping back, to the left.'
    case 'not_a_ten':
      return `${tapped} is not a ten. The nearest ten going back from ${n.a} is ${ten}.`
    case 'skipped_past_ten':
      return `${tapped} is a ten, but too far. The nearest ten going back from ${n.a} is ${ten}.`
    case 'jumped_too_far':
      return `Too far. From ${ten}, jump back only ${second} more.`
    case 'jumped_too_short':
      return `Not far enough. From ${ten}, jump back ${second} more.`
    default:
      return stepIndex === 0 ? `Jump back to ${ten}.` : `Jump back to ${answer}.`
  }
}

/** Random numbers that fit the method and the grade (no grade: Grade 1). */
export const randomNumbers = (rand: () => number = Math.random, grade?: number): JumpBackNumbers => {
  const gr = hasGrade(grade) && GRADES.includes(Number(grade)) ? Number(grade) : 1
  const ones = 1 + Math.floor(rand() * 8) // 1..8
  let base: number
  if (gr === 1) base = 10
  else if (gr === 2) base = (2 + Math.floor(rand() * 8)) * 10 // 20..90
  else base = (1 + Math.floor(rand() * 9)) * 100 + Math.floor(rand() * 10) * 10 // 100..990
  const a = base + ones
  const b = ones + 1 + Math.floor(rand() * (9 - ones)) // ones+1..9
  return { a, b }
}
