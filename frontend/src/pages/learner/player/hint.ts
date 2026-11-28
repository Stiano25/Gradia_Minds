/** Pure helpers for building question-aware hints in practice rounds. */

const SUP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
}

/** Numbers and single-letter variables found in a piece of text. */
export function tokensOf(text: string): string[] {
  const t = (text ?? '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => SUP[c])
  const nums = t.match(/\d+(?:\.\d+)?/g) ?? []
  const letters = (t.match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? []).filter((c) => !/^[aAI]$/.test(c))
  return [...nums, ...letters]
}

/** True when every number/letter token in `text` also appears in the prompt or the learner's wrong answer. */
export function usesOnlyKnownTokens(text: string, prompt: string, wrongAnswer: string): boolean {
  const known = new Set([...tokensOf(prompt), ...tokensOf(wrongAnswer)])
  return tokensOf(text).every((t) => known.has(t))
}

const tidy = (s: string) => s.trim().replace(/[.\s]+$/, '')

export interface RoundHintInput {
  did?: string | null
  stepNumber: number | null
  stepLabel: string | null
  prompt: string
  wrongAnswer: string
}

/** Hint for a wrong answer in a round. Never uses the lesson example's feedback text. */
export function buildRoundHint(i: RoundHintInput): { did?: string; text: string } {
  const did = i.did && usesOnlyKnownTokens(i.did, i.prompt, i.wrongAnswer) ? i.did : undefined
  const parts: string[] = []
  if (i.stepNumber !== null && i.stepNumber > 0 && i.stepLabel) {
    parts.push(`Look again at step ${i.stepNumber}: ${tidy(i.stepLabel)}.`)
  } else {
    parts.push('Look again at the steps.')
  }
  return { did, text: parts.join(' ') }
}
