/**
 * Look-alike sets for the maths number-line methods: items that look nearly the same but need different
 * decisions (750 + 42, 768 + 42, 750 + 40). Same method, grade and seed always give the same set.
 * Mirrors backend/engine/packs/maths/contrast.js (generated: npm run gen:engine).
 *
 * Add (tens, then ones), Grade 3:   750 + 42 (stays in the hundred)  768 + 42 (crosses a hundred)  750 + 40 (tens only)
 * Add (tens, then ones), Grade 2:   the same idea with crossing a ten instead of a hundred.
 * Take away (tens, then ones):      the same, going back.
 * Count up to the missing number (Grade 3): 751 to 793, 768 to 810 and 768 to 800 (lands on a hundred).
 */
import { makeContrastSet, type ContrastGenerators, type ContrastSet } from '../../core/contrast'
import { hashString, mulberry32, pickInt } from '../../core/random'
import type { PackContrast } from '../../core/registry'

export type MathsLookAlike = { a: number; b: number; count?: number }
export type MathsContrastSet = ContrastSet<MathsLookAlike>

const fresh = (seed: number, label: string) => mulberry32((Math.trunc(Number(seed)) >>> 0) ^ hashString(label))

/** Add: the second number is the same in the first two; the third has tens only. */
const addSet = (seed: number, grade?: number) => {
  const rand = fresh(seed, 'add')
  const g = Number(grade) === 2 ? 2 : 3
  const onesB = pickInt(rand, 2, 6)
  const tensB = pickInt(rand, 3, 4)
  const b = tensB * 10 + onesB
  if (g === 3) {
    const h = pickInt(rand, 1, 8) * 100
    const t = 5 // first number's tens: stays in the hundred
    const a1 = h + t * 10 // e.g. 750
    const a2 = h + 70 + pickInt(rand, 5, 9) // e.g. 778: the tens hops pass the next hundred
    return {
      why: 'The numbers look alike, but the hops are not the same. Look before you choose the line.',
      items: [
        { item: { a: a1, b }, note: 'Tens first, then ones. The hops stay inside this hundred.' },
        { item: { a: a2, b }, note: `Same second number, but the hops cross ${h + 100}, a new hundred.` },
        { item: { a: a1, b: tensB * 10 }, note: 'Only tens this time, so only tens hops.' },
      ],
    }
  }
  const tens = pickInt(rand, 1, 2) * 10
  const a1 = tens + pickInt(rand, 1, 9 - onesB) // the ones plus onesB stay in the ten
  const a2 = tens + 10 + pickInt(rand, 10 - onesB, 9) // the ones plus onesB pass the next ten
  return {
    why: 'The numbers look alike, but the hops are not the same. Look before you choose the line.',
    items: [
      { item: { a: a1, b }, note: 'Tens first, then ones. The ones stay inside this ten.' },
      { item: { a: a2, b }, note: 'Same second number, but the ones hops cross a new ten.' },
      { item: { a: a1, b: tensB * 10 }, note: 'Only tens this time, so only tens hops.' },
    ],
  }
}

/** Take away: the same idea going back (crossing down through a hundred, or a ten in Grade 2). */
const subSet = (seed: number, grade?: number) => {
  const rand = fresh(seed, 'sub')
  const g = Number(grade) === 2 ? 2 : 3
  const onesB = pickInt(rand, 2, 6)
  const tensB = pickInt(rand, 3, 4)
  const b = tensB * 10 + onesB
  if (g === 3) {
    const h = pickInt(rand, 2, 9) * 100
    const a1 = h + 90 // e.g. 790: back 42 stays above the hundred
    const a2 = h + 10 * pickInt(rand, 2, 3) + pickInt(rand, 0, onesB - 1) // e.g. 721: back 42 goes below the hundred
    return {
      why: 'The numbers look alike, but the hops are not the same. Look before you choose the line.',
      items: [
        { item: { a: a1, b }, note: 'Tens back first, then ones. The hops stay inside this hundred.' },
        { item: { a: a2, b }, note: `Same second number, but the hops go back past ${h}, down into the hundred below.` },
        { item: { a: a1, b: tensB * 10 }, note: 'Only tens this time, so only tens hops.' },
      ],
    }
  }
  const tens = pickInt(rand, 5, 9) * 10
  const a1 = tens + pickInt(rand, onesB, 9)
  const a2 = tens + pickInt(rand, 0, onesB - 1)
  return {
    why: 'The numbers look alike, but the hops are not the same. Look before you choose the line.',
    items: [
      { item: { a: a1, b }, note: 'Tens back first, then ones. The ones stay inside this ten.' },
      { item: { a: a2, b }, note: 'Same second number, but the ones hops go back past a ten.' },
      { item: { a: a1, b: tensB * 10 }, note: 'Only tens this time, so only tens hops.' },
    ],
  }
}

/** Count up to find the missing number (Grade 3 only: a + ? = total). */
const countUpSet = (seed: number, grade?: number) => {
  if (Number(grade) !== 3) return null
  const rand = fresh(seed, 'up')
  const h = pickInt(rand, 1, 8) * 100
  return {
    why: 'Look at where the total sits before you choose the hops.',
    items: [
      { item: { a: h + 51, b: h + 93 }, note: 'The hops stay inside this hundred.' },
      { item: { a: h + 68, b: h + 110 }, note: `The hops pass ${h + 100}, a new hundred.` },
      { item: { a: h + 68, b: h + 100 }, note: `The total is exactly ${h + 100}, a hundred.` },
    ],
  }
}

export const MATHS_CONTRAST: ContrastGenerators<MathsLookAlike> = {
  add_tens_ones: addSet,
  sub_tens_ones: subSet,
  count_up_missing: countUpSet,
}

/** A look-alike set for a maths method, or null when there is none for it (and that grade). */
export const mathsLookAlikes = (method: string, seed: number, grade?: number): MathsContrastSet | null => makeContrastSet(MATHS_CONTRAST, method, seed, grade)

export const MATHS_CONTRAST_LIST: PackContrast[] = [
  { method: 'add_tens_ones', why: 'Same second number; one crosses a ten or hundred, one is tens only.', grades: [2, 3] },
  { method: 'sub_tens_ones', why: 'Same second number; one goes back past a ten or hundred, one is tens only.', grades: [2, 3] },
  { method: 'count_up_missing', why: 'Totals that stay inside a hundred, pass it, or land exactly on it.', grades: [3] },
]
