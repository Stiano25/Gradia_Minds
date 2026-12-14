export type MarkStatus = 'correct' | 'nudge' | 'wrong' | 'empty'

/** A wrong answer that is one small slip away from right: the sign, or the rounding. Still counts as wrong. */
export interface CloseSlip {
  slip: 'sign' | 'rounding' | 'places' | 'point'
  hint: string
  picture?: 'sign' | 'rounding'
  /** Where to circle in what was typed (character range; start equal to end = a missing character). Left out: circle the whole answer. */
  range?: { start: number; end: number }
}

export interface MarkResult {
  status: MarkStatus
  text?: string
  /** Only with status 'wrong': the answer is close. */
  close?: CloseSlip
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
}

const SUP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-',
}

export function isMoneyForm(form?: string): boolean {
  return !!form && /money|ksh|cash|shilling/i.test(form)
}

/** Normalise typed text so equivalent spellings compare equal. */
export function normalise(raw: string, form?: string): string {
  let s = (raw ?? '').trim().replace(/\s+/g, ' ')
  s = s.replace(/[−–]/g, '-')
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join(''))
  // x, X, * or × become × only in the "...×10^" scientific form
  s = s.replace(/(?<=[\d)])\s*[xX*×]\s*10\s*\^/g, '×10^')
  s = s.replace(/^\s*ksh\.?\s*/i, '').replace(/\s*ksh\.?\s*$/i, '')
  if (isMoneyForm(form) || /ksh/i.test(raw)) s = s.replace(/(?<=\d),(?=\d)/g, '')
  s = s.replace(/^\+/, '')
  // A whole number written with thousands commas (5,000,000) equals the same digits without them (5000000).
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s.trim())) s = s.trim().replace(/,/g, '')
  return s.trim()
}

function key(raw: string, form?: string): string {
  return normalise(raw, form).replace(/\s+/g, '')
}

function toNumber(k: string): number | null {
  if (/^-?\d+(\.\d+)?$/.test(k)) return Number(k)
  const m = /^(-?\d+)\/(\d+)$/.exec(k)
  if (m && Number(m[2]) !== 0) return Number(m[1]) / Number(m[2])
  return null
}

export function markAnswer(
  input: string,
  target: MarkTarget,
  nudges: { match: string; text: string }[] = []
): MarkResult {
  if (!input || !input.trim()) return { status: 'empty' }
  const k = key(input, target.form)
  const accepted = [target.answer, ...(target.accepted ?? [])].map((a) => key(a, target.form))
  if (accepted.includes(k)) return { status: 'correct' }
  for (const n of nudges) {
    if (key(n.match, target.form) === k) return { status: 'nudge', text: n.text }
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
  const close = closeSlip(input, target)
  return close ? { status: 'wrong', close } : { status: 'wrong' }
}

const plainNumber = (raw: string, form?: string): number | null => toNumber(key(raw, form).replace(/,/g, ''))
const near = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))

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
    return { slip: 'rounding', hint: 'Look at the next digit. Does it round up?', picture: 'rounding', range: { start: Math.max(0, input.trim().length - 1), end: input.trim().length } }
  }
  if (near(typed, ex)) {
    return { slip: 'rounding', hint: 'Round it. Look at the next digit.', picture: 'rounding' }
  }
  if (near(typed, roundTo(ex, step * 10)) || near(typed, roundTo(ex, step / 10))) {
    return { slip: 'places', hint: 'Check how many places the question asks for.' }
  }
  return null
}

/** Compare a typed value against a distractor value. */
export function sameValue(a: string, b: string, form?: string): boolean {
  const ka = key(a, form)
  const kb = key(b, form)
  if (ka === kb) return true
  // A missing caret between a letter and trailing digits counts as a caret (p12 -> p^12).
  const withCaret = kb.replace(/([a-zA-Z])(\d+)$/, '$1^$2')
  return !kb.includes('^') && withCaret === ka
}
