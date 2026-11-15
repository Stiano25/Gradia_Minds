/**
 * Place value items: the five tools (bundles of sticks, base-ten blocks, place value chart, hundred chart, column
 * board), what each can be asked to do, the numbers that fit each grade, tool ladders, look-alike pairs, and the
 * check a planner request must pass. Pure logic. Mirrors backend/engine/packs/maths/placeValue/items.js
 * (generated: npm run gen:engine).
 *
 * An item the planner may request: { tool, task, numbers: { a, b? }, grade, mode, seed? }.
 *   a is the number to build, read, trade, write in expanded form, find or start from; for the tasks that take two
 *   numbers (compare, chart_add, chart_subtract, column_add, column_subtract) a and b are the two numbers.
 * Grade bands: Grade 1 10 to 20, Grade 2 10 to 99, Grade 3 100 to 1000 (comparing starts lower; the hundred chart
 * starts at 1; the column board is for Grades 2 and 3, and Grade 1 adds without regrouping).
 */
import { hashString, mulberry32, pickInt, pickOne } from '../../../core/random'
import { makeContrastSet, type ContrastGenerators, type ContrastSet } from '../../../core/contrast'
import type { OfferedMode } from '../../../core/modes'
import type { PackContrast, PackTool } from '../../../core/registry'
import type { ToolLadder } from '../../../core/toolLadder'
import { compareBand, digitsOf, inBand, pieceBand, thousandBand, type NumberBand } from './numbers'
import { applyTrade, piecesOf, untidyPieces, type Pieces } from './logic'
import { chartBand, chartMoveStages, chartNumber, chartPair, chartSumFits } from './chart'
import { COLUMN_CONTRAST_LIST, columnFits, columnLookAlikes, columnPair, columnPlan, type ColumnOp } from './column'

export type PlaceValueTool = 'bundles' | 'base_ten' | 'place_value_chart' | 'hundred_chart' | 'column_board'
export type PlaceValueTask =
  | 'build'
  | 'trade_up'
  | 'trade_down'
  | 'read'
  | 'compare'
  | 'expanded'
  | 'find'
  | 'move'
  | 'missing'
  | 'chart_add'
  | 'chart_subtract'
  | 'column_add'
  | 'column_subtract'

export const PLACE_VALUE_TOOL_IDS: PlaceValueTool[] = ['bundles', 'base_ten', 'place_value_chart', 'hundred_chart', 'column_board']

/** The grades each tool is for (the column board starts in Grade 1 with adding that needs no carrying). */
export const TOOL_GRADES: Record<PlaceValueTool, number[]> = {
  bundles: [1, 2, 3],
  base_ten: [1, 2, 3],
  place_value_chart: [1, 2, 3],
  hundred_chart: [1, 2, 3],
  column_board: [1, 2, 3],
}

/** Tasks that are for fewer grades than their tool (Grade 1 only adds in columns). */
export const TASK_GRADES: Partial<Record<PlaceValueTask, number[]>> = { column_subtract: [2, 3] }


/**
 * The thousand piece and the thousands column: base-ten blocks and the place value chart, Grade 3. They build 1000 and up to
 * 9999 for these tasks (comparing stops at 1000). Other tools show 1000 as 10 hundreds and do not build bigger numbers.
 */
export const THOUSAND_TOOLS: PlaceValueTool[] = ['base_ten', 'place_value_chart']
export const THOUSAND_TASKS: PlaceValueTask[] = ['build', 'trade_up', 'trade_down', 'read', 'expanded']

/** Tasks that take two numbers (a and b). */
export const TWO_NUMBER_TASKS: PlaceValueTask[] = ['compare', 'chart_add', 'chart_subtract', 'column_add', 'column_subtract']
export const isTwoNumberTask = (task: unknown) => TWO_NUMBER_TASKS.includes(task as PlaceValueTask)

/** What each tool can be asked to do (the first task is the safe fallback). */
export const TOOL_TASKS: Record<PlaceValueTool, PlaceValueTask[]> = {
  bundles: ['build', 'trade_up', 'trade_down', 'read'],
  base_ten: ['build', 'trade_up', 'trade_down', 'read', 'compare'],
  place_value_chart: ['build', 'read', 'expanded', 'compare'],
  hundred_chart: ['find', 'move', 'missing', 'chart_add', 'chart_subtract'],
  column_board: ['column_add', 'column_subtract'],
}

export const TASK_LABELS: Record<PlaceValueTask, { label: string; short: string }> = {
  build: { label: 'Build a number', short: 'A number is shown; the child builds it' },
  trade_up: { label: 'Trade up', short: 'Ten of a small piece make one bigger piece' },
  trade_down: { label: 'Trade down', short: 'One bigger piece becomes ten smaller ones' },
  read: { label: 'Read the number', short: 'Pieces or digits are shown; the child says the number' },
  compare: { label: 'Compare two numbers', short: 'Biggest place first; more than, less than, the same as' },
  expanded: { label: 'Expanded form', short: '752 is 700 + 50 + 2' },
  find: { label: 'Find a number', short: 'A number is named; the child finds it on the chart' },
  move: { label: 'Move on the chart', short: '+10 goes down, -10 up, +1 right, -1 left' },
  missing: { label: 'Missing numbers', short: 'Blank cells are filled in by the pattern' },
  chart_add: { label: 'Add by moving', short: 'Add a 2-digit number: move the tens, then the ones' },
  chart_subtract: { label: 'Take away by moving', short: 'Take away a 2-digit number: move the tens, then the ones' },
  column_add: { label: 'Add in columns', short: 'Ones first; 10 or more? Tie a bundle and carry it' },
  column_subtract: { label: 'Take away in columns', short: 'Ones first; not enough? Untie a ten' },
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

export const HUNDRED_CHART_LADDER: ToolLadder = [
  { level: 0, id: 'find_and_move', label: 'Find a number', short: 'The way is shown: down is ten more, right is one more', status: 'live' },
  { level: 1, id: 'move_the_way', label: 'Move +1, +10, -1, -10', short: 'The child decides which way to move', status: 'live' },
  { level: 2, id: 'missing_numbers', label: 'Missing numbers', short: 'Blank cells are filled in by the pattern', status: 'live' },
  { level: 3, id: 'add_by_moving', label: 'Add and take away by moving', short: 'A 2-digit number: move the tens, then the ones (the same hops as the number line)', status: 'live' },
]

export const COLUMN_LADDER: ToolLadder = [
  { level: 0, id: 'no_regrouping', label: 'No carrying or untying', short: 'Every column is easy: the sum is worked in columns with bundles', status: 'live' },
  { level: 1, id: 'one_regroup', label: 'Carry or untie once', short: 'One column needs a bundle carried or a ten untied', status: 'live' },
  { level: 2, id: 'chains_and_zeros', label: 'Carry twice, zero in the middle', short: 'More than one carry, or untying across a zero (304 - 128)', status: 'live' },
]

export const PLACE_VALUE_LADDERS: Record<PlaceValueTool, ToolLadder> = {
  bundles: BUNDLES_LADDER,
  base_ten: BASE_TEN_LADDER,
  place_value_chart: CHART_LADDER,
  hundred_chart: HUNDRED_CHART_LADDER,
  column_board: COLUMN_LADDER,
}

/** The task a tool plays at a ladder level when none is asked for. */
export const taskForLevel = (tool: PlaceValueTool, level: number): PlaceValueTask => {
  if (tool === 'bundles') return level >= 2 ? 'trade_down' : 'build'
  if (tool === 'base_ten') return level >= 2 ? 'read' : level === 1 ? 'trade_up' : 'build'
  if (tool === 'hundred_chart') return level >= 3 ? 'chart_add' : level === 2 ? 'missing' : level === 1 ? 'move' : 'find'
  if (tool === 'column_board') return 'column_add'
  return level >= 2 ? 'expanded' : 'build'
}

const toolEntry = (id: PlaceValueTool, label: string, ladder: ToolLadder): PackTool => ({
  id,
  label,
  grades: TOOL_GRADES[id],
  ladder,
  tasks: TOOL_TASKS[id].map((task) => ({ id: task, ...TASK_LABELS[task], grades: TASK_GRADES[task] ?? TOOL_GRADES[id] })),
})

export const PLACE_VALUE_TOOLS: PackTool[] = [
  toolEntry('bundles', 'Bundles of sticks', BUNDLES_LADDER),
  toolEntry('base_ten', 'Base-ten blocks', BASE_TEN_LADDER),
  toolEntry('place_value_chart', 'Place value chart', CHART_LADDER),
  toolEntry('hundred_chart', 'Hundred chart', HUNDRED_CHART_LADDER),
  toolEntry('column_board', 'Column board', COLUMN_LADDER),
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
  TOOL_GRADES[tool as PlaceValueTool].includes(grade) &&
  (TASK_GRADES[task as PlaceValueTask] ?? [grade]).includes(grade)

/** Do these numbers fit the task and grade? */
export const placeValueNumbersFit = (task: PlaceValueTask, n: Partial<PlaceValueNumbers> | null | undefined, grade: number, tool?: PlaceValueTool) => {
  if (task === 'find' || task === 'missing') return !!n && inBand(n.a, chartBand(grade))
  if (task === 'move') return !!n && chartMoveStages(n.a as number, grade, 0) !== null
  if (task === 'chart_add' || task === 'chart_subtract') return !!n && chartSumFits(task === 'chart_add' ? 'add' : 'subtract', n.a, n.b, grade)
  if (task === 'column_add' || task === 'column_subtract') return !!n && columnFits(task === 'column_add' ? 'add' : 'subtract', n.a, n.b, grade)
  // above 1000 only a thousand piece can build the number (Grade 3, base-ten blocks and the place value chart)
  if (n && inBand(n.a, thousandBand()) && (n.a as number) > 1000) return grade === 3 && !!tool && THOUSAND_TOOLS.includes(tool) && THOUSAND_TASKS.includes(task)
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
  return placeValueNumbersFit(it.task as PlaceValueTask, it.numbers, it.grade as number, it.tool as PlaceValueTool)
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

/** Same grade, same seed: the same number. A different seed gives a different one (when the band allows). Grade 3 sometimes gives 1000 (10 hundreds). */
export const placeValueNumber = (task: PlaceValueTask, grade: number, seed: number): number => {
  if (task === 'find' || task === 'missing') return chartNumber(grade, seed)
  if (task === 'move') {
    for (let k = 0; k < 40; k++) {
      const n = chartNumber(grade, seed + k)
      if (chartMoveStages(n, grade, seed) !== null) return n
    }
    return grade === 1 ? 7 : grade === 2 ? 45 : 345
  }
  if (grade === 3 && task !== 'trade_up' && task !== 'trade_down' && task !== 'compare' && Math.trunc(Number(seed)) % 23 === 0) return 1000
  return pickNumber(fresh(seed, `n|${task}|${grade}`), task, grade)
}

/**
 * A number for a thousand piece or a thousands column: 1000 up to 4999, often with a zero in it (2050, 3005, 1400).
 * Trade tasks have no zero. The same task and seed always give the same number.
 */
export const placeValueNumberK = (task: PlaceValueTask, seed: number): number => {
  const rand = fresh(seed, `nk|${task}`)
  const th = pickInt(rand, 1, 4)
  const trade = task === 'trade_up' || task === 'trade_down'
  if (!trade && rand() < 0.1) return th * 1000
  const z = !trade && rand() < 0.4 ? pickInt(rand, 0, 2) : -1
  const h = z === 0 ? 0 : pickInt(rand, 1, 9)
  const t = z === 1 ? 0 : pickInt(rand, 1, 9)
  const o = z === 2 ? 0 : pickInt(rand, 1, 9)
  return th * 1000 + h * 100 + t * 10 + o
}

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
export const placeValueLookAlikes = (seed: number, grade?: number, task: PlaceValueTask = 'compare'): CompareContrastSet | null =>
  task === 'column_add' || task === 'column_subtract'
    ? columnLookAlikes(task === 'column_add' ? 'add' : 'subtract', seed, grade)
    : makeContrastSet(PLACE_VALUE_CONTRAST, 'compare_numbers', seed, grade)

export const PLACE_VALUE_CONTRAST_LIST: PackContrast[] = [
  { method: 'compare_numbers', why: 'Swapped digits, a zero in a different place, and a number just before a new ten or hundred.', grades: [1, 2, 3] },
  ...COLUMN_CONTRAST_LIST,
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

/** How many times a column sum regroups: carries (add) or untied pieces (subtract). */
export const columnRegroups = (op: ColumnOp, a: number, b: number) => {
  const steps = columnPlan(op, a, b).steps
  return op === 'add' ? steps.filter((s) => s.kind === 'carry' && s.yes).length : steps.filter((s) => s.kind === 'untie').length
}

/** A column sum at a ladder level: 0 no regrouping, 1 one regroup, 2 more than one (or a zero in the middle). */
export const columnPairAtLevel = (op: ColumnOp, grade: number, seed: number, level: number) => {
  for (let k = 0; k < 120; k++) {
    const p = columnPair(op, grade, seed + k * 7)
    const r = columnRegroups(op, p.a, p.b)
    if (level <= 0 ? r === 0 : level === 1 ? r === 1 : r >= 2) return p
  }
  return columnPair(op, grade, seed)
}

/** The numbers for a task: a only, or a and b for the tasks that take two. */
export const placeValueNumbers = (task: PlaceValueTask, grade: number, seed: number): PlaceValueNumbers => {
  if (task === 'compare') return comparePair(grade, seed)
  if (task === 'chart_add' || task === 'chart_subtract') return chartPair(task === 'chart_add' ? 'add' : 'subtract', grade, seed)
  if (task === 'column_add' || task === 'column_subtract') return columnPair(task === 'column_add' ? 'add' : 'subtract', grade, seed)
  return { a: placeValueNumber(task, grade, seed) }
}

/** Build an item for a tool, task, grade and seed (the numbers fit the grade). null when the tool does not offer the task. */
export const makePlaceValueItem = (o: { tool: PlaceValueTool; task: PlaceValueTask; grade: number; seed: number; mode: OfferedMode }): PlaceValueItem | null => {
  const grade = Math.trunc(Number(o.grade))
  if (!toolOffers(o.tool, o.task, grade)) return null
  const seed = Math.trunc(Number(o.seed)) >>> 0
  const numbers: PlaceValueNumbers = placeValueNumbers(o.task, grade, seed)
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
  if (tool === 'base_ten' && n >= 1000) return pieceSetupK(task, n, seed)
  const tidy = piecesOf(n)
  if (task === 'trade_down') {
    return { start: tidy, want: grade >= 3 && seed % 2 === 0 ? untidyPieces(n, 0, true) : untidyPieces(n, 1) }
  }
  if (task === 'build' && tool === 'base_ten') return { start: { hundreds: 0, tens: 0, ones: 0 }, want: tidy }
  if (task === 'build' || task === 'trade_up') return { start: untidyStart(tool, n, grade, seed), want: tidy }
  return { start: tidy, want: tidy }
}

/**
 * Base-ten blocks with a thousand piece (1000 and up). build: start empty. trade_up: one thousand is broken into ten hundreds
 * (and sometimes a ten into ten ones), trade back to the fewest pieces. trade_down: break the thousand into ten hundreds.
 */
export const pieceSetupK = (task: PlaceValueTask, n: number, seed: number): { start: Pieces; want: Pieces } => {
  const tidy = piecesOf(n, true)
  if (task === 'trade_down') return { start: tidy, want: applyTrade(tidy, 'thousand_to_hundreds') }
  if (task === 'build') return { start: { hundreds: 0, tens: 0, ones: 0 }, want: tidy }
  if (task === 'trade_up') {
    let start = applyTrade(tidy, 'thousand_to_hundreds')
    if (seed % 2 === 1 && start.tens >= 1) start = applyTrade(start, 'ten_to_ones')
    return { start, want: tidy }
  }
  return { start: tidy, want: tidy }
}

/** The numbers to pick from when a child reads a number: the right one and near misses (digits swapped, one ten off). In order. */
export const readChoices = (n: number, grade: number): number[] => {
  if (n > 1000) {
    const d = digitsOf(n, true)
    const swap = (d.thousands ?? 0) * 1000 + d.tens * 100 + d.hundreds * 10 + d.ones
    const candidates = [...(n % 1000 === 0 ? [n / 10] : [swap]), n + 100, n - 100, n + 10, n - 10]
    const out = new Set<number>([n])
    for (const c of candidates) if (out.size < 4 && c !== n && c >= 1) out.add(c)
    return [...out].sort((x, y) => x - y)
  }
  const d = digitsOf(n)
  const swapTensOnes = d.hundreds * 100 + d.ones * 10 + d.tens
  const swapHundredsTens = d.tens * 100 + d.hundreds * 10 + d.ones
  const max = pieceBand(grade).max
  const candidates = n >= 100 ? [swapTensOnes, swapHundredsTens, n + 10, n - 10, n + 100, n - 1] : [swapTensOnes, n + 10, n - 10, n + 1, n - 1]
  const out = new Set<number>([n])
  for (const c of candidates) if (out.size < 4 && c !== n && c >= 1 && c <= max) out.add(c)
  return [...out].sort((x, y) => x - y)
}
