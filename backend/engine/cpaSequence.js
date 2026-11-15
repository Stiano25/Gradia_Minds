/**
 * CPA-Word sequence: Concrete -> Pictorial -> Abstract -> Word, in the three ways
 * (Show me = show, Let me try = try, On my own = alone). Pure data: no planner imports,
 * so planner.js can use it without a cycle. The planner builds and validates the items.
 */

/** The representation each tool always plays (mirrors the frontend tools). */
const TOOL_REPRESENTATION = {
  counting_tray: 'concrete',
  ten_frame: 'concrete',
  number_line: 'pictorial',
  bundles: 'concrete',
  base_ten: 'pictorial',
  place_value_chart: 'abstract',
  hundred_chart: 'pictorial',
  column_board: 'concrete',
  quick_looks: 'pictorial',
  patterns: 'pictorial',
  number_words: 'abstract'
};

/** 'concrete' | 'pictorial' | 'abstract' for a tool item (groups, fractions and other number tools are concrete). */
export const toolRepresentation = (tool) => TOOL_REPRESENTATION[tool] || 'concrete';

/** Story type the word steps use for a method operation (result-unknown join / take-away / equal groups). */
const STORY_BY_OP = { add: 'joining', sub: 'taking_away', skip: 'equal_groups' };
export const storyTypeForOp = (op) => STORY_BY_OP[op] || null;

const GROUPS_EQUAL = ['equal_groups', 'arrays', 'skip_line', 'times_ten'];
const GROUPS_SHARE = ['sharing_plates', 'share_or_group', 'divide_ways'];

/** Story type that fits a topic item (tool and task), or null when none does. */
export const storyTypeForTopic = (tool, task) => {
  if (GROUPS_EQUAL.includes(tool)) return 'equal_groups';
  if (GROUPS_SHARE.includes(tool)) return 'sharing';
  if (task === 'chart_add' || task === 'column_add') return 'joining';
  if (task === 'chart_subtract' || task === 'column_subtract') return 'taking_away';
  if (tool === 'compare_sets') return 'comparing';
  if (tool === 'number_bonds') return 'part_whole';
  return null;
};

/** How much reading the last "On my own" story has, by grade. */
export const GRADE_LADDER_LEVEL = { 1: 3, 2: 4, 3: 5 };

/** The word steps after the tool steps of a method outcome: Let me try x2, On my own x2. */
export const METHOD_WORD_STEPS = (grade) => [
  { key: 'concrete', mode: 'try', representation: 'concrete', ladderLevel: 1 },
  { key: 'pictorial', mode: 'try', representation: 'pictorial', ladderLevel: 2 },
  { key: 'abstract', mode: 'alone', representation: 'abstract', ladderLevel: 0 },
  { key: 'word', mode: 'alone', representation: 'pictorial', ladderLevel: GRADE_LADDER_LEVEL[grade] ?? 3 }
];

/** The word steps of a word-only outcome (the first one is the Show me). */
export const WORD_ONLY_STEPS = (grade) => [
  { key: 'concrete', mode: 'show', representation: 'concrete', ladderLevel: 1 },
  { key: 'pictorial', mode: 'try', representation: 'pictorial', ladderLevel: 2 },
  { key: 'abstract', mode: 'alone', representation: 'abstract', ladderLevel: 0 },
  { key: 'word', mode: 'alone', representation: 'pictorial', ladderLevel: GRADE_LADDER_LEVEL[grade] ?? 3 }
];

/** The single Word step added to a topic outcome. */
export const TOPIC_WORD_STEP = (grade) => ({ key: 'word', mode: 'alone', representation: 'pictorial', ladderLevel: GRADE_LADDER_LEVEL[grade] ?? 3 });
