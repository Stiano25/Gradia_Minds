/**
 * Wrong answers that come from named mistakes a child really makes (carry or regroup slips first), not from
 * "the answer plus or minus one". Every wrong choice carries a `mistake` label. Pure logic, no drawing.
 * Mirrors backend/engine/core/mistakes.js (generated: npm run gen:engine).
 */
export type MistakeOp = 'add' | 'subtract'
export type MistakeChoice = { value: number; mistake: string }

/** The digits of n, ones first. */
const digitsLow = (n: number): number[] => {
  const out: number[] = []
  let v = Math.max(0, Math.trunc(n))
  do {
    out.push(v % 10)
    v = Math.floor(v / 10)
  } while (v > 0)
  return out
}

/** Builds a number column by column: f(topDigit, bottomDigit) for each place, ones first. */
const byColumn = (a: number, b: number, f: (x: number, y: number) => number): number => {
  const da = digitsLow(a)
  const db = digitsLow(b)
  const len = Math.max(da.length, db.length)
  let out = 0
  let place = 1
  for (let i = 0; i < len; i++) {
    out += f(da[i] ?? 0, db[i] ?? 0) * place
    place *= 10
  }
  return out
}

/** Does a + b carry in any column? */
export const addRegroups = (a: number, b: number): boolean => {
  const da = digitsLow(a)
  const db = digitsLow(b)
  for (let i = 0; i < Math.max(da.length, db.length); i++) if ((da[i] ?? 0) + (db[i] ?? 0) >= 10) return true
  return false
}

/** Does a - b need to untie a piece (regroup) in any column? */
export const subtractRegroups = (a: number, b: number): boolean => {
  const da = digitsLow(a)
  const db = digitsLow(b)
  for (let i = 0; i < Math.max(da.length, db.length); i++) if ((da[i] ?? 0) < (db[i] ?? 0)) return true
  return false
}

/** Does this sum or take-away regroup? */
export const regroups = (op: MistakeOp, a: number, b: number): boolean => (op === 'add' ? addRegroups(a, b) : subtractRegroups(a, b))

const answerOf = (op: MistakeOp, a: number, b: number) => (op === 'add' ? a + b : a - b)

/** Named mistakes for a + b or a - b, most likely first. May include the right answer or repeats; wrongAnswers tidies that. */
const addCandidates = (a: number, b: number): MistakeChoice[] => {
  const out: MistakeChoice[] = []
  const carry = addRegroups(a, b)
  if (carry) out.push({ value: byColumn(a, b, (x, y) => (x + y) % 10), mistake: 'forgot to carry' })
  if (b < 10 && a >= 10) out.push({ value: a + b * 10, mistake: 'added to the tens digit' })
  out.push({ value: Math.abs(a - b), mistake: 'took away instead of adding' })
  if (carry) out.push({ value: a + b + 10, mistake: 'kept the ten and carried it too' })
  return out
}

const subtractCandidates = (a: number, b: number): MistakeChoice[] => {
  const out: MistakeChoice[] = []
  const untie = subtractRegroups(a, b)
  out.push({ value: byColumn(a, b, (x, y) => Math.abs(x - y)), mistake: 'subtracted the smaller digit from the larger in each column' })
  if (untie) out.push({ value: a - b + 10, mistake: 'untied a ten but did not take it from the next column' })
  out.push({ value: a + b, mistake: 'added instead of subtracted' })
  if (untie) out.push({ value: byColumn(a, b, (x, y) => (x >= y ? x - y : 0)), mistake: 'wrote 0 when the top digit was smaller' })
  if (b < 10 && a >= 10) out.push({ value: a - b * 10, mistake: 'took it from the tens digit' })
  return out
}

/** Last resort when there are too few named mistakes: numbers close to the answer, still labelled. */
const nearMisses = (right: number): MistakeChoice[] => [
  { value: right + 1, mistake: 'counted one too many' },
  { value: right - 1, mistake: 'counted one too few' },
  { value: right + 10, mistake: 'one ten too many' },
  { value: right - 10, mistake: 'one ten too few' },
  { value: right + 2, mistake: 'counted two too many' },
  { value: right - 2, mistake: 'counted two too few' },
]

/** Keeps the whole numbers from 0 up to `max` that are not the right answer, first of each value. */
const tidy = (list: MistakeChoice[], right: number, max: number): MistakeChoice[] => {
  const seen = new Set<number>([right])
  const out: MistakeChoice[] = []
  for (const c of list) {
    if (!Number.isInteger(c.value) || c.value < 0 || c.value > max || seen.has(c.value)) continue
    seen.add(c.value)
    out.push(c)
  }
  return out
}

/**
 * Up to `count` wrong answers for a + b or a - b, each with the mistake that gives it. Named mistakes come first (carry and
 * regroup slips before the others); near misses only fill what is missing. Values are unique, whole, never negative and
 * never the right answer. Subtraction needs a > b. `max` (default: 100 for sums up to 100, else 1000) stops a mistake
 * from landing on a number the grade never reaches.
 */
export const wrongAnswers = (op: MistakeOp, a: number, b: number, count = 3, max?: number): MistakeChoice[] => {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) return []
  if (op === 'subtract' && a < b) return []
  const right = answerOf(op, a, b)
  const cap = max ?? (right <= 100 ? 100 : 1000)
  const named = tidy(op === 'add' ? addCandidates(a, b) : subtractCandidates(a, b), right, cap)
  const picked = named.slice(0, count)
  if (picked.length < count) {
    const have = new Set<number>([right, ...picked.map((c) => c.value)])
    for (const c of tidy(nearMisses(right), right, cap)) {
      if (picked.length >= count) break
      if (!have.has(c.value)) {
        have.add(c.value)
        picked.push(c)
      }
    }
  }
  return picked
}

/** One column of a sum or take-away, as the column board shows it. */
export type ColumnSlip = {
  op: MistakeOp
  /** The top digit now (after any untying). */
  top: number
  bottom: number
  /** Add: the bundle carried in (0 or 1). */
  carryIn?: number
  /** Subtract: the top digit before any untying (null if nothing was untied here). */
  was?: number | null
}

/** Is this column part of a regroup (a carry in or out, or an untie)? */
export const columnRegroups = (s: ColumnSlip): boolean =>
  s.op === 'add' ? (s.carryIn ?? 0) > 0 || s.top + s.bottom >= 10 : s.was !== null && s.was !== undefined

/**
 * Up to `count` wrong totals for one column, each with its mistake. Totals stay from 0 to 19 (the board's buttons).
 * Same rules as wrongAnswers: named mistakes first, unique, never the right total.
 */
export const wrongColumnTotals = (s: ColumnSlip, count = 3): MistakeChoice[] => {
  const carryIn = s.carryIn ?? 0
  const right = s.op === 'add' ? s.top + s.bottom + carryIn : s.top - s.bottom
  const list: MistakeChoice[] = []
  if (s.op === 'add') {
    if (carryIn > 0) list.push({ value: s.top + s.bottom, mistake: 'forgot the carried bundle' })
    list.push({ value: Math.abs(s.top - s.bottom), mistake: 'took away instead of adding' })
    if (carryIn > 0) list.push({ value: right + 1, mistake: 'added the carried bundle twice' })
    if (right >= 10) list.push({ value: right - 10, mistake: 'left out the bundle of ten' })
  } else {
    const was = s.was ?? null
    if (was !== null && s.top > was) list.push({ value: Math.abs(was - s.bottom), mistake: 'did not use the untied ten: subtracted the smaller from the larger' })
    if (was !== null && s.top < was) list.push({ value: right + 1, mistake: 'forgot to take one off after untying' })
    list.push({ value: s.top + s.bottom, mistake: 'added instead of subtracted' })
    if (was !== null && s.top > was) list.push({ value: right - 10, mistake: 'took away the untied ten again' })
  }
  const named = tidy(list, right, 19)
  const picked = named.slice(0, count)
  if (picked.length < count) {
    const have = new Set<number>([right, ...picked.map((c) => c.value)])
    for (const c of tidy(nearMisses(right), right, 19)) {
      if (picked.length >= count) break
      if (!have.has(c.value)) {
        have.add(c.value)
        picked.push(c)
      }
    }
  }
  return picked
}
