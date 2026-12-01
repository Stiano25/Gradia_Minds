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
  /** First-miss nudge for this step, with the question's numbers. Never states the final value. */
  nudge?: string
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

// ---- Integers: multiply signed whole numbers (INT-9.02) ----

const minusText = (n: number): string => (n < 0 ? `−${-n}` : `${n}`)
const inBrackets = (n: number): string => (n < 0 ? `(−${-n})` : `${n}`)
const signWord = (n: number): string => (n < 0 ? 'minus' : 'plus')
const pairRule = (a: number, b: number): string =>
  a < 0 === b < 0
    ? `${signWord(a)} and ${signWord(b)}: same signs → plus`
    : `${signWord(a)} and ${signWord(b)}: different signs → minus`

/** "8 × 5 = 40", with the tens split off first when a size has two digits. */
function sizeLines(a: number, b: number): string[] {
  const [big, small] = a >= b ? [a, b] : [b, a]
  const ones = big % 10
  if (big > 10 && ones !== 0) {
    const tens = big - ones
    return [`${tens} × ${small} = ${tens * small}`, `${ones} × ${small} = ${ones * small}`, `${tens * small} + ${ones * small} = ${big * small}`]
  }
  return [`${a} × ${b} = ${a * b}`]
}

/** The three lesson steps for a product of two or more signed numbers. */
function productSteps(xs: number[]): WorkedStep[] | null {
  if (xs.length < 2 || xs.some((x) => !Number.isSafeInteger(x) || x === 0)) return null
  const sizes = xs.map(Math.abs)
  const sizeWork: string[] = [`Sizes: ${sizes.join(', ')}`]
  const signWork: string[] = []
  let acc = xs[0]
  for (const x of xs.slice(1)) {
    sizeWork.push(...sizeLines(Math.abs(acc), Math.abs(x)))
    signWork.push(pairRule(acc, x))
    acc *= x
  }
  const two = xs.length === 2
  return [
    {
      stepId: 's1',
      title: 'Multiply the sizes',
      lines: sizeWork,
      nudge: two ? `What is ${sizes[0]} × ${sizes[1]}?` : `Two at a time. Start with ${sizes[0]} × ${sizes[1]}.`,
    },
    {
      stepId: 's2',
      title: 'Decide the sign',
      lines: signWork,
      nudge: two ? 'Look at the two signs. Same or different?' : 'Take the signs two at a time. What is left?',
    },
    {
      stepId: 's3',
      title: 'Write the answer with its sign',
      lines: [`${xs.map(inBrackets).join(' × ')} = ${minusText(acc)}`],
      value: String(acc),
      nudge: 'Which sign goes in front?',
    },
  ]
}

/** A story question: say what to multiply, then the three steps. */
function storySteps(know: string[], xs: number[]): WorkedStep[] | null {
  const core = productSteps(xs)
  return core ? [{ title: 'What to work out', lines: [...know, `Work out ${xs.map(inBrackets).join(' × ')}`] }, ...core] : null
}

/** Part (b) of a story: the change (a fall of `rate`, `count` times) is added to where it started. */
function changeSteps(startLabel: string, start: number, rate: number, count: number): WorkedStep[] | null {
  const core = productSteps([-rate, count])
  if (!core) return null
  const change = -rate * count
  return [
    { ...core[0], nudge: 'Which two numbers do you multiply first?' },
    { stepId: 's2', title: 'Decide the sign', lines: [...core[1].lines, `The change is ${minusText(change)}`], nudge: 'Is the change up or down?' },
    {
      stepId: 's3',
      title: 'Add the change to the start',
      lines: [`${startLabel}: ${minusText(start)}`, `${minusText(start)} + ${inBrackets(change)} = ${minusText(start + change)}`],
      value: String(start + change),
      nudge: 'Begin at the start number. Which way does the change move it?',
    },
  ]
}

const INT = String.raw`\(?(-?\d+)\)?`

function integerSteps(prompt: string): WorkedStep[] | null {
  const p = prompt.replace(/−/g, '-')
  let m = /diver at -(\d+) m[\s\S]*?descends (\d+) m each minute for (\d+) minutes/.exec(p)
  if (m) {
    const [s, r, t] = m.slice(1).map(Number)
    if (/\(b\) Find her final depth/.test(p)) return changeSteps('Start depth', -s, r, t)
    return storySteps([`Down ${r} m each minute is ${minusText(-r)}`, `Minutes: ${t}`], [-r, t])
  }
  m = /transfer costs \S+ KSh (\d+) in fees\. She makes (\d+) transfers/.exec(p)
  if (m) {
    const [f, w] = m.slice(1).map(Number)
    const bal = /Her balance was KSh (\d+)/.exec(p)
    if (bal) return changeSteps('Start balance', Number(bal[1]), f, w)
    return storySteps([`Each fee is ${minusText(-f)}`, `Transfers: ${w}`], [-f, w])
  }
  m = /temperature falls by (\d+) °C every hour for (\d+) hours/.exec(p)
  if (m) {
    const [a, b] = m.slice(1).map(Number)
    return storySteps([`A fall of ${a} each hour is ${minusText(-a)}`, `Hours: ${b}`], [-a, b])
  }
  m = /owes KSh (\d+) to each of (\d+) friends/.exec(p)
  if (m) {
    const [a, b] = m.slice(1).map(Number)
    return storySteps([`Each debt is ${minusText(-a)}`, `Friends: ${b}`], [b, -a])
  }
  const pairs = [`Multiply ${INT} by ${INT}`, `product of ${INT} and ${INT}`, `What is ${INT} times ${INT}`, `Work out ${INT}${String.raw`\((-?\d+)\)`}`]
  for (const re of pairs) {
    const hit = new RegExp(re).exec(p)
    if (hit) return productSteps([Number(hit[1]), Number(hit[2])])
  }
  // A chain written with ×, in the last line of the question.
  const line = p.slice(p.lastIndexOf('\n') + 1)
  const chain = new RegExp(`${INT}(?: × ${INT})+`).exec(line)
  if (!chain) return null
  return productSteps(chain[0].split(' × ').map((x) => Number(x.replace(/[()]/g, ''))))
}

/** Integer questions: INT-9.02 templates, or a lesson line made only of signed numbers and ×. */
const isIntegerItem = (item: WorkedInput): boolean =>
  item.templateId ? item.templateId.startsWith('INT-9.02/') : /^[\s()\d×−-]+$/.test(item.prompt) && /[−-]\d/.test(item.prompt)

/** Worked steps for a question, or null when the prompt is not one of the known shapes. */
export function workedSteps(item: WorkedInput): WorkedStep[] | null {
  try {
    if (isIntegerItem(item)) return integerSteps(item.prompt)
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
