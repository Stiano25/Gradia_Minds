/**
 * Place value: the numbers themselves. Digits by place, number words to 1000, expanded form, what each
 * column is worth and how a zero holds a place. Pure logic (no drawing).
 * Mirrors backend/engine/packs/maths/placeValue/numbers.js (generated: npm run gen:engine).
 *
 * Grade bands: Grade 1 to 20, Grade 2 to 100, Grade 3 to 1000. The tools show 1000 as 10 hundreds with a note
 * ("10 hundreds make 1 thousand."); there is no thousands column.
 */
import { numberWord } from '../storyMaker'

export type PlaceId = 'hundreds' | 'tens' | 'ones'

/** Biggest place first. */
export const PLACES: PlaceId[] = ['hundreds', 'tens', 'ones']

export const PLACE_VALUE: Record<PlaceId, number> = { hundreds: 100, tens: 10, ones: 1 }
export const PLACE_WORD: Record<PlaceId, { one: string; many: string; label: string; letter: string }> = {
  hundreds: { one: 'hundred', many: 'hundreds', label: 'Hundreds', letter: 'H' },
  tens: { one: 'ten', many: 'tens', label: 'Tens', letter: 'T' },
  ones: { one: 'one', many: 'ones', label: 'Ones', letter: 'O' },
}

/** The one rule every place value tool says. */
export const TEN_RULE = 'Ten ones make one ten. Ten tens make one hundred.'

export type Digits = { hundreds: number; tens: number; ones: number }

/** What 1000 is made of in the tools: 10 hundreds (there is no thousands column yet). */
export const THOUSAND_NOTE = '10 hundreds make 1 thousand.'

/** The digit in each place (0 to 999). 1000 is shown as 10 hundreds, 0 tens and 0 ones, with a note (THOUSAND_NOTE). */
export const digitsOf = (n: number): Digits => {
  const v = Math.max(0, Math.trunc(Number(n)) || 0)
  return { hundreds: v === 1000 ? 10 : Math.floor(v / 100) % 10, tens: Math.floor(v / 10) % 10, ones: v % 10 }
}

/** "3 hundreds", "1 ten", "0 ones". */
export const placeCount = (k: number, place: PlaceId) => `${k} ${k === 1 ? PLACE_WORD[place].one : PLACE_WORD[place].many}`

/** The places a number uses, biggest first (a 2-digit number uses tens and ones). Zero uses ones. */
export const placesUsed = (n: number): PlaceId[] => (n >= 100 ? PLACES : n >= 10 ? ['tens', 'ones'] : ['ones'])

/** The biggest place of a number. */
export const biggestPlace = (n: number): PlaceId => placesUsed(n)[0]

/** Number words, 0 to 1000: "seven hundred and five", "fifty-two", "one thousand". Anything else stays digits. */
export const numberToWords = (n: number): string => {
  const v = Number(n)
  if (!Number.isInteger(v) || v < 0 || v > 1000) return String(n)
  if (v === 1000) return 'one thousand'
  if (v >= 100) {
    const rest = v % 100
    const head = `${numberWord(Math.floor(v / 100))} hundred`
    return rest === 0 ? head : `${head} and ${numberToWords(rest)}`
  }
  const direct = numberWord(v)
  if (direct !== null) return direct
  return `${numberWord(Math.floor(v / 10) * 10)}-${numberWord(v % 10)}`
}

export type ExpandedPart = { place: PlaceId; digit: number; value: number }

/** The parts of the expanded form: only the places that have something (752 gives 700, 50, 2; 705 gives 700, 5). */
export const expandedParts = (n: number): ExpandedPart[] => {
  const d = digitsOf(n)
  return PLACES.filter((p) => d[p] > 0).map((p) => ({ place: p, digit: d[p], value: d[p] * PLACE_VALUE[p] }))
}

/** "700 + 50 + 2". A number with one part (700) is just "700". */
export const expandedForm = (n: number) => {
  const parts = expandedParts(n)
  return parts.length ? parts.map((p) => p.value).join(' + ') : '0'
}

/** The right expanded form and two wrong ones a child might pick: the digits only (7 + 5 + 2), and the first digit one place too small or too big. */
export const expandedChoices = (n: number): string[] => {
  const parts = expandedParts(n)
  const right = expandedForm(n)
  if (parts.length === 0) return [right]
  const digitsOnly = parts.map((p) => p.digit).join(' + ')
  const slipped = parts.map((p, i) => (i === 0 ? (p.place === 'hundreds' ? p.digit * 10 : p.digit * 100) : p.value)).join(' + ')
  return [right, digitsOnly, slipped]
}

/** What a column is worth: "7 hundreds = 700". */
export const columnValueText = (digit: number, place: PlaceId) => `${placeCount(digit, place)} = ${digit * PLACE_VALUE[place]}`

/** "752 is 7 hundreds, 5 tens and 2 ones." Zeros are said too (705 is 7 hundreds, 0 tens and 5 ones). */
export const placeSentence = (n: number) => {
  const used = placesUsed(n)
  const d = digitsOf(n)
  const parts = used.map((p) => placeCount(d[p], p))
  const body = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
  return `${n} is ${body}.${n === 1000 ? ` ${THOUSAND_NOTE}` : ''}`
}

/** The places inside a number (after its first digit) that hold a zero. 705 gives ['tens']; 750 gives ['ones']. */
export const zeroPlaces = (n: number): PlaceId[] => {
  const d = digitsOf(n)
  return placesUsed(n).slice(1).filter((p) => d[p] === 0)
}

/** Teaches the zero as a placeholder. null when the number has no zero inside it. */
export const zeroNote = (n: number): string | null => {
  const z = zeroPlaces(n)
  if (z.length === 0) return null
  const none = z.map((p) => `no ${PLACE_WORD[p].many}`).join(' and no ')
  return `There are ${none}, so we write 0. The 0 holds the place.`
}

/** The sentence a child hears when a digit goes into its column: "The 7 is in the hundreds. 7 hundreds = 700." */
export const digitInColumn = (digit: number, place: PlaceId) =>
  digit === 0
    ? `Nothing in the ${PLACE_WORD[place].many}, so we write 0.`
    : `The ${digit} is in the ${PLACE_WORD[place].many}. ${columnValueText(digit, place)}.${place === 'hundreds' && digit === 10 ? ` ${THOUSAND_NOTE}` : ''}`

/** Numbers a task may use, by grade. */
export type NumberBand = { min: number; max: number }

/** Build, trade, read and expanded form: Grade 1 10 to 20, Grade 2 10 to 99, Grade 3 100 to 1000 (1000 is 10 hundreds). */
export const pieceBand = (grade: number): NumberBand => {
  const g = Math.trunc(Number(grade))
  return g === 1 ? { min: 10, max: 20 } : g === 2 ? { min: 10, max: 99 } : { min: 100, max: 1000 }
}

/** Comparing reaches lower (so that 99 against 100 fits Grade 3). */
export const compareBand = (grade: number): NumberBand => {
  const g = Math.trunc(Number(grade))
  return g === 1 ? { min: 1, max: 20 } : g === 2 ? { min: 10, max: 99 } : { min: 10, max: 1000 }
}

export const inBand = (n: unknown, band: NumberBand) => Number.isInteger(n) && (n as number) >= band.min && (n as number) <= band.max
