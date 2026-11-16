import { getMethod } from '../methods'
import { makeStory } from '../packs/maths/storyMaker'
import type { EngineLessonItem } from '../lessonPlan'
import { CountingTray } from '../tools/CountingTray'
import { NumberLineTool } from '../tools/NumberLineTool'
import { TenFrame } from '../tools/TenFrame'
import { WordProblem, type StoryContext } from '../tools/WordProblem'
import { Bundles } from '../tools/placeValue/Bundles'
import { BaseTen } from '../tools/placeValue/BaseTen'
import { PlaceValueChart } from '../tools/placeValue/PlaceValueChart'
import { HundredChart } from '../tools/placeValue/HundredChart'
import { ColumnBoard } from '../tools/placeValue/ColumnBoard'
import { PLACE_VALUE_TOOL_IDS, TASK_LABELS, isTwoNumberTask, type PlaceValueTask } from '../packs/maths/placeValue/items'
import { QuickLooksTool } from '../tools/numberSense/QuickLooksTool'
import { CountingTool } from '../tools/numberSense/CountingTool'
import { CompareSetsTool } from '../tools/numberSense/CompareSetsTool'
import { WaysTool, hasWaysSpec } from '../ways/WaysTool'
import { BondsTool } from '../tools/numberSense/BondsTool'
import { SortingTool } from '../tools/numberSense/SortingTool'
import { PatternsTool } from '../tools/numberSense/PatternsTool'
import { OrdinalsTool } from '../tools/numberSense/OrdinalsTool'
import { NumberWordsTool } from '../tools/numberSense/NumberWordsTool'
import { GuessRuleTool } from '../tools/numberSense/GuessRuleTool'
import { NS_TOOL_IDS } from '../packs/maths/numberSense/items'
import { EqualGroupsTool } from '../tools/groups/EqualGroupsTool'
import { ArraysTool } from '../tools/groups/ArraysTool'
import { SkipLineTool } from '../tools/groups/SkipLineTool'
import { TimesTenTool } from '../tools/groups/TimesTenTool'
import { SharingPlatesTool } from '../tools/groups/SharingPlatesTool'
import { ShareOrGroupTool } from '../tools/groups/ShareOrGroupTool'
import { BackHopsTool } from '../tools/groups/BackHopsTool'
import { FactFamilyTool } from '../tools/groups/FactFamilyTool'
import { DivideWaysTool } from '../tools/groups/DivideWaysTool'
import { GP_TOOL_IDS } from '../packs/maths/groups/items'
import { FairSharesTool } from '../tools/fractions/FairSharesTool'
import { IsItAHalfTool } from '../tools/fractions/IsItAHalfTool'
import { FractionOfGroupTool } from '../tools/fractions/FractionOfGroupTool'
import { FractionStripsTool } from '../tools/fractions/FractionStripsTool'
import { CompareFractionsTool } from '../tools/fractions/CompareFractionsTool'
import { FR_TOOL_IDS } from '../packs/maths/fractions/items'
import type { ToolEvent } from '../tools/events'
import type { OfferedMode } from '../core/modes'

type WordFields = Partial<Pick<EngineLessonItem, 'storyType' | 'ladderLevel' | 'seed' | 'grade' | 'representation' | 'task' | 'mode' | 'stepId' | 'way' | 'template' | 'wayMode'>> & {
  /** Number concept and groups items from the planner carry their numbers here (numbers.a and numbers.b also work). */
  n?: number
  b?: number
  /** Word problems: approved story words from the step path. */
  storyContext?: StoryContext
}

type EngineToolProps = {
  item: Pick<EngineLessonItem, 'method' | 'tool' | 'thing' | 'numbers'> & WordFields
  modes?: OfferedMode[]
  allowNew?: boolean
  autoStart?: boolean
  /** Learner grade (1-3), so new numbers fit it. */
  grade?: number
  onNumbersChange?: (n: EngineLessonItem['numbers']) => void
  /** Word problems: what the "New story" button does. */
  onNewStory?: () => void
  onEvent?: (e: ToolEvent) => void
  /** Ladder level of the tool (number line: 0 ones line, 1 tens then zoom, 2 the child chooses, 3 open line; place value tools: see their ladders). */
  toolLevel?: number
}

/** Picks the tool a lesson item asks for (number_line, counting_tray, ten_frame, word_problem, bundles, base_ten, place_value_chart, hundred_chart or column_board) and plays it. */
export const EngineTool = ({ item, modes, allowNew = false, autoStart, grade, onNumbersChange, onNewStory, onEvent, toolLevel }: EngineToolProps) => {
  if (hasWaysSpec(item)) return <WaysTool item={item} onEvent={onEvent} />
  const tool = item.tool || getMethod(item.method).tool
  if (PLACE_VALUE_TOOL_IDS.includes(tool as (typeof PLACE_VALUE_TOOL_IDS)[number])) {
    const task = item.task as PlaceValueTask | undefined
    const pv = {
      task,
      numbers: isTwoNumberTask(task) ? { a: item.numbers.a, b: item.numbers.b } : { a: item.numbers.a },
      grade: item.grade ?? grade ?? 2,
      seed: item.seed ?? 1,
      toolLevel,
      modes,
      allowNew,
      autoStart,
      onNumbersChange: onNumbersChange ? (n: { a: number; b?: number }) => onNumbersChange({ a: n.a, b: n.b ?? 0 }) : undefined,
      onEvent,
    }
    if (tool === 'bundles') return <Bundles {...pv} />
    if (tool === 'base_ten') return <BaseTen {...pv} />
    if (tool === 'hundred_chart') return <HundredChart {...pv} />
    if (tool === 'column_board') return <ColumnBoard {...pv} />
    return <PlaceValueChart {...pv} />
  }
  if (NS_TOOL_IDS.includes(tool as (typeof NS_TOOL_IDS)[number])) {
    // number concept tools: numbers.a is the main number and numbers.b the second set or position (0 = let the engine choose)
    const ns = {
      task: item.task,
      n: item.n || item.numbers?.a || undefined,
      b: item.b || item.numbers?.b || undefined,
      grade: item.grade ?? grade ?? 1,
      seed: item.seed ?? 1,
      toolLevel,
      modes,
      allowNew,
      autoStart,
      onEvent,
    }
    if (tool === 'quick_looks') return <QuickLooksTool {...ns} />
    if (tool === 'counting') return <CountingTool {...ns} />
    if (tool === 'compare_sets') return <CompareSetsTool {...ns} />
    if (tool === 'number_bonds') return <BondsTool {...ns} />
    if (tool === 'sorting') return <SortingTool {...ns} />
    if (tool === 'patterns') return <PatternsTool {...ns} />
    if (tool === 'ordinals') return <OrdinalsTool {...ns} />
    if (tool === 'guess_rule') return <GuessRuleTool {...ns} />
    return <NumberWordsTool {...ns} />
  }
  if (GP_TOOL_IDS.includes(tool as (typeof GP_TOOL_IDS)[number])) {
    // groups tools: numbers.a is the number of groups, rows, plates, bags, hops or bundles and numbers.b how many in each (0 = let the engine choose)
    const gp = {
      task: item.task,
      n: item.n || item.numbers?.a || undefined,
      b: item.b || item.numbers?.b || undefined,
      grade: item.grade ?? grade ?? 1,
      seed: item.seed ?? 1,
      toolLevel,
      modes,
      allowNew,
      autoStart,
      onEvent,
    }
    if (tool === 'equal_groups') return <EqualGroupsTool {...gp} />
    if (tool === 'arrays') return <ArraysTool {...gp} />
    if (tool === 'skip_line') return <SkipLineTool {...gp} />
    if (tool === 'sharing_plates') return <SharingPlatesTool {...gp} />
    if (tool === 'share_or_group') return <ShareOrGroupTool {...gp} />
    if (tool === 'repeated_subtraction') return <BackHopsTool {...gp} />
    if (tool === 'fact_family') return <FactFamilyTool {...gp} />
    if (tool === 'divide_ways') return <DivideWaysTool {...gp} />
    return <TimesTenTool {...gp} />
  }
  if (FR_TOOL_IDS.includes(tool as (typeof FR_TOOL_IDS)[number])) {
    // fractions tools: numbers.a is the number of equal parts (or groups) and numbers.b how many in each group, or the second parts count when comparing (0 = let the engine choose)
    const fr = {
      task: item.task,
      n: item.n || item.numbers?.a || undefined,
      b: item.b || item.numbers?.b || undefined,
      grade: item.grade ?? grade ?? 2,
      seed: item.seed ?? 1,
      toolLevel,
      modes,
      allowNew,
      autoStart,
      onEvent,
    }
    if (tool === 'fair_shares') return <FairSharesTool {...fr} />
    if (tool === 'is_it_a_half') return <IsItAHalfTool {...fr} />
    if (tool === 'fraction_of_group') return <FractionOfGroupTool {...fr} />
    if (tool === 'fraction_strips') return <FractionStripsTool {...fr} />
    return <CompareFractionsTool {...fr} />
  }
  if (tool === 'word_problem' && item.storyType) {
    const word = {
      storyType: item.storyType,
      ladderLevel: item.ladderLevel ?? 3,
      seed: item.seed ?? 1,
      grade: item.grade ?? grade ?? 1,
      thing: item.thing,
      representation: item.representation,
    }
    return <WordProblem item={word} modes={modes} allowNew={allowNew} autoStart={autoStart} onNewStory={onNewStory} onEvent={onEvent} storyContext={item.storyContext} />
  }
  const common = { thingId: item.thing, methodId: item.method, numbers: item.numbers, modes, allowNew, autoStart, grade, onNumbersChange, onEvent }
  if (tool === 'counting_tray') return <CountingTray {...common} />
  if (tool === 'ten_frame') return <TenFrame {...common} />
  return <NumberLineTool {...common} toolLevel={toolLevel} />
}

/** "34 − 8" style text for a lesson item, for lists and review. */
export const itemSum = (item: Pick<EngineLessonItem, 'method' | 'numbers'> & WordFields) => {
  if (item.task) {
    const label = TASK_LABELS[item.task as PlaceValueTask]?.label ?? item.task
    if (item.task === 'chart_add' || item.task === 'column_add') return `${item.numbers.a} + ${item.numbers.b}`
    if (item.task === 'chart_subtract' || item.task === 'column_subtract') return `${item.numbers.a} − ${item.numbers.b}`
    return item.task === 'compare' ? `${label}: ${item.numbers.a} and ${item.numbers.b}` : `${label}: ${item.numbers.a}`
  }
  if (item.storyType) return makeStory({ storyType: item.storyType, grade: item.grade ?? 1, ladderLevel: item.ladderLevel ?? 3, seed: item.seed ?? 1 }).equation
  const t = getMethod(item.method).title(item.numbers)
  return t.after ? `${t.before}?${t.after}` : t.before.replace(/\s*[=:]\s*$/, '')
}
