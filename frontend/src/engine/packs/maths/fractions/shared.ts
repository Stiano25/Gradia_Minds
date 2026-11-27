/**
 * Fractions, shared pieces: the five tools (fair shares of a whole, "is it a half?", a fraction of a group, fraction strips,
 * comparing unit fractions), the jobs each one does, which grades see which job, the numbers that fit each grade, and small
 * helpers (names, cuts). Pure logic (no drawing). The steps are the number sense steps (NsStep), so the same player plays
 * them in the three modes. Mirrors backend/engine/packs/maths/fractions/shared.js (generated: npm run gen:engine).
 *
 * Grade bands (from backend/data/grade1-3-mathematics-curriculum.json, "1.3 Fractions"):
 *   Grade 1: no fractions in the seed, so no fractions tool or job is offered.
 *   Grade 2 (seed): "identify a 1/2 as part of a whole", "identify a 1/4 as part of a whole". Halves and quarters of a whole only.
 *   Grade 3 (seed): "identify 1/2, 1/4 and 1/8 as part of a whole", "identify 1/2, 1/4 and 1/8 as part of a group".
 *     Halves, quarters and eighths of a whole and of a group.
 * Beyond the seed (a product choice, easy to switch off): strips show that 2 quarters make 1 half (and 2 eighths make 1 quarter,
 * 4 eighths make 1 half), and Grade 3 compares unit fractions of the same whole (more parts means smaller parts).
 * Only unit fractions (one part) are named: 2/4 and 3/4 as "how many parts are shaded" are not in the seed.
 */
import { fresh, gradeOf, inRange, type NsStep } from '../numberSense/shared'

export type FrTool = 'fair_shares' | 'is_it_a_half' | 'fraction_of_group' | 'fraction_strips' | 'compare_fractions'
export const FR_TOOL_IDS: FrTool[] = ['fair_shares', 'is_it_a_half', 'fraction_of_group', 'fraction_strips', 'compare_fractions']

export type FrTask =
  | 'cut_shade'
  | 'name_part'
  | 'half_or_not'
  | 'quarter_or_not'
  | 'group_half'
  | 'group_quarter'
  | 'group_eighth'
  | 'strips_quarters'
  | 'strips_eighths'
  | 'compare_unit'

export const FR_TOOL_TASKS: Record<FrTool, FrTask[]> = {
  fair_shares: ['cut_shade', 'name_part'],
  is_it_a_half: ['half_or_not', 'quarter_or_not'],
  fraction_of_group: ['group_half', 'group_quarter', 'group_eighth'],
  fraction_strips: ['strips_quarters', 'strips_eighths'],
  compare_fractions: ['compare_unit'],
}

/** The grades that see each job (Grade 1 has no fractions; groups and eighths are Grade 3). */
export const FR_TASK_GRADES: Record<FrTask, number[]> = {
  cut_shade: [2, 3],
  name_part: [2, 3],
  half_or_not: [2, 3],
  quarter_or_not: [2, 3],
  group_half: [3],
  group_quarter: [3],
  group_eighth: [3],
  strips_quarters: [2, 3],
  strips_eighths: [3],
  compare_unit: [3],
}

export const FR_TOOL_GRADES: Record<FrTool, number[]> = {
  fair_shares: [2, 3],
  is_it_a_half: [2, 3],
  fraction_of_group: [3],
  fraction_strips: [2, 3],
  compare_fractions: [3],
}

/** Every scene a fractions tool builds: its steps, and what the tool reads to draw. */
export type FrSceneBase = { tool: FrTool; task: FrTask; grade: number; level: number; seed: number; steps: NsStep[] }

/**
 * n and b depend on the tool. Fair shares: n is the number of equal parts (2, 4 or 8). Fraction of a group: n is the number of equal
 * groups (2, 4 or 8, set by the job) and b how many in each group. Compare: n and b are the two parts counts (2, 4 or 8, different).
 * The other tools take no numbers. `level` may be left out: then the scene uses everything the grade allows.
 */
export type FrSceneOptions = { task: string; grade: number; level?: number; seed: number; n?: number; b?: number }

// ---- Wholes and cuts ---------------------------------------------------------------------------------------

/** A whole is cut by weights that add up to 24, so halves, quarters and eighths are whole numbers (12, 6 and 3). */
export const FR_WHOLE = 24

export type FrWholeKind = 'chapati' | 'orange' | 'bar'
export const FR_WHOLE_KINDS: FrWholeKind[] = ['chapati', 'orange', 'bar']

/** How each whole is said: "a chapati", "the chapati", "two chapatis". */
export const FR_WHOLE_WORDS: Record<FrWholeKind, { a: string; name: string; plural: string }> = {
  chapati: { a: 'a chapati', name: 'chapati', plural: 'chapatis' },
  orange: { a: 'an orange', name: 'orange', plural: 'oranges' },
  bar: { a: 'a chocolate bar', name: 'chocolate bar', plural: 'chocolate bars' },
}

export const pickWhole = (seed: number, label: string): FrWholeKind => FR_WHOLE_KINDS[Math.floor(fresh(seed, label)() * FR_WHOLE_KINDS.length)]

/** n equal parts of a whole: [12, 12], [6, 6, 6, 6] or [3, 3, 3, 3, 3, 3, 3, 3]. */
export const equalCut = (n: number): number[] => Array.from({ length: n }, () => FR_WHOLE / n)

/** Cuts into the right number of parts that are NOT equal (weights add up to 24). */
export const UNEQUAL_CUTS: Record<number, number[][]> = {
  2: [
    [8, 16],
    [6, 18],
    [4, 20],
  ],
  4: [
    [4, 4, 8, 8],
    [3, 3, 6, 12],
    [2, 6, 8, 8],
  ],
}

/** An unequal cut into n parts (2 or 4) for this seed. The parts are turned round so the big one is not always last. */
export const unequalCut = (seed: number, n: number): number[] => {
  const list = UNEQUAL_CUTS[n] ?? UNEQUAL_CUTS[2]
  const rand = fresh(seed, `fr-unequal|${n}`)
  const pick = list[Math.floor(rand() * list.length)]
  const turn = Math.floor(rand() * pick.length)
  return [...pick.slice(turn), ...pick.slice(0, turn)]
}

export const isEqualCut = (cut: number[]) => cut.length > 0 && cut.every((w) => w === cut[0])

/** The parts with the biggest weight (an unequal cut may have two the same). */
export const biggestParts = (cut: number[]): number[] => {
  const top = Math.max(...cut)
  return cut.flatMap((w, i) => (w === top ? [i] : []))
}

// ---- Names -------------------------------------------------------------------------------------------------

const NAMES: Record<number, { one: string; plural: string; unit: string; word: string; article: string }> = {
  2: { one: 'one half', plural: 'halves', unit: 'half', word: 'two', article: 'a half' },
  4: { one: 'one quarter', plural: 'quarters', unit: 'quarter', word: 'four', article: 'a quarter' },
  8: { one: 'one eighth', plural: 'eighths', unit: 'eighth', word: 'eight', article: 'an eighth' },
}

const nameOf = (d: number) => NAMES[d] ?? NAMES[2]

/** "one half", "one quarter", "one eighth". */
export const frOne = (d: number) => nameOf(d).one
/** "halves", "quarters", "eighths". */
export const frPlural = (d: number) => nameOf(d).plural
/** "half", "quarter", "eighth". */
export const frUnit = (d: number) => nameOf(d).unit
/** "two", "four", "eight". */
export const frNumWord = (d: number) => nameOf(d).word
/** "a half", "a quarter", "an eighth". */
export const frA = (d: number) => nameOf(d).article
/** "1/2" as plain text (the drawing writes it stacked). */
export const frSym = (d: number) => `1/${d}`
export const frCap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)

/** The picture id an option can carry so the tool draws a stacked fraction: "frac:1/2". */
export const frPicture = (num: number, den: number) => `frac:${num}/${den}`

// ---- Numbers a grade may use -------------------------------------------------------------------------------

/** Equal parts a grade may cut a whole into: Grade 2 halves and quarters, Grade 3 adds eighths. */
export const frParts = (grade: number): number[] => (gradeOf(grade) >= 3 ? [2, 4, 8] : [2, 4])

/** The parts a ladder level uses (0: halves, 1: quarters, 2: eighths), kept to what the grade may use. No level: every part the grade has. */
export const frPartsAt = (grade: number, level?: number): number[] => {
  const all = frParts(grade)
  if (level === undefined || !Number.isFinite(level)) return all
  const some = all.filter((d) => d === (level <= 0 ? 2 : level === 1 ? 4 : 8))
  return some.length ? some : all
}

/** The number of equal groups each fraction-of-a-group job uses. */
export const GROUP_PARTS: Record<'group_half' | 'group_quarter' | 'group_eighth', number> = { group_half: 2, group_quarter: 4, group_eighth: 8 }

/** How many in each group for a fraction-of-a-group job (totals 4 to 20; one eighth of 8 or 16). */
export const GROUP_EACH: Record<'group_half' | 'group_quarter' | 'group_eighth', { min: number; max: number }> = {
  group_half: { min: 2, max: 10 },
  group_quarter: { min: 2, max: 5 },
  group_eighth: { min: 1, max: 2 },
}

/** Pairs of parts counts to compare (first is on the left): different, from the grade's parts; level 0 is halves and quarters, level 1 brings in eighths. */
export const comparePairs = (grade: number, level?: number): { n: number; b: number }[] => {
  const parts = frParts(grade)
  const all = parts.flatMap((n) => parts.filter((b) => b !== n).map((b) => ({ n, b })))
  if (level === undefined || !Number.isFinite(level)) return all
  const some = all.filter((p) => (level <= 0 ? p.n !== 8 && p.b !== 8 : p.n === 8 || p.b === 8))
  return some.length ? some : all
}

/** Does this ladder level fit the grade? (Eighths are Grade 3.) */
export const frLevelFits = (tool: FrTool, level: number, grade: number): boolean => {
  const g = gradeOf(grade)
  if (tool === 'fair_shares') return level <= 1 || g >= 3
  if (tool === 'fraction_strips') return level <= 0 || g >= 3
  return true
}

/** Does this tool offer this job at this grade? */
export const frOffers = (tool: unknown, task: unknown, grade: number) =>
  FR_TOOL_IDS.includes(tool as FrTool) &&
  FR_TOOL_TASKS[tool as FrTool].includes(task as FrTask) &&
  Number.isInteger(grade) &&
  FR_TASK_GRADES[task as FrTask].includes(grade)

/** Do these numbers fit the job and grade? Numbers a job does not use are not allowed. */
export const frNumbersFit = (task: FrTask, grade: number, n: unknown, b: unknown): boolean => {
  const g = gradeOf(grade)
  if (b !== undefined && n === undefined) return false
  if (n === undefined) return true
  if (task === 'cut_shade' || task === 'name_part') return b === undefined && inRange(n, { min: 2, max: 8 }) && frParts(g).includes(n as number)
  if (task === 'group_half' || task === 'group_quarter' || task === 'group_eighth') {
    if (n !== GROUP_PARTS[task]) return false
    return b === undefined || inRange(b, GROUP_EACH[task])
  }
  if (task === 'compare_unit') {
    const parts = frParts(g)
    if (!parts.includes(n as number)) return false
    return b === undefined || (parts.includes(b as number) && b !== n)
  }
  // is it a half, strips: no numbers
  return false
}

/** A number inside the list, from the seed and a label. */
export const frPickFrom = <T>(seed: number, label: string, list: readonly T[]): T => list[Math.floor(fresh(seed, label)() * list.length)]
