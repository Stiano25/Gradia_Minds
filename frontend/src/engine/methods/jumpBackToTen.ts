/**
 * Block D — Method "jump back to a ten" (subtraction across a ten on a number line).
 * Pure logic, no drawing: the same code can run in the app (to play) and on the
 * server (to score), so they never disagree.
 *
 * Example: 34 − 8 → jump back 4 to 30, then 4 more to 26.
 */

export type JumpBackNumbers = { a: number; b: number }

export type JumpStep = { from: number; to: number; size: number }

export type JumpMistake =
  | 'jumped_forward' // tapped at or after where they are: went the wrong way
  | 'not_a_ten' // step 1: landed on a number that is not a ten
  | 'skipped_past_ten' // step 1: landed on a ten further back than the nearest one
  | 'jumped_too_far' // step 2: went back more than needed
  | 'jumped_too_short' // step 2: went back less than needed

export const METHOD_ID = 'jump_back_to_ten'

/** The method only fits when the subtraction crosses a ten. */
export const isValid = ({ a, b }: JumpBackNumbers) =>
  Number.isInteger(a) && Number.isInteger(b) && a > 10 && a % 10 !== 0 && b > a % 10 && b < 10 && a - b >= 0

export const answerOf = ({ a, b }: JumpBackNumbers) => a - b

export const steps = (n: JumpBackNumbers): JumpStep[] => {
  if (!isValid(n)) throw new Error(`jump_back_to_ten does not fit ${n.a} − ${n.b}`)
  const ten = n.a - (n.a % 10)
  return [
    { from: n.a, to: ten, size: n.a % 10 },
    { from: ten, to: n.a - n.b, size: n.b - (n.a % 10) },
  ]
}

/** Number line range: from the ten below the answer to the ten above the start. */
export const lineRange = (n: JumpBackNumbers) => ({
  min: Math.floor(answerOf(n) / 10) * 10,
  max: (Math.floor(n.a / 10) + 1) * 10,
})

export type JumpCheck = { correct: boolean; expected: number; mistake?: JumpMistake }

/** Check where the child chose to jump on step 0 or 1. */
export const checkJump = (n: JumpBackNumbers, stepIndex: number, from: number, tapped: number): JumpCheck => {
  const expected = steps(n)[stepIndex].to
  if (tapped === expected) return { correct: true, expected }
  if (tapped >= from) return { correct: false, expected, mistake: 'jumped_forward' }
  if (stepIndex === 0) {
    return { correct: false, expected, mistake: tapped % 10 === 0 ? 'skipped_past_ten' : 'not_a_ten' }
  }
  return { correct: false, expected, mistake: tapped < expected ? 'jumped_too_far' : 'jumped_too_short' }
}

/** Short help line for each mistake (English). */
export const mistakeHelp = (n: JumpBackNumbers, stepIndex: number, tapped: number, mistake: JumpMistake) => {
  const [s1, s2] = steps(n)
  switch (mistake) {
    case 'jumped_forward':
      return 'Taking away means jumping back, to the left.'
    case 'not_a_ten':
      return `${tapped} is not a ten. The nearest ten going back from ${n.a} is ${s1.to}.`
    case 'skipped_past_ten':
      return `${tapped} is a ten, but too far. The nearest ten going back from ${n.a} is ${s1.to}.`
    case 'jumped_too_far':
      return `Too far. From ${s2.from}, jump back only ${s2.size} more.`
    case 'jumped_too_short':
      return `Not far enough. From ${s2.from}, jump back ${s2.size} more.`
    default:
      return stepIndex === 0 ? `Jump back to ${s1.to}.` : `Jump back to ${s2.to}.`
  }
}

/** Random numbers that fit the method (for practice and the playground). */
export const randomNumbers = (rand: () => number = Math.random): JumpBackNumbers => {
  const tens = 2 + Math.floor(rand() * 7) // 2..8
  const ones = 1 + Math.floor(rand() * 8) // 1..8
  const a = tens * 10 + ones
  const b = ones + 1 + Math.floor(rand() * (9 - ones)) // ones+1..9
  return { a, b }
}
