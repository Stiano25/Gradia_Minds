/**
 * Pattern spotting: a generic "predict the next" step. The tool shows a pattern once with a short note
 * ("The ones stay the same: 750, 760, 770…"), then the child predicts the next value (try and alone).
 * Pure logic, no drawing. Mirrors backend/engine/core/pattern.js (generated: npm run gen:engine).
 */
export type PatternStep = {
  /** The values shown, in order. */
  shown: number[]
  /** What stays the same, e.g. "The ones stay the same". */
  note: string
  /** The value the child predicts next. */
  next: number
}

/** The note and the values in one sentence, e.g. "The ones stay the same: 750, 760, 770…". */
export const patternSentence = (p: PatternStep) => `${p.note}: ${p.shown.join(', ')}…`

/** Is the child's prediction right? */
export const predictedRight = (p: PatternStep, guess: number) => guess === p.next

/** Choices for the child: the right one and near misses (one step too far, one off, the last value again), in order. */
export const patternChoices = (p: PatternStep, count = 3): number[] => {
  const last = p.shown[p.shown.length - 1]
  const step = p.next - last
  const set = new Set<number>([p.next])
  for (const c of [p.next + step, p.next + 1, last, p.next - 1]) {
    if (set.size >= count) break
    if (c >= 0 && c !== p.next) set.add(c)
  }
  return [...set].sort((a, b) => a - b)
}

/** What to say after a wrong prediction. */
export const patternHelp = (p: PatternStep) => `${patternSentence(p)} Count on the same way.`
