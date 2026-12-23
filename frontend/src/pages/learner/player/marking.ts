export type MarkStatus = 'correct' | 'nudge' | 'wrong' | 'empty'

/**
 * Off (Stiano, 23 Dec): a sign, point, places or rounding slip is "So close!" even when it is also a listed
 * mistake, so the learner is told what went wrong. Set to true to name the listed mistake instead.
 */
export const LISTED_MISTAKE_NEVER_CLOSE: boolean = false

/** What the small number line on the close sheet draws, from this question's own numbers. */
export type SlipLine =
  | { kind: 'sign'; size: string; typedNegative: boolean }
  /** `at` is where the exact value sits between low (0) and high (1). */
  | { kind: 'rounding'; low: string; half: string; high: string; exact: string; at: number }

/** A wrong answer that is one small slip away from right: the sign, or the rounding. Still counts as wrong. */
export interface CloseSlip {
  slip: 'sign' | 'rounding' | 'places' | 'point' | 'sum' | 'order'
  hint: string
  picture?: 'sign' | 'rounding'
  /** The numbers that picture shows. */
  line?: SlipLine
  /** Where to circle in what was typed (character range; start equal to end = a missing character). Left out: circle the whole answer. */
  range?: { start: number; end: number }
}

export interface MarkResult {
  status: MarkStatus
  text?: string
  /** Only with status 'wrong': the answer is close. */
  close?: CloseSlip
  /** Only with status 'wrong': the answer is a result from part way through the working. */
  part?: true
}

/** How the question asks to round, and the exact value before rounding. Both come from the question pool. */
export interface RoundSpec {
  places?: number
  nearest?: number
}

export interface MarkTarget {
  answer: string
  accepted: string[]
  form?: string
  round?: RoundSpec | null
  exact?: string | null
  /** The question's wording, so a product is only reordered when no order is asked for. */
  prompt?: string
  /** Wrong answers that are a small slip, and part-way results. Both are written by the player export. */
  nearOk?: string[]
  partials?: string[]
  /** The question's listed wrong answers. */
  distractors?: { value: string }[]
}

/** What the unit chips say about an answer: no chips, right chip, wrong chip, or none picked. */
export type UnitVerdict = 'none' | 'right' | 'wrong' | 'missed'

/**
 * Compare the picked unit chip with the unit the answer is in. No chip picked is "missed":
 * a reminder to look at the unit, never a wrong answer.
 */
export function unitVerdict(picked: string | null | undefined, unit?: { want: string } | null): UnitVerdict {
  if (!unit) return 'none'
  const p = (picked ?? '').trim()
  if (!p) return 'missed'
  return p.toLowerCase() === unit.want.trim().toLowerCase() ? 'right' : 'wrong'
}

/** The flag shown (and never marked wrong) when the right number came without a unit chip. */
export const unitReminder = (unit: { want: string }) => `Remember the unit: ${unit.want}.`

const SUP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-',
}

export function isMoneyForm(form?: string): boolean {
  return !!form && /money|ksh|cash|shilling/i.test(form)
}

/** A list answer ("3 and 10", "32, 39", "3 : 10"). "5,000,000" is one number: no space after its commas. */
const isList = (answer: string): boolean => /\sand\s|,\s|\s:\s/.test(answer ?? '')

/** Normalise typed text so equivalent spellings compare equal. In a list, commas separate items, never thousands. */
export function normalise(raw: string, form?: string, list = false): string {
  let s = (raw ?? '').trim().replace(/\s+/g, ' ')
  s = s.replace(/[−–]/g, '-')
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join(''))
  // x, X, * or × become × only in the "...×10^" scientific form
  s = s.replace(/(?<=[\d)])\s*[xX*×]\s*10\s*\^/g, '×10^')
  s = s.replace(/^\s*ksh\.?\s*/i, '').replace(/\s*ksh\.?\s*$/i, '')
  if (!list && (isMoneyForm(form) || /ksh/i.test(raw))) s = s.replace(/(?<=\d),(?=\d)/g, '')
  s = s.replace(/^\+/, '')
  // A whole number written with thousands commas (5,000,000) equals the same digits without them (5000000).
  if (!list && /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s.trim())) s = s.trim().replace(/,/g, '')
  return s.trim()
}

/**
 * What two spellings are compared by. A space between two numbers separates them ("3 10" is not 310, "3 1/3" is not
 * 31/3), so it stays; every other space goes. Outside a list, "5 000 000" is one number.
 */
function key(raw: string, form?: string, list = false): string {
  const between = list ? /^-?\d/ : /^\d/
  const s = normalise(raw, form, list).replace(/ /g, (_m, at: number, all: string) =>
    /[\d)]$/.test(all.slice(0, at)) && between.test(all.slice(at + 1)) ? ' ' : '')
  return list ? s : s.replace(/(?<![\d./])\d{1,3}(?: \d{3})+(?![\d/])/g, (m) => m.replace(/ /g, ''))
}

function toNumber(k: string): number | null {
  const mixed = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(k)
  if (mixed && Number(mixed[4]) !== 0) return (mixed[1] ? -1 : 1) * (Number(mixed[2]) + Number(mixed[3]) / Number(mixed[4]))
  if (/^-?\d+(\.\d+)?$/.test(k)) return Number(k)
  const m = /^(-?\d+)\/(\d+)$/.exec(k)
  if (m && Number(m[2]) !== 0) return Number(m[1]) / Number(m[2])
  return null
}

const ORDER_ASKED = /\bin (?:this |that |the same |ascending |descending |alphabetical )?order\b|\bascending\b|\bdescending\b|\b(?:smallest|largest|biggest)(?: prime)? first\b/i

/**
 * The factors of a product ("2^2 × 3", "8a^6x^7"), sorted; null when the text is anything else
 * (a sum, a difference, a fraction, a decimal). "x" means times unless it is one of the letters.
 */
function factorsOf(text: string, xIsLetter: boolean): string[] | null {
  const s = normalise(text).replace(xIsLetter ? /[*·]/g : /[*·xX]/g, '×')
  const out: string[] = []
  for (const chunk of s.split('×').map((c) => c.trim())) {
    if (!/^(?:(?:\d+|[a-z])(?:\^-?\d+)?\s*)+$/.test(chunk)) return null
    const found = chunk.match(/(?:\d+|[a-z])(?:\^-?\d+)?/g) ?? []
    // A number can only lead its chunk: "2 3" and "a8" are not products.
    if (found.slice(1).some((f) => /^\d/.test(f))) return null
    out.push(...found)
  }
  return out.sort()
}

const hasLetterX = (answer: string) => /x/.test(answer.replace(/\s+[x*]\s+/g, ' × '))
/** Stored answers that are products or powers; standard form (…×10^…) keeps its own shape. */
const isProduct = (answer: string) => /[×^⁰¹²³⁴⁵⁶⁷⁸⁹]|\s[x*]\s/.test(answer) && !/[x×*]\s*10\s*(?:\^|[⁻⁰¹²³⁴⁵⁶⁷⁸⁹])/.test(answer)

/** The same factors in another order. */
function reordered(input: string, target: MarkTarget): boolean {
  if (!isProduct(target.answer) || ORDER_ASKED.test(target.prompt ?? '')) return false
  const xl = hasLetterX(target.answer)
  const want = factorsOf(target.answer, xl)
  return !!want && want.length > 1 && factorsOf(input, xl)?.join(' ') === want.join(' ')
}

const isPrime = (n: number): boolean => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return n > 1
}

/** Equal value written another way, where the answer is a product of numbers or a negative power. */
function sameValueOtherShape(input: string, answer: string): boolean {
  if (!isProduct(answer)) return false
  const neg = /^([a-z])\^-(\d+)$/.exec(key(answer))
  if (neg) {
    const k = key(input)
    return k === `1/${neg[1]}^${neg[2]}` || (neg[2] === '1' && k === `1/${neg[1]}`)
  }
  const terms = (text: string): number[][] | null => {
    const f = factorsOf(text, false)
    if (!f || f.some((t) => /[a-z]/.test(t))) return null
    return f.map((t) => [Number(t.split('^')[0]), Number(t.split('^')[1] ?? 1)])
  }
  const value = (t: number[][]) => t.reduce((v, [base, power]) => v * base ** power, 1)
  // Only a typed product or power: typing the question's own number back is not another form.
  if (!/[×*xX^⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(input)) return false
  const want = terms(answer)
  const typed = terms(input)
  if (!want || !typed || value(typed) !== value(want)) return false
  // A composite factor left in (3 × 231) is a mistake with its own feedback, not another form.
  return typed.every(([base]) => isPrime(base) || want.some(([b]) => b === base))
}

/** Everything a learner may put between the numbers of a list or ratio: "and", a comma, ":", "to", or a space. */
const SEPARATORS = /\s*(?:,|:|;|&|\band\b|\bto\b)\s*|\s+/i

/** The values of a list answer in the order given, so "2:1", "2 to 1" and "2 and 1" are the same answer. */
function listItems(raw: string, form?: string): string[] {
  let s = normalise(raw, form, true)
  // "1,200 and 800": once something else separates the values, this comma is a thousands comma.
  if (/:|\band\b|\bto\b/i.test(s)) s = s.replace(/(?<=\d),(?=\d{3}(?!\d))/g, '')
  return s.split(SEPARATORS).filter(Boolean).map((v) => (/^[+-]?\d+(\.\d+)?$/.test(v) ? String(Number(v)) : v))
}

/** Some but not all of a list's values, all of them right: say what is missing instead of "wrong". */
function partOfList(input: string, target: MarkTarget): string | null {
  const want = listItems(target.answer, target.form)
  const typed = listItems(input, target.form)
  if (!typed.length || typed.length >= want.length) return null
  const left = [...want]
  for (const v of typed) {
    const at = left.indexOf(v)
    if (at < 0) return null
    left.splice(at, 1)
  }
  return typed.length === 1
    ? `That is one of the numbers. This answer needs ${want.length}, so type all of them.`
    : `You have ${typed.length} of the ${want.length} numbers. Type all of them.`
}

export function markAnswer(
  input: string,
  target: MarkTarget,
  nudges: { match: string; text: string }[] = []
): MarkResult {
  if (!input || !input.trim()) return { status: 'empty' }
  const list = isList(target.answer)
  const k = key(input, target.form, list)
  const accepted = [target.answer, ...(target.accepted ?? [])].map((a) => key(a, target.form, list))
  const sameList = list && !/\d \d+\//.test(target.answer) && listItems(input, target.form).join() === listItems(target.answer, target.form).join()
  if (accepted.includes(k) || sameList || (!list && reordered(input, target))) {
    const places = target.round?.places
    const plain = /^-?\d*\.?\d+$/.exec(input.trim().replace(/,/g, ''))
    if (typeof places === 'number' && places >= 0 && plain) {
      const typedPlaces = (input.trim().split('.')[1] ?? '').length
      if (typedPlaces !== places) {
        return { status: 'nudge', text: `Right value. Write it with ${places} decimal ${places === 1 ? 'place' : 'places'}.` }
      }
    }
    return { status: 'correct' }
  }
  for (const n of nudges) {
    if (key(n.match, target.form, list) === k) return { status: 'nudge', text: n.text }
  }
  // Missing caret on a correct answer (p7 for p^7) is a nudge, never accepted.
  if (!k.includes('^')) {
    for (const a of accepted) {
      if (a.includes('^') && a.replace(/\^/g, '') === k) {
        const ex = [target.answer, ...(target.accepted ?? [])]
          .map((t) => normalise(t, target.form))
          .find((t) => t.includes('^'))
        return { status: 'nudge', text: `Write the power with ^, like ${ex ?? a}` }
      }
    }
  }
  const val = toNumber(k)
  const ansVal = toNumber(key(target.answer, target.form))
  if (val !== null && ansVal !== null && Math.abs(val - ansVal) < 1e-9) {
    return { status: 'nudge', text: 'That is the right value. Write it in the form the question asks for.' }
  }
  if (!list && sameValueOtherShape(input, target.answer)) {
    return { status: 'nudge', text: 'That is the right value. Write it in the form the question asks for.' }
  }
  if (LISTED_MISTAKE_NEVER_CLOSE && isListed(input, target)) return { status: 'wrong' }
  const missing = list ? partOfList(input, target) : null
  if (missing) return { status: 'nudge', text: missing }
  if (oneOf(input, target.partials, target)) return { status: 'wrong', part: true }
  const close = closeSlip(input, target) ?? nearSlip(input, target)
  return close ? { status: 'wrong', close } : { status: 'wrong' }
}

const plainNumber = (raw: string, form?: string): number | null => toNumber(key(raw, form).replace(/,/g, ''))
const near = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))

const decimalsOf = (n: number): number => (String(Number(n.toPrecision(12))).split('.')[1] ?? '').length
const minusSign = (s: string): string => s.replace(/^-/, '−')

function roundingLine(ex: number, lo: number, hi: number, step: number): SlipLine {
  const d = decimalsOf(step)
  const dHalf = decimalsOf(step / 2)
  // The exact value: up to one digit past the halfway mark, cut short (never rounded) with "…".
  const [whole, frac = ''] = ex.toFixed(10).replace(/\.?0+$/, '').split('.')
  const keep = dHalf + 1
  const exact = frac.length > keep ? `${whole}.${frac.slice(0, keep)}…` : frac ? `${whole}.${frac}` : whole
  return {
    kind: 'rounding',
    low: minusSign(lo.toFixed(d)),
    half: minusSign(((lo + hi) / 2).toFixed(dHalf)),
    high: minusSign(hi.toFixed(d)),
    exact: minusSign(exact),
    at: Math.min(1, Math.max(0, (ex - lo) / (hi - lo))),
  }
}

/** The typed answer is one of the question's listed wrong answers, however the number is spelled. */
export function isListed(input: string, target: MarkTarget): boolean {
  const typed = plainNumber(input, target.form)
  return (target.distractors ?? []).some((d) => {
    const listed = plainNumber(d.value, target.form)
    return sameValue(d.value, input, target.form) || (typed !== null && listed !== null && near(typed, listed))
  })
}

/** The typed plain number is one of these values. */
function oneOf(input: string, values: string[] | undefined, target: MarkTarget): boolean {
  if (!/^-?\d+(\.\d+)?$/.test(key(input, target.form))) return false
  const typed = plainNumber(input, target.form)
  return typed !== null && (values ?? []).some((v) => near(typed, Number(v)))
}

/** A sum one or ten out in the last place, or two digits swapped. Which values count was decided at export. */
function nearSlip(input: string, target: MarkTarget): CloseSlip | null {
  if (!oneOf(input, target.nearOk, target)) return null
  const unit = 10 ** -(target.answer.split('.')[1] ?? '').length
  const out = Math.abs((plainNumber(input, target.form) as number) - (plainNumber(target.answer, target.form) as number))
  // No range: circling one digit would give away how far off the answer is.
  return near(out, unit) || near(out, 10 * unit)
    ? { slip: 'sum', hint: 'Check your calculation, one sum at a time.' }
    : { slip: 'order', hint: 'Check the order of your digits.' }
}

/**
 * Is a wrong answer one slip away? Only two slips are looked for:
 * the right number with the wrong sign, and a rounding slip (not rounded, rounded the
 * wrong way, or to the wrong place) when the question carries its rounding data.
 * Anything else is just wrong.
 */
export function closeSlip(input: string, target: MarkTarget): CloseSlip | null {
  const typed = plainNumber(input, target.form)
  const ans = plainNumber(target.answer, target.form)
  if (typed === null || ans === null) return null

  if (ans !== 0 && near(typed, -ans)) {
    const lost = ans < 0 // answer is negative and the minus is missing
    return {
      slip: 'sign',
      hint: 'Your number is right. Check the sign.',
      picture: 'sign',
      line: { kind: 'sign', size: normalise(target.answer, target.form).replace(/^-/, ''), typedNegative: typed < 0 },
      range: lost ? { start: 0, end: 0 } : { start: 0, end: 1 },
    }
  }

  // Same digits, decimal point in the wrong place (1728 for 1.728, 0.144 for 0.0144).
  // Only when a decimal point is involved: 400 for 40 is more likely a sum slip than a point slip.
  if (ans !== 0 && typed !== 0 && Math.sign(typed) === Math.sign(ans) && !near(typed, ans)) {
    const hasPoint = /\./.test(key(input, target.form)) || /\./.test(key(target.answer, target.form))
    const ratio = Math.abs(typed / ans)
    const e = Math.round(Math.log10(ratio))
    if (hasPoint && e !== 0 && Math.abs(e) <= 6 && Math.abs(ratio / 10 ** e - 1) < 1e-9) {
      return { slip: 'point', hint: 'Your digits are right. Check where the decimal point goes.' }
    }
  }

  const r = target.round
  const ex = target.exact != null ? plainNumber(String(target.exact), target.form) : null
  if (!r || ex === null) return null
  const step = r.nearest ?? (r.places !== undefined ? 10 ** -r.places : null)
  if (!step || step <= 0) return null
  const roundTo = (v: number, s: number) => Math.round(v / s) * s
  if (near(typed, ans)) return null
  const lo = Math.floor(ex / step + 1e-9) * step
  const hi = Math.ceil(ex / step - 1e-9) * step
  const other = near(ans, lo) ? hi : lo
  if (near(typed, other)) {
    return { slip: 'rounding', hint: 'Look at the next digit. Does it round up?', picture: 'rounding', line: roundingLine(ex, lo, hi, step), range: { start: Math.max(0, input.trim().length - 1), end: input.trim().length } }
  }
  if (near(typed, ex)) {
    return { slip: 'rounding', hint: 'Round it. Look at the next digit.', picture: 'rounding', line: roundingLine(ex, lo, hi, step) }
  }
  if (near(typed, roundTo(ex, step * 10)) || near(typed, roundTo(ex, step / 10))) {
    return { slip: 'places', hint: 'Check how many places the question asks for.' }
  }
  return null
}

/** Compare a typed value against a distractor value. */
export function sameValue(a: string, b: string, form?: string): boolean {
  // A list written "3 and 1" is the same as one typed "3,1".
  if (isList(a) || isList(b)) return listItems(a, form).join() === listItems(b, form).join()
  const ka = key(a, form)
  const kb = key(b, form)
  if (ka === kb) return true
  // A missing caret between a letter and trailing digits counts as a caret (p12 -> p^12).
  const withCaret = kb.replace(/([a-zA-Z])(\d+)$/, '$1^$2')
  return !kb.includes('^') && withCaret === ka
}
