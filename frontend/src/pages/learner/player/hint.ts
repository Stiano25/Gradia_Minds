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

/** Ordinals ("1st digit") and the names of tests ("the test for 3 and 9") are not example numbers. */
const WORDING_NUMBERS = /\b\d+(?:st|nd|rd|th)\b|\b(?:tests?|rules?) for \d+(?:(?:\s*,\s*|\s+and\s+|\s+or\s+)\d+)*/gi

/** True when every number/letter token in `text` also appears in the prompt or the learner's wrong answer. */
export function usesOnlyKnownTokens(text: string, prompt: string, wrongAnswer: string): boolean {
  const known = new Set([...tokensOf(prompt), ...tokensOf(wrongAnswer)])
  return tokensOf((text ?? '').replace(WORDING_NUMBERS, ' ')).every((t) => known.has(t))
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

/** A sentence ends at . ? or ! followed by a space ("e.g." and "i.e." do not end one). */
const SENTENCE_END = /(?<=[.?!])(?<!\be\.g\.)(?<!\bi\.e\.)\s+/
/** Where an aside starts: a bracket that ends its clause, ", like ...", "; ...", a dash. */
const ASIDE = /\s+\([^()]*(?:\([^()]*\)[^()]*)*\)(?=$|[.,;:?!])|,\s*(?:e\.g\.|for example|like|so)\b|;|\s—|\s-\s/
/** A clause that stops on one of these is a fragment. */
const DANGLING = /(?:\b(?:a|an|the|of|by|to|and|or|as|like|is|was|are|be|with|from|for|than|then|not|but|in|on|at)|[-−+×÷=/:,(])$/i

/**
 * A listed mistake note, only as far as it can be shown without quoting another question's numbers.
 * Whole when every number and letter in it is on screen; else its leading sentences (or the first
 * clause before an aside) that are clean. Otherwise undefined: the player shows the step label.
 * Never rewrites the words.
 */
export function softenNote(text: string | null | undefined, prompt: string, wrongAnswer: string): string | undefined {
  const raw = tidy(text ?? '')
  if (!raw) return undefined
  const clean = (t: string) => usesOnlyKnownTokens(t, prompt, wrongAnswer)
  if (clean(raw)) return raw
  const sentences = raw.split(SENTENCE_END)
  let n = 0
  while (n < sentences.length && clean(sentences[n])) n++
  if (n > 0) return tidy(sentences.slice(0, n).join(' '))
  const aside = ASIDE.exec(sentences[0])
  if (!aside) return undefined
  const cut = tidy(sentences[0].slice(0, aside.index))
  return cut.split(/\s+/).length >= 3 && !DANGLING.test(cut) && clean(cut) ? cut : undefined
}
