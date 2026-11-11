/**
 * Place value items: the three tools (bundles of sticks, base-ten blocks, place value chart), what each can
 * be asked to do, the numbers that fit each grade, tool ladders, look-alike pairs for comparing, and the
 * check a planner request must pass. Pure logic. Mirrors backend/engine/packs/maths/placeValue/items.js
 * (generated: npm run gen:engine).
 *
 * An item the planner may request: { tool, task, numbers: { a, b? }, grade, mode, seed? }.
 *   a is the number to build, read, trade or write in expanded form; for 'compare' a and b are the two numbers.
 * Grade bands: Grade 1 10 to 20, Grade 2 10 to 99, Grade 3 100 to 999 (comparing starts lower).
 */
import { hashString, mulberry32, pickInt, pickOne } from '../../../core/random'
import { makeContrastSet, type ContrastGenerators, type ContrastSet } from '../../../core/contrast'
import type { OfferedMode } from '../../../core/modes'
import type { PackContrast, PackTool } from '../../../core/registry'
import type { ToolLadder } from '../../../core/toolLadder'
import { compareBand, digitsOf, inBand, pieceBand, type NumberBand } from './numbers'
import { piecesOf, untidyPieces, type Pieces } from './logic'

export type PlaceValueTool = 'bundles' | 'base_ten' | 'place_value_chart'
export type PlaceValueTask = 'build' | 'trade_up' | 'trade_down' | 'read' | 'compare' | 'expanded'

export const PLACE_VALUE_TOOL_IDS: PlaceValueTool[] = ['bundles', 'base_ten', 'place_value_chart']

/** What each tool can be asked to do (the first task is the safe fallback). */
export const TOOL_TASKS: Record<PlaceValueTool, PlaceValueTask[]> = {
  bundles: ['build', 'trade_up', 'trade_down', 'read'],
  base_ten: ['build', 'trade_up', 'trade_down', 'read', 'compare'],
  place_value_chart: ['build', 'read', 'expanded', 'compare'],
}

export const TASK_LABELS: Record<PlaceValueTask, { label: string; short: string }> = {
  build: { label: 'Build a number', short: 'A number is shown; the child builds it' },
  trade_up: { label: 'Trade up', short: 'Ten of a small piece make one bigger piece' },
  trade_down: { label: 'Trade down', short: 'One bigger piece becomes ten smaller ones' },
  read: { label: 'Read the number', short: 'Pieces or digits are shown; the child says the number' },
  compare: { label: 'Compare two numbers', short: 'Biggest place first; more than, less than, the same as' },
  expanded: { label: 'Expanded form', short: '752 is 700 + 50 + 2' },
}

// ---- Tool ladders ------------------------------------------------------------------------------------------

export const BUNDLES_LADDER: ToolLadder = [
  { level: 0, id: 'guided_build', label: 'Guided build', short: 'The gather count is shown: "7 of 10 gathered"', status: 'live' },
  { level: 1, id: 'build_alone', label: 'Build alone', short: 'No gather count; the child counts ten sticks', status: 'live' },
  { level: 2, id: 'trade_both_ways', label: 'Trade both ways', short: 'Tie ten into a bundle and untie a bundle into ten', status: 'live' },
]

export const BASE_TEN_LADDER: ToolLadder = [
  { level: 0, id: 'build_named', label: 'Build with the pieces named', short: 'Flats, rods and cubes are named and the total is shown', status: 'live' },
  { level: 1, id: 'trade_both_ways', label: 'Trade both ways', short: '10 ones for 1 ten, 10 tens for 1 hundred, and back', status: 'live' },
  { level: 2, id: 'read_and_compare', label: 'Read and compare', short: 'Say the number from the pieces; compare two numbers', status: 'live' },
]

export const CHART_LADDER: ToolLadder = [
  { level: 0, id: 'values_shown', label: 'Values shown', short: 'Each column says what it is worth: 7 hundreds = 700', status: 'live' },
  { level: 1, id: 'values_hidden', label: 'Values hidden', short: 'The child works out what each column is worth', status: 'live' },
  { level: 2, id: 'expanded_form', label: 'Expanded form', short: 'Write 752 as 700 + 50 + 2', status: 'live' },
]

export const PLACE_VALUE_LADDERS: Record<PlaceValueTool, ToolLadder> = {
  bundles: BUNDLES_LADDER,
  base_ten: BASE_TEN_LADDER,
  place_value_chart: CHART_LADDER,
}

/** The task a tool plays at a ladder level when none is asked for. */
export const taskForLevel = (tool: PlaceValueTool, level: number): PlaceValueTask => {
  if (tool === 'bundles') return level >= 2 ? 'trade_down' : 'build'
  if (tool === 'base_ten') return level >= 2 ? 'read' : level === 1 ? 'trade_up' : 'build'
  return level >= 2 ? 'expanded' : 'build'
}

export const PLACE_VALUE_TOOLS: PackTool[] = [
  { id: 'bundles', label: 'Bundles of sticks', grades: [1, 2, 3], ladder: BUNDLES_LADDER, tasks: TOOL_TASKS.bundles.map((id) => ({ id, ...TASK_LABELS[id], grades: [1, 2, 3] })) },
  { id: 'base_ten', label: 'Base-ten blocks', grades: [1, 2, 3], ladder: BASE_TEN_LADDER, tasks: TOOL_TASKS.base_ten.map((id) => ({ id, ...TASK_LABELS[id], grades: [1, 2, 3] })) },
  { id: 'place_value_chart', label: 'Place value chart', grades: [1, 2, 3], ladder: CHART_LADDER, tasks: TOOL_TASKS.place_value_chart.map((id) => ({ id, ...TASK_LABELS[id], grades: [1, 2, 3] })) },
]

// ---- Numbers -----------------------------------------------------------------------------------------------

export type PlaceValueNumbers = { a: number; b?: number }

export type PlaceValueItem = {
  tool: PlaceValueTool
  task: PlaceValueTask
  numbers: PlaceValueNumbers
  grade: number
  mode: OfferedMode
  seed?: number
}

const bandFor = (task: PlaceValueTask, grade: number): NumberBand => (task === 'compare' ? compareBand(grade) : pieceBand(grade))

/** Does this tool offer this task at this grade? */
export const toolOffers = (tool: unknown, task: unknown, grade: number) =>
  PLACE_VALUE_TOOL_IDS.includes(tool as PlaceValueTool) &&
  TOOL_TASKS[tool as PlaceValueTool].includes(task as PlaceValueTask) &&
  Number.isInteger(grade) &&
  grade >= 1 &&
  grade <= 3

/** Do these numbers fit the task and grade? */
export const placeValueNumbersFit = (task: PlaceValueTask, n: Partial<PlaceValueNumbers> | null | undefined, grade: number) => {
  const band = bandFor(task, grade)
  if (!n || !inBand(n.a, band)) return false
  if (task === 'compare') return inBand(n.b, band)
  // a trade needs a ten to trade (705 has none)
  if (task === 'trade_up' || task === 'trade_down') return digitsOf(n.a as number).tens >= 1
  return true
}

/** Is this a place value item the engine can build? Checks every field. */
export const isValidPlaceValueItem = (item: unknown): item is PlaceValueItem => {
  const it = item as Partial<PlaceValueItem> | null
  if (!it || typeof it !== 'object') return false
  if (!Number.isInteger(it.grade) || !toolOffers(it.tool, it.task, it.grade as number)) return false
  if (it.mode !== 'show' && it.mode !== 'try' && it.mode !== 'alone') return false
  if (it.seed !== undefined && !(Number.isInteger(it.seed) && (it.seed as number) >= 0)) return false
  return placeValueNumbersFit(it.task as PlaceValueTask, it.numbers, it.grade as number)
}

const fresh = (seed: number, label: string) => mulberry32((Math.trunc(Number(seed)) >>> 0) ^ hashString(label))

/** A number in the band; for the chart and reading tasks Grade 2 and 3 often include a zero (705, 50). */
const pickNumber = (rand: () => number, task: PlaceValueTask, grade: number): number => {
  const band = pieceBand(grade)
  if (grade === 1) return pickInt(rand, 11, band.max)
  if (grade === 2) {
    const t = pickInt(rand, 2, 9)
    const o = task === 'trade_up' || task === 'trade_down' ? pickInt(rand, 1, 8) : rand() < 0.2 ? 0 : pickInt(rand, 1, 9)
    return t * 10 + o
  }
  const h = pickInt(rand, 1, 9)
  const zero = rand() < 0.35 && task !== 'trade_up' && task !== 'trade_down'
  const t = zero && rand() < 0.5 ? 0 : pickInt(rand, 1, 9)
  const o = zero && t !== 0 ? 0 : pickInt(rand, 1, 9)
  return h * 100 + t * 10 + o
}

/** Same grade, same seed: the same number. A different seed gives a different one (when the band allows). */
export const placeValueNumber = (task: PlaceValueTask, grade: number, seed: number): number => pickNumber(fresh(seed, `n|${task}|${grade}`), task, grade)

// ---- Look-alike pairs for comparing ------------------------------------------------------------------------

export type CompareLookAlike = { a: number; b: number }
export type CompareContrastSet = ContrastSet<CompareLookAlike>

const WHY = 'The numbers look alike, but the places are not the same. Start with the biggest place.'

/** Look-alike pairs: swapped digits, a zero in a different place, and a number just before a new ten or hundred. */
const compareSet = (seed: number, grade?: number) => {
  const rand = fresh(seed, 'compare')
  const g = Number(grade) === 1 ? 1 : Number(grade) === 2 ? 2 : 3
  if (g === 3) {
    const h = pickInt(rand, 1, 8)
    const t = pickInt(rand, 2, 6)
    const o = t + pickInt(rand, 1, 3)
    const z = pickInt(rand, 1, 9)
    return {
      why: WHY,
      items: [
        { item: { a: h * 100 + t * 10 + o, b: h * 100 + o * 10 + t }, note: 'The same digits, but the tens and the ones swap places.' },
        { item: { a: h * 100 + z, b: h * 100 + z * 10 }, note: 'A zero holds a place. Look at what is in the tens.' },
        { item: { a: h * 100 + 99, b: (h + 1) * 100 }, note: `Just one apart, but ${h * 100 + 99} has no ${h + 1} hundreds.` },
      ],
    }
  }
  if (g === 2) {
    const t = pickInt(rand, 2, 6)
    const o = t + pickInt(rand, 1, 3)
    const x = pickInt(rand, 2, 8)
    return {
      why: WHY,
      items: [
        { item: { a: t * 10 + o, b: o * 10 + t }, note: 'The same digits, but the tens and the ones swap places.' },
        { item: { a: x * 10 + 9, b: (x + 1) * 10 }, note: `Just one apart, but ${x * 10 + 9} has fewer tens.` },
        { item: { a: x * 10 + o, b: x * 10 + t }, note: 'The tens are the same, so the ones decide.' },
      ],
    }
  }
  const o = pickInt(rand, 2, 8)
  return {
    why: WHY,
    items: [
      { item: { a: 10 + o, b: 10 + o + 1 }, note: 'The tens are the same, so the ones decide.' },
      { item: { a: 9, b: 10 }, note: '9 has no tens. 10 has 1 ten.' },
      { item: { a: 19, b: 20 }, note: 'Just one apart, but 19 has fewer tens.' },
    ],
  }
}

export const PLACE_VALUE_CONTRAST: ContrastGenerators<CompareLookAlike> = { compare_numbers: compareSet }

/** A look-alike set for comparing: the same seed and grade always give the same set. */
export const placeValueLookAlikes = (seed: number, grade?: number): CompareContrastSet | null => makeContrastSet(PLACE_VALUE_CONTRAST, 'compare_numbers', seed, grade)

export const PLACE_VALUE_CONTRAST_LIST: PackContrast[] = [
  { method: 'compare_numbers', why: 'Swapped digits, a zero in a different place, and a number just before a new ten or hundred.', grades: [1, 2, 3] },
]

/** Two numbers to compare (never the same unless asked): the same seed gives the same pair. */
export const comparePair = (grade: number, seed: number): CompareLookAlike => {
  const rand = fresh(seed, `pair|${grade}`)
  const set = compareSet(seed, grade)
  if (rand() < 0.5) return pickOne(rand, set.items).item
  const band = compareBand(grade)
  const lo = grade === 3 ? 100 : band.min
  const a = pickInt(rand, lo, band.max)
  let b = pickInt(rand, lo, band.max)
  if (b === a) b = a === band.max ? a - 1 : a + 1
  return { a, b }
}

/** Build an item for a tool, task, grade and seed (the numbers fit the grade). null when the tool does not offer the task. */
export const makePlaceValueItem = (o: { tool: PlaceValueTool; task: PlaceValueTask; grade: number; seed: number; mode: OfferedMode }): PlaceValueItem | null => {
  const grade = Math.trunc(Number(o.grade))
  if (!toolOffers(o.tool, o.task, grade)) return null
  const seed = Math.trunc(Number(o.seed)) >>> 0
  const numbers: PlaceValueNumbers = o.task === 'compare' ? comparePair(grade, seed) : { a: placeValueNumber(o.task, grade, seed) }
  return { tool: o.tool, task: o.task, numbers, grade, mode: o.mode, seed }
}

// ---- What a task starts with and what it wants -------------------------------------------------------------

/** Pieces with something to trade up: n with a ten (or a hundred) broken into smaller pieces. Same value as n. */
export const untidyStart = (tool: PlaceValueTool, n: number, grade: number, seed: number): Pieces => {
  const tens = digitsOf(n).tens
  if (grade <= 1) return untidyPieces(n, Math.max(1, Math.floor(n / 10)))
  if (grade === 2) return untidyPieces(n, Math.max(1, Math.min(Math.floor(n / 10), 1 + (seed % 2))))
  if (tool === 'bundles') return untidyPieces(n, seed % 2, true)
  const m = seed % 3
  return m === 0 ? untidyPieces(n, 0, true) : m === 1 ? untidyPieces(n, Math.max(1, Math.min(tens, 1)), false) : untidyPieces(n, 1, true)
}

/**
 * The pieces a task starts with and the pieces it wants at the end. The value is always the same, only the pieces change.
 *   build: bundles start with a pile that has bundles to tie; base-ten starts empty and the child adds pieces.
 *   trade_up: start untidy, want tidy.   trade_down: start tidy, want one bigger piece broken into ten smaller ones.
 */
export const pieceSetup = (tool: PlaceValueTool, task: PlaceValueTask, n: number, grade: number, seed: number): { start: Pieces; want: Pieces } => {
  const tidy = piecesOf(n)
  if (task === 'trade_down') {
    return { start: tidy, want: grade >= 3 && seed % 2 === 0 ? untidyPieces(n, 0, true) : untidyPieces(n, 1) }
  }
  if (task === 'build' && tool === 'base_ten') return { start: { hundreds: 0, tens: 0, ones: 0 }, want: tidy }
  if (task === 'build' || task === 'trade_up') return { start: untidyStart(tool, n, grade, seed), want: tidy }
  return { start: tidy, want: tidy }
}

/** The numbers to pick from when a child reads a number: the right one and near misses (digits swapped, one ten off). In order. */
export const readChoices = (n: number, grade: number): number[] => {
  const d = digitsOf(n)
  const swapTensOnes = d.hundreds * 100 + d.ones * 10 + d.tens
  const swapHundredsTens = d.tens * 100 + d.hundreds * 10 + d.ones
  const max = pieceBand(grade).max
  const candidates = n >= 100 ? [swapTensOnes, swapHundredsTens, n + 10, n - 10, n + 100, n - 1] : [swapTensOnes, n + 10, n - 10, n + 1, n - 1]
  const out = new Set<number>([n])
  for (const c of candidates) if (out.size < 4 && c !== n && c >= 1 && c <= max) out.add(c)
  return [...out].sort((x, y) => x - y)
}
