/**
 * Wrong answers that come from named mistakes a child really makes (carry or regroup slips first), not from
 * "the answer plus or minus one". Every wrong choice carries a `mistake` label. Pure logic, no drawing.
 * Mirrors backend/engine/core/mistakes.js (generated: npm run gen:engine).
 */
export type MistakeOp = 'add' | 'subtract'
/** Stable machine ids for the named mistakes. The label (`mistake`) is wording for people and may change; the kind may not. */
export type MistakeKind =
  | 'forgot_carry' | 'added_to_tens' | 'took_away_instead' | 'kept_ten_and_carried'
  | 'smaller_from_larger' | 'untied_no_take' | 'added_instead' | 'zero_when_smaller' | 'took_from_tens'
  | 'forgot_carried_bundle' | 'carried_bundle_twice' | 'left_out_ten' | 'unused_untied_ten' | 'forgot_take_one' | 'untied_ten_again'
  | 'near_one_more' | 'near_one_less' | 'near_ten_more' | 'near_ten_less' | 'near_two_more' | 'near_two_less'
/** 'regroup' = a carry or untie slip; 'facts' = a plain wrong number (near miss, wrong operation). */
export type MistakeClass = 'regroup' | 'facts'
export type MistakeChoice = { value: number; mistake: string; kind: MistakeKind }

const FACTS_KINDS: ReadonlySet<string> = new Set<MistakeKind>([
  'took_away_instead', 'added_instead',
  'near_one_more', 'near_one_less', 'near_ten_more', 'near_ten_less', 'near_two_more', 'near_two_less',
])

const KNOWN_KINDS: ReadonlySet<string> = new Set<MistakeKind>([
  'forgot_carry', 'added_to_tens', 'took_away_instead', 'kept_ten_and_carried',
  'smaller_from_larger', 'untied_no_take', 'added_instead', 'zero_when_smaller', 'took_from_tens',
  'forgot_carried_bundle', 'carried_bundle_twice', 'left_out_ten', 'unused_untied_ten', 'forgot_take_one', 'untied_ten_again',
  'near_one_more', 'near_one_less', 'near_ten_more', 'near_ten_less', 'near_two_more', 'near_two_less',
])

/** Which kind of slip a mistake id is: a regroup slip or a facts slip. Unknown or missing ids give null. */
export const mistakeClass = (kind: string | null | undefined): MistakeClass | null => {
  if (!kind || typeof kind !== 'string') return null
  if (FACTS_KINDS.has(kind)) return 'facts'
  return KNOWN_KINDS.has(kind) ? 'regroup' : null
}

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
  if (carry) out.push({ value: byColumn(a, b, (x, y) => (x + y) % 10), mistake: 'forgot to carry', kind: 'forgot_carry' })
  if (b < 10 && a >= 10) out.push({ value: a + b * 10, mistake: 'added to the tens digit', kind: 'added_to_tens' })
  out.push({ value: Math.abs(a - b), mistake: 'took away instead of adding', kind: 'took_away_instead' })
  if (carry) out.push({ value: a + b + 10, mistake: 'kept the ten and carried it too', kind: 'kept_ten_and_carried' })
  return out
}

const subtractCandidates = (a: number, b: number): MistakeChoice[] => {
  const out: MistakeChoice[] = []
  const untie = subtractRegroups(a, b)
  out.push({ value: byColumn(a, b, (x, y) => Math.abs(x - y)), mistake: 'subtracted the smaller digit from the larger in each column', kind: 'smaller_from_larger' })
  if (untie) out.push({ value: a - b + 10, mistake: 'untied a ten but did not take it from the next column', kind: 'untied_no_take' })
  out.push({ value: a + b, mistake: 'added instead of subtracted', kind: 'added_instead' })
  if (untie) out.push({ value: byColumn(a, b, (x, y) => (x >= y ? x - y : 0)), mistake: 'wrote 0 when the top digit was smaller', kind: 'zero_when_smaller' })
  if (b < 10 && a >= 10) out.push({ value: a - b * 10, mistake: 'took it from the tens digit', kind: 'took_from_tens' })
  return out
}

/** Last resort when there are too few named mistakes: numbers close to the answer, still labelled. */
const nearMisses = (right: number): MistakeChoice[] => [
  { value: right + 1, mistake: 'counted one too many', kind: 'near_one_more' },
  { value: right - 1, mistake: 'counted one too few', kind: 'near_one_less' },
  { value: right + 10, mistake: 'one ten too many', kind: 'near_ten_more' },
  { value: right - 10, mistake: 'one ten too few', kind: 'near_ten_less' },
  { value: right + 2, mistake: 'counted two too many', kind: 'near_two_more' },
  { value: right - 2, mistake: 'counted two too few', kind: 'near_two_less' },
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
    if (carryIn > 0) list.push({ value: s.top + s.bottom, mistake: 'forgot the carried bundle', kind: 'forgot_carried_bundle' })
    list.push({ value: Math.abs(s.top - s.bottom), mistake: 'took away instead of adding', kind: 'took_away_instead' })
    if (carryIn > 0) list.push({ value: right + 1, mistake: 'added the carried bundle twice', kind: 'carried_bundle_twice' })
    if (right >= 10) list.push({ value: right - 10, mistake: 'left out the bundle of ten', kind: 'left_out_ten' })
  } else {
    const was = s.was ?? null
    if (was !== null && s.top > was) list.push({ value: Math.abs(was - s.bottom), mistake: 'did not use the untied ten: subtracted the smaller from the larger', kind: 'unused_untied_ten' })
    if (was !== null && s.top < was) list.push({ value: right + 1, mistake: 'forgot to take one off after untying', kind: 'forgot_take_one' })
    list.push({ value: s.top + s.bottom, mistake: 'added instead of subtracted', kind: 'added_instead' })
    if (was !== null && s.top > was) list.push({ value: right - 10, mistake: 'took away the untied ten again', kind: 'untied_ten_again' })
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
