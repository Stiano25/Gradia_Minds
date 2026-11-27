/**
 * Column board: addition and subtraction in columns, built on bundles. Pure logic (no drawing).
 * Mirrors backend/engine/packs/maths/placeValue/column.js (generated: npm run gen:engine).
 *
 * The plan for a sum is a list of steps. Every step carries the board as it looks after the step (a frame), so a tool only
 * has to show frames, and a test can check every frame. Value never changes while pieces move:
 *   add:      tie 10 ones into a bundle and move it to the tens (carry). Start with the ones.
 *   subtract: not enough ones? untie a ten: now we have 10 more ones. A zero in the middle (304 - 128): untie a hundred
 *             into ten tens first, then untie a ten into ten ones.
 * Grade bands: Grade 2 uses 2-digit numbers (a sum up to 100), Grade 3 uses 3-digit numbers (a sum up to 999).
 * Grade 1 has the no-carry level only: add a 2-digit and a 1-digit number (or two multiples of 10), no column makes 10 or more, sum up to 99.
 */
import type { DecisionPoint } from '../../../core/decision'
import type { PackContrast, PackDecision } from '../../../core/registry'
import { makeContrastSet, type ContrastGenerators, type ContrastSet } from '../../../core/contrast'
import { hashString, mulberry32, pickInt, pickOne } from '../../../core/random'
import { columnRegroups, wrongColumnTotals, type ColumnSlip, type MistakeKind } from '../../../core/mistakes'
import { PLACES, PLACE_VALUE, PLACE_WORD, digitAt, digitsOf, inBand, placesUsed, type NumberBand, type PlaceId } from './numbers'

export type ColumnOp = 'add' | 'subtract'

const fresh = (seed: number, label: string) => mulberry32((Math.trunc(Number(seed)) >>> 0) ^ hashString(label))

/** The numbers a column sum may use (both numbers): Grade 1 1 to 99 (adding only, no regrouping), Grade 2 10 to 99, Grade 3 100 to 999. */
export const columnBand = (grade: number): NumberBand => {
  const g = Math.trunc(Number(grade))
  return g === 1 ? { min: 1, max: 99 } : g === 2 ? { min: 10, max: 99 } : g === 3 ? { min: 100, max: 999 } : { min: 1, max: 0 }
}

/** The biggest sum: Grade 1 to 99 (no regrouping), Grade 2 to 100, Grade 3 to 999 (there is no thousands column). */
export const columnSumMax = (grade: number) => {
  const g = Math.trunc(Number(grade))
  return g === 1 ? 99 : g === 2 ? 100 : 999
}

/** True when no column of a + b makes 10 or more (nothing to carry). */
const noCarry = (a: number, b: number) => a % 10 + b % 10 <= 9 && Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 <= 9

/** Do these numbers make a column sum for this grade? Subtraction needs the first number to be bigger. Grade 1: adding only, the bigger number 10 or more, no carrying. */
export const columnFits = (op: ColumnOp, a: unknown, b: unknown, grade: number): boolean => {
  const g = Math.trunc(Number(grade))
  if (g !== 1 && g !== 2 && g !== 3) return false
  const band = columnBand(g)
  if (!inBand(a, band) || !inBand(b, band)) return false
  if (g === 1) return op === 'add' && (a as number) >= 10 && (a as number) + (b as number) <= columnSumMax(g) && noCarry(a as number, b as number)
  return op === 'add' ? (a as number) + (b as number) <= columnSumMax(g) : (a as number) > (b as number)
}

export const columnAnswer = (op: ColumnOp, a: number, b: number) => (op === 'add' ? a + b : a - b)

// ---- The board ---------------------------------------------------------------------------------------------------

export type ColumnCell = {
  /** The top number's digit. Subtract: it changes when a piece is untied (the old digit is `was`). */
  top: number
  was: number | null
  /** The bottom number's digit. */
  bottom: number
  /** Add: bundles carried into this column (0 or 1), shown as a small 1 above the column. */
  carryIn: number
  /** Add: the top, the bottom and the carried pieces have been put together. */
  merged: boolean
  /** Add: bundles tied here and sent to the next column (0 or 1). */
  sent: number
  /** Subtract: the bottom digit's pieces have been taken away. */
  taken: boolean
  /** The digit written under the line. */
  answer: number | null
}

export type ColumnFrame = { cells: Partial<Record<PlaceId, ColumnCell>>; focus: PlaceId | null }

export type ColumnStepKind = 'start' | 'sum' | 'carry' | 'need' | 'untie_zero' | 'untie' | 'take'

export type ColumnStep = {
  kind: ColumnStepKind
  /** The column being worked on. */
  place: PlaceId
  /** untie: the column a piece is untied from (its pieces go into `place`). */
  from?: PlaceId
  /** What is said when this step happens (Show me says it). */
  say: string
  /** The board after this step. */
  frame: ColumnFrame
  /** sum: the column total. take: the column difference. Both are the number the child works out. */
  total?: number
  /** carry, need: the right answer to the decision (true = yes, tie / untie). */
  yes?: boolean
  /** The decision this step teaches (start, carry, need, untie_zero). */
  decision?: DecisionPoint
}

export type ColumnPlan = { op: ColumnOp; a: number; b: number; places: PlaceId[]; steps: ColumnStep[]; start: ColumnFrame; answer: number }

const emptyCell = (top: number, bottom: number): ColumnCell => ({ top, was: null, bottom, carryIn: 0, merged: false, sent: 0, taken: false, answer: null })

const copyFrame = (f: ColumnFrame, focus: PlaceId | null): ColumnFrame => ({
  cells: Object.fromEntries(Object.entries(f.cells).map(([k, v]) => [k, { ...(v as ColumnCell) }])),
  focus,
})

/** The column to the left of this one (null at the top). */
const above = (p: PlaceId, places: PlaceId[]): PlaceId | null => {
  const i = places.indexOf(p)
  return i > 0 ? places[i - 1] : null
}
const ONE_OF_NEXT: Record<PlaceId, string> = { ones: 'ten', tens: 'hundred', hundreds: 'thousand', thousands: 'ten thousand' }

const manyOf = (p: PlaceId) => PLACE_WORD[p].many
const oneOf = (p: PlaceId) => PLACE_WORD[p].one

// ---- Decisions ---------------------------------------------------------------------------------------------------

/** Which column do we start with? Always the ones. */
export const columnStartDecision = (op: ColumnOp, places: PlaceId[]): DecisionPoint => {
  const reasons: Record<string, string> = {}
  for (const p of places) {
    if (p === 'ones') {
      reasons[p] =
        op === 'add'
          ? 'Yes. We start with the ones. If there are 10 or more, we tie a bundle and move it to the tens, so the tens come after.'
          : 'Yes. We start with the ones. If there are not enough, we untie a ten to get 10 more ones, so the ones come first.'
    } else {
      reasons[p] =
        op === 'add'
          ? `The ${manyOf(p)} have to wait. A bundle may come to them from the ones. We start with the ones.`
          : `The ${manyOf(p)} may have to give a piece to the ones. Take away the ones first, then we know. We start with the ones.`
    }
  }
  return {
    id: 'column_start',
    prompt: 'Which column do we start with?',
    options: places.map((p) => ({ id: p, label: PLACE_WORD[p].label })),
    correct: 'ones',
    reasons,
    rule: 'Always start with the ones, on the right.',
  }
}

/** Do we need to carry? Right answer: yes when the column has 10 or more. */
export const carryDecision = (place: PlaceId, total: number, next: PlaceId | null): DecisionPoint => {
  const needs = total >= 10 && next !== null
  const to = next ? manyOf(next) : 'next column'
  return {
    id: 'carry_when',
    prompt: 'Do we need to carry?',
    options: [
      { id: 'yes', label: 'Yes. Tie a bundle.' },
      { id: 'no', label: 'No. Write the number.' },
    ],
    correct: needs ? 'yes' : 'no',
    reasons: {
      yes: needs
        ? `Yes. We have ${total} ${manyOf(place)}. That is 10 or more, so we tie 10 into a bundle and move it to the ${to}.`
        : `We only have ${total} ${manyOf(place)}. That is fewer than 10, so there is no bundle to tie.`,
      no: needs
        ? `We have ${total} ${manyOf(place)}. That is 10 or more, so a bundle of ten has to move to the ${to}.`
        : `Yes. We have ${total} ${manyOf(place)}, fewer than 10. Nothing to carry, so we write ${total}.`,
    },
    rule: '10 or more? Tie a bundle and move it to the next column.',
  }
}

/** Do we need to untie one? Right answer: yes when there are not enough to take away. */
export const untieDecision = (place: PlaceId, top: number, bottom: number): DecisionPoint => {
  const need = top < bottom
  const up = ONE_OF_NEXT[place]
  return {
    id: 'untie_when',
    prompt: `Do we need to untie a ${up}?`,
    options: [
      { id: 'yes', label: `Yes. Untie a ${up}.` },
      { id: 'no', label: 'No. Take away.' },
    ],
    correct: need ? 'yes' : 'no',
    reasons: {
      yes: need
        ? `Yes. We have ${top} ${manyOf(place)} and need to take away ${bottom}. ${top} is not enough, so untie a ${up}: now we have 10 more ${manyOf(place)}.`
        : `We have ${top} ${manyOf(place)} and take away ${bottom}. That is enough, so there is nothing to untie.`,
      no: need
        ? `We have ${top} ${manyOf(place)} and need to take away ${bottom}. That is not enough, so we must untie a ${up} first.`
        : `Yes. ${top} ${manyOf(place)} is enough to take away ${bottom}. No need to untie.`,
    },
    rule: 'Not enough? Untie one from the next column: 10 more here.',
  }
}

/** A zero in the middle: there is nothing to untie, so we go one column further. */
export const untieZeroDecision = (place: PlaceId, middle: PlaceId, upper: PlaceId): DecisionPoint => ({
  id: 'untie_zero',
  prompt: `There are no ${manyOf(middle)} to untie. What do we do?`,
  options: [
    { id: 'untie_up', label: `Untie a ${oneOf(upper)} first` },
    { id: 'take_anyway', label: 'Take away anyway' },
  ],
  correct: 'untie_up',
  reasons: {
    untie_up: `Yes. There are no ${manyOf(middle)}, so we untie a ${oneOf(upper)} first: it is 10 ${manyOf(middle)}. Then we untie a ${oneOf(middle)} into ten ${manyOf(place)}.`,
    take_anyway: `We cannot take away yet: there are not enough ${manyOf(place)}. We get ${manyOf(middle)} from the ${manyOf(upper)} first.`,
  },
  rule: `No ${manyOf(middle)} to untie? Untie from the next column up first.`,
})

// ---- The plan ----------------------------------------------------------------------------------------------------

const termsText = (parts: number[]) => parts.join(' + ')

/** Every step of a sum, from "Which column do we start with?" to the last digit written. */
export const columnPlan = (op: ColumnOp, a: number, b: number): ColumnPlan => {
  const places = placesUsed(op === 'add' ? a + b : a)
  const da = digitsOf(a)
  const db = digitsOf(b)
  const answer = columnAnswer(op, a, b)
  const start: ColumnFrame = { cells: Object.fromEntries(places.map((p) => [p, emptyCell(digitAt(da, p), digitAt(db, p))])), focus: null }
  const steps: ColumnStep[] = []
  let cur = copyFrame(start, 'ones')
  const order = places.slice().reverse()
  const cell = (f: ColumnFrame, p: PlaceId) => f.cells[p] as ColumnCell

  steps.push({
    kind: 'start',
    place: 'ones',
    say: 'We start with the ones column, on the right.',
    frame: copyFrame(cur, 'ones'),
    decision: columnStartDecision(op, places),
  })

  if (op === 'add') {
    let carry = 0
    order.forEach((p, i) => {
      const first = i === 0
      const c = cell(cur, p)
      const total = c.top + c.bottom + carry
      const parts = carry > 0 ? [c.top, c.bottom, carry] : [c.top, c.bottom]
      cur = copyFrame(cur, p)
      cell(cur, p).merged = true
      steps.push({
        kind: 'sum',
        place: p,
        total,
        say: `${first ? `Add the ${manyOf(p)} first.` : `Now add the ${manyOf(p)}.`} ${termsText(parts)} = ${total}.`,
        frame: copyFrame(cur, p),
      })
      const next = above(p, places)
      const needs = total >= 10 && next !== null
      const written = needs ? total - 10 : total
      cur = copyFrame(cur, p)
      cell(cur, p).answer = written
      if (needs && next) {
        cell(cur, p).sent = 1
        cell(cur, next).carryIn = 1
      }
      steps.push({
        kind: 'carry',
        place: p,
        total,
        yes: needs,
        say: needs
          ? `We have ${total} ${manyOf(p)}. 10 or more ${manyOf(p)}? Yes. Tie a bundle and move it to the ${manyOf(next as PlaceId)}. ${written} ${written === 1 ? oneOf(p) : manyOf(p)} left, so we write ${written}.`
          : `We have ${total} ${total === 1 ? oneOf(p) : manyOf(p)}. 10 or more ${manyOf(p)}? No. Nothing to carry, so we write ${written}.`,
        frame: copyFrame(cur, p),
        decision: carryDecision(p, total, next),
      })
      carry = needs ? 1 : 0
    })
    return { op, a, b, places, steps, start, answer }
  }

  // subtract
  order.forEach((p, i) => {
    const isTop = i === order.length - 1
    const c0 = cell(cur, p)
    if (!isTop) {
      const need = c0.top < c0.bottom
      const up = ONE_OF_NEXT[p]
      steps.push({
        kind: 'need',
        place: p,
        yes: need,
        say: need
          ? `${i === 0 ? `Take away the ${manyOf(p)} first.` : `Now the ${manyOf(p)}.`} We have ${c0.top}, and we take away ${c0.bottom}. Not enough ${manyOf(p)}? Untie a ${up}: now we have 10 more ${manyOf(p)}.`
          : `${i === 0 ? `Take away the ${manyOf(p)} first.` : `Now the ${manyOf(p)}.`} We have ${c0.top}, and we take away ${c0.bottom}. Enough ${manyOf(p)}? Yes. No need to untie.`,
        frame: copyFrame(cur, p),
        decision: untieDecision(p, c0.top, c0.bottom),
      })
      if (need) {
        const q = above(p, places) as PlaceId
        if (cell(cur, q).top === 0) {
          // a zero in the middle: untie from the column above it first
          const r = above(q, places) as PlaceId
          steps.push({
            kind: 'untie_zero',
            place: q,
            from: r,
            say: `There are no ${manyOf(q)} to untie. Untie a ${oneOf(r)} first.`,
            frame: copyFrame(cur, q),
            decision: untieZeroDecision(p, q, r),
          })
          cur = copyFrame(cur, q)
          const rc = cell(cur, r)
          const qc = cell(cur, q)
          rc.was = rc.was ?? rc.top
          qc.was = qc.was ?? qc.top
          rc.top -= 1
          qc.top += 10
          steps.push({
            kind: 'untie',
            place: q,
            from: r,
            say: `Untie a ${oneOf(r)}: it is 10 ${manyOf(q)}. Now we have ${qc.top} ${manyOf(q)}.`,
            frame: copyFrame(cur, q),
          })
        }
        cur = copyFrame(cur, p)
        const qc = cell(cur, q)
        const pc = cell(cur, p)
        qc.was = qc.was ?? qc.top
        pc.was = pc.was ?? pc.top
        qc.top -= 1
        pc.top += 10
        steps.push({
          kind: 'untie',
          place: p,
          from: q,
          say: `Untie a ${oneOf(q)}: now we have 10 more ${manyOf(p)}. ${pc.was} and 10 make ${pc.top}.`,
          frame: copyFrame(cur, p),
        })
      }
    }
    const c = cell(cur, p)
    const diff = c.top - c.bottom
    cur = copyFrame(cur, p)
    cell(cur, p).taken = true
    cell(cur, p).answer = diff
    steps.push({
      kind: 'take',
      place: p,
      total: diff,
      say: `${isTop && order.length > 1 ? `Now the ${manyOf(p)}. ` : ''}Take away ${c.bottom}. ${c.top} − ${c.bottom} = ${diff}. We write ${diff}.`,
      frame: copyFrame(cur, p),
    })
  })
  return { op, a, b, places, steps, start, answer }
}

/** The value the board holds: add counts the pieces in play (a carried bundle counts where it lands), subtract counts the top pieces. Never changes while pieces move. */
export const columnFrameValue = (op: ColumnOp, f: ColumnFrame): number => {
  let v = 0
  for (const p of PLACES) {
    const c = f.cells[p]
    if (!c) continue
    v += PLACE_VALUE[p] * (op === 'add' ? c.top + c.bottom + c.carryIn - 10 * c.sent : c.top)
  }
  return v
}

/** The digits written so far as a number (columns not written yet count as 0). */
export const columnWritten = (f: ColumnFrame): number => PLACES.reduce((s, p) => s + PLACE_VALUE[p] * (f.cells[p]?.answer ?? 0), 0)

/** The step the child is on after `done` steps (null at the end). */
export const columnStepAt = (plan: ColumnPlan, done: number): ColumnStep | null => plan.steps[done] ?? null

/** Buttons for a column total or a difference: the right number and near misses (one off, ten off, the numbers the wrong way round). */
export const columnChips = (right: number, top?: number, bottom?: number, slip?: ColumnSlip): number[] =>
  columnChipList(right, top, bottom, slip).map((c) => c.value)

/** The same buttons with the named mistake behind each wrong one (kind is undefined for the right total and for plain near misses). */
export const columnChipList = (right: number, top?: number, bottom?: number, slip?: ColumnSlip): { value: number; kind?: MistakeKind }[] => {
  // A regrouping column: the wrong buttons come from named mistakes (see core/mistakes.ts), not from one off.
  if (slip && columnRegroups(slip)) return [{ value: right }, ...wrongColumnTotals(slip, 3).map((c) => ({ value: c.value, kind: c.kind }))].sort((x, y) => x.value - y.value)
  const out = new Set<number>([right])
  const extra = top !== undefined && bottom !== undefined ? [Math.abs(top - bottom)] : []
  for (const c of [...extra, right + 1, right - 1, right >= 10 ? right - 10 : right + 10, right + 2]) {
    if (out.size >= 4) break
    if (c >= 0 && c <= 19 && !out.has(c)) out.add(c)
  }
  return [...out].sort((x, y) => x - y).map((value) => ({ value }))
}

// ---- Look-alikes: the same shape of sum, a different decision ------------------------------------------------------

export type ColumnLookAlike = { a: number; b: number }
export type ColumnContrastSet = ContrastSet<ColumnLookAlike>

const addSet = (seed: number, grade?: number) => {
  const rand = fresh(seed, 'column_add')
  const g3 = Number(grade) === 3
  const bo = pickInt(rand, 3, 8)
  const small = pickInt(rand, 0, 9 - bo) // ones that stay under ten
  const big = pickInt(rand, 10 - bo + (bo === 9 ? 0 : 1), 9) // ones that make ten or more
  if (!g3) {
    const t1 = pickInt(rand, 1, 4)
    const t2 = pickInt(rand, 1, 4)
    return {
      why: 'The sums look alike, but one needs a bundle carried and the other does not. Add the ones first, then ask: 10 or more?',
      items: [
        { item: { a: t1 * 10 + small, b: t2 * 10 + bo }, note: `${small} + ${bo} is fewer than 10, so nothing to carry.` },
        { item: { a: t1 * 10 + big, b: t2 * 10 + bo }, note: `${big} + ${bo} is 10 or more, so a bundle moves to the tens.` },
        { item: { a: t1 * 10 + (10 - bo), b: t2 * 10 + bo }, note: `${10 - bo} + ${bo} is exactly 10: write 0 and carry the bundle.` },
      ],
    }
  }
  const h1 = pickInt(rand, 1, 3)
  const h2 = pickInt(rand, 1, 3)
  const t1 = pickInt(rand, 1, 3)
  const t2 = pickInt(rand, 1, 3)
  const tb = pickInt(rand, 6, 8)
  return {
    why: 'The sums look alike, but the carrying is not the same. Ask in every column: 10 or more?',
    items: [
      { item: { a: h1 * 100 + t1 * 10 + small, b: h2 * 100 + t2 * 10 + bo }, note: 'No column makes 10, so nothing to carry.' },
      { item: { a: h1 * 100 + t1 * 10 + big, b: h2 * 100 + t2 * 10 + bo }, note: `The ones make ${big + bo}: one bundle moves to the tens.` },
      { item: { a: h1 * 100 + (t1 + 3) * 10 + big, b: h2 * 100 + tb * 10 + bo }, note: 'The ones carry, and then the tens make 10 or more too: two bundles move.' },
    ],
  }
}

const subSet = (seed: number, grade?: number) => {
  const rand = fresh(seed, 'column_subtract')
  const g3 = Number(grade) === 3
  const hi = pickInt(rand, 6, 9)
  const lo = pickInt(rand, 1, 4)
  if (!g3) {
    const t1 = pickInt(rand, 5, 9)
    const t2 = pickInt(rand, 1, t1 - 2)
    return {
      why: 'The sums look alike, but one needs a ten untied and the other does not. Look at the ones first.',
      items: [
        { item: { a: t1 * 10 + hi, b: t2 * 10 + lo }, note: `${hi} is enough to take away ${lo}. No untying.` },
        { item: { a: t1 * 10 + lo, b: t2 * 10 + hi }, note: `${lo} is not enough to take away ${hi}. Untie a ten.` },
        { item: { a: t1 * 10 + hi, b: t2 * 10 + hi }, note: `${hi} take away ${hi} is 0. No untying.` },
      ],
    }
  }
  const h1 = pickInt(rand, 5, 9)
  const h2 = pickInt(rand, 1, h1 - 2)
  const t1 = pickInt(rand, 3, 9)
  const t2 = pickInt(rand, 1, t1 - 1)
  return {
    why: 'The sums look alike, but the untying is not the same. Look at every column before you start.',
    items: [
      { item: { a: h1 * 100 + t1 * 10 + hi, b: h2 * 100 + t2 * 10 + lo }, note: 'Every column has enough. No untying.' },
      { item: { a: h1 * 100 + t1 * 10 + lo, b: h2 * 100 + t2 * 10 + hi }, note: `${lo} is not enough to take away ${hi}. Untie a ten.` },
      { item: { a: h1 * 100 + lo, b: h2 * 100 + t2 * 10 + hi }, note: 'A zero in the middle: no tens to untie. Untie a hundred first, then a ten.' },
    ],
  }
}

export const COLUMN_CONTRAST: ContrastGenerators<ColumnLookAlike> = { column_add: addSet, column_subtract: subSet }

/** A look-alike set for the column board: the same op, grade and seed always give the same set. */
export const columnLookAlikes = (op: ColumnOp, seed: number, grade?: number): ColumnContrastSet | null =>
  Math.trunc(Number(grade)) === 1 ? null : makeContrastSet(COLUMN_CONTRAST, op === 'add' ? 'column_add' : 'column_subtract', seed, grade)

export const COLUMN_CONTRAST_LIST: PackContrast[] = [
  { method: 'column_add', why: 'Carrying or not: the ones make less than 10, exactly 10, or more than 10.', grades: [2, 3] },
  { method: 'column_subtract', why: 'Untying or not, and a zero in the middle (304 − 128).', grades: [2, 3] },
]

/** A 2-digit number and a 1-digit number whose ones make 9 or less. */
const onesPair = (rand: () => number): ColumnLookAlike => {
  const o = pickInt(rand, 0, 8)
  return { a: pickInt(rand, 1, 9) * 10 + o, b: pickInt(rand, 1, 9 - o) }
}

/** Grade 1 (no carrying): a 2-digit number plus a 1-digit number (usually), or plus a 2-digit number; every column stays under 10. */
const gradeOnePair = (rand: () => number): ColumnLookAlike => {
  if (rand() < 0.65) return onesPair(rand)
  const t = pickInt(rand, 1, 8)
  const o = pickInt(rand, 0, 8)
  return { a: t * 10 + o, b: pickInt(rand, 1, 9 - t) * 10 + pickInt(rand, 0, 9 - o) }
}

/** Two numbers for a column sum: the same op, grade and seed always give the same pair. */
export const columnPair = (op: ColumnOp, grade: number, seed: number): ColumnLookAlike => {
  if (Math.trunc(Number(grade)) === 1) {
    const rand1 = fresh(seed, 'pair|add|1')
    for (let tries = 0; tries < 40; tries++) {
      const p = gradeOnePair(rand1)
      if (columnFits('add', p.a, p.b, 1)) return p
    }
    return { a: 23, b: 4 }
  }
  const g = Math.trunc(Number(grade)) === 3 ? 3 : 2
  const rand = fresh(seed, `pair|${op}|${g}`)
  if (rand() < 0.5) {
    const set = (op === 'add' ? addSet : subSet)(Math.trunc(Number(seed)) >>> 0, g)
    const cand = pickOne(rand, set.items).item
    if (columnFits(op, cand.a, cand.b, g)) return cand
  }
  const band = columnBand(g)
  for (let tries = 0; tries < 80; tries++) {
    const a = pickInt(rand, band.min, band.max)
    const b = pickInt(rand, band.min, band.max)
    if (columnFits(op, a, b, g)) return { a, b }
  }
  return op === 'add' ? (g === 3 ? { a: 345, b: 278 } : { a: 37, b: 25 }) : g === 3 ? { a: 304, b: 128 } : { a: 52, b: 27 }
}

/** Two multiples of 10 for a Grade 1 column sum (only the tens change): 30 + 40. The same seed gives the same pair. */
export const columnTensPair = (seed: number): ColumnLookAlike => {
  const rand = fresh(seed, 'pair|add|tens')
  const t = pickInt(rand, 1, 8)
  return { a: t * 10, b: pickInt(rand, 1, 9 - t) * 10 }
}

// ---- What the catalog lists --------------------------------------------------------------------------------------

const plain = (d: DecisionPoint) => d.options.map((o) => ({ id: o.id, label: o.label }))
const sampleStart = columnStartDecision('add', ['tens', 'ones'])
const sampleCarry = carryDecision('ones', 12, 'tens')
const sampleUntie = untieDecision('ones', 4, 8)
const sampleZero = untieZeroDecision('ones', 'tens', 'hundreds')

export const COLUMN_DECISIONS: PackDecision[] = [
  { id: 'column_start', tool: 'column_board', methods: [], prompt: sampleStart.prompt, options: plain(sampleStart), rule: sampleStart.rule, grades: [2, 3] },
  { id: 'carry_when', tool: 'column_board', methods: [], prompt: sampleCarry.prompt, options: plain(sampleCarry), rule: sampleCarry.rule, grades: [2, 3] },
  { id: 'untie_when', tool: 'column_board', methods: [], prompt: sampleUntie.prompt, options: plain(sampleUntie), rule: sampleUntie.rule, grades: [2, 3] },
  { id: 'untie_zero', tool: 'column_board', methods: [], prompt: sampleZero.prompt, options: plain(sampleZero), rule: sampleZero.rule, grades: [3] },
]
