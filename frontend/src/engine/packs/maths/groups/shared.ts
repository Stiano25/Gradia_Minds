/**
 * Groups, shared pieces: the four tools (equal groups, arrays, skip counting on a line, times ten with bundles), the
 * jobs each one does, which grades see which job, the numbers that fit each grade, and small helpers. Pure logic (no
 * drawing). The steps are the number sense steps (NsStep), so the same player plays them in the three modes.
 * Mirrors backend/engine/packs/maths/groups/shared.js (generated: npm run gen:engine).
 *
 * Grade bands (from the Grade 1 to 3 maths seed):
 *   Grade 1: no multiplication. "Are the groups equal?", making equal groups, and skip counting by 2, 5 and 10 (within 20).
 *   Grade 2: repeated addition (group sizes 2 to 5, up to 5 groups), multiplying by 2, 3, 4, 5 and 10, arrays and times ten (within 100).
 *   Grade 3: single digit times 1 to 10, times ten up to 9 x 10 = 90.
 */
import { pickInt } from '../../../core/random'
import { fresh, gradeOf, inRange, type NsRange, type NsStep, type NsThing } from '../numberSense/shared'

export type GpTool = 'equal_groups' | 'arrays' | 'skip_line' | 'times_ten'
export const GP_TOOL_IDS: GpTool[] = ['equal_groups', 'arrays', 'skip_line', 'times_ten']

export type GpTask = 'groups_equal' | 'groups_make' | 'groups_count' | 'array_read' | 'array_turn' | 'skip_count' | 'skip_times' | 'ten_bundles'

export const GP_TOOL_TASKS: Record<GpTool, GpTask[]> = {
  equal_groups: ['groups_equal', 'groups_make', 'groups_count'],
  arrays: ['array_read', 'array_turn'],
  skip_line: ['skip_count', 'skip_times'],
  times_ten: ['ten_bundles'],
}

/** The grades that see each job (Grade 1 has no multiplication). */
export const GP_TASK_GRADES: Record<GpTask, number[]> = {
  groups_equal: [1, 2, 3],
  groups_make: [1, 2, 3],
  groups_count: [2, 3],
  array_read: [2, 3],
  array_turn: [2, 3],
  skip_count: [1, 2, 3],
  skip_times: [2, 3],
  ten_bundles: [2, 3],
}

/** Jobs that show the times sign. None is offered in Grade 1. */
export const GP_TIMES_TASKS: GpTask[] = ['groups_count', 'array_read', 'array_turn', 'skip_times', 'ten_bundles']

export const GP_TOOL_GRADES: Record<GpTool, number[]> = {
  equal_groups: [1, 2, 3],
  arrays: [2, 3],
  skip_line: [1, 2, 3],
  times_ten: [2, 3],
}

/** Every scene a groups tool builds: its steps, and what the tool reads to draw. */
export type GpSceneBase = { tool: GpTool; task: GpTask; grade: number; level: number; seed: number; steps: NsStep[] }

/** n is the number of groups, rows, hops or bundles; b is how many in each group or row, or the size of a hop. */
export type GpSceneOptions = { task: string; grade: number; level: number; seed: number; n?: number; b?: number }

export type GpRange = { n: NsRange; b: NsRange }

/** Groups and how many in each group, for equal groups. */
export const EQUAL_RANGE: Record<number, GpRange> = {
  1: { n: { min: 2, max: 4 }, b: { min: 2, max: 5 } },
  2: { n: { min: 2, max: 5 }, b: { min: 2, max: 5 } },
  3: { n: { min: 2, max: 6 }, b: { min: 2, max: 10 } },
}

/** Rows and how many in each row (Grade 1 has no arrays, so it uses the Grade 2 range). */
export const ARRAY_RANGE: Record<number, GpRange> = {
  1: { n: { min: 2, max: 5 }, b: { min: 2, max: 5 } },
  2: { n: { min: 2, max: 5 }, b: { min: 2, max: 5 } },
  3: { n: { min: 2, max: 9 }, b: { min: 2, max: 10 } },
}

/** Bundles of ten at a ladder level: up to 5, then as many as the grade allows (10 tens in Grade 2, 9 tens in Grade 3). */
export const tenRange = (grade: number, level: number): NsRange => {
  const g = gradeOf(grade)
  const top = g === 3 ? 9 : 10
  return { min: 2, max: level <= 0 ? 5 : top }
}

export const equalRange = (grade: number): GpRange => EQUAL_RANGE[gradeOf(grade)]
export const arrayRange = (grade: number): GpRange => ARRAY_RANGE[gradeOf(grade)]

/** Skip counting steps a grade may use (Grade 1: 2, 5 and 10). */
export const skipSteps = (_task: GpTask, grade: number): number[] => {
  const g = gradeOf(grade)
  if (g === 1) return [2, 5, 10]
  if (g === 3) return [2, 3, 4, 5, 6, 7, 8, 9, 10]
  return [2, 3, 4, 5, 10]
}

/** How many hops a step allows: Grade 1 stays within 20; counting goes to 10 hops within 100; times jobs use up to 5 groups (9 in Grade 3). */
export const skipMaxHops = (task: GpTask, grade: number, step: number): number => {
  const g = gradeOf(grade)
  if (task === 'skip_times') return g === 3 ? 9 : 5
  return Math.max(2, Math.min(10, Math.floor((g === 1 ? 20 : 100) / step)))
}

/** The steps a ladder level uses (level 0: by 2; 1: by 5 and 10; 2: by 3 and 4; 3: by 6 to 10), kept to what the grade may use. */
export const skipStepsAt = (task: GpTask, grade: number, level: number): number[] => {
  const all = skipSteps(task, grade)
  const wanted = level <= 0 ? [2] : level === 1 ? [5, 10] : level === 2 ? [3, 4] : [6, 7, 8, 9, 10]
  const some = all.filter((s) => wanted.includes(s))
  return some.length ? some : all
}

export const skipFits = (task: GpTask, grade: number, n: number, b: number) =>
  skipSteps(task, grade).includes(b) && inRange(n, { min: 2, max: skipMaxHops(task, grade, b) })

/** Does this tool offer this job at this grade? */
export const gpOffers = (tool: unknown, task: unknown, grade: number) =>
  GP_TOOL_IDS.includes(tool as GpTool) &&
  GP_TOOL_TASKS[tool as GpTool].includes(task as GpTask) &&
  Number.isInteger(grade) &&
  GP_TASK_GRADES[task as GpTask].includes(grade)

/** Do these numbers fit the job and grade? Numbers a job does not use are not allowed. */
export const gpNumbersFit = (task: GpTask, grade: number, n: unknown, b: unknown): boolean => {
  const g = gradeOf(grade)
  if (b !== undefined && n === undefined) return false
  if (n === undefined) return true
  if (task === 'ten_bundles') return b === undefined && inRange(n, tenRange(g, 1))
  if (task === 'skip_count' || task === 'skip_times') {
    if (b === undefined) return skipSteps(task, g).some((s) => inRange(n, { min: 2, max: skipMaxHops(task, g, s) }))
    return Number.isInteger(n) && Number.isInteger(b) && skipFits(task, g, n as number, b as number)
  }
  const r = task === 'array_read' || task === 'array_turn' ? arrayRange(g) : equalRange(g)
  if (!inRange(n, r.n)) return false
  if (b === undefined) return true
  if (!inRange(b, r.b)) return false
  return task === 'array_turn' ? n !== b : true
}

/** A number inside the range, from the seed and a label. */
export const gpPick = (seed: number, label: string, r: NsRange) => pickInt(fresh(seed, label), r.min, r.max)

/** The thing and how it is said: "3 mangoes". */
export const countWords = (k: number, thing: NsThing) => `${k} ${k === 1 ? thing.one : thing.many}`

/** "4 + 4 + 4". */
export const repeatedSum = (n: number, b: number) => Array.from({ length: n }, () => b).join(' + ')

/** "4, 8, 12": the skip counts up to hop n. */
export const skipCounts = (n: number, b: number) => Array.from({ length: n }, (_, i) => (i + 1) * b).join(', ')

/** "4 = 4 ≠ 3": how a list of group sizes compares, pair by pair. */
export const relationText = (list: number[]) => list.reduce((out, v, i) => (i === 0 ? String(v) : `${out} ${v === list[i - 1] ? '=' : '≠'} ${v}`), '')
