/*
 * The short name of a question ("KSh 1,500 in 3 : 5 : 2"), taken only from its own words,
 * so a round-done line can name the round's real work. Null when no short name can be read.
 */

const MONEY = /KSh\s?\d+(?:,\d{3})*(?:\.\d+)?/
const RATIO = /\d+(?:[,.]\d+)*(?:\s*:\s*\d+(?:[,.]\d+)*)+/
const UNITS = '(?:kg|g|km|cm|mm|m²|m³|m|ml|litres?|hectares?|hours?|minutes?|seconds?|days?|learners|pupils|students)'
const QUANTITY = new RegExp(`(?<!(?:Form|Grade|Class)\\s)\\d[\\d,]*(?:\\.\\d+)?(?:\\s\\d+\\/\\d+)?\\s?${UNITS}(?![a-z²³])`)
const SUM = /(?:[(−-]\s?)*\d[\d\s,.()/+\-−×÷^²³√%]*[+\-−×÷]\s?[\d\s,.()/+\-−×÷^²³√%]*[\d)²³%]/

const MAX = 42

export function questionName(prompt: string): string | null {
  const text = prompt
    .replace(/\n/g, ' ')
    // Times written as a letter, "9.54 x 2.6", is part of the sum: without this the name starts halfway.
    .replace(/([\d)])\s+x\s+(?=[\d(])/g, '$1 × ')
    .replace(/\s*(?:Type|Leave out|Give your answer)\b.*$/i, '')
    .replace(/(^|\s)\(?[a-c]\)\s/g, ' ')
    .trim()

  // "450 mm : 7 cm": the two quantities of a ratio are its name.
  const pair = text.match(new RegExp(`${QUANTITY.source}\\s*:\\s*${QUANTITY.source}`))?.[0]
  if (pair) return pair
  const ratio = text.match(RATIO)?.[0] ?? text.match(/ratio (\d+) to (\d+)/i)?.slice(1, 3).join(' : ')
  const money = text.match(MONEY)?.[0]
  const quantity = money ?? text.match(QUANTITY)?.[0]
  if (ratio) {
    const whole = quantity ?? text.match(/\b(?:share|divide)\s+(\d+(?:[,.]\d+)*)/i)?.[1]
    return whole ? `${whole} in ${ratio}` : ratio
  }
  const sum = text.match(SUM)?.[0].trim()
  if (sum && sum.length <= MAX) return sum
  const digit = text.match(/the digit (\d) (?:in|of) (\d[\d,.]*\d)/i)
  if (digit) return `the digit ${digit[1]} in ${digit[2]}`
  // A plain instruction: what follows the command word is the name.
  const rest = text.match(/^(?:Work out|Evaluate|Calculate|Simplify|Solve|Round|Write|Find|Convert|Express|Estimate)\s+(.+?)[.?]?$/i)?.[1]
  if (rest && rest.length <= MAX && /\d/.test(rest)) return rest
  // A story: its first quantity says which question it was.
  return quantity ? `the ${quantity} question` : null
}

/**
 * Names for one round's questions. Two that would read the same get the second amount of their own words,
 * then their part letter, then their question number, so a learner can tell them apart.
 */
export function distinctNames(list: { prompt: string; part?: number | null }[]): (string | null)[] {
  let names = list.map((q) => questionName(q.prompt))
  const clashes = (i: number) => !!names[i] && names.indexOf(names[i]) !== names.lastIndexOf(names[i])
  const fix = (rename: (i: number) => string | null) => {
    const next = names.map((n, i) => (clashes(i) ? rename(i) ?? n : n))
    names = next
  }
  fix((i) => {
    const two = list[i].prompt.match(new RegExp(QUANTITY.source, 'g'))?.slice(0, 2)
    return two?.length === 2 && names[i] === `the ${two[0]} question` ? `the ${two[0]} and ${two[1]} question` : null
  })
  fix((i) => (list[i].part ? `${names[i]} (${'abcde'[(list[i].part as number) - 1]})` : null))
  fix((i) => `${names[i]} (question ${i + 1})`)
  return names
}
