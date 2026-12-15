// Display only: shows the letter x and a spaced hyphen as real times and minus signs when they are clearly operators.
// Never use on marking or stored data. No imports, so `node --experimental-strip-types` can run the check script.

const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** What can end the left side of a sum: a digit, a closing bracket, a raised number or a fraction character. */
const LEFT = `[\\d)${SUPS}½¼¾⅓⅔⅕⅛]`
/** What can start the right side: a digit, an opening bracket, or a sign straight before one of them. */
const RIGHT = '(?=[−-]?[\\d(])'
const TIMES = new RegExp(`(?<=${LEFT})\\s+x\\s+${RIGHT}|(?<=\\d)x(?=\\d)`, 'g')
const MINUS = new RegExp(`(?<=${LEFT}) - ${RIGHT}`, 'g')

/**
 * "5.63 x 3.5 - 2.3" becomes "5.63 × 3.5 − 2.3". Words, ranges (3-4), negatives (-3) and dates (12-05-2024) have no
 * spaces round the hyphen and stay as they are.
 */
export function prettyOps(text: string): string {
  if (!text || !/[x-]/.test(text)) return text
  return text.replace(TIMES, (m) => (m === 'x' ? '×' : ' × ')).replace(MINUS, ' − ')
}

/** A bare part letter at the start of a line ("a First check the idea") shown as "(a) First check the idea". */
export function partLetters(text: string): string {
  return text ? text.replace(/^([a-h]) (?=[A-Z])/gm, '($1) ') : text
}
