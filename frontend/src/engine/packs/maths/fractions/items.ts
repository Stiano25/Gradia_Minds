/**
 * Fractions items: the five tools (fair shares of a whole, "is it a half?", a fraction of a group, fraction strips, comparing unit
 * fractions), what each can be asked to do, tool ladders, the numbers that fit each grade, look-alike sets, and the check a planner
 * request must pass. Pure logic. Mirrors backend/engine/packs/maths/fractions/items.js (generated: npm run gen:engine).
 *
 * An item the planner may request: { tool, task, grade, mode, seed?, level?, n?, b? }.
 *   Fair shares: n is the number of equal parts (2, 4 or 8). Fraction of a group: n is the number of equal groups (set by the job) and
 *   b how many in each. Compare: n and b are the two parts counts. The other tools take no numbers.
 *   Leave them out and the engine chooses numbers that fit the grade. Grade 1 has no fractions in the seed, so it gets no item.
 *   Grade 2: halves and quarters of a whole. Grade 3: halves, quarters and eighths of a whole and of a group, and comparing.
 */
import { makeContrastSet, type ContrastGenerators, type ContrastSet } from '../../../core/contrast'
import type { OfferedMode } from '../../../core/modes'
import type { PackContrast, PackDecision, PackPattern, PackTool } from '../../../core/registry'
import type { ToolLadder } from '../../../core/toolLadder'
import { FR_TASK_GRADES, FR_TOOL_GRADES, FR_TOOL_IDS, FR_TOOL_TASKS, frLevelFits, frNumbersFit, frOffers, type FrSceneBase, type FrSceneOptions, type FrTask, type FrTool } from './shared'
import { FAIR_TASKS, fairScene } from './fairShares'
import { HALF_TASKS, halfScene } from './isItAHalf'
import { GROUP_FRAC_TASKS, groupFracScene } from './fractionOfGroup'
import { STRIPS_TASKS, stripsScene } from './strips'
import { COMPARE_TASKS, compareScene } from './compare'

export { FR_TOOL_IDS, FR_TOOL_TASKS, FR_TOOL_GRADES, FR_TASK_GRADES }
export type { FrTool, FrTask }

export const FR_TOOL_LABELS: Record<FrTool, string> = {
  fair_shares: 'Fair shares of a whole',
  is_it_a_half: 'Is it a half?',
  fraction_of_group: 'A fraction of a group',
  fraction_strips: 'Fraction strips',
  compare_fractions: 'Comparing fractions',
}

export const FR_TASK_LABELS: Record<FrTask, { label: string; short: string }> = {
  cut_shade: { label: 'Cut and shade', short: 'A chapati, orange or bar is cut into equal parts; touch one part to shade it and name it (1/2, 1/4, 1/8)' },
  name_part: { label: 'Name the part', short: 'A cut whole has one part shaded: say how many equal parts, its name and how it is written' },
  half_or_not: { label: 'Is it a half?', short: 'Two cuts side by side: which has equal parts? The other is not a half, because the parts are not the same size' },
  quarter_or_not: { label: 'Is it a quarter?', short: 'Two cuts into four parts: which has equal parts? The other is not a quarter' },
  group_half: { label: 'Half of a group', short: 'Half of 8 mangoes: share them into 2 equal groups; one group is the answer (Grade 3)' },
  group_quarter: { label: 'A quarter of a group', short: 'A quarter of 12 sweets: share them into 4 equal groups (Grade 3)' },
  group_eighth: { label: 'An eighth of a group', short: 'One eighth of 16: share them into 8 equal groups (Grade 3)' },
  strips_quarters: { label: 'Halves and quarters', short: 'Strips lined up: 2 quarters are as long as 1 half' },
  strips_eighths: { label: 'Eighths too', short: 'Strips lined up: 2 eighths = 1 quarter and 4 eighths = 1 half (Grade 3)' },
  compare_unit: { label: 'Which is more?', short: '1/2 and 1/4 of the same whole: more parts means smaller parts (Grade 3)' },
}

// ---- Tool ladders ------------------------------------------------------------------------------------------

export const FAIR_LADDER: ToolLadder = [
  { level: 0, id: 'halves', label: 'Halves', short: 'Cut a whole into 2 equal parts: one half, 1/2', status: 'live' },
  { level: 1, id: 'quarters', label: 'Quarters', short: 'Cut a whole into 4 equal parts: one quarter, 1/4', status: 'live' },
  { level: 2, id: 'eighths', label: 'Eighths', short: 'Cut a whole into 8 equal parts: one eighth, 1/8 (Grade 3)', status: 'live' },
]

export const HALF_LADDER: ToolLadder = [
  { level: 0, id: 'is_it_a_half', label: 'Is it a half?', short: 'Two parts: are they the same size?', status: 'live' },
  { level: 1, id: 'is_it_a_quarter', label: 'Is it a quarter?', short: 'Four parts: are they all the same size?', status: 'live' },
]

export const GROUP_LADDER: ToolLadder = [
  { level: 0, id: 'half_of_a_group', label: 'Half of a group', short: 'Share into 2 equal groups: half of 8 is 4', status: 'live' },
  { level: 1, id: 'quarter_of_a_group', label: 'A quarter of a group', short: 'Share into 4 equal groups: a quarter of 12 is 3', status: 'live' },
  { level: 2, id: 'eighth_of_a_group', label: 'An eighth of a group', short: 'Share into 8 equal groups: an eighth of 16 is 2', status: 'live' },
]

export const STRIPS_LADDER: ToolLadder = [
  { level: 0, id: 'halves_and_quarters', label: 'Halves and quarters', short: 'Strips lined up: 2 quarters = 1 half', status: 'live' },
  { level: 1, id: 'with_eighths', label: 'With eighths', short: '2 eighths = 1 quarter, 4 eighths = 1 half (Grade 3)', status: 'live' },
]

export const FR_COMPARE_LADDER: ToolLadder = [
  { level: 0, id: 'half_and_quarter', label: 'Half and quarter', short: 'Which is more, one half or one quarter?', status: 'live' },
  { level: 1, id: 'with_eighths', label: 'With eighths', short: 'Compare one eighth with one half or one quarter', status: 'live' },
]

export const FR_LADDERS: Record<FrTool, ToolLadder> = {
  fair_shares: FAIR_LADDER,
  is_it_a_half: HALF_LADDER,
  fraction_of_group: GROUP_LADDER,
  fraction_strips: STRIPS_LADDER,
  compare_fractions: FR_COMPARE_LADDER,
}

/** The task a tool plays at a ladder level when none is asked for. */
export const frTaskForLevel = (tool: FrTool, level: number): FrTask => {
  const l = Math.max(0, Math.trunc(Number(level)) || 0)
  switch (tool) {
    case 'fair_shares':
      return FAIR_TASKS[0]
    case 'is_it_a_half':
      return HALF_TASKS[Math.min(l, HALF_TASKS.length - 1)]
    case 'fraction_of_group':
      return GROUP_FRAC_TASKS[Math.min(l, GROUP_FRAC_TASKS.length - 1)]
    case 'fraction_strips':
      return STRIPS_TASKS[Math.min(l, STRIPS_TASKS.length - 1)]
    default:
      return COMPARE_TASKS[0]
  }
}

/** The ladder level a task belongs to when no level is asked for. */
export const frLevelOf = (tool: FrTool, task: FrTask): number => {
  for (const l of FR_LADDERS[tool]) if (frTaskForLevel(tool, l.level) === task) return l.level
  return 0
}

export const FR_TOOLS: PackTool[] = FR_TOOL_IDS.map((id) => ({
  id,
  label: FR_TOOL_LABELS[id],
  grades: FR_TOOL_GRADES[id],
  ladder: FR_LADDERS[id],
  tasks: FR_TOOL_TASKS[id].map((task) => ({ id: task, ...FR_TASK_LABELS[task], grades: FR_TASK_GRADES[task] })),
}))

// ---- Items -------------------------------------------------------------------------------------------------

export type FrItem = {
  tool: FrTool
  task: FrTask
  grade: number
  mode: OfferedMode
  seed?: number
  level?: number
  n?: number
  b?: number
}

export type FrScene = ReturnType<typeof buildFrScene>

/** The scene (what is drawn, and the steps that are played) for a tool. Same options, same scene. */
export const buildFrScene = (tool: FrTool, o: FrSceneOptions) => {
  switch (tool) {
    case 'fair_shares':
      return fairScene(o)
    case 'is_it_a_half':
      return halfScene(o)
    case 'fraction_of_group':
      return groupFracScene(o)
    case 'fraction_strips':
      return stripsScene(o)
    default:
      return compareScene(o)
  }
}

/** The numbers a scene was built from (so an item can be saved and built again). Tools that take no numbers give none. */
export const frNumbersOf = (scene: FrSceneBase): { n?: number; b?: number } => {
  const s = scene as unknown as { n: number; b: number }
  switch (scene.tool) {
    case 'fair_shares':
      return { n: s.n }
    case 'fraction_of_group':
    case 'compare_fractions':
      return { n: s.n, b: s.b }
    default:
      return {}
  }
}

/** Is this a fractions item the engine can build? Checks every field. */
export const isValidFrItem = (item: unknown): item is FrItem => {
  const it = item as Partial<FrItem> | null
  if (!it || typeof it !== 'object') return false
  if (!Number.isInteger(it.grade) || !frOffers(it.tool, it.task, it.grade as number)) return false
  if (it.mode !== 'show' && it.mode !== 'try' && it.mode !== 'alone') return false
  if (it.seed !== undefined && !(Number.isInteger(it.seed) && (it.seed as number) >= 0)) return false
  if (it.level !== undefined && !FR_LADDERS[it.tool as FrTool].some((l) => l.level === it.level && l.status === 'live' && frLevelFits(it.tool as FrTool, l.level, it.grade as number))) return false
  return frNumbersFit(it.task as FrTask, it.grade as number, it.n, it.b)
}

/** Build an item for a tool, task, grade and seed. null when the tool does not offer the task at this grade. */
export const makeFrItem = (o: { tool: FrTool; task: FrTask; grade: number; seed: number; mode: OfferedMode; level?: number }): FrItem | null => {
  const grade = Math.trunc(Number(o.grade))
  if (!frOffers(o.tool, o.task, grade)) return null
  const seed = Math.trunc(Number(o.seed)) >>> 0
  const level = o.level !== undefined ? o.level : undefined
  const scene = buildFrScene(o.tool, { task: o.task, grade, level, seed })
  return { tool: o.tool, task: o.task, grade, mode: o.mode, seed, ...(level !== undefined ? { level } : {}), ...frNumbersOf(scene) }
}

// ---- Look-alike sets ---------------------------------------------------------------------------------------

export type FrLookAlike = { tool: FrTool; task: FrTask; seed?: number; n?: number; b?: number }
export type FrContrastSet = ContrastSet<FrLookAlike>

export const FR_CONTRAST: ContrastGenerators<FrLookAlike> = {
  equal_or_unequal_parts: (seed) => ({
    why: 'A cut can look like halves or quarters and still not be fair. Check that every part is the same size before naming it.',
    items: [
      { item: { tool: 'is_it_a_half', task: 'half_or_not', seed }, note: 'Two parts. Are they the same size?' },
      { item: { tool: 'is_it_a_half', task: 'half_or_not', seed: seed + 1 }, note: 'Two parts again. The cut moved: check the sizes again.' },
      { item: { tool: 'is_it_a_half', task: 'quarter_or_not', seed }, note: 'Four parts. Are all four the same size?' },
    ],
  }),
  name_by_parts: (_seed, grade) => ({
    why: 'The whole looks the same, but the name depends on how many equal parts it is cut into: 2 parts are halves, 4 parts are quarters.',
    items: [
      { item: { tool: 'fair_shares', task: 'name_part', n: 2 }, note: 'Cut into 2 equal parts: each part is one half.' },
      { item: { tool: 'fair_shares', task: 'name_part', n: 4 }, note: 'Cut into 4 equal parts: each part is one quarter. It is smaller than one half.' },
      ...(Number(grade) >= 3 ? [{ item: { tool: 'fair_shares' as FrTool, task: 'name_part' as FrTask, n: 8 }, note: 'Cut into 8 equal parts: each part is one eighth. It is the smallest.' }] : []),
    ],
  }),
  bigger_fraction: (_seed, grade) => (Number(grade) >= 3
    ? {
        why: 'The fraction with the bigger bottom number has smaller parts: one half is more than one quarter, and one quarter is more than one eighth.',
        items: [
          { item: { tool: 'compare_fractions', task: 'compare_unit', n: 2, b: 4 }, note: 'One half or one quarter? Fewer parts, so one half is more.' },
          { item: { tool: 'compare_fractions', task: 'compare_unit', n: 4, b: 2 }, note: 'The same two fractions the other way round. One half is still more.' },
          { item: { tool: 'compare_fractions', task: 'compare_unit', n: 4, b: 8 }, note: 'One quarter or one eighth? One quarter is more.' },
        ],
      }
    : null),
}

export const FR_CONTRAST_METHOD: Partial<Record<FrTool, string>> = {
  is_it_a_half: 'equal_or_unequal_parts',
  fair_shares: 'name_by_parts',
  compare_fractions: 'bigger_fraction',
}

/** A look-alike set for a tool (is it a half, fair shares, comparing); null for the others. */
export const frLookAlikes = (tool: FrTool, seed: number, grade?: number): FrContrastSet | null => {
  const method = FR_CONTRAST_METHOD[tool]
  return method ? makeContrastSet(FR_CONTRAST, method, seed, grade) : null
}

export const FR_CONTRAST_LIST: PackContrast[] = [
  { method: 'equal_or_unequal_parts', why: 'A cut can look like halves or quarters and still not be fair: only parts that are the same size can be named.', grades: [2, 3] },
  { method: 'name_by_parts', why: 'The whole looks the same, but the name depends on how many equal parts it is cut into (2 halves, 4 quarters, 8 eighths).', grades: [2, 3] },
  { method: 'bigger_fraction', why: 'The fraction with the bigger bottom number has smaller parts: one half is more than one quarter.', grades: [3] },
]

// ---- What the catalog lists --------------------------------------------------------------------------------

type DecisionSpec = { id: string; tool: FrTool; task: FrTask }

/** Every decision and tap the fractions tools ask, with a task that asks it (the catalog reads the prompt, options and rule from a real one). */
const DECISION_SPECS: DecisionSpec[] = [
  { id: 'fr_how_many_parts', tool: 'fair_shares', task: 'cut_shade' },
  { id: 'fr_shade_tap', tool: 'fair_shares', task: 'cut_shade' },
  { id: 'fr_name', tool: 'fair_shares', task: 'cut_shade' },
  { id: 'fr_symbol', tool: 'fair_shares', task: 'cut_shade' },
  { id: 'fr_which_equal', tool: 'is_it_a_half', task: 'half_or_not' },
  { id: 'fr_is_fraction', tool: 'is_it_a_half', task: 'half_or_not' },
  { id: 'fr_bigger_tap', tool: 'is_it_a_half', task: 'half_or_not' },
  { id: 'fg_groups', tool: 'fraction_of_group', task: 'group_half' },
  { id: 'fg_answer', tool: 'fraction_of_group', task: 'group_half' },
  { id: 'fs_tap_half', tool: 'fraction_strips', task: 'strips_quarters' },
  { id: 'fs_tap_quarter', tool: 'fraction_strips', task: 'strips_quarters' },
  { id: 'fs_quarters_in_half', tool: 'fraction_strips', task: 'strips_quarters' },
  { id: 'fs_tap_eighth', tool: 'fraction_strips', task: 'strips_eighths' },
  { id: 'fs_eighths_in_quarter', tool: 'fraction_strips', task: 'strips_eighths' },
  { id: 'fs_eighths_in_half', tool: 'fraction_strips', task: 'strips_eighths' },
  { id: 'fc_tap_bigger', tool: 'compare_fractions', task: 'compare_unit' },
  { id: 'fc_which_more', tool: 'compare_fractions', task: 'compare_unit' },
  { id: 'fc_more_parts', tool: 'compare_fractions', task: 'compare_unit' },
]

/** A real decision (or tap) from a scene, found by id: the first seed and grade that asks it. */
export const frSampleDecision = (spec: DecisionSpec) => {
  for (let seed = 1; seed <= 60; seed++) {
    for (const grade of FR_TASK_GRADES[spec.task]) {
      const scene = buildFrScene(spec.tool, { task: spec.task, grade, level: frLevelOf(spec.tool, spec.task), seed })
      for (const step of scene.steps) {
        const d = step.decision ?? step.point
        if (d && d.id === spec.id) return d
      }
    }
  }
  return null
}

export const FR_DECISIONS: PackDecision[] = DECISION_SPECS.flatMap((spec) => {
  const d = frSampleDecision(spec)
  return d ? [{ id: spec.id, tool: spec.tool, methods: [], prompt: d.prompt, options: d.options.map((o) => ({ id: o.id, label: o.label })), rule: d.rule, grades: FR_TASK_GRADES[spec.task] }] : []
})

export const FR_PATTERNS: PackPattern[] = [
  { id: 'fair_parts_same', tool: 'fair_shares', note: 'Equal parts are all the same size. The number of equal parts gives the name: 2 halves, 4 quarters, 8 eighths. One part is 1 over that number.', grades: [2, 3] },
  { id: 'equal_parts_check', tool: 'is_it_a_half', note: 'Before naming a part as a half or a quarter, check that every part is the same size.', grades: [2, 3] },
  { id: 'group_fraction_share', tool: 'fraction_of_group', note: 'A fraction of a group: share the group into that many equal groups (half is 2, a quarter is 4, an eighth is 8). One group is the answer.', grades: [3] },
  { id: 'strips_same_length', tool: 'fraction_strips', note: 'On strips of the same whole, 2 quarters are as long as 1 half, and 4 eighths are as long as 1 half.', grades: [2, 3] },
  { id: 'more_parts_smaller', tool: 'compare_fractions', note: 'The same whole cut into more equal parts has smaller parts, so one half is more than one quarter and one quarter is more than one eighth.', grades: [3] },
]
