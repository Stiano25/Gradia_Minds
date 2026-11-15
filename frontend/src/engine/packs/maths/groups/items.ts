/**
 * Groups items: the four tools (equal groups, arrays, skip counting on a line, times ten with bundles), what each can be
 * asked to do, tool ladders, the numbers that fit each grade, a look-alike set, and the check a planner request must pass.
 * Division (Grades 2 and 3 only, exact): sharing plates, sharing or grouping, repeated subtraction on a line, and the fact family.
 * Pure logic. Mirrors backend/engine/packs/maths/groups/items.js (generated: npm run gen:engine).
 *
 * An item the planner may request: { tool, task, grade, mode, seed?, level?, n?, b? }.
 *   n is the number of groups, rows, hops or bundles of ten. b is how many in each group or row, or the size of a hop.
 *   Leave them out and the engine chooses numbers that fit the grade. Grade 1 has no multiplication: it compares groups,
 *   makes groups equal and skip counts by 2, 5 and 10 within 20. Grades 2 and 3 meet repeated addition and times.
 */
import { makeContrastSet, type ContrastGenerators, type ContrastSet } from '../../../core/contrast'
import type { OfferedMode } from '../../../core/modes'
import type { PackContrast, PackDecision, PackPattern, PackTool } from '../../../core/registry'
import type { ToolLadder } from '../../../core/toolLadder'
import { GP_TASK_GRADES, GP_TOOL_GRADES, GP_TOOL_IDS, GP_TOOL_TASKS, gpNumbersFit, gpOffers, type GpSceneBase, type GpSceneOptions, type GpTask, type GpTool } from './shared'
import { EQUAL_TASKS, equalGroupLookAlikes, equalGroupsScene } from './equalGroups'
import { ARRAY_TASKS, arrayScene } from './arrays'
import { SKIP_TASKS, skipScene } from './skipLine'
import { TEN_TASKS, timesTenScene } from './timesTen'
import { SHARE_TASKS, shareScene } from './sharePlates'
import { DECIDE_TASKS, shareGroupLookAlikes, shareOrGroupScene } from './shareOrGroup'
import { BACK_TASKS, backScene } from './backHops'
import { FAMILY_TASKS, familyScene } from './factFamily'
import { DIVIDE_TASKS, divideScene } from './divideWays'

export { GP_TOOL_IDS, GP_TOOL_TASKS, GP_TOOL_GRADES, GP_TASK_GRADES }
export type { GpTool, GpTask }

export const GP_TOOL_LABELS: Record<GpTool, string> = {
  equal_groups: 'Equal groups',
  arrays: 'Arrays',
  skip_line: 'Skip counting line',
  times_ten: 'Times ten',
  sharing_plates: 'Sharing plates',
  share_or_group: 'Sharing or grouping?',
  repeated_subtraction: 'Repeated subtraction',
  fact_family: 'Multiplication and division link',
  divide_ways: 'Divide three ways',
}

export const GP_TASK_LABELS: Record<GpTask, { label: string; short: string }> = {
  groups_equal: { label: 'Are the groups equal?', short: 'Count each group; yes or no, and say why' },
  groups_make: { label: 'Make the groups equal', short: 'Move a thing so every group has the same' },
  groups_count: { label: 'Groups of', short: '3 groups of 4: count them all (Grades 2 and 3)' },
  array_read: { label: 'Read an array', short: '3 rows of 5: count row by row to find the total' },
  array_turn: { label: 'Turn the array', short: 'Turn it: 5 rows of 3 is the same total, 3 × 5 = 5 × 3' },
  skip_count: { label: 'Skip count', short: 'Hops of the same size on a line: 4, 8, 12' },
  skip_times: { label: 'Hops and times', short: '4 + 4 + 4 = 12, then 3 × 4 = 12 (Grades 2 and 3)' },
  ten_bundles: { label: 'Bundles of ten', short: '4 bundles = 4 tens = 4 × 10 = 40 (Grades 2 and 3)' },
  share_one: { label: 'Share one at a time', short: 'Deal one to each plate in turn: 12 shared among 3 is 4 each, 12 ÷ 3 = 4 (Grades 2 and 3)' },
  share_groups: { label: 'Share by groups', short: 'Put 2 on each plate at once: faster, same answer (Grades 2 and 3)' },
  decide_model: { label: 'Sharing or grouping?', short: 'Read a story, decide sharing (we know the groups) or grouping (we know how many in each), then model it' },
  back_hops: { label: 'Hops back', short: '12 − 3 − 3 − 3 − 3 = 0: four hops, so 12 ÷ 3 = 4 (Grades 2 and 3)' },
  family_array: { label: 'Fact family from an array', short: '3 × 4, 4 × 3, 12 ÷ 3 and 12 ÷ 4 from one array' },
  family_groups: { label: 'Fact family from groups', short: '3 × 4, 4 × 3, 12 ÷ 3 and 12 ÷ 4 from equal groups' },
  divide_say: { label: 'Say the division', short: '12 shared into 3 equal groups is 4 in each group: 12 ÷ 3 = 4 (Grades 2 and 3)' },
  divide_tiles: { label: 'Write the division with tiles', short: 'Touch the number tiles in order to write 12 ÷ 3 = 4 (Grades 2 and 3)' },
  divide_bar: { label: 'Bar model of the division', short: 'One bar for all 12, cut into 3 equal parts of 4: 12 ÷ 3 = 4 (Grades 2 and 3)' },
}

// ---- Tool ladders ------------------------------------------------------------------------------------------

export const EQUAL_LADDER: ToolLadder = [
  { level: 0, id: 'are_they_equal', label: 'Are the groups equal?', short: 'Count each group; say yes or no and why', status: 'live' },
  { level: 1, id: 'make_them_equal', label: 'Make them equal', short: 'Move a thing from the group with too many', status: 'live' },
  { level: 2, id: 'groups_of', label: 'Groups of', short: '3 groups of 4: how many altogether? (Grades 2 and 3)', status: 'live' },
]

export const ARRAYS_LADDER: ToolLadder = [
  { level: 0, id: 'read_an_array', label: 'Read an array', short: 'Rows and columns: 3 rows of 5, count row by row', status: 'live' },
  { level: 1, id: 'turn_an_array', label: 'Turn the array', short: 'Turn it a quarter turn: 3 × 5 = 5 × 3', status: 'live' },
]

export const SKIP_LADDER: ToolLadder = [
  { level: 0, id: 'count_by_2', label: 'Count by 2', short: 'Hops of 2 on a line', status: 'live' },
  { level: 1, id: 'count_by_5_and_10', label: 'Count by 5 and 10', short: 'Hops of 5 and 10 on a line', status: 'live' },
  { level: 2, id: 'repeated_addition', label: 'Repeated addition', short: 'Hops of 3 and 4: 4 + 4 + 4 = 12, so 3 × 4 = 12 (Grades 2 and 3)', status: 'live' },
  { level: 3, id: 'bigger_steps', label: 'Bigger steps', short: 'Hops of 6 to 10 (Grade 3)', status: 'live' },
]

export const TEN_LADDER: ToolLadder = [
  { level: 0, id: 'up_to_5_tens', label: 'Up to 5 tens', short: 'Bundles of ten sticks: 3 bundles = 3 tens = 30', status: 'live' },
  { level: 1, id: 'up_to_10_tens', label: 'More tens', short: 'Up to 10 tens in Grade 2 and 9 tens in Grade 3', status: 'live' },
]

export const SHARE_LADDER: ToolLadder = [
  { level: 0, id: 'one_at_a_time', label: 'One at a time', short: 'Deal one to each plate in turn, then say how many each plate has', status: 'live' },
  { level: 1, id: 'by_groups', label: 'By groups', short: 'Put 2 or more on each plate at once: faster, same answer', status: 'live' },
]

export const DECIDE_LADDER: ToolLadder = [
  { level: 0, id: 'small_stories', label: 'Small stories', short: 'Sharing or grouping with 2 or 3 groups and small numbers', status: 'live' },
  { level: 1, id: 'more_stories', label: 'More stories', short: 'Sharing or grouping with every number the grade allows', status: 'live' },
]

export const BACK_LADDER: ToolLadder = [
  { level: 0, id: 'hops_of_2_to_5', label: 'Hops of 2 to 5', short: 'Take away 2 to 5 again and again: 12 − 3 − 3 − 3 − 3 = 0', status: 'live' },
  { level: 1, id: 'bigger_hops', label: 'Bigger hops', short: 'Hops of 6 to 10 (Grade 3)', status: 'live' },
]

export const FAMILY_LADDER: ToolLadder = [
  { level: 0, id: 'from_an_array', label: 'From an array', short: 'One array gives 3 × 4, 4 × 3, 12 ÷ 3 and 12 ÷ 4', status: 'live' },
  { level: 1, id: 'from_equal_groups', label: 'From equal groups', short: 'The same four facts from equal groups', status: 'live' },
]

export const DIVIDE_LADDER: ToolLadder = [
  { level: 0, id: 'say_it', label: 'Say it', short: '12 shared into 3 equal groups is 4 in each group: 12 ÷ 3 = 4', status: 'live' },
  { level: 1, id: 'write_it', label: 'Write it with tiles', short: 'Touch the tiles in order to write the division sentence', status: 'live' },
  { level: 2, id: 'bar_it', label: 'Bar model', short: 'One bar for the whole, cut into equal parts', status: 'live' },
]

export const GP_LADDERS: Record<GpTool, ToolLadder> = {
  equal_groups: EQUAL_LADDER,
  arrays: ARRAYS_LADDER,
  skip_line: SKIP_LADDER,
  times_ten: TEN_LADDER,
  sharing_plates: SHARE_LADDER,
  share_or_group: DECIDE_LADDER,
  repeated_subtraction: BACK_LADDER,
  fact_family: FAMILY_LADDER,
  divide_ways: DIVIDE_LADDER,
}

/** The task a tool plays at a ladder level when none is asked for. */
export const gpTaskForLevel = (tool: GpTool, level: number): GpTask => {
  const l = Math.max(0, Math.trunc(Number(level)) || 0)
  switch (tool) {
    case 'equal_groups':
      return EQUAL_TASKS[Math.min(l, EQUAL_TASKS.length - 1)]
    case 'arrays':
      return ARRAY_TASKS[Math.min(l, ARRAY_TASKS.length - 1)]
    case 'skip_line':
      return l <= 1 ? SKIP_TASKS[0] : SKIP_TASKS[1]
    case 'sharing_plates':
      return SHARE_TASKS[Math.min(l, SHARE_TASKS.length - 1)]
    case 'share_or_group':
      return DECIDE_TASKS[0]
    case 'repeated_subtraction':
      return BACK_TASKS[0]
    case 'fact_family':
      return FAMILY_TASKS[Math.min(l, FAMILY_TASKS.length - 1)]
    case 'divide_ways':
      return DIVIDE_TASKS[Math.min(l, DIVIDE_TASKS.length - 1)]
    default:
      return TEN_TASKS[0]
  }
}

/** The ladder level a task belongs to when no level is asked for. */
export const gpLevelOf = (tool: GpTool, task: GpTask): number => {
  for (const l of GP_LADDERS[tool]) if (gpTaskForLevel(tool, l.level) === task) return l.level
  return 0
}

export const GP_TOOLS: PackTool[] = GP_TOOL_IDS.map((id) => ({
  id,
  label: GP_TOOL_LABELS[id],
  grades: GP_TOOL_GRADES[id],
  ladder: GP_LADDERS[id],
  tasks: GP_TOOL_TASKS[id].map((task) => ({ id: task, ...GP_TASK_LABELS[task], grades: GP_TASK_GRADES[task] })),
}))

// ---- Items -------------------------------------------------------------------------------------------------

export type GpItem = {
  tool: GpTool
  task: GpTask
  grade: number
  mode: OfferedMode
  seed?: number
  level?: number
  n?: number
  b?: number
}

export type GpScene = ReturnType<typeof buildGpScene>

/** The scene (what is drawn, and the steps that are played) for a tool. Same options, same scene. */
export const buildGpScene = (tool: GpTool, o: GpSceneOptions) => {
  switch (tool) {
    case 'equal_groups':
      return equalGroupsScene(o)
    case 'arrays':
      return arrayScene(o)
    case 'skip_line':
      return skipScene(o)
    case 'sharing_plates':
      return shareScene(o)
    case 'share_or_group':
      return shareOrGroupScene(o)
    case 'repeated_subtraction':
      return backScene(o)
    case 'fact_family':
      return familyScene(o)
    case 'divide_ways':
      return divideScene(o)
    default:
      return timesTenScene(o)
  }
}

/** The numbers a scene was built from (so an item can be saved and built again). */
export const gpNumbersOf = (scene: GpSceneBase): { n?: number; b?: number } => {
  const s = scene as unknown as { n: number; b?: number }
  return scene.tool === 'times_ten' ? { n: s.n } : { n: s.n, b: s.b }
}

/** Is this a groups item the engine can build? Checks every field. */
export const isValidGpItem = (item: unknown): item is GpItem => {
  const it = item as Partial<GpItem> | null
  if (!it || typeof it !== 'object') return false
  if (!Number.isInteger(it.grade) || !gpOffers(it.tool, it.task, it.grade as number)) return false
  if (it.mode !== 'show' && it.mode !== 'try' && it.mode !== 'alone') return false
  if (it.seed !== undefined && !(Number.isInteger(it.seed) && (it.seed as number) >= 0)) return false
  if (it.level !== undefined && !GP_LADDERS[it.tool as GpTool].some((l) => l.level === it.level && l.status === 'live')) return false
  return gpNumbersFit(it.task as GpTask, it.grade as number, it.n, it.b)
}

/** Build an item for a tool, task, grade and seed. null when the tool does not offer the task at this grade. */
export const makeGpItem = (o: { tool: GpTool; task: GpTask; grade: number; seed: number; mode: OfferedMode; level?: number }): GpItem | null => {
  const grade = Math.trunc(Number(o.grade))
  if (!gpOffers(o.tool, o.task, grade)) return null
  const seed = Math.trunc(Number(o.seed)) >>> 0
  const level = o.level !== undefined ? o.level : undefined
  const scene = buildGpScene(o.tool, { task: o.task, grade, level: level ?? gpLevelOf(o.tool, o.task), seed })
  return { tool: o.tool, task: o.task, grade, mode: o.mode, seed, ...(level !== undefined ? { level } : {}), ...gpNumbersOf(scene) }
}

// ---- Look-alike sets ---------------------------------------------------------------------------------------

export type GpLookAlike = { n: number; b: number }
export type GpContrastSet = ContrastSet<GpLookAlike>

export const GP_CONTRAST: ContrastGenerators<GpLookAlike> = {
  groups_of_or_in_each: (seed, grade) => equalGroupLookAlikes(seed, grade),
  share_or_group: (seed, grade) => shareGroupLookAlikes(seed, grade),
}

export const GP_CONTRAST_METHOD: Partial<Record<GpTool, string>> = {
  equal_groups: 'groups_of_or_in_each',
  share_or_group: 'share_or_group',
}

/** A look-alike set for a tool (equal groups, sharing or grouping); null for the others. */
export const gpLookAlikes = (tool: GpTool, seed: number, grade?: number): GpContrastSet | null => {
  const method = GP_CONTRAST_METHOD[tool]
  return method ? makeContrastSet(GP_CONTRAST, method, seed, grade) : null
}

export const GP_CONTRAST_LIST: PackContrast[] = [
  { method: 'groups_of_or_in_each', why: 'Groups of and in each group are different numbers: 3 groups of 4 and 4 groups of 3 look different but make the same total.', grades: [2, 3] },
  { method: 'share_or_group', why: 'The same numbers can ask different questions. Sharing: we know how many groups and find how many in each. Grouping: we know how many in each group and find how many groups.', grades: [2, 3] },
]

// ---- What the catalog lists --------------------------------------------------------------------------------

type DecisionSpec = { id: string; tool: GpTool; task: GpTask }

/** Every decision and tap the groups tools ask, with a task that asks it (the catalog reads the prompt, options and rule from a real one). */
const DECISION_SPECS: DecisionSpec[] = [
  { id: 'group_count_each', tool: 'equal_groups', task: 'groups_equal' },
  { id: 'group_equal', tool: 'equal_groups', task: 'groups_equal' },
  { id: 'group_too_many', tool: 'equal_groups', task: 'groups_make' },
  { id: 'group_move_from', tool: 'equal_groups', task: 'groups_make' },
  { id: 'group_move_to', tool: 'equal_groups', task: 'groups_make' },
  { id: 'group_equal_now', tool: 'equal_groups', task: 'groups_make' },
  { id: 'group_how_many', tool: 'equal_groups', task: 'groups_count' },
  { id: 'group_in_each', tool: 'equal_groups', task: 'groups_count' },
  { id: 'group_total_tap', tool: 'equal_groups', task: 'groups_count' },
  { id: 'group_total', tool: 'equal_groups', task: 'groups_count' },
  { id: 'array_rows', tool: 'arrays', task: 'array_read' },
  { id: 'array_in_row', tool: 'arrays', task: 'array_read' },
  { id: 'array_row_tap', tool: 'arrays', task: 'array_read' },
  { id: 'array_total', tool: 'arrays', task: 'array_read' },
  { id: 'array_turned_rows', tool: 'arrays', task: 'array_turn' },
  { id: 'array_same_total', tool: 'arrays', task: 'array_turn' },
  { id: 'array_turned_fact', tool: 'arrays', task: 'array_turn' },
  { id: 'skip_next', tool: 'skip_line', task: 'skip_count' },
  { id: 'skip_times_fact', tool: 'skip_line', task: 'skip_times' },
  { id: 'bundle_tap', tool: 'times_ten', task: 'ten_bundles' },
  { id: 'tens_how_many', tool: 'times_ten', task: 'ten_bundles' },
  { id: 'tens_times', tool: 'times_ten', task: 'ten_bundles' },
  { id: 'share_fair', tool: 'sharing_plates', task: 'share_one' },
  { id: 'share_round_out', tool: 'sharing_plates', task: 'share_groups' },
  { id: 'share_plate_tap', tool: 'sharing_plates', task: 'share_one' },
  { id: 'share_each_has', tool: 'sharing_plates', task: 'share_one' },
  { id: 'sg_which', tool: 'share_or_group', task: 'decide_model' },
  { id: 'sg_clue', tool: 'share_or_group', task: 'decide_model' },
  { id: 'share_bag_tap', tool: 'share_or_group', task: 'decide_model' },
  { id: 'sg_each_gets', tool: 'share_or_group', task: 'decide_model' },
  { id: 'sg_bags', tool: 'share_or_group', task: 'decide_model' },
  { id: 'back_next', tool: 'repeated_subtraction', task: 'back_hops' },
  { id: 'back_hops_count', tool: 'repeated_subtraction', task: 'back_hops' },
  { id: 'back_divide', tool: 'repeated_subtraction', task: 'back_hops' },
  { id: 'fam_times', tool: 'fact_family', task: 'family_array' },
  { id: 'fam_turned', tool: 'fact_family', task: 'family_array' },
  { id: 'fam_share', tool: 'fact_family', task: 'family_array' },
  { id: 'fam_group', tool: 'fact_family', task: 'family_array' },
  { id: 'fam_odd', tool: 'fact_family', task: 'family_array' },
  { id: 'div_sign', tool: 'divide_ways', task: 'divide_say' },
  { id: 'div_each', tool: 'divide_ways', task: 'divide_say' },
  { id: 'div_read', tool: 'divide_ways', task: 'divide_say' },
  { id: 'div_tile', tool: 'divide_ways', task: 'divide_tiles' },
  { id: 'div_part', tool: 'divide_ways', task: 'divide_bar' },
  { id: 'div_bar_sentence', tool: 'divide_ways', task: 'divide_bar' },
]

/** A real decision (or tap) from a scene, found by id: the first seed and grade that asks it. */
export const gpSampleDecision = (spec: DecisionSpec) => {
  for (let seed = 1; seed <= 60; seed++) {
    for (const grade of GP_TASK_GRADES[spec.task]) {
      const scene = buildGpScene(spec.tool, { task: spec.task, grade, level: gpLevelOf(spec.tool, spec.task), seed })
      for (const step of scene.steps) {
        const d = step.decision ?? step.point
        if (d && d.id === spec.id) return d
      }
    }
  }
  return null
}

export const GP_DECISIONS: PackDecision[] = DECISION_SPECS.flatMap((spec) => {
  const d = gpSampleDecision(spec)
  return d ? [{ id: spec.id, tool: spec.tool, methods: [], prompt: d.prompt, options: d.options.map((o) => ({ id: o.id, label: o.label })), rule: d.rule, grades: GP_TASK_GRADES[spec.task] }] : []
})

export const GP_PATTERNS: PackPattern[] = [
  { id: 'skip_next_landing', tool: 'skip_line', note: 'Every hop is the same size: add it to where you are to find the next landing (4, 8, 12).', grades: [1, 2, 3] },
  { id: 'array_turn_same', tool: 'arrays', note: 'Turn an array: rows and columns swap, but the total stays the same (3 × 5 = 5 × 3).', grades: [2, 3] },
  { id: 'share_turns', tool: 'sharing_plates', note: 'Deal in turn: each plate gets one, then one more. Every plate always has the same, and putting more on at once gives the same answer.', grades: [2, 3] },
  { id: 'back_hop_next', tool: 'repeated_subtraction', note: 'Every hop takes away the same: take it away again to find the next landing (12, 9, 6, 3, 0). The number of hops is the answer to the division.', grades: [2, 3] },
  { id: 'fact_family_same', tool: 'fact_family', note: 'Three numbers make four facts: 3 × 4 = 12, 4 × 3 = 12, 12 ÷ 3 = 4 and 12 ÷ 4 = 3. Division undoes multiplication.', grades: [2, 3] },
  { id: 'divide_three_ways', tool: 'divide_ways', note: 'The same sharing, three ways: say it (12 shared into 3 equal groups is 4 in each), write it with tiles (12 ÷ 3 = 4) and draw it as a bar cut into 3 equal parts of 4.', grades: [2, 3] },
  { id: 'times_ten_next', tool: 'times_ten', note: 'Each bundle adds one ten: 10, 20, 30. n tens is n × 10.', grades: [2, 3] },
]
