/**
 * Place value: the numbers themselves. Digits by place, number words to 1000, expanded form, what each
 * column is worth and how a zero holds a place. Pure logic (no drawing).
 * Mirrors backend/engine/packs/maths/placeValue/numbers.js (generated: npm run gen:engine).
 *
 * Grade bands: Grade 1 to 20, Grade 2 to 100, Grade 3 to 1000.
 * The thousand: by default 1000 is 10 hundreds with a note ("10 hundreds make 1 thousand."), so the tools that have no
 * thousand piece (bundles, column board, hundred chart) keep working. The base-ten blocks, the place value chart and
 * the comparing tool pass `k = true` to get a thousands place: 1000 is 1 thousand, and numbers up to 9999 are built
 * from thousands, hundreds, tens and ones.
 */
import { numberWord } from '../storyMaker'

export type PlaceId = 'thousands' | 'hundreds' | 'tens' | 'ones'

/** Biggest place first (the three places most tools use). */
export const PLACES: PlaceId[] = ['hundreds', 'tens', 'ones']

/** Biggest place first, with the thousands place (used with `k = true`). */
export const PLACES_K: PlaceId[] = ['thousands', 'hundreds', 'tens', 'ones']

/** Do these numbers need a thousands place? (1000 and up, in the tools that have one.) */
export const needsThousands = (...ns: number[]) => ns.some((n) => Number(n) >= 1000)

export const PLACE_VALUE: Record<PlaceId, number> = { thousands: 1000, hundreds: 100, tens: 10, ones: 1 }
export const PLACE_WORD: Record<PlaceId, { one: string; many: string; label: string; letter: string }> = {
  thousands: { one: 'thousand', many: 'thousands', label: 'Thousands', letter: 'Th' },
  hundreds: { one: 'hundred', many: 'hundreds', label: 'Hundreds', letter: 'H' },
  tens: { one: 'ten', many: 'tens', label: 'Tens', letter: 'T' },
  ones: { one: 'one', many: 'ones', label: 'Ones', letter: 'O' },
}

/** The one rule every place value tool says. */
export const TEN_RULE = 'Ten ones make one ten. Ten tens make one hundred.'

/** The rule for the thousand piece. */
export const THOUSAND_RULE = 'Ten hundreds make one thousand.'

/** `thousands` is only there when the digits were asked for with `k = true`. */
export type Digits = { thousands?: number; hundreds: number; tens: number; ones: number }

/** The digit in a place (0 when the place is not there). */
export const digitAt = (d: Digits, p: PlaceId) => d[p] ?? 0

/** What 1000 is made of in the tools that have no thousand piece: 10 hundreds. */
export const THOUSAND_NOTE = '10 hundreds make 1 thousand.'

/**
 * The digit in each place. Without `k`: 0 to 999, and 1000 is 10 hundreds, 0 tens and 0 ones, with a note (THOUSAND_NOTE).
 * With `k`: 0 to 9999 with a thousands digit (1000 is 1 thousand, 0 hundreds, 0 tens and 0 ones).
 */
export const digitsOf = (n: number, k = false): Digits => {
  const v = Math.max(0, Math.trunc(Number(n)) || 0)
  if (k) return { thousands: Math.floor(v / 1000) % 10, hundreds: Math.floor(v / 100) % 10, tens: Math.floor(v / 10) % 10, ones: v % 10 }
  return { hundreds: v === 1000 ? 10 : Math.floor(v / 100) % 10, tens: Math.floor(v / 10) % 10, ones: v % 10 }
}

/** "3 hundreds", "1 ten", "0 ones". */
export const placeCount = (k: number, place: PlaceId) => `${k} ${k === 1 ? PLACE_WORD[place].one : PLACE_WORD[place].many}`

/** The places a number uses, biggest first (a 2-digit number uses tens and ones). Zero uses ones. With `k`, 1000 and up use the thousands too. */
export const placesUsed = (n: number, k = false): PlaceId[] => (k && n >= 1000 ? PLACES_K : n >= 100 ? PLACES : n >= 10 ? ['tens', 'ones'] : ['ones'])

/** The biggest place of a number. */
export const biggestPlace = (n: number, k = false): PlaceId => placesUsed(n, k)[0]

/**
 * Number words, 0 to 1000: "seven hundred and five", "fifty-two", "one thousand". Anything else stays digits.
 * With `k` (the tools that have a thousands place) the words go to 9999: "one thousand two hundred and thirty-four".
 */
export const numberToWords = (n: number, k = false): string => {
  const v = Number(n)
  if (!Number.isInteger(v) || v < 0 || v > (k ? 9999 : 1000)) return String(n)
  if (v >= 1000) {
    const head = `${numberWord(Math.floor(v / 1000))} thousand`
    const rest = v % 1000
    return rest === 0 ? head : rest < 100 ? `${head} and ${numberToWords(rest)}` : `${head} ${numberToWords(rest)}`
  }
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
export const expandedParts = (n: number, k = false): ExpandedPart[] => {
  const d = digitsOf(n, k)
  return (k && n >= 1000 ? PLACES_K : PLACES).filter((p) => digitAt(d, p) > 0).map((p) => ({ place: p, digit: digitAt(d, p), value: digitAt(d, p) * PLACE_VALUE[p] }))
}

/** "700 + 50 + 2". A number with one part (700) is just "700". */
export const expandedForm = (n: number, k = false) => {
  const parts = expandedParts(n, k)
  return parts.length ? parts.map((p) => p.value).join(' + ') : '0'
}

/** The right expanded form and two wrong ones a child might pick: the digits only (7 + 5 + 2), and the first digit one place too small or too big. */
export const expandedChoices = (n: number, k = false): string[] => {
  const parts = expandedParts(n, k)
  const right = expandedForm(n, k)
  if (parts.length === 0) return [right]
  const digitsOnly = parts.map((p) => p.digit).join(' + ')
  const slipped = parts.map((p, i) => (i === 0 ? (p.place === 'hundreds' ? p.digit * 10 : p.digit * 100) : p.value)).join(' + ')
  return [right, digitsOnly, slipped]
}

/** What a column is worth: "7 hundreds = 700". */
export const columnValueText = (digit: number, place: PlaceId) => `${placeCount(digit, place)} = ${digit * PLACE_VALUE[place]}`

/** "752 is 7 hundreds, 5 tens and 2 ones." Zeros are said too (705 is 7 hundreds, 0 tens and 5 ones). */
export const placeSentence = (n: number, k = false) => {
  const used = placesUsed(n, k)
  const d = digitsOf(n, k)
  const parts = used.map((p) => placeCount(digitAt(d, p), p))
  const body = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
  return `${n} is ${body}.${n === 1000 && !k ? ` ${THOUSAND_NOTE}` : ''}`
}

/** The places inside a number (after its first digit) that hold a zero. 705 gives ['tens']; 750 gives ['ones']. */
export const zeroPlaces = (n: number, k = false): PlaceId[] => {
  const d = digitsOf(n, k)
  return placesUsed(n, k).slice(1).filter((p) => digitAt(d, p) === 0)
}

/** Teaches the zero as a placeholder. null when the number has no zero inside it. */
export const zeroNote = (n: number, k = false): string | null => {
  const z = zeroPlaces(n, k)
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

/** Numbers the thousand piece and the thousands column can build (Grade 3, base-ten blocks and the place value chart). */
export const thousandBand = (): NumberBand => ({ min: 1000, max: 9999 })

export const inBand = (n: unknown, band: NumberBand) => Number.isInteger(n) && (n as number) >= band.min && (n as number) <= band.max
