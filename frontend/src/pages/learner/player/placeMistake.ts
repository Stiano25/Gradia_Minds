// Pure: place a wrong answer that matched no listed distractor. If the typed value
// equals the value on a line of the question's worked steps, the answer is placed at
// that step. The mistake is always 'unlisted'. No browser access, so it can run
// from Node. Keep this file erasable TypeScript.

export const UNLISTED_MISTAKE_ID = 'unlisted'

export interface PlaceStep {
  /** Short step id ("s1", "s2") as in workedSteps.ts. */
  stepId?: string
  lines: string[]
  value?: string
}

export interface Placed {
  mistakeId: string
  failingStepId: string | null
}

/** The value a worked line ends in: the text after its last "=", else the whole line. */
export function lineValue(line: string): string {
  const after = line.includes('=') ? line.slice(line.lastIndexOf('=') + 1) : line
  return after.trim().replace(/[.,;]+$/, '').trim()
}

/**
 * `same` compares two values the way the player marks answers (sameValue).
 * Returns the placement for a wrong answer with no matching distractor. The step can be placed; the mistake is
 * never named, because an answer that matches no listed one does not say what the learner did.
 */
export function placeUnmatched(opts: {
  typed: string
  nodeId: string
  worked: PlaceStep[] | null
  same: (a: string, b: string) => boolean
}): Placed {
  const { typed, nodeId, worked, same } = opts
  for (const step of worked ?? []) {
    const candidates = [...step.lines.map(lineValue), ...(step.value !== undefined ? [step.value] : [])]
    if (!candidates.some((c) => c !== '' && same(typed, c))) continue
    if (!step.stepId) break
    return { mistakeId: UNLISTED_MISTAKE_ID, failingStepId: `${nodeId}/${step.stepId}` }
  }
  return { mistakeId: UNLISTED_MISTAKE_ID, failingStepId: null }
}
