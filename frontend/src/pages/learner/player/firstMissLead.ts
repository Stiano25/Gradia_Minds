/**
 * The handwritten "first miss" note under a typed question: names what the learner did, points at the slipped step
 * with this question's own numbers, and nudges without ever stating the final value.
 * Pure and display-only. No imports, so `node --experimental-strip-types` can run the check script.
 */

export interface LeadWorkedStep {
  stepId?: string
  title: string
  lines: string[]
  /** An authored nudge with this question's numbers. Must never state the final value. */
  nudge?: string
}

export interface LeadInput {
  prompt: string
  /** What the learner typed. */
  wrote: string
  /** The matched mistake's `did`, already checked to use only numbers on screen. */
  did?: string | null
  /** True when the wrong input matched a known mistake. */
  matched: boolean
  /** Full id of the slipped lesson step ("POW-9.04/s2"), when known. */
  stepId: string | null
  steps: { id: string; label: string }[]
  /** Verified worked steps for this question, when they exist. */
  worked: LeadWorkedStep[] | null
  /** The question's correct answer, used only to spot a right value written in the wrong form. Never shown. */
  answer?: string | null
  /** A listed mistake for this step (already number-softened), shown as "a common slip" when the miss matched none. */
  commonSlip?: string | null
}

export type LeadKind = 'sameValue' | 'mistake' | 'step' | 'part'

export interface Lead {
  kind: LeadKind
  /** One short line: what the learner did (or the step, with this question's numbers). May be empty. */
  saw: string
  /** Number on the "Step N" pill, or null when the step is unknown. */
  stepNo: number | null
  /** One short question or nudge. */
  nudge: string
}

const tidy = (s: string): string => s.trim().replace(/[.\s]+$/, '')

const joinAnd = (parts: string[]): string =>
  parts.length <= 1 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`

const lowerFirst = (s: string): string => s.replace(/^./, (c) => c.toLowerCase())

/** A step label as a full sentence: one closing mark, keeping a question mark (never "??", "?." or ".."). */
export function sentence(s: string): string {
  const t = s.trim().replace(/[.:;,\s]+$/, '')
  return /[?!]$/.test(t) ? t.replace(/([?!])[?!.]+$/, '$1') : `${t}.`
}

const IRREGULAR = /^(forgot|wrote|read|used|took|put|kept|left|did|thought|got|gave|found|lost|cut|went|saw|said|swapped|counted|rewrote|built|split|spread|let|only checked|[a-z-]+ed)\b/

/** A mistake note as "you ...". Notes start with a past-tense verb; anything else keeps the older wording. */
function didPhrase(did: string): string {
  const d = lowerFirst(tidy(did))
  if (/^two negatives stay negative/.test(d)) return 'you kept two negatives negative'
  if (IRREGULAR.test(d)) return 'you ' + d
  return `that looks like ${/^the\b/.test(d) ? '' : /^[aeiou]/.test(d) ? 'an ' : 'a '}${d}`
}

export const didPhraseForCheck = didPhrase

const SUPD: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' }

/** Plain ASCII-ish form: superscripts to ^n, multiplication signs to ×, no spaces. */
function plain(s: string): string {
  return s
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUPD[c]).join(''))
    .replace(/[×*·]/g, '×')
    .replace(/\s+/g, '')
}

/** Value of a plain numeric expression made only of whole numbers, powers (a^b) and ×. Null when it is anything else. */
function numberValue(s: string): bigint | null {
  const t = plain(s)
  if (!t) return null
  let total = 1n
  for (const f of t.split('×')) {
    const m = /^(\d{1,6})(?:\^(\d{1,3}))?$/.exec(f)
    if (!m) return null
    const exp = Number(m[2] ?? '1')
    if (exp > 200) return null
    total *= BigInt(m[1]) ** BigInt(exp)
    if (total.toString().length > 60) return null
  }
  return total
}

type Wanted = 'number' | 'power' | null

/** What form the question's own wording asks for. */
function wantedForm(prompt: string): Wanted {
  if (/\bas (a|one|a single) (number|value)\b/i.test(prompt)) return 'number'
  if (/\b(evaluate|work out|calculate|find the value)\b/i.test(prompt)) return 'number'
  if (/\b(express|simplify|single (power|term)|as a power)\b/i.test(prompt)) return 'power'
  return null
}

/** "2^3" becomes "2 × 2 × 2" (each factor of a product of powers, at most 8 numbers in all). Null when it does not fit. */
function expandedWorking(w: string): string | null {
  const out: string[] = []
  for (const f of plain(w).split('×')) {
    const m = /^(\d{1,6})(?:\^(\d{1,2}))?$/.exec(f)
    if (!m) return null
    for (let k = 0; k < Number(m[2] ?? '1'); k++) out.push(m[1])
  }
  return out.length >= 2 && out.length <= 8 ? out.join(' × ') : null
}

/** The learner's wrong input has the right value but not the form the question asked for. */
function sameValueLead(prompt: string, wroteRaw: string, answer: string | null | undefined): Lead | null {
  if (!answer) return null
  const want = wantedForm(prompt)
  if (!want) return null
  const w = plain(wroteRaw)
  const a = plain(answer)
  const wv = numberValue(w)
  const av = numberValue(a)
  if (wv === null || av === null || wv !== av) return null
  const wIsExpr = /[\^×]/.test(w)
  const aIsExpr = /[\^×]/.test(a)
  if (want === 'number' && wIsExpr && !aIsExpr) {
    const word = /\b(evaluate|work out|calculate|find the value)\b/i.exec(prompt)?.[1]?.toLowerCase() ?? 'this question'
    const shown = w.replace(/×/g, ' × ')
    const work = expandedWorking(w)
    return {
      kind: 'sameValue',
      saw: `${shown} is right! But ${word} wants a number.`,
      stepNo: null,
      nudge: work ? `Keep going: ${work} = ?` : `Keep going: what is ${shown} as a number?`,
    }
  }
  if (want === 'power' && !wIsExpr && aIsExpr) {
    const bases = [...new Set([...prompt.matchAll(/(\d+)\s*(?:\^|[⁰¹²³⁴⁵⁶⁷⁸⁹])/g)].map((m) => m[1]))]
    const word = /\b(simplify|express|single power|single term|as a power)\b/i.exec(prompt)?.[1]
    const ask = !word || /^(express|as a power)$/i.test(word) ? 'this question' : word.toLowerCase()
    return {
      kind: 'sameValue',
      saw: `${w} is the value. ${ask === 'this question' ? 'This question' : ask.replace(/^./, (c) => c.toUpperCase())} wants one power.`,
      stepNo: null,
      nudge: bases.length === 1 ? `Write it as one power of ${bases[0]}.` : 'Can you write it as a single power of the base?',
    }
  }
  return null
}

/** A nudge for the slipped worked step that stops before the value that step arrives at. */
function nudgeFor(short: string | undefined, step: LeadWorkedStep): string {
  if (step.nudge) return step.nudge
  if (short === 's1') {
    for (const l of step.lines) {
      const m = /^Bases: (.+?) — /.exec(l)
      if (m) return `Look at the bases: ${m[1]}. Are they the same?`
    }
  }
  if (short === 's2') {
    const sums = sumsOf(step)
    if (sums.length === 1) return `What do ${joinAnd(sums[0].split(' + '))} make together?`
    if (sums.length > 1) return 'Add the indices, one letter at a time.'
  }
  return `${sentence(step.title)} Check that step.`
}

function sumsOf(step: LeadWorkedStep): string[] {
  return step.lines.map((l) => /(\d+(?: \+ \d+)+) =/.exec(l)?.[1]).filter((x): x is string => !!x)
}

/** Unmatched miss: what the step is, with this question's own numbers. */
function stepLine(short: string | undefined, step: LeadWorkedStep): { saw: string; nudge: string } {
  if (step.nudge) return { saw: sentence(step.title), nudge: step.nudge }
  if (short === 's2') {
    const sums = sumsOf(step)
    if (sums.length === 1) return { saw: `Add the indices ${joinAnd(sums[0].split(' + '))}.`, nudge: 'What do they make together?' }
  }
  if (short === 's1') return { saw: '', nudge: nudgeFor(short, step) }
  return { saw: sentence(step.title), nudge: 'Do that step again with the numbers in this question.' }
}

/** Put this question's own numbers into a step label that talks about "n" (n × n × n, n × 3). */
export function fillLabel(label: string, prompt: string): string {
  const m = /(\d+)\s*(?:\^\s*(\d+)|([⁰¹²³⁴⁵⁶⁷⁸⁹]+))/.exec(prompt)
  if (!m) return label
  const base = m[1]
  const exp = m[2] ?? [...m[3]].map((c) => SUPD[c]).join('')
  const e = Number(exp)
  if (!(e >= 2 && e <= 8)) return label
  return label
    .replace(/\bn(?:\s*×\s*n)+/g, Array<string>(e).fill(base).join(' × '))
    .replace(/\bn\s*×\s*\d+/g, `${base} × ${exp}`)
}

const FRAC = /^(\d+)\s*\/\s*(\d+)$/

/** The wrong input is the right answer upside down (a/b written b/a, or n written 1/n). */
function isFlipped(wrote: string, answer: string | null | undefined): boolean {
  if (!answer) return false
  const w = wrote.trim()
  const a = answer.trim()
  const wf = FRAC.exec(w)
  const af = FRAC.exec(a)
  if (wf && af) return wf[1] === af[2] && wf[2] === af[1] && wf[1] !== wf[2]
  if (wf && /^\d+$/.test(a)) return wf[1] === '1' && wf[2] === a && a !== '1'
  if (af && /^\d+$/.test(w)) return af[1] === '1' && af[2] === w && w !== '1'
  return false
}

/** The wrong input is just a number that already sits in the question. */
function isQuestionNumber(wrote: string, prompt: string): boolean {
  if (!/^\d+(?:\.\d+)?$/.test(wrote.trim())) return false
  const text = prompt.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => ' ' + [...m].map((c) => SUPD[c]).join('') + ' ')
  return (text.match(/\d+(?:\.\d+)?/g) ?? [] as string[]).includes(wrote.trim())
}

/** Build the first-miss lead. Never throws; never includes the final answer. */
export function firstMissLead(i: LeadInput): Lead {
  const wrote = tidy(i.wrote ?? '')
  const same = wrote ? sameValueLead(i.prompt, wrote, i.answer) : null
  if (same) return same

  const short = i.stepId ? i.stepId.split('/').pop() : undefined
  let stepNo: number | null = null
  let nudge = ''
  let line = ''
  let wi = i.worked && short ? i.worked.findIndex((w) => w.stepId === short) : -1
  // No known step: start at the first worked step, which carries this question's own numbers.
  if (i.worked && !i.stepId) wi = i.worked.findIndex((w) => !!w.stepId)
  if (i.worked && wi >= 0) {
    const at = i.worked[wi].stepId
    stepNo = wi + 1
    if (i.matched) nudge = nudgeFor(at, i.worked[wi])
    else ({ saw: line, nudge } = stepLine(at, i.worked[wi]))
  } else {
    const li = i.stepId ? i.steps.findIndex((x) => x.id === i.stepId) : -1
    if (li >= 0) {
      stepNo = li + 1
      if (i.matched) nudge = `${sentence(i.steps[li].label)} Check that step.`
      else {
        line = sentence(i.steps[li].label)
        nudge = 'Do that step again with the numbers in this question.'
      }
    } else {
      nudge = i.steps.length
        ? `Start with step 1: ${sentence(fillLabel(i.steps[0].label, i.prompt))} Then check each step in turn.`
        : 'Work it out again and check each line.'
    }
  }

  if (!i.matched && wrote) {
    if (isFlipped(wrote, i.answer)) {
      return { kind: 'step', saw: 'That looks flipped: the top and bottom swapped.', stepNo, nudge: 'Check which number goes on top.' }
    }
    if (isQuestionNumber(wrote, i.prompt)) {
      return { kind: 'step', saw: `You wrote ${wrote}, which is a number already in the question. Use it in the steps.`, stepNo, nudge }
    }
    if (i.commonSlip) return { kind: 'step', saw: `A common slip here: ${i.commonSlip}.`, stepNo, nudge }
  }
  if (i.matched && wrote) {
    const cap = (t: string) => t.replace(/^./, (c) => c.toUpperCase())
    // The app only saw a number, so the mistake is offered as what it looks like, not stated as fact.
    const said = i.did ? didPhrase(i.did) : ''
    const saw = i.did ? `I can see ${wrote}. ${said.startsWith('you ') ? `It looks like ${said}` : cap(said)}.` : `I can see ${wrote}.`
    return { kind: 'mistake', saw, stepNo, nudge }
  }
  return { kind: 'step', saw: line, stepNo, nudge }
}

export const leadText = (l: Lead): string =>
  [l.saw, l.stepNo !== null ? `Step ${l.stepNo}:` : '', l.nudge, 'Try again.'].filter(Boolean).join(' ')
