/**
 * Worked steps for the "Let's fix it" walkthrough: the lesson's breakdown, written with the real numbers of the
 * question the learner got wrong. Pure and display-only; every value is computed here from the prompt (never copied
 * from the stored answer). Returns null when the prompt shape is not recognised, so callers can fall back.
 * Keep this file erasable TypeScript so `node --experimental-strip-types` can run the check script.
 */

export interface WorkedStep {
  /** Short lesson step id ("s1", "s2", "s3") this worked step belongs to, when there is one. */
  stepId?: string
  title: string
  lines: string[]
  /** Set on the last step: the final value the steps arrive at. */
  value?: string
}

export interface WorkedInput {
  templateId?: string | null
  prompt: string
  answer?: string | null
  accepted?: string[]
}

const SUP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
}

const normalise = (t: string): string =>
  (t ?? '')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join(''))
    .replace(/·/g, '×')

interface AlgTerm {
  coef: bigint
  hasCoef: boolean
  vars: { letter: string; exp: number; implicit: boolean }[]
}

interface NumTerm {
  base: bigint
  exp: number
}

function parseAlg(t: string): AlgTerm | null {
  const m = /^(\d*)((?:[a-z](?:\^\d+)?)+)$/.exec(t)
  if (!m) return null
  const vars: AlgTerm['vars'] = []
  for (const v of m[2].matchAll(/([a-z])(?:\^(\d+))?/g)) {
    vars.push({ letter: v[1], exp: v[2] === undefined ? 1 : Number(v[2]), implicit: v[2] === undefined })
  }
  return { coef: m[1] === '' ? 1n : BigInt(m[1]), hasCoef: m[1] !== '', vars }
}

function parseNum(t: string): NumTerm | null {
  const m = /^(\d+)\^(\d+)$/.exec(t)
  return m ? { base: BigInt(m[1]), exp: Number(m[2]) } : null
}

const power = (b: bigint, e: number): bigint => {
  let r = 1n
  for (let i = 0; i < e; i++) r *= b
  return r
}

/** "3×3×3 = 27", or just "3^8 = 6561" when there would be too many factors to show. */
function expand(b: bigint, e: number, limit = 6): string {
  const v = power(b, e)
  if (e >= 2 && e <= limit) return `${b}^${e} = ${Array(e).fill(String(b)).join('×')} = ${v}`
  return `${b}^${e} = ${v}`
}

function fmtAlg(coef: bigint, exps: Map<string, number>): string {
  const letters = [...exps.keys()].sort()
  return (coef === 1n ? '' : String(coef)) + letters.map((l) => `${l}${exps.get(l) === 1 ? '' : '^' + exps.get(l)}`).join('')
}

/** Steps for a product of letter terms, e.g. 9x^2 × 7x^4. */
function algSteps(terms: AlgTerm[]): WorkedStep[] | null {
  if (terms.length < 2) return null
  const sig = (t: AlgTerm) => t.vars.map((v) => v.letter).sort().join(',')
  if (terms.some((t) => sig(t) !== sig(terms[0]))) return null
  const letters = terms[0].vars.map((v) => v.letter).sort()
  if (new Set(letters).size !== letters.length) return null
  const multi = letters.length > 1
  const sums = new Map<string, number>()
  const idxLines: string[] = []
  let anyImplicit = false
  for (const l of letters) {
    const parts = terms.map((t) => t.vars.find((v) => v.letter === l) as AlgTerm['vars'][number])
    if (parts.some((p) => p.implicit)) anyImplicit = true
    const exps = parts.map((p) => p.exp)
    const sum = exps.reduce((a, b) => a + b, 0)
    sums.set(l, sum)
    idxLines.push(
      multi
        ? `Indices of ${l}: ${exps.join(' + ')} = ${sum}`
        : `Indices: ${exps.join(' and ')} → add: ${exps.join(' + ')} = ${sum}`
    )
  }
  if (anyImplicit) idxLines.unshift('A letter on its own has index 1.')
  const explicit = terms.filter((t) => t.hasCoef).map((t) => t.coef)
  const prod = terms.reduce((a, t) => a * t.coef, 1n)
  const result = fmtAlg(prod, sums)
  const baseLine = multi
    ? `Bases: ${letters.join(' and ')} in every term — the same ✓`
    : `Bases: ${terms.map(() => letters[0]).join(' and ')} — the same ✓`
  const last: string[] = []
  if (explicit.length >= 2) last.push(`Numbers in front: ${explicit.join(' × ')} = ${prod}`)
  else if (explicit.length === 1) last.push(`Number in front: ${explicit[0]}`)
  last.push(explicit.length ? `Put it together: ${result}` : `Keep the base: ${result}`)
  return [
    { stepId: 's1', title: 'Look at the bases', lines: [baseLine] },
    { stepId: 's2', title: 'Add the indices', lines: idxLines },
    { stepId: 's3', title: explicit.length ? 'Multiply the numbers in front, keep the base' : 'Keep the base', lines: last, value: result },
  ]
}

/** Steps for a product of numeric powers, e.g. 3^3 × 3^2. `asValue` = the question wants a number, not a power. */
function numSteps(terms: NumTerm[], asValue: boolean): WorkedStep[] | null {
  if (terms.length < 2) return null
  const same = terms.every((t) => t.base === terms[0].base)
  if (same) {
    const b = terms[0].base
    const exps = terms.map((t) => t.exp)
    const sum = exps.reduce((a, c) => a + c, 0)
    const finalLine = asValue ? expand(b, sum) : `Keep the base ${b}: ${b}^${sum}`
    return [
      { stepId: 's1', title: 'Look at the bases', lines: [`Bases: ${terms.map((t) => t.base).join(' and ')} — the same ✓`] },
      { stepId: 's2', title: 'Add the indices', lines: [`Indices: ${exps.join(' and ')} → add: ${exps.join(' + ')} = ${sum}`] },
      {
        stepId: 's3',
        title: asValue ? 'Work out the power' : 'Keep the base',
        lines: [finalLine],
        value: asValue ? String(power(b, sum)) : `${b}^${sum}`,
      },
    ]
  }
  const vals = terms.map((t) => power(t.base, t.exp))
  const prod = vals.reduce((a, c) => a * c, 1n)
  return [
    {
      stepId: 's1',
      title: 'Look at the bases',
      lines: [`Bases: ${terms.map((t) => t.base).join(' and ')} — different ✗`, 'We cannot add the indices when the bases are different.'],
    },
    { stepId: 's2', title: 'Work out each power', lines: terms.map((t) => expand(t.base, t.exp, 4)) },
    { stepId: 's3', title: 'Multiply the answers', lines: [`${vals.join(' × ')} = ${prod}`], value: String(prod) },
  ]
}

function areaSteps(p: string): WorkedStep[] | null {
  const m = /length (\S+) cm and width (\S+) cm\. Find its area in terms of ([a-z])/.exec(p)
  if (!m) return null
  const l = parseAlg(m[1])
  const w = parseAlg(m[2])
  if (!l || !w) return null
  const core = algSteps([l, w])
  if (!core) return null
  return [
    { title: 'What is asked', lines: [`Find the area of the rectangle, in terms of ${m[3]}.`, 'Area = length × width'] },
    { title: 'What we know', lines: [`length = ${m[1]} cm`, `width = ${m[2]} cm`] },
    { ...core[0], lines: [`Area = ${m[1]} × ${m[2]}`, ...core[0].lines] },
    core[1],
    core[2],
  ]
}

function photosSteps(p: string): WorkedStep[] | null {
  const m = /takes up (\d+)\^(\d+) KB[\s\S]*?holds (\d+)\^(\d+) photos/.exec(p)
  if (!m || m[1] !== m[3]) return null
  const b = BigInt(m[1])
  const e1 = Number(m[2])
  const e2 = Number(m[4])
  const know: WorkedStep = {
    title: 'What we know',
    lines: [`One photo: ${m[1]}^${e1} KB`, `Photos in the folder: ${m[3]}^${e2}`],
  }
  const partB = /\(a\) Answer: (\d+)\^(\d+)[\s\S]*\(b\)/.exec(p)
  if (partB) {
    if (partB[1] !== m[1] || Number(partB[2]) !== e1 + e2) return null
    const e = Number(partB[2])
    return [
      { title: 'What is asked', lines: ['Find the total memory in KB, as a number.'] },
      { ...know, stepId: 's1', lines: [...know.lines, `Part (a) gave the total: ${m[1]}^${e} KB`] },
      { stepId: 's2', title: 'Check with the indices', lines: [`${e1} + ${e2} = ${e}, so the total is ${m[1]}^${e} ✓`] },
      { stepId: 's3', title: 'Work out the power', lines: [expand(b, e)], value: String(power(b, e)) },
    ]
  }
  if (!/single power of (\d+)/.test(p)) return null
  const core = numSteps([{ base: b, exp: e1 }, { base: b, exp: e2 }], false)
  if (!core) return null
  return [
    { title: 'What is asked', lines: [`The total memory of the folder, as a single power of ${m[1]}.`] },
    know,
    { ...core[0], lines: [`Total = ${m[1]}^${e1} × ${m[3]}^${e2}`, ...core[0].lines] },
    core[1],
    core[2],
  ]
}

function valueAtSteps(p: string): WorkedStep[] | null {
  const m = /Answer: (\S+)\s[\s\S]*when ([a-z]) = (\d+)/.exec(p)
  if (!m) return null
  const t = parseAlg(m[1])
  if (!t || t.vars.length !== 1 || t.vars[0].letter !== m[2]) return null
  const x = BigInt(m[3])
  const e = t.vars[0].exp
  const pv = power(x, e)
  const sub = t.hasCoef && t.coef !== 1n ? `${t.coef} × ${x}^${e}` : `${x}^${e}`
  const steps: WorkedStep[] = [
    { title: 'What is asked', lines: [`Find the value of ${m[1]} when ${m[2]} = ${m[3]}.`] },
    { stepId: 's1', title: 'Put the number in for the letter', lines: [`Replace ${m[2]} with ${m[3]}: ${sub}`] },
  ]
  if (t.hasCoef && t.coef !== 1n) {
    steps.push({ stepId: 's2', title: 'Work out the power', lines: [expand(x, e)] })
    steps.push({ stepId: 's3', title: 'Multiply by the number in front', lines: [`${t.coef} × ${pv} = ${t.coef * pv}`], value: String(t.coef * pv) })
  } else {
    steps.push({ stepId: 's2', title: 'Work out the power', lines: [expand(x, e)], value: String(pv) })
  }
  return steps
}

function findNSteps(p: string): WorkedStep[] | null {
  const m = /Given that (\d+)\^([a-z]) × (\d+)\^(\d+) = (\d+)\^(\d+), find the value of ([a-z])/.exec(p)
  if (!m || m[2] !== m[7] || m[1] !== m[3] || m[1] !== m[5]) return null
  const n = m[2]
  const e2 = Number(m[4])
  const e3 = Number(m[6])
  return [
    { title: 'What is asked', lines: [`Find ${n} so that ${m[1]}^${n} × ${m[1]}^${e2} = ${m[1]}^${e3}.`] },
    { stepId: 's1', title: 'Look at the bases', lines: [`Bases: ${m[1]}, ${m[1]} and ${m[1]} — the same ✓`] },
    { stepId: 's2', title: 'Add the indices', lines: [`Left side: ${n} + ${e2}`, `It must equal the index on the right: ${n} + ${e2} = ${e3}`] },
    { stepId: 's3', title: `Find ${n}`, lines: [`${n} = ${e3} − ${e2} = ${e3 - e2}`], value: String(e3 - e2) },
  ]
}

/** Worked steps for a question, or null when the prompt is not one of the known shapes. */
export function workedSteps(item: WorkedInput): WorkedStep[] | null {
  try {
    const p = normalise(item.prompt)
    if (/photo/.test(p)) return photosSteps(p)
    if (/rectangle/.test(p) && /area/i.test(p)) return areaSteps(p)
    if (/Given that/.test(p)) return findNSteps(p)
    if (/when [a-z] = \d+/.test(p)) return valueAtSteps(p)
    const m = /(?<![0-9a-z^])[0-9a-z^]+(?: × [0-9a-z^]+)+/.exec(p)
    if (!m) return null
    const parts = m[0].split(' × ')
    const nums = parts.map(parseNum)
    if (nums.every((x): x is NumTerm => !!x)) {
      const t = (item.templateId ?? '').split('/').pop() ?? ''
      const asValue = t
        ? t === 't-easy-evaluate' || t === 't-std-different-bases'
        : /[\^a-z]/.test(normalise(item.answer ?? '')) === false
      return numSteps(nums, asValue)
    }
    const algs = parts.map(parseAlg)
    if (algs.every((x): x is AlgTerm => !!x)) return algSteps(algs)
    return null
  } catch {
    return null
  }
}

const squash = (t: string): string => normalise(t).replace(/\s+/g, '')

/** Worked steps only when the value they arrive at matches the stored answer; otherwise null (use the general steps). */
export function verifiedWorkedSteps(item: WorkedInput): WorkedStep[] | null {
  const steps = workedSteps(item)
  const value = steps?.[steps.length - 1]?.value
  if (!steps || value === undefined) return null
  const ok = [item.answer, ...(item.accepted ?? [])].filter((a): a is string => !!a).map(squash)
  return ok.includes(squash(value)) ? steps : null
}
