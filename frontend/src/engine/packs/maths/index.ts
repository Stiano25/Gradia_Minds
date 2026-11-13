/**
 * The maths pack: everything the engine knows about teaching maths, listed in one place.
 * Methods and tools stay where they are (engine/methods, engine/tools); this index only refers to
 * them so the registry can list them. Mirrors backend/engine/packs/maths/index.js.
 */
import { METHODS } from '../../methods/index'
import type { Pack, PackTool } from '../../core/registry'
import { MATHS_ROUTINE } from './routine'
import { MATHS_STORY_TYPES, describeStoryType } from './storyTypes'
import { WORD_BANK } from './wordBank'
import { MATHS_DECISIONS, MATHS_PATTERNS } from './decisions'
import { WHY_DECISIONS } from './whyDecisions'
import { MATHS_CONTRAST_LIST } from './contrast'
import { NUMBER_LINE_LADDER } from './toolLadders'
import { STORY_NAMES, STORY_SETTINGS, STORY_THINGS } from './storyContent'
import { PLACE_VALUE_DECISIONS } from './placeValue/decisions'
import { PLACE_VALUE_CONTRAST_LIST, PLACE_VALUE_TOOLS } from './placeValue/items'
import { CHART_DECISIONS, CHART_PATTERNS } from './placeValue/chart'
import { COLUMN_DECISIONS } from './placeValue/column'
import { NS_CONTRAST_LIST, NS_DECISIONS, NS_PATTERNS, NS_TOOLS } from './numberSense/items'
import { GP_CONTRAST_LIST, GP_DECISIONS, GP_PATTERNS, GP_TOOLS } from './groups/items'
import { FR_CONTRAST_LIST, FR_DECISIONS, FR_PATTERNS, FR_TOOLS } from './fractions/items'

export * from './storyTypes'
export * from './wordBank'
export * from './routine'
export * from './storyContent'
export * from './storyMaker'
export * from './decisions'
export * from './whyDecisions'
export * from './contrast'
export * from './toolLadders'
export * from './placeValue/numbers'
export * from './placeValue/logic'
export * from './placeValue/decisions'
export * from './placeValue/items'
export * from './placeValue/chart'
export * from './placeValue/column'
export * from './openLine'
export * from './numberSense/shared'
export * from './numberSense/items'
export * from './groups/shared'
export * from './groups/items'
export * from './fractions/shared'
export * from './fractions/items'

const unionGrades = (tool: string) => [...new Set(METHODS.filter((m) => m.tool === tool).flatMap((m) => m.grades))].sort((a, b) => a - b)

/** Tools children use. Methods name their tool by id; the word problem tool is for stories. */
export const MATHS_TOOLS: PackTool[] = [
  { id: 'number_line', label: 'Number line', grades: unionGrades('number_line'), ladder: NUMBER_LINE_LADDER },
  { id: 'counting_tray', label: 'Counting tray', grades: unionGrades('counting_tray') },
  { id: 'ten_frame', label: 'Ten frame', grades: unionGrades('ten_frame') },
  { id: 'word_problem', label: 'Word problem', grades: [1, 2, 3] },
  ...PLACE_VALUE_TOOLS,
  ...NS_TOOLS,
  ...GP_TOOLS,
  ...FR_TOOLS,
]

export const mathsPack: Pack = {
  id: 'maths',
  label: 'Mathematics',
  methods: METHODS.map((m) => ({ id: m.id, label: m.label, op: m.op, tool: m.tool, grades: m.grades })),
  tools: MATHS_TOOLS,
  decisions: [...MATHS_DECISIONS, ...PLACE_VALUE_DECISIONS, ...CHART_DECISIONS, ...COLUMN_DECISIONS, ...NS_DECISIONS, ...GP_DECISIONS, ...FR_DECISIONS, ...WHY_DECISIONS],
  patternSteps: [...MATHS_PATTERNS, ...CHART_PATTERNS, ...NS_PATTERNS, ...GP_PATTERNS, ...FR_PATTERNS],
  contrastSets: [...MATHS_CONTRAST_LIST, ...PLACE_VALUE_CONTRAST_LIST, ...NS_CONTRAST_LIST, ...GP_CONTRAST_LIST, ...FR_CONTRAST_LIST],
  storyTypes: MATHS_STORY_TYPES.map(describeStoryType),
  wordBank: WORD_BANK,
  routine: MATHS_ROUTINE,
  storySettings: {
    settings: STORY_SETTINGS,
    things: STORY_THINGS.map((t) => ({ id: t.id, one: t.one, many: t.many, tags: t.tags, max: t.max, ...(t.maxAt ? { maxAt: t.maxAt } : {}) })),
    names: STORY_NAMES,
  },
}
