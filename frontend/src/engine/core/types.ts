/**
 * Subject-neutral teaching types. The core knows HOW to teach (I do / we do / you do, concrete /
 * pictorial / abstract, a ladder of word difficulty, a routine for reading a question). A subject
 * adds a pack (engine/packs/<subject>) with its own methods, tools, story types and words.
 * The engine never decides WHAT a child learns next: a separate lesson generator reads the
 * registry's catalog and the StepResult events.
 *
 * Mirrors backend/engine/core/types.js (test/story-engine.test.js compares the two).
 */
import { guideShows, type OfferedMode, type ToolMode } from './modes'

/** CPA layers. Words always sit alongside every layer. */
export type Representation = 'concrete' | 'pictorial' | 'abstract'

export const REPRESENTATIONS: { id: Representation; label: string; short: string }[] = [
  { id: 'concrete', label: 'Real things', short: 'Things you can touch or move' },
  { id: 'pictorial', label: 'Pictures', short: 'Pictures and bars that show it' },
  { id: 'abstract', label: 'Numbers and symbols', short: 'Numbers, signs and words' },
]

/** How much help to give. full = the tool plays it; point = the next move is pointed out; none = no help. */
export type HintLevel = 'full' | 'point' | 'none'

/** The fading rule: help is full in show, pointed in try, and none in alone until a miss. */
export const hintLevelFor = (mode: ToolMode, missed: boolean): HintLevel =>
  mode === 'show' ? 'full' : guideShows(mode, missed) ? 'point' : 'none'

/** The rule as plain data (for the catalog). */
export const HINT_RULES: { mode: OfferedMode; missed: boolean; level: HintLevel }[] = [
  { mode: 'show', missed: false, level: 'full' },
  { mode: 'try', missed: false, level: 'point' },
  { mode: 'alone', missed: false, level: 'none' },
  { mode: 'alone', missed: true, level: 'point' },
]

/** Word ladder: 0 symbols only ... 6 the child builds a story. */
export type LadderLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type WordLadderLevel = {
  level: LadderLevel
  id: string
  label: string
  short: string
}

/** One role a story has (maths: start, change, result). */
export type StoryRole = { id: string; label: string }

/** A template: one string, or one string per role. */
export type StoryTemplate = string | Record<string, string>

/** A kind of story a pack can tell. */
export type StoryType = {
  id: string
  label: string
  roles: StoryRole[]
  /** The picture that goes with this type (fixed per type). */
  pictureModel: string
  grades: number[]
  /** Sentence templates by ladder level. */
  templates: Partial<Record<number, StoryTemplate[]>>
}

/** Steps of the "digest the question" routine. Packs provide the labels. */
export const ROUTINE_STEP_IDS = ['see', 'find_numbers', 'what_asked', 'which_story', 'build', 'check'] as const
export type RoutineStepId = (typeof ROUTINE_STEP_IDS)[number]
export type RoutineStep = { id: RoutineStepId; label: string; short: string }

export type StepOutcome = 'correct' | 'wrong' | 'helped'
export type StepErrorKind = 'numbers' | 'word_meaning' | 'story_type' | 'operation' | 'calculation' | 'decision'

/** What the engine reports after each step a child does. */
export type StepResult = {
  itemId: string
  seed: number
  mode: OfferedMode
  representation: Representation
  ladderLevel: LadderLevel
  storyType: string
  /** A routine step, or 'decision' for a decision a tool asked outside the word routine. */
  routineStep: RoutineStepId | 'decision'
  outcome: StepOutcome
  errorKind: StepErrorKind | null
  /** The named mistake behind a wrong pick (core/mistakes.ts MistakeKind), when the chip came from one. errorKind stays 'calculation'. */
  mistake?: string
  /** Which decision was asked (always set when errorKind is 'decision'; see core/decision.ts). */
  decisionId?: string
  /** Tools with a ladder: the level the child was on (see core/toolLadder.ts). */
  toolLevel?: number
  /** Method the step belongs to (tools outside the word routine). */
  methodId?: string
  hintsUsed: number
  ms: number
}
