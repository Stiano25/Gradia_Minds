import { getMethod } from '../methods'
import { makeStory } from '../packs/maths/storyMaker'
import type { EngineLessonItem } from '../lessonPlan'
import { CountingTray } from '../tools/CountingTray'
import { NumberLineTool } from '../tools/NumberLineTool'
import { TenFrame } from '../tools/TenFrame'
import { WordProblem } from '../tools/WordProblem'
import type { ToolEvent } from '../tools/events'
import type { OfferedMode } from '../core/modes'

type WordFields = Partial<Pick<EngineLessonItem, 'storyType' | 'ladderLevel' | 'seed' | 'grade' | 'representation'>>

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
  /** Number line ladder level (1 tens then zoom, 2 the child chooses the hop and the line). */
  toolLevel?: number
}

/** Picks the tool a lesson item asks for (number_line, counting_tray, ten_frame or word_problem) and plays it. */
export const EngineTool = ({ item, modes, allowNew = false, autoStart, grade, onNumbersChange, onNewStory, onEvent, toolLevel }: EngineToolProps) => {
  const tool = item.tool || getMethod(item.method).tool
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
  if (item.storyType) return makeStory({ storyType: item.storyType, grade: item.grade ?? 1, ladderLevel: item.ladderLevel ?? 3, seed: item.seed ?? 1 }).equation
  const t = getMethod(item.method).title(item.numbers)
  return t.after ? `${t.before}?${t.after}` : t.before.replace(/\s*[=:]\s*$/, '')
}
