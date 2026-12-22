import type { PlayerNode } from './types'

/**
 * The screens "Show me step N" plays, as indexes into iDoScreens: the lesson's opening question, then the
 * screens that teach step N in lesson order. A worked example is used only when no screen is the step's own.
 * Empty when nothing teaches the step, so no button is offered.
 */
export function replayScreens(node: PlayerNode, stepNo: number): number[] {
  const screens = node.iDoScreens ?? []
  const id = node.steps[stepNo - 1]?.id.split('/')[1]
  if (!id) return []
  const pick = (key: 'steps' | 'stepsInExample') => screens.flatMap((sc, i) => (sc[key]?.includes(id) ? [i] : []))
  const own = pick('steps')
  const found = own.length ? own : pick('stepsInExample')
  if (!found.length) return []
  return found[0] === 0 ? found : [0, ...found]
}
