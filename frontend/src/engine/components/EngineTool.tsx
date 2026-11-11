import { getMethod } from '../methods'
import type { EngineLessonItem } from '../lessonPlan'
import { CountingTray } from '../tools/CountingTray'
import { NumberLineTool } from '../tools/NumberLineTool'
import { TenFrame } from '../tools/TenFrame'
import type { ToolEvent } from '../tools/events'
import type { OfferedMode } from '../core/modes'

type EngineToolProps = {
  item: Pick<EngineLessonItem, 'method' | 'tool' | 'thing' | 'numbers'>
  modes?: OfferedMode[]
  allowNew?: boolean
  autoStart?: boolean
  /** Learner grade (1-3), so new numbers fit it. */
  grade?: number
  onNumbersChange?: (n: EngineLessonItem['numbers']) => void
  onEvent?: (e: ToolEvent) => void
}

/** Picks the tool a lesson item asks for (number_line, counting_tray or ten_frame) and plays it. */
export const EngineTool = ({ item, modes, allowNew = false, autoStart, grade, onNumbersChange, onEvent }: EngineToolProps) => {
  const tool = item.tool || getMethod(item.method).tool
  const common = { thingId: item.thing, methodId: item.method, numbers: item.numbers, modes, allowNew, autoStart, grade, onNumbersChange, onEvent }
  if (tool === 'counting_tray') return <CountingTray {...common} />
  if (tool === 'ten_frame') return <TenFrame {...common} />
  return <NumberLineTool {...common} />
}

/** "34 − 8" style text for a lesson item, for lists and review. */
export const itemSum = (item: Pick<EngineLessonItem, 'method' | 'numbers'>) => {
  const t = getMethod(item.method).title(item.numbers)
  return t.after ? `${t.before}?${t.after}` : t.before.replace(/\s*[=:]\s*$/, '')
}
