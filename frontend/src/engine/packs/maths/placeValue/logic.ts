/**
 * Place value: pieces, trades and comparing. Pure logic (no drawing), shared by the bundles, base-ten and
 * place value chart tools. Mirrors backend/engine/packs/maths/placeValue/logic.js (generated: npm run gen:engine).
 *
 * Pieces: a number as hundreds, tens and ones (flats, rods and cubes; big bundles, bundles and loose sticks).
 * Trades never change the value: 10 ones <-> 1 ten, 10 tens <-> 1 hundred.
 * Comparing: look at the biggest place first. If it is the same, go to the next place. The first place that
 * is different decides.
 */
import { PLACES, PLACE_WORD, digitAt, digitsOf, placesUsed, type PlaceId } from './numbers'

/** Pieces of a number. `thousands` is only there for the tools that have a thousand piece (`k = true`). */
export type Pieces = { thousands?: number; hundreds: number; tens: number; ones: number }

export const piecesOf = (n: number, k = false): Pieces => digitsOf(n, k)
export const piecesValue = (p: Pieces) => (p.thousands ?? 0) * 1000 + p.hundreds * 100 + p.tens * 10 + p.ones
export const samePieces = (a: Pieces, b: Pieces) => (a.thousands ?? 0) === (b.thousands ?? 0) && a.hundreds === b.hundreds && a.tens === b.tens && a.ones === b.ones

/** Tidy: fewer than ten ones and fewer than ten tens (and, with a thousand piece, fewer than ten hundreds). */
export const isTidy = (p: Pieces) => p.ones < 10 && p.tens < 10 && (p.thousands === undefined || p.hundreds < 10)

export type TradeId = 'ones_to_ten' | 'tens_to_hundred' | 'hundreds_to_thousand' | 'ten_to_ones' | 'hundred_to_tens' | 'thousand_to_hundreds'

type TradeDef = { from: PlaceId; to: PlaceId; takes: number; gives: number; say: string }

export const TRADES: Record<TradeId, TradeDef> = {
  ones_to_ten: { from: 'ones', to: 'tens', takes: 10, gives: 1, say: 'Ten ones make one ten.' },
  tens_to_hundred: { from: 'tens', to: 'hundreds', takes: 10, gives: 1, say: 'Ten tens make one hundred.' },
  hundreds_to_thousand: { from: 'hundreds', to: 'thousands', takes: 10, gives: 1, say: 'Ten hundreds make one thousand.' },
  ten_to_ones: { from: 'tens', to: 'ones', takes: 1, gives: 10, say: 'One ten is the same as ten ones.' },
  hundred_to_tens: { from: 'hundreds', to: 'tens', takes: 1, gives: 10, say: 'One hundred is the same as ten tens.' },
  thousand_to_hundreds: { from: 'thousands', to: 'hundreds', takes: 1, gives: 10, say: 'One thousand is the same as ten hundreds.' },
}

export const canTrade = (p: Pieces, t: TradeId) => digitAt(p, TRADES[t].from) >= TRADES[t].takes

/** The pieces after a trade. The value never changes. A trade that cannot happen leaves the pieces alone. */
export const applyTrade = (p: Pieces, t: TradeId): Pieces => {
  if (!canTrade(p, t)) return p
  const d = TRADES[t]
  return { ...p, [d.from]: digitAt(p, d.from) - d.takes, [d.to]: digitAt(p, d.to) + d.gives }
}

/**
 * The next trade on the way from the pieces you have to the pieces you want (same value), or null when there
 * is nothing left to trade. Hundreds are settled first, then tens.
 */
export const nextTrade = (have: Pieces, want: Pieces): TradeId | null => {
  if (piecesValue(have) !== piecesValue(want) || samePieces(have, want)) return null
  // the thousand piece (only when a thousands place is in play): thousands are settled first
  const haveK = have.thousands ?? 0
  const wantK = want.thousands ?? 0
  if (haveK > wantK) return 'thousand_to_hundreds'
  if (haveK < wantK) {
    if (have.hundreds >= 10) return 'hundreds_to_thousand'
    if (have.tens >= 10) return 'tens_to_hundred'
    if (have.ones >= 10) return 'ones_to_ten'
  }
  if (have.hundreds > want.hundreds) return 'hundred_to_tens'
  if (have.hundreds < want.hundreds) {
    if (have.tens >= 10) return 'tens_to_hundred'
    if (have.ones >= 10) return 'ones_to_ten'
  }
  if (have.tens > want.tens) return 'ten_to_ones'
  if (have.tens < want.tens && have.ones >= 10) return 'ones_to_ten'
  return null
}

/** Every trade from the pieces you have to the pieces you want, in order (empty when they cannot be reached). */
export const tradePlan = (have: Pieces, want: Pieces): TradeId[] => {
  const out: TradeId[] = []
  let cur = have
  for (let i = 0; i < 40; i++) {
    const t = nextTrade(cur, want)
    if (!t) break
    out.push(t)
    cur = applyTrade(cur, t)
  }
  return samePieces(cur, want) ? out : []
}

/**
 * Does this trade get the pieces closer to the pieces you want? Any order of trades is fine as long as each one
 * moves toward the goal (10 ones may be traded before or after 10 tens). A trade that cannot happen, or that undoes
 * progress, is not a step forward.
 */
export const tradeProgress = (have: Pieces, want: Pieces, t: TradeId): boolean => {
  if (!canTrade(have, t) || piecesValue(have) !== piecesValue(want)) return false
  const left = (p: Pieces) => (samePieces(p, want) ? 0 : tradePlan(p, want).length || Infinity)
  return left(applyTrade(have, t)) < left(have)
}

/** The trade that undoes this one. */
export const reverseTrade = (t: TradeId): TradeId =>
  t === 'ones_to_ten'
    ? 'ten_to_ones'
    : t === 'ten_to_ones'
      ? 'ones_to_ten'
      : t === 'tens_to_hundred'
        ? 'hundred_to_tens'
        : t === 'hundred_to_tens'
          ? 'tens_to_hundred'
          : t === 'hundreds_to_thousand'
            ? 'thousand_to_hundreds'
            : 'hundreds_to_thousand'

/**
 * The pieces of n with `k` tens traded down into ones (and, when asked and there is a hundred, a hundred traded
 * down into tens first). Same value as n. Used for "trade up" starts.
 */
export const untidyPieces = (n: number, k: number, hundredToo = false): Pieces => {
  let p = piecesOf(n)
  if (hundredToo && p.hundreds > 0) p = applyTrade(p, 'hundred_to_tens')
  for (let i = 0; i < k; i++) if (canTrade(p, 'ten_to_ones')) p = applyTrade(p, 'ten_to_ones')
  return p
}

// ---- Comparing ---------------------------------------------------------------------------------------------

export type Relation = 'more' | 'less' | 'same'
export type CompareSymbol = '>' | '<' | '='

export const SYMBOL_OF: Record<Relation, CompareSymbol> = { more: '>', less: '<', same: '=' }
export const RELATION_OF: Record<CompareSymbol, Relation> = { '>': 'more', '<': 'less', '=': 'same' }
/** The words that go with each sign. */
export const SYMBOL_WORDS: Record<CompareSymbol, string> = { '>': 'is more than', '<': 'is less than', '=': 'is the same as' }

export const COMPARE_RULE = 'Start with the biggest place.'

export type CompareStep = { place: PlaceId; a: number; b: number; same: boolean }

/** The places to look at, biggest first: every place of the bigger number. */
export const comparePlaces = (a: number, b: number, k = false): PlaceId[] => placesUsed(Math.max(a, b), k)

/** The biggest place of the two numbers: where we look first. */
export const firstPlace = (a: number, b: number, k = false): PlaceId => comparePlaces(a, b, k)[0]

/** Place by place from the biggest, stopping at the first place that is different (or at the ones when all are the same). */
export const compareSteps = (a: number, b: number, k = false): CompareStep[] => {
  const da = digitsOf(a, k)
  const db = digitsOf(b, k)
  const steps: CompareStep[] = []
  for (const place of comparePlaces(a, b, k)) {
    const step = { place, a: digitAt(da, place), b: digitAt(db, place), same: digitAt(da, place) === digitAt(db, place) }
    steps.push(step)
    if (!step.same) break
  }
  return steps
}

export type CompareResult = {
  relation: Relation
  symbol: CompareSymbol
  /** The first place that is different (null when the numbers are the same). */
  deciding: PlaceId | null
  steps: CompareStep[]
}

/** What a comparison says: which is more, the sign, and the place that decides. */
export const compareNumbers = (a: number, b: number, k = false): CompareResult => {
  const steps = compareSteps(a, b, k)
  const last = steps[steps.length - 1]
  const relation: Relation = a === b ? 'same' : a > b ? 'more' : 'less'
  return { relation, symbol: SYMBOL_OF[relation], deciding: last && !last.same ? last.place : null, steps }
}

/** "345 is less than 354." */
export const compareSentence = (a: number, b: number) => `${a} ${SYMBOL_WORDS[compareNumbers(a, b).symbol]} ${b}.`

/** What is said about one place while we look at it: the digits, and what that means. */
export const compareStepSentence = (s: CompareStep, a: number, b: number) => {
  const w = PLACE_WORD[s.place].many
  if (s.same) return `${PLACE_WORD[s.place].label}: ${s.a} and ${s.b}. They are the same, so we look at the next place.`
  const bigger = s.a > s.b ? a : b
  return `${PLACE_WORD[s.place].label}: ${s.a} ${w} and ${s.b} ${w}. ${Math.max(s.a, s.b)} is more, so ${bigger} is the bigger number.`
}

/** The place after this one (null at the ones). */
export const placeAfter = (p: PlaceId): PlaceId | null => {
  const i = PLACES.indexOf(p)
  return i >= 0 && i < PLACES.length - 1 ? PLACES[i + 1] : null
}
