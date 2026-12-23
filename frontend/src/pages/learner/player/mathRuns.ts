// Display only: finds the maths runs that contain a power, so corrections can set them in a clear font.
// No imports, so `node --experimental-strip-types` can run the check script.

export interface Run {
  text: string
  math: boolean
}

const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼ⁿⁱ'
const POWER = `(?:[${SUPS}]+|\\^(?:\\([^()]*\\)|[-−]?[A-Za-z0-9]+))`
// Three letters in a row is a word, not algebra.
const LETTER = '(?![A-Za-z]{3})[A-Za-z]'
const GROUP = `\\((?:(?![A-Za-z]{3})[0-9A-Za-z${SUPS} ^×÷·*+=−\\-])+\\)`
const TERM = `(?<![A-Za-z])[-−]?(?:(?:\\d+(?:[.,]\\d+|[ \\u00a0]\\d{3}(?!\\d))*|${LETTER}|${GROUP})(?:${POWER})*)+(?![A-Za-z])`
const OP = '(?:\\s*[×÷=+−·*/-]\\s*|\\s+x\\s+)'
const RUN = new RegExp(`${TERM}(?:${OP}(?:${TERM}|\\?))*`, 'g')
const HAS_POWER = new RegExp(POWER)

/** A number with a sign or an operation: what integer lessons also set in the clear font. */
const HAS_SIGNED = /^(?=.*\d).*[-−+×÷=]/

/**
 * Splits text into plain parts and whole expressions that contain a power. Joining the parts gives the text back.
 * `signed` (integer lessons) also picks out signed numbers and sums, such as −12 or (−4) × (−3).
 */
export function mathRuns(text: string, signed = false): Run[] {
  const out: Run[] = []
  let at = 0
  for (const m of text.matchAll(RUN)) {
    if (!HAS_POWER.test(m[0]) && !(signed && HAS_SIGNED.test(m[0]))) continue
    if (m.index > at) out.push({ text: text.slice(at, m.index), math: false })
    out.push({ text: m[0], math: true })
    at = m.index + m[0].length
  }
  if (at < text.length) out.push({ text: text.slice(at), math: false })
  return out
}

const PLAIN: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '−', '⁼': '=', 'ⁿ': 'n', 'ⁱ': 'i',
}

const RAISEDS = '[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]'
const POWERED_FRACTION = new RegExp(`((?<![\\w/.,])(?:\\d+${RAISEDS}+\\/(?:\\d+|[a-z])${RAISEDS}*|\\d+\\/(?:\\d+|[a-z])${RAISEDS}+))`)

/** Breaks one expression into base and raised parts, raised ones written with ordinary characters. */
export function powerParts(run: string): { text: string; sup: boolean }[] {
  // A fraction with a power inside (3²/5², 1/2⁴) is kept whole: split off, the power would read as raising the whole fraction.
  return run
    .split(POWERED_FRACTION)
    .flatMap((bit, i) => (i % 2 ? [bit] : bit.split(new RegExp(`(${POWER})`))))
    .filter(Boolean)
    .map((p) => {
      if (new RegExp(`^(?:${POWERED_FRACTION.source})$`).test(p)) return { text: p, sup: false }
      if (p.startsWith('^')) return { text: p.slice(1).replace(/^\((.*)\)$/, '$1'), sup: true }
      if (SUPS.includes(p[0])) return { text: [...p].map((c) => PLAIN[c]).join(''), sup: true }
      return { text: p, sup: false }
    })
}
