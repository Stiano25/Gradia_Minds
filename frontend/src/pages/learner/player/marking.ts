export type MarkStatus = 'correct' | 'nudge' | 'wrong' | 'empty'

export interface MarkResult {
  status: MarkStatus
  text?: string
}

export interface MarkTarget {
  answer: string
  accepted: string[]
  form?: string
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
  return { status: 'wrong' }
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
