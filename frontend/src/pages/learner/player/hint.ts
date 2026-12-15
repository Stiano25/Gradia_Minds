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

const NUM_RUN = /\d+(?:\.\d+)?(?:\s*(?:[×x*+÷/^−-]|and|by)\s*\d+(?:\.\d+)?)*/g

/**
 * A listed mistake note, kept even when it quotes numbers that are not in this question.
 * Whole when every number is known; else the numeric example clause is dropped; else foreign
 * number groups become "the numbers". Undefined when letters from another example remain.
 */
export function softenNote(text: string | null | undefined, prompt: string, wrongAnswer: string): string | undefined {
  const raw = tidy(text ?? '')
  if (!raw) return undefined
  if (usesOnlyKnownTokens(raw, prompt, wrongAnswer)) return raw
  const known = new Set([...tokensOf(prompt), ...tokensOf(wrongAnswer)])
  const bad = (t: string) => tokensOf(t).some((k) => !known.has(k))
  // Drop an example clause ("(...)", ", e.g. ...", ", like ...", "; ...") that holds the foreign numbers.
  const cut = raw.split(/\s*(?:\(|,\s*(?:e\.g\.|for example|like|so)\b|;|\s—|\s-\s)/)[0]
  if (cut.split(/\s+/).length >= 3 && !bad(cut)) return cut
  const swapped = raw.replace(NUM_RUN, (m) => (bad(m) ? 'the numbers' : m)).replace(/(the numbers)(\s+(?:and|,)\s+the numbers)+/g, '$1')
  return bad(swapped) ? undefined : swapped
}
