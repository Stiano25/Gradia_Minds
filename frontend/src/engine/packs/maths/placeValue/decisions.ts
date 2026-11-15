/**
 * The decisions the place value tools teach, with a reason for every option. Pure logic.
 * Mirrors backend/engine/packs/maths/placeValue/decisions.js (generated: npm run gen:engine).
 *
 * Decision ids (also in the catalog): trade_when, trade_down_when, column_for_digit, zero_place,
 * compare_place, compare_bigger, compare_symbol.
 */
import type { DecisionPoint } from '../../../core/decision'
import type { PackDecision } from '../../../core/registry'
import { PLACE_VALUE, PLACE_WORD, columnValueText, numberToWords, placeCount, type PlaceId } from './numbers'
import { COMPARE_RULE, RELATION_OF, SYMBOL_WORDS, compareNumbers, comparePlaces, compareSteps, type CompareSymbol } from './logic'

const plainOptions = (d: DecisionPoint) => d.options.map((o) => ({ id: o.id, label: o.label }))

// ---- Trading up: do we have ten? ---------------------------------------------------------------------------

/** What is being traded up: loose sticks into a bundle, bundles into a big bundle, ones into a ten, tens into a hundred, hundreds into a thousand. */
export type TradeUnit = 'sticks' | 'bundles' | 'ones' | 'tens' | 'hundreds'

const UP: Record<TradeUnit, { prompt: string; thing: string; yes: string; made: string; rule: string }> = {
  sticks: { prompt: 'Do we have 10 loose sticks?', thing: 'loose sticks', yes: 'Yes. Tie a bundle.', made: 'a bundle', rule: 'Ten ones make one ten.' },
  bundles: { prompt: 'Do we have 10 bundles?', thing: 'bundles', yes: 'Yes. Tie a big bundle.', made: 'a big bundle of ten bundles', rule: 'Ten tens make one hundred.' },
  ones: { prompt: 'Do we have 10 ones?', thing: 'ones', yes: 'Yes. Trade them for a ten.', made: 'a ten', rule: 'Ten ones make one ten.' },
  tens: { prompt: 'Do we have 10 tens?', thing: 'tens', yes: 'Yes. Trade them for a hundred.', made: 'a hundred', rule: 'Ten tens make one hundred.' },
  hundreds: { prompt: 'Do we have 10 hundreds?', thing: 'hundreds', yes: 'Yes. Trade them for a thousand.', made: 'a thousand', rule: 'Ten hundreds make one thousand.' },
}

/**
 * Do we have ten yet? `have` is how many loose pieces of this kind there are now. Right answer: yes at 10 or more.
 * `gathered` asks about the pieces the child has gathered so far ("Do we have 10 sticks gathered?"), for a tie that was tried too early.
 */
export const tradeDecision = (have: number, unit: TradeUnit, gathered = false): DecisionPoint => {
  const gatheredThing = unit === 'sticks' ? 'sticks gathered' : `${UP[unit].thing} gathered`
  const u = gathered ? { ...UP[unit], prompt: `Do we have 10 ${gatheredThing}?`, thing: gatheredThing } : UP[unit]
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
      yes: enough ? `Yes. We have ${have} ${u.thing}. Ten make ${u.made}.` : `We only have ${have} ${u.thing}. It takes 10 to make ${u.made}.`,
      no: enough ? `We have ${have} ${u.thing}. That is 10 or more, so we can make ${u.made}.` : `Only ${have} ${u.thing}. That is not enough for ${u.made}, so they stay as they are.`,
    },
    rule: u.rule,
  }
}

// ---- Trading down: do we need to break one up? -------------------------------------------------------------

const DOWN: Record<TradeUnit, { break: string; thing: string; from: string; rule: string }> = {
  sticks: { break: 'Untie a bundle', thing: 'loose sticks', from: 'A bundle is 10 loose sticks', rule: 'One ten is the same as ten ones.' },
  bundles: { break: 'Untie the big bundle', thing: 'bundles', from: 'A big bundle is 10 bundles', rule: 'One hundred is the same as ten tens.' },
  ones: { break: 'Trade a ten for ten ones', thing: 'ones', from: 'One ten is 10 ones', rule: 'One ten is the same as ten ones.' },
  tens: { break: 'Trade a hundred for ten tens', thing: 'tens', from: 'One hundred is 10 tens', rule: 'One hundred is the same as ten tens.' },
  hundreds: { break: 'Trade a thousand for ten hundreds', thing: 'hundreds', from: 'One thousand is 10 hundreds', rule: 'One thousand is the same as ten hundreds.' },
}

/** We need `need` of something and only have `have`: break a bigger piece into ten smaller ones. */
export const tradeDownDecision = (need: number, have: number, unit: TradeUnit): DecisionPoint => {
  const d = DOWN[unit]
  return {
    id: 'trade_down_when',
    prompt: `We need ${need} ${d.thing}. We have ${have}. What do we do?`,
    options: [
      { id: 'break', label: d.break },
      { id: 'keep', label: 'Keep them as they are' },
    ],
    correct: 'break',
    reasons: {
      break: `Yes. ${d.from}. ${have} and 10 make ${have + 10}.`,
      keep: `We only have ${have} ${d.thing} and we need ${need}. ${d.from}, so break one up to get 10 more.`,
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
export const columnDecision = (digit: number, place: PlaceId, columns: PlaceId[], n: number): DecisionPoint => {
  const zero = digit === 0
  const reasons: Record<string, string> = {}
  for (const c of columns) {
    if (c === place) {
      reasons[c] = zero
        ? `Yes. There are no ${PLACE_WORD[place].many}, so we write 0 in the ${PLACE_WORD[place].many} column. The 0 holds the place.`
        : `Yes. ${columnValueText(digit, place)}, so the ${digit} goes in the ${PLACE_WORD[place].many} column.`
    } else if (zero) {
      reasons[c] = `The ${PLACE_WORD[c].many} are not empty in ${n}. The 0 goes where there are none: the ${PLACE_WORD[place].many}.`
    } else {
      reasons[c] = `In the ${PLACE_WORD[c].many} column the ${digit} would only be worth ${digit * PLACE_VALUE[c]}. We have ${placeCount(digit, place)}, which is ${digit * PLACE_VALUE[place]}.`
    }
  }
  return {
    id: zero ? 'zero_place' : 'column_for_digit',
    prompt: `Which column does the ${digit} go in?`,
    options: columnOptions(columns),
    correct: place,
    reasons,
    rule: zero ? 'A zero holds the place when a column has none.' : 'The column tells what a digit is worth.',
  }
}

// ---- Comparing ---------------------------------------------------------------------------------------------

/** Which place do we look at first? Right answer: the biggest place of the two numbers. */
export const comparePlaceDecision = (a: number, b: number, k = false): DecisionPoint => {
  const places = comparePlaces(a, b, k)
  const first = places[0]
  const reasons: Record<string, string> = {}
  for (const p of places) {
    if (p === first) reasons[p] = `Yes. The ${PLACE_WORD[p].many} are the biggest place, so they count the most. We start there.`
    else reasons[p] = `The ${PLACE_WORD[p].many} count less than the ${PLACE_WORD[first].many}. If the ${PLACE_WORD[first].many} are different, they decide. We start with the ${PLACE_WORD[first].many}.`
  }
  return {
    id: 'compare_place',
    prompt: 'Which place do we look at first?',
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
  const w = PLACE_WORD[last.place].many
  const bigger = a > b ? a : b
  const smaller = a > b ? b : a
  const why = r.deciding ? `In the ${w}, ${Math.max(last.a, last.b)} is more than ${Math.min(last.a, last.b)}.` : ''
  return {
    id: 'compare_bigger',
    prompt: 'Which number is more?',
    options: [
      { id: 'a', label: String(a) },
      { id: 'b', label: String(b) },
    ],
    correct: a > b ? 'a' : 'b',
    reasons: {
      a: a > b ? `Yes. ${why} So ${bigger} is more.` : `${why} So ${smaller} is the smaller one.`,
      b: b > a ? `Yes. ${why} So ${bigger} is more.` : `${why} So ${smaller} is the smaller one.`,
    },
    rule: 'The first place that is different decides.',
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
          ? `Yes. The numbers are the same, so ${sentence}.`
          : `Yes. The sign opens towards the bigger number: ${sentence}.`
    } else if (s === '=') reasons[s] = `${a} and ${b} are not the same number, so it cannot be =.`
    else reasons[s] = `That sign says ${sentence}, but ${a} ${SYMBOL_WORDS[r.symbol]} ${b}.`
  }
  return {
    id: 'compare_symbol',
    prompt: `Which sign goes between ${a} and ${b}?`,
    options: SIGNS.map((s) => ({ id: s, label: `${s}  ${SYMBOL_WORDS[s]}` })),
    correct: r.symbol,
    reasons,
    rule: 'The sign opens towards the bigger number.',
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
