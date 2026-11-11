import { getMethod } from '../methods'
import { makeStory } from '../packs/maths/storyMaker'
import type { EngineLessonItem } from '../lessonPlan'
import { CountingTray } from '../tools/CountingTray'
import { NumberLineTool } from '../tools/NumberLineTool'
import { TenFrame } from '../tools/TenFrame'
import { WordProblem } from '../tools/WordProblem'
import { Bundles } from '../tools/placeValue/Bundles'
import { BaseTen } from '../tools/placeValue/BaseTen'
import { PlaceValueChart } from '../tools/placeValue/PlaceValueChart'
import { PLACE_VALUE_TOOL_IDS, TASK_LABELS, type PlaceValueTask } from '../packs/maths/placeValue/items'
import type { ToolEvent } from '../tools/events'
import type { OfferedMode } from '../core/modes'

type WordFields = Partial<Pick<EngineLessonItem, 'storyType' | 'ladderLevel' | 'seed' | 'grade' | 'representation' | 'task'>>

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
  /** Ladder level of the tool (number line: 1 tens then zoom, 2 the child chooses; place value tools: 0 to 2, see their ladders). */
  toolLevel?: number
}

/** Picks the tool a lesson item asks for (number_line, counting_tray, ten_frame, word_problem, bundles, base_ten or place_value_chart) and plays it. */
export const EngineTool = ({ item, modes, allowNew = false, autoStart, grade, onNumbersChange, onNewStory, onEvent, toolLevel }: EngineToolProps) => {
  const tool = item.tool || getMethod(item.method).tool
  if (PLACE_VALUE_TOOL_IDS.includes(tool as (typeof PLACE_VALUE_TOOL_IDS)[number])) {
    const task = item.task as PlaceValueTask | undefined
    const pv = {
      task,
      numbers: task === 'compare' ? { a: item.numbers.a, b: item.numbers.b } : { a: item.numbers.a },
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
    return <PlaceValueChart {...pv} />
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
    return <WordProblem item={word} modes={modes} allowNew={allowNew} autoStart={autoStart} onNewStory={onNewStory} onEvent={onEvent} />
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
    return item.task === 'compare' ? `${label}: ${item.numbers.a} and ${item.numbers.b}` : `${label}: ${item.numbers.a}`
  }
  if (item.storyType) return makeStory({ storyType: item.storyType, grade: item.grade ?? 1, ladderLevel: item.ladderLevel ?? 3, seed: item.seed ?? 1 }).equation
  const t = getMethod(item.method).title(item.numbers)
  return t.after ? `${t.before}?${t.after}` : t.before.replace(/\s*[=:]\s*$/, '')
}
