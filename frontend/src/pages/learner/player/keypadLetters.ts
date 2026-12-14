/** Which letter, comma, space, times and word keys the keypad shows. Pure; no imports, so `node --experimental-strip-types` can run the check script. */

/** Single letters standing alone in the prompt (not part of a word), max 4. x between digits is a times sign. */
export function promptLetters(prompt?: string): string[] {
  if (!prompt) return []
  prompt = prompt
    .split('\n')
    .filter((l) => !/answer:/i.test(l))
    .join('\n')
    .replace(/\((?:[a-h]|[ivx]{1,4})\)/gi, ' ')
  const found: string[] = []
  const re = /(?<![A-Za-z])([a-z])(?![A-Za-z])/g
  let m: RegExpExecArray | null
  while ((m = re.exec(prompt)) !== null) {
    const ch = m[1]
    if (ch === 'x' && /\d\s*$/.test(prompt.slice(0, m.index)) && /^\s*\d/.test(prompt.slice(m.index + 1))) continue
    if (ch === 'a' && /^\s+[a-z]{2,}/i.test(prompt.slice(m.index + 1)) && !/[\^²³]|\d/.test(prompt.slice(m.index + 1, m.index + 3))) continue
    if (!found.includes(ch)) found.push(ch)
    if (found.length >= 4) break
  }
  return found
}

/**
 * The prompt's letters that the learner actually has to type: those found standing alone in one of `needs`
 * (the answer, accepted forms, listed wrong answers). So the "m" of "2 m" gets no key. No `needs`: all of them.
 */
export function keypadLetters(prompt?: string, needs?: string[]): string[] {
  const letters = promptLetters(prompt)
  if (!needs) return letters
  return letters.filter((l) => needs.some((n) => new RegExp(`(?<![A-Za-z])${l}(?![A-Za-z])`).test(n)))
}

/** Word answers come in sets: every word of the set gets a button, so the keys never give the answer away. */
const WORD_SETS = [
  ['yes', 'no'],
  ['prime', 'composite'],
]

/** What this question's answer needs beyond digits, letters and the lesson's own keys. */
export function answerKeys(needs: string[] = [], keys: string[] = []): { words: string[] | null; comma: boolean; space: boolean; times: boolean } {
  const answer = needs[0] ?? ''
  const comma = /\sand\s|,\s/.test(answer)
  // Mixed numbers ("3 1/3") need a space. A list is split first: "3 1/3" may there be a spelling of 3 and 1/3.
  const parts = comma ? answer.split(/,|\band\b/) : needs
  const word = answer.trim().toLowerCase()
  return {
    words: WORD_SETS.find((set) => set.includes(word)) ?? null,
    // A list ("3 and 10", "32, 39"). "5,000,000" is one number: no space after its commas.
    comma,
    // Only useful beside the fraction bar (a decimal question may list "2 7/20" as another spelling).
    space: keys.includes('fraction') && parts.some((p) => /^\s*-?\d+ \d+\/\d+\s*$/.test(p)),
    // A product such as "2^3 × 7". Standard form ("× 10^") has its own key.
    times: /[×*](?!\s*10\s*\^)/.test(answer),
  }
}
