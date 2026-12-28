/**
 * Splits a line into words and maths expressions, so that a line never breaks inside an expression
 * ("- (-5)" or "+ 5" stay together). A long chain may break, but only before an "=".
 */
const NUMBER = String.raw`\d+(?:[.,]\d+)*(?:\s\d+\/\d+|\/\d+)?`
// A lone letter counts only as part of an expression ("x + 2"), never as part of a word.
const LETTER = String.raw`(?<![A-Za-z’'])[A-Za-z](?![A-Za-z’'])`
const POWER = String.raw`[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ%]|\^[−-]?\d+`
const CORE = String.raw`(?:(?:${NUMBER})(?:[a-z](?![A-Za-z])(?:${POWER})*)*|${LETTER}|■)(?:${POWER}|\))*`
const SIGN = String.raw`[+−\-]`
const ATOM = String.raw`(?:(?:${SIGN}|[√∛])?\(?)*${CORE}`
const OPERATOR = String.raw`(?:\s?[+−×÷=<>]\s?|\s-\s?|\s:\s|\sx\s)`
const RUN = new RegExp(String.raw`(?:(?<![\w)])[+−\-×÷=]\s?)?${ATOM}(?:${OPERATOR}${ATOM})*`, 'g')
const IS_EXPRESSION = /[+−×÷=<>^√∛]|(^|[\s(])-|\d\s\d+\/\d|\s:\s|\d\sx\s|\d\/\d/

/** Longer pieces than this would not fit a phone, so they are allowed to scroll. */
const LONG = 24

export interface Piece {
  text: string
  math: boolean
  long?: boolean
}

export const mathPieces = (line: string): Piece[] => {
  const pieces: Piece[] = []
  let last = 0
  for (const match of line.matchAll(RUN)) {
    const run = match[0]
    if (!IS_EXPRESSION.test(run)) continue
    if (match.index > last) pieces.push({ text: line.slice(last, match.index), math: false })
    ;(run.length > LONG ? run.split(/\s(?==)/) : [run]).forEach((part, i) => {
      if (i) pieces.push({ text: ' ', math: false })
      pieces.push({ text: part, math: true, long: part.length > LONG })
    })
    last = match.index + run.length
  }
  if (last < line.length) pieces.push({ text: line.slice(last), math: false })
  return pieces
}
