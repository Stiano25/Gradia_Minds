// Display only: finds clearly numeric fractions (3/4, 1 1/2, (3/4)) and recurring decimals (0.8(3), 0.(27)) in text.
// Never use on marking or stored data. No imports, so `node --experimental-strip-types` can run the check script.

export type FracSeg =
  | { kind: 'text'; text: string; paren?: true }
  | { kind: 'frac'; raw: string; whole: string; n: string; d: string }
  | { kind: 'rec'; raw: string; head: string; rep: string }

// Not part of a longer number, word, date (12/05/2024), decimal (0.5/2) or unit (km/h has no digits so never matches).
const NOT_AFTER = '(?<![\\w/.,])'
// 100 000 and 1,000 are one number: a fraction never stops at the space or comma inside it.
const GROUPED = `\\d{1,3}(?:[ ,\\u00a0]\\d{3})+`
const FRACTION = `(?:(?<whole>\\d{1,3}) )?(?<n>\\d{1,4}[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]*)\\/(?<d>(?:(?:${GROUPED}|\\d{1,9})[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]*|[a-z][⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+))(?![\\w/]|[.,]\\d)`
const RECURRING = `(?<head>\\d+\\.\\d*)\\((?<rep>\\d+)\\)(?![\\w(])`
const FIND = new RegExp(`${NOT_AFTER}(?:${RECURRING}|${FRACTION})`, 'g')

/** Splits text into plain parts, fractions and recurring decimals. Joining every `raw`/`text` gives the text back. */
export function splitFractions(text: string): FracSeg[] {
  if (!text || (!text.includes('/') && !text.includes('('))) return [{ kind: 'text', text }]
  const out: FracSeg[] = []
  let at = 0
  for (const m of text.matchAll(FIND)) {
    const g = m.groups as Record<string, string | undefined>
    const i = m.index ?? 0
    if (i > at) out.push({ kind: 'text', text: text.slice(at, i) })
    if (g.rep) out.push({ kind: 'rec', raw: m[0], head: g.head ?? '', rep: g.rep })
    else out.push({ kind: 'frac', raw: m[0], whole: g.whole ?? '', n: g.n ?? '', d: g.d ?? '' })
    at = i + m[0].length
  }
  if (!out.length) return [{ kind: 'text', text }]
  if (at < text.length) out.push({ kind: 'text', text: text.slice(at) })
  return tallBrackets(out)
}

/** Brackets right round one stacked fraction, "(3/5)", are marked so they are drawn as tall as the fraction. */
function tallBrackets(segs: FracSeg[]): FracSeg[] {
  const open = new Set<number>()
  const close = new Set<number>()
  segs.forEach((s, i) => {
    const before = segs[i - 1]
    const after = segs[i + 1]
    if (s.kind === 'frac' && before?.kind === 'text' && before.text.endsWith('(') && after?.kind === 'text' && after.text.startsWith(')')) {
      open.add(i - 1)
      close.add(i + 1)
    }
  })
  return segs.flatMap((s, i): FracSeg[] => {
    if (s.kind !== 'text' || (!open.has(i) && !close.has(i))) return [s]
    const mid = s.text.slice(close.has(i) ? 1 : 0, open.has(i) ? -1 : undefined)
    return [
      ...(close.has(i) ? [{ kind: 'text', text: ')', paren: true } as const] : []),
      ...(mid ? [{ kind: 'text', text: mid } as const] : []),
      ...(open.has(i) ? [{ kind: 'text', text: '(', paren: true } as const] : []),
    ]
  })
}

export const hasFraction = (text: string): boolean => splitFractions(text).some((s) => s.kind !== 'text')

/** A power still written with ^ after prettyPowers: a^n, 10^?, 16^(1/2), (a^m)^n. A lone ^ (the key itself) is left alone. */
const RAISED = /(?<=[A-Za-z0-9)\]⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ])\^(?:\(((?:[^()]|\([^()]*\))+)\)|([-−]?(?:\d+|[a-z]|index)(?![A-Za-z0-9])|\?))/g

/** Splits text into level parts and raised parts (the ^ and any outer brackets dropped, a hyphen shown as minus). */
export function splitRaised(text: string): { text: string; sup: boolean }[] {
  // A power under a fraction bar (1/a^n) stays with the bottom, so the fraction is drawn whole.
  text = text?.replace(/(\d\/(?:\d+|[a-z]))\^(n|\d+)(?![A-Za-z0-9])/g, (_, f: string, p: string) => f + [...p].map((c) => (c === 'n' ? 'ⁿ' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])).join(''))
  if (!text || !text.includes('^')) return [{ text, sup: false }]
  const out: { text: string; sup: boolean }[] = []
  let at = 0
  for (const m of text.matchAll(RAISED)) {
    const i = m.index ?? 0
    if (i > at) out.push({ text: text.slice(at, i), sup: false })
    out.push({ text: (m[1] ?? m[2] ?? '').replace(/-/g, '−'), sup: true })
    at = i + m[0].length
  }
  if (at < text.length) out.push({ text: text.slice(at), sup: false })
  return out
}
