/**
 * Hundred chart: the logic. A 10 by 10 grid of numbers (1 to 100; Grade 3 uses pages 101 to 200 ... 901 to 1000,
 * picked by the number). Pure logic (no drawing). Mirrors backend/engine/packs/maths/placeValue/chart.js
 * (generated: npm run gen:engine).
 *
 * Moves: +1 right, -1 left, +10 down, -10 up. At the end of a row, +1 wraps to the start of the next row.
 * Patterns: a column has the same ones digit; a row has the same tens (it is the same ten, 21, 22, 23 ...).
 * Tasks: find a number, move, fill in missing numbers, add or take away a 2-digit number by moving tens then ones.
 * Grade bands: Grade 1 to 20, Grade 2 to 100, Grade 3 101 to 1000 (one page at a time; a move never leaves its page).
 */
import type { DecisionPoint } from '../../../core/decision'
import type { PatternStep } from '../../../core/pattern'
import type { PackDecision, PackPattern } from '../../../core/registry'
import { hashString, mulberry32, pickInt } from '../../../core/random'
import { inBand, type NumberBand } from './numbers'

export const CHART_COLS = 10

/** Numbers a chart task may use. */
export const chartBand = (grade: number): NumberBand => {
  const g = Math.trunc(Number(grade))
  return g === 1 ? { min: 1, max: 20 } : g === 2 ? { min: 1, max: 100 } : { min: 101, max: 1000 }
}

const fresh = (seed: number, label: string) => mulberry32((Math.trunc(Number(seed)) >>> 0) ^ hashString(label))

// ---- Where a number sits -------------------------------------------------------------------------------------

/** The first number of the page that holds n: 1, 101, 201 ... 901. */
export const chartPageStart = (n: number) => Math.floor((Math.max(1, Math.trunc(Number(n)) || 1) - 1) / 100) * 100 + 1
export const chartPageEnd = (n: number) => chartPageStart(n) + 99
export const chartPageLabel = (start: number) => `${start} to ${start + 99}`
/** The first number of the row that holds n (1, 11, 21 ...). */
export const chartRowStart = (n: number) => Math.floor((Math.max(1, Math.trunc(Number(n)) || 1) - 1) / 10) * 10 + 1
export const chartRowEnd = (n: number) => chartRowStart(n) + 9
/** Row (0 to 9, top to bottom) and column (0 to 9, left to right) of n on its page. */
export const chartCell = (n: number) => {
  const k = (Math.max(1, Math.trunc(Number(n)) || 1) - 1) % 100
  return { row: Math.floor(k / 10), col: k % 10 }
}
export const chartNumberAt = (page: number, row: number, col: number) => page + row * 10 + col

// ---- Moves ----------------------------------------------------------------------------------------------------

export type MoveId = 'plus_10' | 'minus_10' | 'plus_1' | 'minus_1'
export type MoveDir = 'down' | 'up' | 'right' | 'left'

export const MOVES: Record<MoveId, { delta: number; dir: MoveDir; label: string; meaning: string }> = {
  plus_10: { delta: 10, dir: 'down', label: '+10', meaning: 'ten more' },
  minus_10: { delta: -10, dir: 'up', label: '−10', meaning: 'ten less' },
  plus_1: { delta: 1, dir: 'right', label: '+1', meaning: 'one more' },
  minus_1: { delta: -1, dir: 'left', label: '−1', meaning: 'one less' },
}
export const MOVE_IDS = Object.keys(MOVES) as MoveId[]
export const MOVE_OF_DIR: Record<MoveDir, MoveId> = { down: 'plus_10', up: 'minus_10', right: 'plus_1', left: 'minus_1' }

export const CHART_RULE = 'Down is ten more. Up is ten less. Right is one more. Left is one less.'

/** The number after a move (it may not exist on the chart: see moveFits). */
export const applyMove = (n: number, id: MoveId) => n + MOVES[id].delta

/** Does this move stay inside the band and on the same page? */
export const moveFits = (n: number, id: MoveId, band: NumberBand) => {
  const r = applyMove(n, id)
  return inBand(r, band) && chartPageStart(r) === chartPageStart(n)
}

export type RowWrap = 'next_row' | 'prev_row' | null

/** Does a +1 or -1 from n wrap round the end of a row? */
export const moveWrap = (n: number, id: MoveId): RowWrap => {
  const { col } = chartCell(n)
  if (id === 'plus_1' && col === 9) return 'next_row'
  if (id === 'minus_1' && col === 0) return 'prev_row'
  return null
}

/** The sentence that explains a wrap ("Row end: 40 is the last number in the row. +1 goes to the start of the next row: 41."). */
export const wrapNote = (n: number, id: MoveId): string | null => {
  const w = moveWrap(n, id)
  if (w === 'next_row') return `${n} is the last number in its row. +1 goes to the start of the next row: ${n + 1}.`
  if (w === 'prev_row') return `${n} is the first number in its row. −1 goes to the end of the row above: ${n - 1}.`
  return null
}

/** The way a tap went from one number to another, or null when it was not a single step in a straight line. */
export const dirBetween = (from: number, to: number): MoveDir | null => {
  const d = to - from
  if (d === 10) return 'down'
  if (d === -10) return 'up'
  if (d === 1) return 'right'
  if (d === -1) return 'left'
  return null
}

/** A run of the same move: "+10, two times, 34 to 54". */
export type ChartStage = { move: MoveId; count: number; from: number; to: number }

/** The numbers landed on, in order (not the start). */
export const stagePath = (s: ChartStage): number[] => Array.from({ length: s.count }, (_, k) => s.from + MOVES[s.move].delta * (k + 1))

const stageFits = (s: ChartStage, band: NumberBand) => {
  let at = s.from
  for (let k = 0; k < s.count; k++) {
    if (!moveFits(at, s.move, band)) return false
    at += MOVES[s.move].delta
  }
  return true
}

/** "+10, 2 times" / "+1, 5 times" / "+10". */
export const stageName = (s: ChartStage) => (s.count === 1 ? MOVES[s.move].label : `${MOVES[s.move].label}, ${s.count} times`)

/** What is said for a stage, e.g. "+10, 2 times: 34 to 44 to 54." */
export const stageSentence = (s: ChartStage) => `${stageName(s)}: ${[s.from, ...stagePath(s)].join(' to ')}.`

/** Every row wrap a stage passes, with its sentence (only +1 and -1 can wrap). */
export const stageWraps = (s: ChartStage): string[] => {
  const out: string[] = []
  let at = s.from
  for (let k = 0; k < s.count; k++) {
    const note = wrapNote(at, s.move)
    if (note) out.push(note)
    at += MOVES[s.move].delta
  }
  return out
}

// ---- Move tasks -----------------------------------------------------------------------------------------------

/** One ten move and one one move, in a seeded order. null when the start is not on the chart for this grade. */
export const chartMoveStages = (a: number, grade: number, seed: number): ChartStage[] | null => {
  const band = chartBand(grade)
  if (!inBand(a, band)) return null
  const rand = fresh(seed, `move|${a}`)
  const tenFirst = rand() < 0.5
  const wantTen: MoveId = rand() < 0.5 ? 'plus_10' : 'minus_10'
  const wantOne: MoveId = rand() < 0.5 ? 'plus_1' : 'minus_1'
  const flip = (m: MoveId): MoveId => (m === 'plus_10' ? 'minus_10' : m === 'minus_10' ? 'plus_10' : m === 'plus_1' ? 'minus_1' : 'plus_1')
  const pickMove = (from: number, want: MoveId): MoveId | null => (moveFits(from, want, band) ? want : moveFits(from, flip(want), band) ? flip(want) : null)
  const order: [MoveId, 'ten' | 'one'][] = tenFirst ? [[wantTen, 'ten'], [wantOne, 'one']] : [[wantOne, 'one'], [wantTen, 'ten']]
  const out: ChartStage[] = []
  let at = a
  for (const [want] of order) {
    const m = pickMove(at, want)
    if (!m) return null
    const to = applyMove(at, m)
    out.push({ move: m, count: 1, from: at, to })
    at = to
  }
  return out
}

// ---- Add or take away a 2-digit number: tens first, then ones ---------------------------------------------------

export type ChartOp = 'add' | 'subtract'

/** The stages for a + b or a - b: the tens first (rows), then the ones (steps). Zero counts are left out. */
export const chartSumStages = (op: ChartOp, a: number, b: number): ChartStage[] => {
  const tens = Math.floor(b / 10)
  const ones = b % 10
  const sign = op === 'add' ? 1 : -1
  const out: ChartStage[] = []
  let at = a
  if (tens > 0) {
    out.push({ move: sign > 0 ? 'plus_10' : 'minus_10', count: tens, from: at, to: at + sign * tens * 10 })
    at += sign * tens * 10
  }
  if (ones > 0) out.push({ move: sign > 0 ? 'plus_1' : 'minus_1', count: ones, from: at, to: at + sign * ones })
  return out
}

/** What b has to be: a 2-digit number (Grade 1: 10 to 19). */
const sumBand = (grade: number): NumberBand => (Math.trunc(Number(grade)) === 1 ? { min: 10, max: 19 } : { min: 10, max: 99 })

/** Do a and b make a chart sum for this grade? The whole path stays on one page and inside the band. */
export const chartSumFits = (op: ChartOp, a: unknown, b: unknown, grade: number): boolean => {
  const band = chartBand(grade)
  if (!inBand(a, band) || !inBand(b, sumBand(grade))) return false
  const stages = chartSumStages(op, a as number, b as number)
  return stages.length > 0 && stages.every((s) => stageFits(s, band))
}

/** The answer. */
export const chartSumAnswer = (op: ChartOp, a: number, b: number) => (op === 'add' ? a + b : a - b)

/** Two numbers for a chart sum: the same grade and seed always give the same pair. */
export const chartPair = (op: ChartOp, grade: number, seed: number): { a: number; b: number } => {
  const g = Math.trunc(Number(grade))
  const rand = fresh(seed, `pair|${op}|${g}`)
  for (let tries = 0; tries < 60; tries++) {
    let a: number
    let b: number
    if (g === 1) {
      if (op === 'add') {
        b = pickInt(rand, 11, 17)
        a = pickInt(rand, 1, 20 - b)
      } else {
        a = pickInt(rand, 15, 20)
        b = pickInt(rand, 11, a - 1)
      }
    } else if (g === 2) {
      if (op === 'add') {
        b = pickInt(rand, 1, 7) * 10 + pickInt(rand, 1, 9)
        a = pickInt(rand, 11, 100 - b)
      } else {
        a = pickInt(rand, 34, 99)
        b = pickInt(rand, 1, Math.floor(a / 10) - 1) * 10 + pickInt(rand, 1, 9)
      }
    } else {
      const page = 101 + 100 * pickInt(rand, 0, 8)
      b = pickInt(rand, 1, 6) * 10 + pickInt(rand, 1, 9)
      a = op === 'add' ? page + pickInt(rand, 0, 99 - b) : page + pickInt(rand, b, 99)
    }
    if (chartSumFits(op, a, b, g)) return { a, b }
  }
  return op === 'add' ? { a: g === 3 ? 134 : g === 2 ? 34 : 3, b: g === 1 ? 12 : 25 } : { a: g === 3 ? 187 : g === 2 ? 67 : 19, b: g === 1 ? 12 : 25 }
}

// ---- Missing numbers ------------------------------------------------------------------------------------------

/** How many numbers are blanked out. */
export const blankCount = (grade: number) => (Math.trunc(Number(grade)) === 1 ? 2 : 3)

/** The numbers left blank near a: never two side by side, so every blank has a neighbour to count from. Sorted. */
export const chartBlanks = (a: number, grade: number, seed: number): number[] => {
  const band = chartBand(grade)
  if (!inBand(a, band)) return []
  const page = chartPageStart(a)
  const here = chartCell(a)
  const lo = Math.max(band.min, page)
  const hi = Math.min(band.max, page + 99)
  const rand = fresh(seed, `blanks|${a}`)
  const pool: number[] = []
  for (let v = lo; v <= hi; v++) {
    const c = chartCell(v)
    if (v !== a && Math.abs(c.row - here.row) <= 2 && Math.abs(c.col - here.col) <= 3) pool.push(v)
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const chosen = [a]
  const apart = (v: number) => chosen.every((c) => Math.abs(c - v) !== 1 && Math.abs(c - v) !== 10)
  for (const v of pool) {
    if (chosen.length >= blankCount(grade)) break
    if (apart(v)) chosen.push(v)
  }
  return chosen.sort((x, y) => x - y)
}

export type MissingHint = { from: number; move: MoveId; say: string }

/** How to find a blank: look at a neighbour that is showing and move from it. Left first, then right, above, below. */
export const missingHint = (n: number, blanks: number[], grade: number): MissingHint => {
  const band = chartBand(grade)
  const { col } = chartCell(n)
  const shown = (v: number) => inBand(v, band) && chartPageStart(v) === chartPageStart(n) && !blanks.includes(v)
  if (col > 0 && shown(n - 1)) return { from: n - 1, move: 'plus_1', say: `The number on the left is ${n - 1}. +1 goes right, so this is ${n}.` }
  if (col < 9 && shown(n + 1)) return { from: n + 1, move: 'minus_1', say: `The number on the right is ${n + 1}. −1 goes left, so this is ${n}.` }
  if (shown(n - 10)) return { from: n - 10, move: 'plus_10', say: `The number above is ${n - 10}. +10 goes down, so this is ${n}.` }
  if (shown(n + 10)) return { from: n + 10, move: 'minus_10', say: `The number below is ${n + 10}. −10 goes up, so this is ${n}.` }
  return { from: n - 1, move: 'plus_1', say: `Count on from ${n - 1}. +1 goes right, so this is ${n}.` }
}

/** The right number and two near misses (a ten off, one off), in order. */
export const missingChoices = (n: number, grade: number): number[] => {
  const band = chartBand(grade)
  const page = chartPageStart(n)
  const ok = (v: number) => v !== n && inBand(v, band) && chartPageStart(v) === page
  const out = new Set<number>([n])
  for (const c of [n + 10, n - 1, n - 10, n + 1]) if (out.size < 3 && ok(c)) out.add(c)
  return [...out].sort((x, y) => x - y)
}

// ---- Find and move: the starting number --------------------------------------------------------------------------

/** A number for find, move and missing tasks: the same grade, task and seed give the same number. */
export const chartNumber = (grade: number, seed: number): number => {
  const g = Math.trunc(Number(grade))
  const rand = fresh(seed, `n|${g}`)
  if (g === 1) return pickInt(rand, 2, 19)
  if (g === 2) return pickInt(rand, 12, 98)
  if (Math.trunc(Number(seed)) % 23 === 0) return 1000
  return pickInt(rand, 101, 999)
}

// ---- Patterns ----------------------------------------------------------------------------------------------------

/**
 * "The ones stay the same: 7, 17, 27…" for a column, "The tens stay the same: 21, 22, 23…" for a row.
 * Grade 1 only has rows (a column of the first twenty is too short to predict from).
 */
export const chartPattern = (n: number, kind: 'column' | 'row', grade: number): PatternStep => {
  if (kind === 'column' && Math.trunc(Number(grade)) !== 1) {
    const top = chartPageStart(n) + chartCell(n).col
    return { shown: [top, top + 10, top + 20], note: 'The ones stay the same', next: top + 30 }
  }
  const start = chartRowStart(n)
  return { shown: [start, start + 1, start + 2], note: 'The tens stay the same', next: start + 3 }
}

/** Which pattern goes with a move: ten moves go down a column, one moves go along a row. */
export const patternKindFor = (m: MoveId): 'column' | 'row' => (Math.abs(MOVES[m].delta) === 10 ? 'column' : 'row')

/** The cells a pattern lights up: the whole column, or the whole row (in a row, the last number starts the next ten, so it is left out). */
export const patternCells = (n: number, kind: 'column' | 'row', grade: number): number[] => {
  const band = chartBand(grade)
  const k = Math.trunc(Number(grade)) === 1 ? 'row' : kind
  if (k === 'column') {
    const top = chartPageStart(n) + chartCell(n).col
    return Array.from({ length: 10 }, (_, r) => top + r * 10).filter((v) => inBand(v, band))
  }
  const start = chartRowStart(n)
  return Array.from({ length: 9 }, (_, c) => start + c).filter((v) => inBand(v, band))
}

// ---- Decisions ---------------------------------------------------------------------------------------------------

const DIRS: MoveDir[] = ['down', 'right', 'up', 'left']
const DIR_LABEL: Record<MoveDir, string> = { down: 'Down', right: 'Right', up: 'Up', left: 'Left' }
const DIR_WHY: Record<MoveDir, string> = {
  down: 'Each row down is ten more.',
  up: 'Each row up is ten less.',
  right: 'Each step right is one more.',
  left: 'Each step left is one less.',
}

/** Which way do we move for +10? (down, right, up, left, each with its reason). */
export const chartMoveDecision = (move: MoveId): DecisionPoint => {
  const m = MOVES[move]
  const reasons: Record<string, string> = {}
  for (const d of DIRS) {
    const own = MOVES[MOVE_OF_DIR[d]]
    reasons[d] =
      d === m.dir
        ? `Yes. ${m.label} is ${m.meaning}. ${DIR_WHY[d]}`
        : `Going ${d} is ${own.label}, ${own.meaning}. We want ${m.label}, ${m.meaning}, so we go ${m.dir}.`
  }
  return {
    id: 'chart_move',
    prompt: `Which way do we move for ${m.label}?`,
    options: DIRS.map((d) => ({ id: d, label: DIR_LABEL[d] })),
    correct: m.dir,
    reasons,
    rule: CHART_RULE,
  }
}

/** Which row is this number in? The right row and its neighbours. */
export const chartRowDecision = (n: number): DecisionPoint => {
  const page = chartPageStart(n)
  const row = chartRowStart(n)
  const near = [row - 10, row, row + 10, row + 20, row - 20].filter((s) => s >= page && s + 9 <= page + 99)
  const starts = [row, ...near.filter((s) => s !== row).sort((x, y) => Math.abs(x - row) - Math.abs(y - row))].slice(0, 3).sort((x, y) => x - y)
  const reasons: Record<string, string> = {}
  for (const s of starts) {
    reasons[`row_${s}`] =
      s === row
        ? `Yes. ${n} is more than ${s - 1} and not more than ${s + 9}, so it is in the row ${s} to ${s + 9}.`
        : `The row ${s} to ${s + 9} stops at ${s + 9}${n > s + 9 ? ` and ${n} is more` : ` and starts at ${s}, which is more than ${n}`}. ${n} is in the row ${row} to ${row + 9}.`
  }
  return {
    id: 'chart_row',
    prompt: `Which row is ${n} in?`,
    options: starts.map((s) => ({ id: `row_${s}`, label: `${s} to ${s + 9}` })),
    correct: `row_${row}`,
    reasons,
    rule: 'Find the row by the tens, then count along by the ones.',
  }
}

/** Grade 3: which page has this number? */
export const chartPageDecision = (n: number): DecisionPoint => {
  const page = chartPageStart(n)
  const starts = [page - 100, page, page + 100, page + 200, page - 200].filter((s) => s >= 1 && s <= 901)
  const picked = [page, ...starts.filter((s) => s !== page).sort((x, y) => Math.abs(x - page) - Math.abs(y - page))].slice(0, 3).sort((x, y) => x - y)
  const reasons: Record<string, string> = {}
  for (const s of picked) {
    reasons[`page_${s}`] =
      s === page
        ? `Yes. ${n} is more than ${s - 1} and not more than ${s + 99}, so it is on the page ${chartPageLabel(s)}.`
        : `The page ${chartPageLabel(s)} stops at ${s + 99}${n > s + 99 ? ` and ${n} is more` : ` and starts at ${s}, which is more than ${n}`}. ${n} is on the page ${chartPageLabel(page)}.`
  }
  return {
    id: 'chart_page',
    prompt: `Which page has ${n}?`,
    options: picked.map((s) => ({ id: `page_${s}`, label: chartPageLabel(s) })),
    correct: `page_${page}`,
    reasons,
    rule: 'The hundreds tell the page.',
  }
}

/** Adding or taking away a 2-digit number: the tens move first. */
export const chartTensFirstDecision = (op: ChartOp, b: number): DecisionPoint => {
  const tens = Math.floor(b / 10)
  const ones = b % 10
  const way = op === 'add' ? 'down' : 'up'
  return {
    id: 'chart_tens_first',
    prompt: 'What do we move first, the tens or the ones?',
    options: [
      { id: 'tens', label: 'The tens' },
      { id: 'ones', label: 'The ones' },
    ],
    correct: 'tens',
    reasons: {
      tens: `Yes. ${b} is ${tens} ${tens === 1 ? 'ten' : 'tens'} and ${ones} ${ones === 1 ? 'one' : 'ones'}. The tens are the big moves: ${tens} ${tens === 1 ? 'row' : 'rows'} ${way}. Then the small ones.`,
      ones: `We could, but the tens are the big moves. Tens first, ${tens} ${tens === 1 ? 'row' : 'rows'} ${way}, then the ${ones} small steps.`,
    },
    rule: 'Tens first, then ones. It is the same as the hops on the number line.',
  }
}

// ---- What the catalog lists ---------------------------------------------------------------------------------------

const plain = (d: DecisionPoint) => d.options.map((o) => ({ id: o.id, label: o.label }))
const sampleMove = chartMoveDecision('plus_10')
const sampleRow = chartRowDecision(47)
const samplePage = chartPageDecision(647)
const sampleFirst = chartTensFirstDecision('add', 25)

export const CHART_DECISIONS: PackDecision[] = [
  { id: 'chart_move', tool: 'hundred_chart', methods: [], prompt: sampleMove.prompt, options: plain(sampleMove), rule: sampleMove.rule, grades: [1, 2, 3] },
  { id: 'chart_row', tool: 'hundred_chart', methods: [], prompt: sampleRow.prompt, options: plain(sampleRow), rule: sampleRow.rule, grades: [1, 2, 3] },
  { id: 'chart_page', tool: 'hundred_chart', methods: [], prompt: samplePage.prompt, options: plain(samplePage), rule: samplePage.rule, grades: [3] },
  { id: 'chart_tens_first', tool: 'hundred_chart', methods: [], prompt: sampleFirst.prompt, options: plain(sampleFirst), rule: sampleFirst.rule, grades: [1, 2, 3] },
]

export const CHART_PATTERNS: PackPattern[] = [
  { id: 'hundred_chart_column', tool: 'hundred_chart', note: 'A column has the same ones digit: 7, 17, 27... The child predicts the next number down.', grades: [2, 3] },
  { id: 'hundred_chart_row', tool: 'hundred_chart', note: 'A row has the same tens: 21, 22, 23... The child predicts the next number along.', grades: [1, 2, 3] },
]
