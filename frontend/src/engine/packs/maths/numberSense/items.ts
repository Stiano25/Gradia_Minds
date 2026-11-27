/**
 * Number sense items: the eight tools (quick looks, counting, comparing sets, number bonds, sorting, patterns, ordinal
 * positions, number words), what each can be asked to do, tool ladders, the numbers that fit each grade, look-alike
 * sets, and the check a planner request must pass. Pure logic. Mirrors backend/engine/packs/maths/numberSense/items.js
 * (generated: npm run gen:engine).
 *
 * An item the planner may request: { tool, task, grade, mode, seed?, level?, n?, b?, flip? }.
 *   n is the main number: how many dots or things, the whole of a bond, the first set, the length of the line, the
 *   number a word says, the step of a growing or number pattern. b is the second set (compare tasks) or the position
 *   asked for (ordinals). flip turns the line round (ordinals). Leave them out and the engine chooses numbers that fit
 *   the grade. Grade 1 works to 20; Grades 2 and 3 use the same tools with bigger numbers and for gaps.
 */
import { makeContrastSet, type ContrastGenerators, type ContrastSet } from '../../../core/contrast'
import type { OfferedMode } from '../../../core/modes'
import type { PackContrast, PackDecision, PackPattern, PackTool } from '../../../core/registry'
import type { ToolLadder } from '../../../core/toolLadder'
import { NS_TOOL_IDS, gradeOf, inRange, type NsSceneBase, type NsSceneOptions, type NsTool } from './shared'
import { QUICK_TASKS, quickRange, quickScene, type QuickTask } from './quickLooks'
import { COUNT_ANY, COUNT_TASKS, countScene, type CountTask } from './counting'
import { COMPARE_TASKS, compareLookAlikes, compareRange, compareScene, type CompareTask } from './compareSets'
import { BOND_ANY, BOND_TASKS, bondScene, type BondTask } from './bonds'
import { SORT_TASKS, sortScene, type SortTask } from './sorting'
import { GROW_STEPS, NUMBER_STEPS, PATTERN_TASKS, patternScene, type PatternTask } from './patterns'
import { ORDINAL_TASKS, ordinalLookAlikes, ordinalMax, ordinalRange, ordinalScene, type OrdinalTask } from './ordinals'
import { GUESS_RULE_TASKS, guessRuleScene, type GuessRuleTask } from './guessRule'
import { WORDS_TASKS, buildFits, trickyFor, wordLookAlikes, wordsMatchRange, wordsScene, type WordsTask } from './words'

export { NS_TOOL_IDS }
export type { NsTool }

export type NsTask = QuickTask | CountTask | CompareTask | BondTask | SortTask | PatternTask | OrdinalTask | WordsTask | GuessRuleTask

/** Grade 1 is the main grade; older children use the same tools for gaps (the numbers fit the grade). */
export const NS_TOOL_GRADES: Record<NsTool, number[]> = {
  quick_looks: [1, 2, 3],
  counting: [1, 2, 3],
  compare_sets: [1, 2, 3],
  number_bonds: [1, 2, 3],
  sorting: [1, 2, 3],
  patterns: [1, 2, 3],
  ordinals: [1, 2, 3],
  number_words: [1, 2, 3],
  guess_rule: [1, 2, 3],
}

/** What each tool can be asked to do (the first task is the safe fallback). */
export const NS_TOOL_TASKS: Record<NsTool, NsTask[]> = {
  quick_looks: QUICK_TASKS,
  counting: COUNT_TASKS,
  compare_sets: COMPARE_TASKS,
  number_bonds: BOND_TASKS,
  sorting: SORT_TASKS,
  patterns: PATTERN_TASKS,
  ordinals: ORDINAL_TASKS,
  number_words: WORDS_TASKS,
  guess_rule: GUESS_RULE_TASKS,
}

export const NS_TOOL_LABELS: Record<NsTool, string> = {
  quick_looks: 'Quick looks',
  counting: 'Counting one to one',
  compare_sets: 'Comparing sets',
  number_bonds: 'Number bonds',
  sorting: 'Sorting',
  patterns: 'Patterns',
  ordinals: 'Ordinal positions',
  number_words: 'Number words',
  guess_rule: 'Guess my rule',
}

export const NS_TASK_LABELS: Record<NsTask, { label: string; short: string }> = {
  look_dice: { label: 'Dice patterns', short: 'Flash a dice pattern; say how many without counting' },
  look_frame: { label: 'Ten frame', short: 'Flash a ten frame; a full row is 5' },
  look_scatter: { label: 'Scattered dots', short: 'Flash scattered dots; look for groups you know' },
  count_line: { label: 'Count a line', short: 'Touch each thing in a line once; the last number tells how many' },
  count_scattered: { label: 'Count scattered things', short: 'Touch each scattered thing once, marking as you go' },
  compare_match: { label: 'Match them up', short: 'Join each thing to a partner; what is left over has more' },
  compare_count: { label: 'Compare by counting', short: 'Count both sets; more than, fewer than, the same as' },
  compare_spread: { label: 'Spread out or close', short: 'A spread-out row against a close row: do not judge by size' },
  bond_whole: { label: 'Find the whole', short: 'Two parts are shown; how many altogether?' },
  bond_missing: { label: 'Find the missing part', short: 'The whole and one part are shown; find the other part' },
  bond_ways: { label: 'All the ways', short: 'Every way to make a number, in order' },
  sort_rule: { label: 'Sort by a rule', short: 'Sort things by colour, size or kind' },
  sort_find_rule: { label: 'What was my rule?', short: 'A sorted set is shown; find the rule' },
  sort_odd: { label: 'Odd one out', short: 'Find the one that is different, and say what the others share' },
  order_size: { label: 'Order by size', short: 'Touch 3 to 5 things from smallest to biggest, then back from biggest to smallest' },
  pattern_continue: { label: 'Continue the pattern', short: 'AB, ABB or ABC: what comes next?' },
  pattern_missing: { label: 'Find the missing piece', short: 'One piece is missing from the pattern' },
  pattern_unit: { label: 'The part that repeats', short: 'Name the unit that repeats' },
  pattern_grow: { label: 'Growing pattern', short: 'Stacks of blocks that grow by the same number' },
  pattern_number: { label: 'Number pattern', short: 'Count by 2, 5, 10 or bigger steps' },
  ordinal_who: { label: 'Who is 3rd?', short: 'A position is named; the child finds who is there' },
  ordinal_position: { label: 'What position?', short: 'A thing is shown; the child names its position' },
  words_match: { label: 'Match word, numeral and set', short: 'The word, the numeral and the things say the same number' },
  words_build: { label: 'Build the word', short: 'fourteen = four + teen = 10 + 4' },
  words_tricky: { label: 'Tricky words', short: 'eleven, twelve, fifteen; thirteen against thirty' },
  rule_guess: { label: 'Guess my rule', short: 'the lesson shows in and out pairs; the child picks the rule, then gives the next output' },
}

// ---- Tool ladders ------------------------------------------------------------------------------------------

export const QUICK_LADDER: ToolLadder = [
  { level: 0, id: 'dice_patterns', label: 'Dice patterns', short: 'Dots in a dice pattern; two dice after 6', status: 'live' },
  { level: 1, id: 'ten_frame', label: 'Ten frame', short: 'Counters in a ten frame; a full row is 5', status: 'live' },
  { level: 2, id: 'scattered', label: 'Scattered dots', short: 'Dots in groups, spread out; find the groups', status: 'live' },
]

export const COUNTING_LADDER: ToolLadder = [
  { level: 0, id: 'line_to_6', label: 'A line, 3 to 6', short: 'Things in a line; each touched thing gets its number', status: 'live' },
  { level: 1, id: 'scattered_to_10', label: 'Scattered, 5 to 10', short: 'Scattered things; mark each one as you go', status: 'live' },
  { level: 2, id: 'to_20', label: 'Bigger sets, 11 to 20', short: 'The same rule with more things', status: 'live' },
]

export const COMPARE_LADDER: ToolLadder = [
  { level: 0, id: 'match_up', label: 'Match them up', short: 'Lines join the things; what is left over has more', status: 'live' },
  { level: 1, id: 'count_and_compare', label: 'Count and compare', short: 'Count both; more than, fewer than, the same as', status: 'live' },
  { level: 2, id: 'spread_or_close', label: 'Spread out or close', short: 'Do not judge by how big a row looks', status: 'live' },
]

export const BONDS_LADDER: ToolLadder = [
  { level: 0, id: 'bonds_of_5', label: 'Bonds of 5', short: 'Part and part make 5: things, a ten frame and a bond diagram', status: 'live' },
  { level: 1, id: 'bonds_of_10', label: 'Bonds of 10', short: 'Part and part make 10: find the missing part', status: 'live' },
  { level: 2, id: 'all_ways', label: 'All the ways', short: 'Every way to make 10, in order', status: 'live' },
  { level: 3, id: 'bonds_to_20', label: 'Bonds to 20', short: 'Wholes from 11 to 20 (end of Grade 1)', status: 'live' },
]

export const SORTING_LADDER: ToolLadder = [
  { level: 0, id: 'sort_by_colour', label: 'Sort by colour', short: 'Two boxes; the rule is told', status: 'live' },
  { level: 1, id: 'sort_by_size_or_kind', label: 'Sort by size or kind', short: 'The rule is told; kind comes from what a thing is', status: 'live' },
  { level: 2, id: 'find_the_rule', label: 'What was my rule?', short: 'A sorted set is shown; the child finds the rule', status: 'live' },
  { level: 3, id: 'odd_one_out', label: 'Odd one out', short: 'Find the one that is different and say why', status: 'live' },
  { level: 4, id: 'order_by_size', label: 'Order by size', short: 'Smallest to biggest, then biggest to smallest; say why the order flips', status: 'live' },
]

export const PATTERNS_LADDER: ToolLadder = [
  { level: 0, id: 'ab_patterns', label: 'AB patterns', short: 'Continue, find the missing piece, name the part that repeats', status: 'live' },
  { level: 1, id: 'abb_and_abc', label: 'ABB and ABC', short: 'Longer units with things or colours', status: 'live' },
  { level: 2, id: 'growing', label: 'Growing patterns', short: 'Stacks that grow by the same number each time', status: 'live' },
  { level: 3, id: 'number_patterns', label: 'Number patterns', short: 'Count by 2, 5, 10; older children count by bigger steps', status: 'live' },
]

export const ORDINALS_LADDER: ToolLadder = [
  { level: 0, id: 'first_to_fifth', label: 'First to fifth', short: 'Five in a line; 1st to 5th are written under each one', status: 'live' },
  { level: 1, id: 'first_to_tenth', label: 'First to tenth', short: 'Up to ten in a line; the child works out the positions', status: 'live' },
  { level: 2, id: 'front_or_back', label: 'Front or back?', short: 'The line may face either way; always start at the front', status: 'live' },
  { level: 3, id: 'to_twentieth', label: 'Eleventh to twentieth', short: 'Longer lines for Grades 2 and 3 (to 20th)', status: 'live' },
]

export const WORDS_LADDER: ToolLadder = [
  { level: 0, id: 'words_to_20', label: 'Words to twenty', short: 'Match the word, the numeral and the things', status: 'live' },
  { level: 1, id: 'build_words', label: 'Build the words', short: 'fourteen = four + teen = 10 + 4; forty = four + ty', status: 'live' },
  { level: 2, id: 'tricky_words', label: 'Tricky words', short: 'eleven, twelve, fifteen; thirteen and thirty; twelve and twenty', status: 'live' },
  { level: 3, id: 'bigger_numbers', label: 'Bigger numbers', short: 'To 100 in Grade 2 and to 1000 in Grade 3', status: 'live' },
]

export const GUESS_RULE_LADDER: ToolLadder = [
  { level: 0, id: 'guess_the_rule', label: 'Guess my rule', short: 'Add, take away, double and skip-count rules; pick the rule, then the next output', status: 'live' },
]

export const NS_LADDERS: Record<NsTool, ToolLadder> = {
  quick_looks: QUICK_LADDER,
  counting: COUNTING_LADDER,
  compare_sets: COMPARE_LADDER,
  number_bonds: BONDS_LADDER,
  sorting: SORTING_LADDER,
  patterns: PATTERNS_LADDER,
  ordinals: ORDINALS_LADDER,
  number_words: WORDS_LADDER,
  guess_rule: GUESS_RULE_LADDER,
}

/** The task a tool plays at a ladder level when none is asked for. */
export const nsTaskForLevel = (tool: NsTool, level: number): NsTask => {
  const l = Math.max(0, Math.trunc(Number(level)) || 0)
  const at = <T extends NsTask>(list: T[]) => list[Math.min(l, list.length - 1)]
  switch (tool) {
    case 'quick_looks':
      return at(QUICK_TASKS)
    case 'counting':
      return l === 0 ? 'count_line' : 'count_scattered'
    case 'compare_sets':
      return at(COMPARE_TASKS)
    case 'number_bonds':
      return at<BondTask>(['bond_whole', 'bond_missing', 'bond_ways', 'bond_missing'])
    case 'sorting':
      return at<SortTask>(['sort_rule', 'sort_rule', 'sort_find_rule', 'sort_odd', 'order_size'])
    case 'patterns':
      return at<PatternTask>(['pattern_continue', 'pattern_continue', 'pattern_grow', 'pattern_number'])
    case 'ordinals':
      return l % 2 === 0 ? 'ordinal_who' : 'ordinal_position'
    case 'guess_rule':
      return 'rule_guess'
    default:
      return at<WordsTask>(['words_match', 'words_build', 'words_tricky', 'words_match'])
  }
}

export const NS_TOOLS: PackTool[] = NS_TOOL_IDS.map((id) => ({
  id,
  label: NS_TOOL_LABELS[id],
  grades: NS_TOOL_GRADES[id],
  ladder: NS_LADDERS[id],
  tasks: NS_TOOL_TASKS[id].map((task) => ({ id: task, ...NS_TASK_LABELS[task], grades: NS_TOOL_GRADES[id] })),
}))

// ---- Items -------------------------------------------------------------------------------------------------

export type NsItem = {
  tool: NsTool
  task: NsTask
  grade: number
  mode: OfferedMode
  seed?: number
  level?: number
  n?: number
  b?: number
  flip?: boolean
}

export type NsScene = ReturnType<typeof buildNsScene>

/** The scene (what is drawn, and the steps that are played) for a tool. Same options, same scene. */
export const buildNsScene = (tool: NsTool, o: NsSceneOptions) => {
  switch (tool) {
    case 'quick_looks':
      return quickScene(o)
    case 'counting':
      return countScene(o)
    case 'compare_sets':
      return compareScene(o)
    case 'number_bonds':
      return bondScene(o)
    case 'sorting':
      return sortScene(o)
    case 'patterns':
      return patternScene(o)
    case 'ordinals':
      return ordinalScene(o)
    case 'guess_rule':
      return guessRuleScene(o)
    default:
      return wordsScene(o)
  }
}

/** The numbers a scene was built from (so an item can be saved and built again). */
export const nsNumbersOf = (scene: NsSceneBase): { n?: number; b?: number } => {
  const s = scene as unknown as Record<string, unknown>
  switch (scene.tool) {
    case 'quick_looks':
    case 'counting':
    case 'number_words':
      return { n: s.n as number }
    case 'compare_sets':
      return { n: s.a as number, b: s.b as number }
    case 'number_bonds':
      return { n: s.whole as number }
    case 'ordinals':
      return { n: s.n as number, b: s.k as number }
    case 'patterns':
      return s.kind === 'grow' || s.kind === 'number' ? { n: s.step as number } : {}
    default:
      return {}
  }
}

/** Does this tool offer this task at this grade? */
export const nsOffers = (tool: unknown, task: unknown, grade: number) =>
  NS_TOOL_IDS.includes(tool as NsTool) &&
  NS_TOOL_TASKS[tool as NsTool].includes(task as NsTask) &&
  Number.isInteger(grade) &&
  NS_TOOL_GRADES[tool as NsTool].includes(grade)

/** Do these numbers fit the task and grade? Extra numbers a task does not use are not allowed. */
export const nsNumbersFit = (task: NsTask, grade: number, n: unknown, b: unknown, flip: unknown): boolean => {
  const g = gradeOf(grade)
  const isCompare = (COMPARE_TASKS as string[]).includes(task)
  const isOrdinal = (ORDINAL_TASKS as string[]).includes(task)
  if (b !== undefined && !(isCompare || isOrdinal)) return false
  if (flip !== undefined && !(isOrdinal && typeof flip === 'boolean')) return false
  if (b !== undefined && n === undefined) return false
  if (n === undefined) return true
  if ((QUICK_TASKS as string[]).includes(task)) return inRange(n, quickRange(task as QuickTask, g))
  if ((COUNT_TASKS as string[]).includes(task)) return inRange(n, COUNT_ANY)
  if (isCompare) return inRange(n, compareRange(g)) && (b === undefined || inRange(b, { min: 1, max: compareRange(g).max }))
  if ((BOND_TASKS as string[]).includes(task)) return inRange(n, BOND_ANY)
  if (task === 'pattern_grow') return GROW_STEPS[g].includes(n as number)
  if (task === 'pattern_number') return NUMBER_STEPS[g].includes(n as number)
  if (isOrdinal) return inRange(n, ordinalRange(g)) && (b === undefined || inRange(b, { min: 1, max: n as number })) && (n as number) <= ordinalMax(g)
  if (task === 'rule_guess') return false
  if (task === 'words_match') return inRange(n, wordsMatchRange(g))
  if (task === 'words_build') return buildFits(n as number, g)
  if (task === 'words_tricky') return trickyFor(g).includes(n as number)
  return false
}

/** Is this a number sense item the engine can build? Checks every field. */
export const isValidNsItem = (item: unknown): item is NsItem => {
  const it = item as Partial<NsItem> | null
  if (!it || typeof it !== 'object') return false
  if (!Number.isInteger(it.grade) || !nsOffers(it.tool, it.task, it.grade as number)) return false
  if (it.mode !== 'show' && it.mode !== 'try' && it.mode !== 'alone') return false
  if (it.seed !== undefined && !(Number.isInteger(it.seed) && (it.seed as number) >= 0)) return false
  if (it.level !== undefined && !NS_LADDERS[it.tool as NsTool].some((l) => l.level === it.level && l.status === 'live')) return false
  return nsNumbersFit(it.task as NsTask, it.grade as number, it.n, it.b, it.flip)
}

/** Build an item for a tool, task, grade and seed. null when the tool does not offer the task at this grade. */
export const makeNsItem = (o: { tool: NsTool; task: NsTask; grade: number; seed: number; mode: OfferedMode; level?: number }): NsItem | null => {
  const grade = Math.trunc(Number(o.grade))
  if (!nsOffers(o.tool, o.task, grade)) return null
  const seed = Math.trunc(Number(o.seed)) >>> 0
  const level = o.level !== undefined ? o.level : undefined
  const scene = buildNsScene(o.tool, { task: o.task, grade, level: level ?? ladderLevelOf(o.tool, o.task), seed })
  return { tool: o.tool, task: o.task, grade, mode: o.mode, seed, ...(level !== undefined ? { level } : {}), ...nsNumbersOf(scene), ...(scene.tool === 'ordinals' ? { flip: scene.facing === 'right' } : {}) }
}

/** The ladder level a task belongs to when no level is asked for. */
export const ladderLevelOf = (tool: NsTool, task: NsTask): number => {
  for (const l of NS_LADDERS[tool]) if (nsTaskForLevel(tool, l.level) === task) return l.level
  return 0
}

// ---- Look-alike sets ---------------------------------------------------------------------------------------

export type NsLookAlike = { n?: number; a?: number; b?: number; k?: number; flip?: boolean }
export type NsContrastSet = ContrastSet<NsLookAlike>

export const NS_CONTRAST: ContrastGenerators<NsLookAlike> = {
  compare_spread_or_close: (seed, grade) => compareLookAlikes(seed, grade),
  ordinal_front_or_back: (seed, grade) => ordinalLookAlikes(seed, grade),
  number_word_teen_or_ty: (seed, grade) => wordLookAlikes(seed, grade),
}

export const NS_CONTRAST_METHOD: Partial<Record<NsTool, string>> = {
  compare_sets: 'compare_spread_or_close',
  ordinals: 'ordinal_front_or_back',
  number_words: 'number_word_teen_or_ty',
}

/** A look-alike set for a tool (comparing sets, ordinals or number words); null for the others. */
export const nsLookAlikes = (tool: NsTool, seed: number, grade?: number): NsContrastSet | null => {
  const method = NS_CONTRAST_METHOD[tool]
  return method ? makeContrastSet(NS_CONTRAST, method, seed, grade) : null
}

export const NS_CONTRAST_LIST: PackContrast[] = [
  { method: 'compare_spread_or_close', why: 'A spread-out row against a close-together row: do not judge by size, match them up.', grades: [1, 2, 3] },
  { method: 'ordinal_front_or_back', why: 'The same line turned the other way round: always start counting at the front.', grades: [1, 2, 3] },
  { method: 'number_word_teen_or_ty', why: 'Teen and ty sound alike (thirteen and thirty): listen to the end of the word.', grades: [1, 2, 3] },
]

// ---- What the catalog lists --------------------------------------------------------------------------------

type DecisionSpec = { id: string; tool: NsTool; task: NsTask }

/** Every decision and tap the tools ask, with a task that asks it (the catalog reads the prompt, options and rule from a real one). */
const DECISION_SPECS: DecisionSpec[] = [
  { id: 'subitise_how_many', tool: 'quick_looks', task: 'look_dice' },
  { id: 'count_touch_once', tool: 'counting', task: 'count_line' },
  { id: 'count_how_many', tool: 'counting', task: 'count_line' },
  { id: 'compare_how_check', tool: 'compare_sets', task: 'compare_match' },
  { id: 'compare_match_up', tool: 'compare_sets', task: 'compare_match' },
  { id: 'compare_which_more', tool: 'compare_sets', task: 'compare_match' },
  { id: 'compare_count_set', tool: 'compare_sets', task: 'compare_count' },
  { id: 'compare_words', tool: 'compare_sets', task: 'compare_count' },
  { id: 'bond_role', tool: 'number_bonds', task: 'bond_whole' },
  { id: 'bond_altogether', tool: 'number_bonds', task: 'bond_whole' },
  { id: 'bond_missing', tool: 'number_bonds', task: 'bond_missing' },
  { id: 'bond_next_way', tool: 'number_bonds', task: 'bond_ways' },
  { id: 'sort_where', tool: 'sorting', task: 'sort_rule' },
  { id: 'sort_rule', tool: 'sorting', task: 'sort_find_rule' },
  { id: 'odd_which', tool: 'sorting', task: 'sort_odd' },
  { id: 'odd_why', tool: 'sorting', task: 'sort_odd' },
  { id: 'order_next', tool: 'sorting', task: 'order_size' },
  { id: 'order_back', tool: 'sorting', task: 'order_size' },
  { id: 'order_flip', tool: 'sorting', task: 'order_size' },
  { id: 'pattern_next', tool: 'patterns', task: 'pattern_continue' },
  { id: 'pattern_missing', tool: 'patterns', task: 'pattern_missing' },
  { id: 'pattern_unit', tool: 'patterns', task: 'pattern_unit' },
  { id: 'grow_step', tool: 'patterns', task: 'pattern_grow' },
  { id: 'grow_next', tool: 'patterns', task: 'pattern_grow' },
  { id: 'number_step', tool: 'patterns', task: 'pattern_number' },
  { id: 'number_next', tool: 'patterns', task: 'pattern_number' },
  { id: 'ordinal_start', tool: 'ordinals', task: 'ordinal_who' },
  { id: 'ordinal_who', tool: 'ordinals', task: 'ordinal_who' },
  { id: 'ordinal_position', tool: 'ordinals', task: 'ordinal_position' },
  { id: 'word_numeral', tool: 'number_words', task: 'words_match' },
  { id: 'word_word', tool: 'number_words', task: 'words_match' },
  { id: 'build_teen', tool: 'number_words', task: 'words_build' },
  { id: 'build_ty', tool: 'number_words', task: 'words_build' },
  { id: 'build_part', tool: 'number_words', task: 'words_build' },
  { id: 'build_total', tool: 'number_words', task: 'words_build' },
  { id: 'word_tricky', tool: 'number_words', task: 'words_tricky' },
  { id: 'rule_which', tool: 'guess_rule', task: 'rule_guess' },
  { id: 'rule_next', tool: 'guess_rule', task: 'rule_guess' },
]

/** A real decision (or tap) from a scene, found by id: the first seed and grade that asks it. */
export const sampleDecision = (spec: DecisionSpec) => {
  for (let seed = 1; seed <= 60; seed++) {
    for (const grade of [1, 2, 3]) {
      const scene = buildNsScene(spec.tool, { task: spec.task, grade, level: ladderLevelOf(spec.tool, spec.task), seed })
      for (const step of scene.steps) {
        const d = step.decision ?? step.point
        if (d && d.id === spec.id) return d
      }
    }
  }
  return null
}

export const NS_DECISIONS: PackDecision[] = DECISION_SPECS.flatMap((spec) => {
  const d = sampleDecision(spec)
  return d ? [{ id: spec.id, tool: spec.tool, methods: [], prompt: d.prompt, options: d.options.map((o) => ({ id: o.id, label: o.label })), rule: d.rule, grades: [1, 2, 3] }] : []
})

export const NS_PATTERNS: PackPattern[] = [
  { id: 'bond_ways_order', tool: 'number_bonds', note: 'All the ways to make a number, in order: the first part goes up by 1 and the other goes down by 1.', grades: [1, 2, 3] },
  { id: 'grow_next_stack', tool: 'patterns', note: 'A growing pattern adds the same number of blocks each time: predict the next stack.', grades: [1, 2, 3] },
  { id: 'number_next', tool: 'patterns', note: 'A number pattern adds the same step each time (2, 5, 10 or bigger): predict the next number.', grades: [1, 2, 3] },
]
