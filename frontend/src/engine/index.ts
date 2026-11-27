/**
 * The teaching engine ("ABC model"): store each piece once, combine on demand.
 *   A. Things  — engine/things   (drawing, names, tags, feel)
 *   B. Tools   — engine/tools    (number line, counting tray, ten frame)
 *   C. Moves   — inside tools/methods (jump, tap, group, count)
 *   D. Methods — engine/methods  (pure logic: one registry of methods: steps, answers, mistakes)
 *   E. Motions — engine/motion   (one recipe per state, tuned by feel)
 * Lessons use the engine through EngineLessonBlock. See docs/learning-blocks-engine-requirements.md.
 */
export * from './things/catalog'
export * from './motion/motions'
export { ThingArt } from './components/ThingArt'
export { AnimatedThing } from './components/AnimatedThing'
export { ThingCopies, copiesSummary, type CopiesLayout } from './components/ThingCopies'
export { NumberLineTool, type NumberLineEvent } from './tools/NumberLineTool'
export * as jumpBackToTen from './methods/jumpBackToTen'
export * from './methods'
export { CountingTray } from './tools/CountingTray'
export { TenFrame } from './tools/TenFrame'
export { WordProblem, type WordProblemItem } from './tools/WordProblem'
export { Bundles } from './tools/placeValue/Bundles'
export { BaseTen } from './tools/placeValue/BaseTen'
export { PlaceValueChart } from './tools/placeValue/PlaceValueChart'
export { HundredChart } from './tools/placeValue/HundredChart'
export { ColumnBoard } from './tools/placeValue/ColumnBoard'
export { QuickLooksTool } from './tools/numberSense/QuickLooksTool'
export { CountingTool } from './tools/numberSense/CountingTool'
export { CompareSetsTool } from './tools/numberSense/CompareSetsTool'
export { BondsTool } from './tools/numberSense/BondsTool'
export { SortingTool } from './tools/numberSense/SortingTool'
export { PatternsTool } from './tools/numberSense/PatternsTool'
export { OrdinalsTool } from './tools/numberSense/OrdinalsTool'
export { NumberWordsTool } from './tools/numberSense/NumberWordsTool'
export { EqualGroupsTool } from './tools/groups/EqualGroupsTool'
export { ArraysTool } from './tools/groups/ArraysTool'
export { SkipLineTool } from './tools/groups/SkipLineTool'
export { TimesTenTool } from './tools/groups/TimesTenTool'
export { SharingPlatesTool } from './tools/groups/SharingPlatesTool'
export { ShareOrGroupTool } from './tools/groups/ShareOrGroupTool'
export { BackHopsTool } from './tools/groups/BackHopsTool'
export { FactFamilyTool } from './tools/groups/FactFamilyTool'
export { DivideWaysTool } from './tools/groups/DivideWaysTool'
export { FairSharesTool } from './tools/fractions/FairSharesTool'
export { IsItAHalfTool } from './tools/fractions/IsItAHalfTool'
export { FractionOfGroupTool } from './tools/fractions/FractionOfGroupTool'
export { FractionStripsTool } from './tools/fractions/FractionStripsTool'
export { CompareFractionsTool } from './tools/fractions/CompareFractionsTool'
export { EngineLessonBlock, type ItemResult, type ItemMistake } from './components/EngineLessonBlock'
export { EngineTool, itemSum } from './components/EngineTool'
export * from './lessonPlan'
export * from './core/types'
export { mulberry32 } from './core/random'
export { WORD_LADDER } from './core/ladder'
export * from './core/decision'
export * from './core/pattern'
export * from './core/contrast'
export * from './core/toolLadder'
export { DecisionCard, useDecision } from './core/DecisionCard'
export { NUMBER_LINE_LADDER } from './packs/maths/toolLadders'
export { mathsLookAlikes, type MathsContrastSet } from './packs/maths/contrast'
export {
  PLACE_VALUE_TOOLS,
  PLACE_VALUE_LADDERS,
  PLACE_VALUE_TOOL_IDS,
  TOOL_TASKS,
  TOOL_GRADES,
  TASK_LABELS,
  isTwoNumberTask,
  placeValueLookAlikes,
  makePlaceValueItem,
  isValidPlaceValueItem,
  type PlaceValueTool,
  type PlaceValueTask,
  type CompareContrastSet,
} from './packs/maths/placeValue/items'
export {
  NS_TOOL_IDS,
  NS_TOOL_LABELS,
  NS_TOOL_TASKS,
  NS_TOOL_GRADES,
  NS_TASK_LABELS,
  NS_LADDERS,
  makeNsItem,
  isValidNsItem,
  nsLookAlikes,
  type NsTool,
  type NsTask,
} from './packs/maths/numberSense/items'
export {
  GP_TOOL_IDS,
  GP_TOOL_LABELS,
  GP_TOOL_TASKS,
  GP_TOOL_GRADES,
  GP_TASK_GRADES,
  GP_TASK_LABELS,
  GP_LADDERS,
  makeGpItem,
  isValidGpItem,
  gpLookAlikes,
  type GpTool,
  type GpTask,
} from './packs/maths/groups/items'
export {
  FR_TOOL_IDS,
  FR_TOOL_LABELS,
  FR_TOOL_TASKS,
  FR_TOOL_GRADES,
  FR_TASK_GRADES,
  FR_TASK_LABELS,
  FR_LADDERS,
  makeFrItem,
  isValidFrItem,
  frLookAlikes,
  type FrTool,
  type FrTask,
} from './packs/maths/fractions/items'
export { numberToWords, expandedForm } from './packs/maths/placeValue/numbers'
export { MATHS_STORY_TYPES } from './packs/maths/storyTypes'
export { registry } from './packs'
export { makeStory, storyBand, type Story, type StoryInput } from './packs/maths/storyMaker'
