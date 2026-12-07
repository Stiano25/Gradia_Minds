// Pure: place a wrong answer that matched no listed distractor. If the typed value
// equals the value on a line of the question's worked steps, the answer is placed at
// that step; otherwise it is labelled 'unlisted'. No browser access, so it can run
// from Node. Keep this file erasable TypeScript.

export const UNLISTED_MISTAKE_ID = 'unlisted'

export interface PlaceStep {
  /** Short step id ("s1", "s2") as in workedSteps.ts. */
  stepId?: string
  lines: string[]
  value?: string
}

export interface PlaceMistake {
  id: string
  stepId?: string | null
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
 * Returns the placement for a wrong answer with no matching distractor.
 */
export function placeUnmatched(opts: {
  typed: string
  nodeId: string
  worked: PlaceStep[] | null
  mistakes: PlaceMistake[]
  same: (a: string, b: string) => boolean
}): Placed {
  const { typed, nodeId, worked, mistakes, same } = opts
  for (const step of worked ?? []) {
    const candidates = [...step.lines.map(lineValue), ...(step.value !== undefined ? [step.value] : [])]
    if (!candidates.some((c) => c !== '' && same(typed, c))) continue
    if (!step.stepId) break
    const fullId = `${nodeId}/${step.stepId}`
    const atStep = mistakes.filter((m) => m.stepId === fullId)
    return { mistakeId: atStep.length === 1 ? atStep[0].id : UNLISTED_MISTAKE_ID, failingStepId: fullId }
  }
  return { mistakeId: UNLISTED_MISTAKE_ID, failingStepId: null }
}
