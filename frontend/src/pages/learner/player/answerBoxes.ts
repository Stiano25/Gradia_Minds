// Display only: which typed answers get one box per number, what the boxes are called, and which
// instructions that makes pointless. The answer itself stays one string, marked and saved as before.
// No imports, so `node --experimental-strip-types` can run the check script.

export interface AnswerBoxes {
  count: number
  /** One per box; null when the question does not name it shortly. */
  labels: (string | null)[]
  /** What sits between the boxes of a group: ':' for a ratio, nothing for shares of an amount. */
  mark: ':' | ''
  /** Boxes per group: 4 and 6 numbers are two or three ratios of 2. */
  group: number
  /** How the boxes join into the answer string. */
  joiner: ' and ' | ', ' | ' : '
}

const NUMBER = /^-?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/
const SHARES = /\bshare[ds]?\b|\bdivide\b|\bfor every \d|\bfor each crop\b/i
const RATIO = /\bratios?\b|\S\s:\s\S|\d:\d|\bwrite the .+ to the .+/i
/** Words that end a name on either side of a colon. */
const STOP = new Set(['write', 'now', 'type', 'the', 'that', 'its', 'in', 'as', 'a', 'an', 'ratio', 'ratios', 'mixed', 'of', 'are', 'is', 'their', 'with', 'and'])

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The part being asked (without earlier parts and their answers) and the text shared by all parts. */
function sections(prompt: string): { own: string; stem: string } {
  const lines = prompt.split('\n')
  let answered = -1
  lines.forEach((l, i) => {
    if (/\banswer:/i.test(l)) answered = i
  })
  let own = lines.slice(answered + 1)
  const part = own.map((l) => /^\([a-h]\) /.test(l)).lastIndexOf(true)
  if (part >= 0) own = own.slice(part)
  const first = lines.findIndex((l) => /^\([a-h]\) /.test(l))
  return { own: own.join('\n'), stem: first > 0 ? lines.slice(0, first).join('\n') : '' }
}

/** "maize : beans", "juice : water : lemon": the names either side of the colons. */
function colonNames(text: string, size: number): string[] | null {
  // Only a colon with a space before it is a ratio ("a table top: it is" is not).
  const tokens = text.replace(/(\S):/g, '$1.').match(/[A-Za-z]+(?:['’][a-z]+)?|\d+|\S/g) ?? []
  const isName = (t: string | undefined) => !!t && /^[A-Za-z]{2,}$/.test(t) && !STOP.has(t.toLowerCase())
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] !== ':') continue
    const names: string[] = []
    let from = i
    while (from > 0 && i - from < 2 && isName(tokens[from - 1])) from--
    if (from === i) continue
    names.push(tokens.slice(from, i).join(' '))
    let at = i
    while (tokens[at] === ':') {
      let to = at + 1
      while (to - at - 1 < 2 && isName(tokens[to])) to++
      if (to === at + 1) break
      names.push(tokens.slice(at + 1, to).join(' '))
      at = to
    }
    if (names.length === size) return names
    i = at
  }
  return null
}

/** "Write the mass of maize to the mass of beans as a ratio" -> maize, beans. */
function toNames(text: string): string[] | null {
  const m = /\bwrite the (.+?) to the (.+?)(?= as a ratio| in its|[.?]|$)/i.exec(text) ?? /\bratio of ([a-z]+) to ([a-z]+)/i.exec(text)
  if (!m) return null
  const names = [m[1], m[2]].map((n) => n.replace(/^(mass of |time on (the )?)/i, ''))
  return names.every((n) => /^[a-z]+( [a-z]+)?$/i.test(n)) ? names : null
}

/** Who or what each share is for, in the order the answer gives them. */
function shareNames(prompt: string): string[] | null {
  const first = /\bType ([A-Z][a-z]+)['’]s share first/.exec(prompt)?.[1]
  if (first) {
    const pair = /\b([A-Z][a-z]+) and ([A-Z][a-z]+) share\b/.exec(prompt)
    const other = pair && (pair[1] === first ? pair[2] : pair[1])
    return other ? [first, other] : null
  }
  const plants = /\bfor every \d+ ([a-z]+) plants there (?:are|is) \d+ ([a-z]+) plants/i.exec(prompt)
  if (plants) return [plants[1], plants[2]].map((n) => (n === 'bean' ? 'beans' : n))
  if (/\bshares for A, B and C\b|\bshared among A, B and C\b/.test(prompt)) return ['A', 'B', 'C']
  const crops = /\bplants ([a-z]+), ([a-z]+) and ([a-z]+(?: [a-z]+)?) on\b/i.exec(prompt)
  return crops ? [crops[1], crops[2], crops[3]] : null
}

/** "Faith mixes 1 litre of paint with 10 litres of thinner": paint, thinner. */
function mixNames(text: string): string[] | null {
  const m = /\blitres? of ([a-z]+) with [\d,.]+ litres? of ([a-z]+)/i.exec(text)
  return m ? [m[1], m[2]] : null
}

/** Shares with nobody named are called by their part of the ratio, in its order: "1 part", "2 parts", "5 parts". */
function partNames(prompt: string): string[] | null {
  const ratio = /\bratio (\d+(?: : \d+)+)/.exec(prompt)?.[1]
  return ratio ? ratio.split(' : ').map((n) => `${n} ${n === '1' ? 'part' : 'parts'}`) : null
}

/** Null: keep the single box (lists, primes, anything where the number of boxes would give something away). */
export function answerBoxes(prompt?: string, answer?: string | null): AnswerBoxes | null {
  if (!prompt || !answer) return null
  const numbers = answer.split(/\s+and\s+|,\s+|\s+:\s+/)
  const count = numbers.length
  if (![2, 3, 4, 6].includes(count) || !numbers.every((n) => NUMBER.test(n))) return null
  const shares = SHARES.test(prompt) && count <= 3
  if (!shares && !RATIO.test(prompt)) return null
  const group = count > 3 ? 2 : count
  const { own, stem } = sections(prompt)
  const names = shares
    ? shareNames(prompt) ?? partNames(prompt)
    : colonNames(own, group) ?? (group === 2 ? toNames(own) : null) ?? colonNames(stem, group) ?? (group === 2 ? toNames(stem) : null) ?? (count > 3 ? colonNames(prompt, group) : null) ?? (group === 2 ? mixNames(prompt) : null)
  const labels = Array.from({ length: count }, (_, i) => (names && names.length === group ? capital(names[i % group]) : null))
  return { count, labels, mark: shares ? '' : ':', group, joiner: /\sand\s/.test(answer) ? ' and ' : /,\s/.test(answer) ? ', ' : ' : ' }
}

/** The boxes' text from the answer string, and back. All boxes empty is the empty string. */
export function splitValue(value: string, boxes: AnswerBoxes): string[] {
  const parts = value ? value.split(boxes.joiner) : []
  return Array.from({ length: boxes.count }, (_, i) => parts[i] ?? '')
}
export const joinValue = (parts: string[], boxes: AnswerBoxes): string => (parts.some(Boolean) ? parts.join(boxes.joiner) : '')

/** A boxed ratio answer as read back in feedback: "9 : 9", "9 : 9, 9 : 9". Anything else is left as typed. */
export function shownWrote(wrote: string, prompt?: string, answer?: string | null): string {
  // Large numbers are read back with their commas. Digits after a point are left alone.
  wrote = wrote.replace(/(?<![\d.,])\d{5,}|(?<![\d.,])\d{4}(?![\d,])/g, (n) => n.replace(/\B(?=(\d{3})+(?!\d))/g, ','))
  const boxes = answerBoxes(prompt, answer)
  if (!boxes || boxes.mark !== ':') return wrote
  const parts = wrote.split(boxes.joiner)
  if (parts.length !== boxes.count) return wrote
  return Array.from({ length: boxes.count / boxes.group }, (_, g) => parts.slice(g * boxes.group, (g + 1) * boxes.group).join(' : ')).join(', ')
}

/**
 * An earlier part's answer as shown under it ("Answer: ..." / "Your answer: ..."): a ratio with colons,
 * named shares with their names. Lists stay as they are. Display only.
 */
export function shownEarlier(value: string, earlier: { prompt: string; answer: string }, stem = ''): string {
  const { prompt, answer } = earlier
  if (!/\sand\s/.test(answer)) return value
  const split = /\s+and\s+|,\s+/
  const parts = value.split(split)
  if (parts.length !== answer.split(split).length) return value
  const context = stem ? `${stem}\n${prompt}` : prompt
  const boxes = answerBoxes(context, answer)
  if (boxes?.mark === ':') return shownWrote(parts.join(boxes.joiner), context, answer)
  if (boxes) {
    const names = boxes.labels.every((l) => l && !/\d parts?$/.test(l)) ? boxes.labels : sharePair(context)
    return names?.length === parts.length ? parts.map((p, i) => `${names[i]} ${p}`).join(', ') : value
  }
  // "Which class has more boys for its girls?", "Whose mix ...": the two numbers are that ratio.
  return parts.length === 2 && /^(\([a-h]\) )?(Which|Whose)\b/.test(prompt) ? parts.join(' : ') : value
}

/** "Ruth and Peter share ...": the two names, in the order their shares are given. */
function sharePair(text: string): string[] | null {
  const m = /\b([A-Z][a-z]+) and ([A-Z][a-z]+) share\b/.exec(text)
  return m ? [m[1], m[2]] : null
}

/** A "Show me" question repeats part (a)'s shares ("The answer to (a) is 20 and 80."): show them with names. */
export function shownSharePhrase(phrase: string, question: string): string {
  const m = /^(\d+) and (\d+)$/.exec(phrase)
  const names = sharePair(question)
  return m && names && question.includes(`answer to (a) is ${phrase}`) ? `${names[0]} ${m[1]}, ${names[1]} ${m[2]}` : phrase
}

/** How to type a list into one box: nothing to say once each number has its own box. */
const TYPING: RegExp[] = [
  /\bType [A-Z][a-z]+['’]s share first\./g,
  /\bType the maize first\./g,
  /\bType (?:the|your) (?:(?:two|three|four|six) )?(?:numbers|shares|answers)(?: in order)?,? with (?:and|commas)(?: between them)?\./g,
  /\bType the shares for A, B and C in order, with and between them\./g,
  /\bType with and\./g,
  /,? with (?:and|commas)(?: between them)?(?=[.?!]|$)/gm,
]

/**
 * The question (or instruction line) as shown. Never used for marking, hints or records.
 * `hasUnit`: the question has unit buttons, so "leave out the units" would contradict them.
 */
export function shownPrompt(prompt: string, answer: string | null | undefined, hasUnit: boolean, question: string = prompt): string {
  let s = prompt
  if (answerBoxes(question, answer)) for (const re of TYPING) s = s.replace(re, '')
  if (hasUnit) {
    s = s
      .replace(/\bLeave out the commas and units\b/g, 'Leave out the commas')
      .replace(/\(Leave out the units(?: when you type)?\.\)|\bLeave out the units(?: when you type)?\./g, '')
  }
  if (s === prompt) return prompt
  return s
    .replace(/\(\s*\)/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\)/g, ')')
    .replace(/^[ \t]+|[ \t]+$/gm, '')
    .replace(/\n{2,}/g, '\n')
    .trim()
}
