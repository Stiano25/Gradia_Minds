/**
 * The decisions the place value tools teach, with a reason for every option. Pure logic.
 * Mirrors backend/engine/packs/maths/placeValue/decisions.js (generated: npm run gen:engine).
 *
 * Decision ids (also in the catalog): trade_when, trade_down_when, column_for_digit, zero_place,
 * compare_place, compare_bigger, compare_symbol.
 */
import type { DecisionPoint } from '../../../core/decision'
import type { PackDecision } from '../../../core/registry'
import { PLACE_VALUE, PLACE_WORD, columnValueText, numberToWords, type PlaceId } from './numbers'
import { COMPARE_RULE, RELATION_OF, SYMBOL_WORDS, compareNumbers, comparePlaces, compareSteps, type CompareSymbol } from './logic'

const capitalOf = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const plainOptions = (d: DecisionPoint) => d.options.map((o) => ({ id: o.id, label: o.label }))

// ---- Trading up: do we have ten? ---------------------------------------------------------------------------

/** What is being traded up: loose sticks into a bundle, bundles into a big bundle, ones into a ten, tens into a hundred, hundreds into a thousand. */
export type TradeUnit = 'sticks' | 'bundles' | 'ones' | 'tens' | 'hundreds'

const UP: Record<TradeUnit, { prompt: string; thing: string; yes: string; made: string; rule: string }> = {
  sticks: { prompt: 'Do we have 10 sticks?', thing: 'loose sticks', yes: 'Yes. Tie a bundle.', made: 'a bundle', rule: 'Ten ones make one ten.' },
  bundles: { prompt: 'Do we have 10 bundles?', thing: 'bundles', yes: 'Yes. Tie a big bundle.', made: 'a big bundle', rule: 'Ten tens make one hundred.' },
  ones: { prompt: 'Do we have 10 ones?', thing: 'ones', yes: 'Yes. Trade for a ten.', made: 'a ten', rule: 'Ten ones make one ten.' },
  tens: { prompt: 'Do we have 10 tens?', thing: 'tens', yes: 'Yes. Trade for a hundred.', made: 'a hundred', rule: 'Ten tens make one hundred.' },
  hundreds: { prompt: 'Do we have 10 hundreds?', thing: 'hundreds', yes: 'Yes. Trade for a thousand.', made: 'a thousand', rule: 'Ten hundreds make one thousand.' },
}

/**
 * Do we have ten yet? `have` is how many loose pieces of this kind there are now. Right answer: yes at 10 or more.
 * `gathered` asks about the pieces the child has gathered so far ("Do we have 10 sticks gathered?"), for a tie that was tried too early.
 */
export const tradeDecision = (have: number, unit: TradeUnit, gathered = false): DecisionPoint => {
  const gatheredThing = unit === 'sticks' ? 'sticks gathered' : `${UP[unit].thing} gathered`
  const u = gathered ? { ...UP[unit], prompt: 'Do we have 10 yet?', thing: gatheredThing } : UP[unit]
  const enough = have >= 10
  return {
    id: 'trade_when',
    prompt: u.prompt,
    options: [
      { id: 'yes', label: u.yes },
      { id: 'no', label: 'No. Not yet.' },
    ],
    correct: enough ? 'yes' : 'no',
    reasons: {
      yes: enough ? `Yes. We have ${have}.` : `Only ${have} ${u.thing}.`,
      no: enough ? `We have ${have} ${u.thing}.` : `Only ${have} ${u.thing}.`,
    },
    rule: u.rule,
  }
}

// ---- Trading down: do we need to break one up? -------------------------------------------------------------

const DOWN: Record<TradeUnit, { break: string; thing: string; from: string; rule: string }> = {
  sticks: { break: 'Untie a bundle', thing: 'loose sticks', from: 'A bundle is 10 sticks', rule: 'One ten is ten ones.' },
  bundles: { break: 'Untie the big bundle', thing: 'bundles', from: 'Big bundle is 10 bundles', rule: 'One hundred is ten tens.' },
  ones: { break: 'Trade a ten for ones', thing: 'ones', from: 'One ten is 10 ones', rule: 'One ten is ten ones.' },
  tens: { break: 'Trade a hundred for tens', thing: 'tens', from: 'One hundred is 10 tens', rule: 'One hundred is ten tens.' },
  hundreds: { break: 'Trade a thousand for hundreds', thing: 'hundreds', from: 'One thousand is 10 hundreds', rule: 'One thousand is ten hundreds.' },
}

/** We need `need` of something and only have `have`: break a bigger piece into ten smaller ones. */
export const tradeDownDecision = (need: number, have: number, unit: TradeUnit): DecisionPoint => {
  const d = DOWN[unit]
  return {
    id: 'trade_down_when',
    prompt: `Need ${need}, have ${have}.`,
    options: [
      { id: 'break', label: d.break },
      { id: 'keep', label: 'Keep them as they are' },
    ],
    correct: 'break',
    reasons: {
      break: `${have} and 10 make ${have + 10}.`,
      keep: `We only have ${have}.`,
    },
    rule: d.rule,
  }
}

// ---- The chart: which column? ------------------------------------------------------------------------------

/** Columns the child may pick from, biggest first. */
export const columnOptions = (columns: PlaceId[]) => columns.map((p) => ({ id: p, label: PLACE_WORD[p].label }))

/**
 * Which column does this digit go in? `place` is where it goes, `columns` the columns on the chart, `digitOfPlace`
 * the digit in each place (so a reason can say what the digit would be worth in a wrong column).
 * A 0 has its own wording: it goes where a column has none.
 */
export const columnDecision = (digit: number, place: PlaceId, columns: PlaceId[], _n: number): DecisionPoint => {
  const zero = digit === 0
  const reasons: Record<string, string> = {}
  for (const c of columns) {
    if (c === place) {
      reasons[c] = zero ? `No ${PLACE_WORD[place].many}, so write 0.` : `${columnValueText(digit, place)}.`
    } else if (zero) {
      reasons[c] = `${capitalOf(PLACE_WORD[c].many)} are not empty.`
    } else {
      reasons[c] = `Worth only ${digit * PLACE_VALUE[c]}.`
    }
  }
  return {
    id: zero ? 'zero_place' : 'column_for_digit',
    prompt: `Which column for ${digit}?`,
    options: columnOptions(columns),
    correct: place,
    reasons,
    rule: zero ? 'Zero holds the place.' : 'The column sets the worth.',
  }
}

// ---- Comparing ---------------------------------------------------------------------------------------------

/** Which place do we look at first? Right answer: the biggest place of the two numbers. */
export const comparePlaceDecision = (a: number, b: number, k = false): DecisionPoint => {
  const places = comparePlaces(a, b, k)
  const first = places[0]
  const reasons: Record<string, string> = {}
  for (const p of places) {
    if (p === first) reasons[p] = `${capitalOf(PLACE_WORD[p].many)} count the most.`
    else reasons[p] = `${capitalOf(PLACE_WORD[p].many)} count less than ${PLACE_WORD[first].many}.`
  }
  return {
    id: 'compare_place',
    prompt: 'Which place first?',
    options: columnOptions(places),
    correct: first,
    reasons,
    rule: COMPARE_RULE,
  }
}

/** Which number is more? Asked once the deciding place is found. Only for numbers that are not the same. */
export const compareBiggerDecision = (a: number, b: number, k = false): DecisionPoint => {
  const r = compareNumbers(a, b, k)
  const steps = compareSteps(a, b, k)
  const last = steps[steps.length - 1]
  const smaller = a > b ? b : a
  const why = r.deciding ? `${Math.max(last.a, last.b)} is more than ${Math.min(last.a, last.b)}.` : ''
  return {
    id: 'compare_bigger',
    prompt: 'Which number is more?',
    options: [
      { id: 'a', label: String(a) },
      { id: 'b', label: String(b) },
    ],
    correct: a > b ? 'a' : 'b',
    reasons: {
      a: a > b ? why : `${smaller} is the smaller one.`,
      b: b > a ? why : `${smaller} is the smaller one.`,
    },
    rule: 'First different place decides.',
  }
}

/** Which sign? Right answer from the numbers. The words always go with the sign. */
export const compareSymbolDecision = (a: number, b: number, k = false): DecisionPoint => {
  const r = compareNumbers(a, b, k)
  const SIGNS: CompareSymbol[] = ['>', '<', '=']
  const reasons: Record<string, string> = {}
  for (const s of SIGNS) {
    const sentence = `${a} ${SYMBOL_WORDS[s]} ${b}`
    if (s === r.symbol) {
      reasons[s] =
        s === '='
          ? 'They are the same.'
          : `${sentence}.`
    } else if (s === '=') reasons[s] = `${a} and ${b} are different.`
    else reasons[s] = 'Look at the open side.'
  }
  return {
    id: 'compare_symbol',
    prompt: 'Which sign goes here?',
    options: SIGNS.map((s) => ({ id: s, label: `${s}  ${SYMBOL_WORDS[s]}` })),
    correct: r.symbol,
    reasons,
    rule: 'It opens to the bigger.',
  }
}

/** The relation a sign stands for (used by tools when a child taps a sign). */
export const relationOfSign = (s: CompareSymbol) => RELATION_OF[s]

/** One sentence that reads a number out: "752 is seven hundred and fifty-two." */
export const readSentence = (n: number) => `${n} is ${numberToWords(n)}.`

// ---- What the catalog lists --------------------------------------------------------------------------------

const sampleTie = tradeDecision(10, 'sticks')
const sampleDown = tradeDownDecision(14, 4, 'sticks')
const sampleColumn = columnDecision(7, 'hundreds', ['hundreds', 'tens', 'ones'], 752)
const sampleZero = columnDecision(0, 'tens', ['hundreds', 'tens', 'ones'], 705)
const samplePlace = comparePlaceDecision(345, 354)
const sampleBigger = compareBiggerDecision(345, 354)
const sampleSymbol = compareSymbolDecision(345, 354)

export const PLACE_VALUE_DECISIONS: PackDecision[] = [
  { id: 'trade_when', tool: 'bundles', methods: [], prompt: sampleTie.prompt, options: plainOptions(sampleTie), rule: sampleTie.rule, grades: [1, 2, 3] },
  { id: 'trade_down_when', tool: 'bundles', methods: [], prompt: sampleDown.prompt, options: plainOptions(sampleDown), rule: sampleDown.rule, grades: [1, 2, 3] },
  { id: 'column_for_digit', tool: 'place_value_chart', methods: [], prompt: sampleColumn.prompt, options: plainOptions(sampleColumn), rule: sampleColumn.rule, grades: [1, 2, 3] },
  { id: 'zero_place', tool: 'place_value_chart', methods: [], prompt: sampleZero.prompt, options: plainOptions(sampleZero), rule: sampleZero.rule, grades: [3] },
  { id: 'compare_place', tool: 'base_ten', methods: [], prompt: samplePlace.prompt, options: plainOptions(samplePlace), rule: samplePlace.rule, grades: [1, 2, 3] },
  { id: 'compare_bigger', tool: 'base_ten', methods: [], prompt: sampleBigger.prompt, options: plainOptions(sampleBigger), rule: sampleBigger.rule, grades: [1, 2, 3] },
  { id: 'compare_symbol', tool: 'place_value_chart', methods: [], prompt: sampleSymbol.prompt, options: plainOptions(sampleSymbol), rule: sampleSymbol.rule, grades: [1, 2, 3] },
]
