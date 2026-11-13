import type { EngineMethod, EngineNumbers, MethodStage, MethodStep } from '../methods'

/** Group hops into runs of equal hops (used when a method gives no stages, or its stages do not match the hops). */
export const groupSteps = (plan: MethodStep[]): MethodStage[] => {
  const out: MethodStage[] = []
  for (const s of plan) {
    const last = out[out.length - 1]
    const dir = s.to > s.from ? 1 : -1
    if (last && last.size === s.size && (last.to > last.from ? 1 : -1) === dir && last.to === s.from) {
      last.to = s.to
      last.hops += 1
    } else out.push({ from: s.from, to: s.to, size: s.size, hops: 1 })
  }
  return out
}

/** The stages of a method's hops: the method's own when they add up, else the hops grouped into runs. */
export const stagesOf = (m: EngineMethod, n: EngineNumbers, plan: MethodStep[]): MethodStage[] => {
  try {
    const st = m.stages?.(n)
    if (st && st.length > 0 && st.reduce((a, s) => a + s.hops, 0) === plan.length) return st
  } catch {
    // fall through to grouping the hops
  }
  return groupSteps(plan)
}

/** The longest stretch of line level 0 draws: every one marked, at most 21 ticks. */
export const ONES_LINE_SPAN = 20

/** Every hop of a plan as hops of one, in the same direction (a hop of ten becomes ten hops of one). */
export const unitSteps = (plan: MethodStep[]): MethodStep[] =>
  plan.flatMap((s) => {
    const dir = s.to > s.from ? 1 : -1
    const out: MethodStep[] = []
    for (let v = s.from; v !== s.to; v += dir) out.push({ from: v, to: v + dir, size: 1 })
    return out
  })

/** Can level 0 (the fully marked ones line) play this method with these numbers? Not skip counting, and the whole line fits in 21 ticks. */
export const onesLineFits = (m: EngineMethod, n: EngineNumbers): boolean => {
  if (m.id === 'skip_count') return false
  try {
    const plan = m.steps(n)
    if (plan.length === 0) return false
    const ends = plan.flatMap((s) => [s.from, s.to])
    return Math.max(...ends) - Math.min(...ends) <= ONES_LINE_SPAN && unitSteps(plan).length > 0
  } catch {
    return false
  }
}

/** The method played on the ones line: the same numbers and answer, every hop a hop of one. */
export const onesLine = (m: EngineMethod, n: EngineNumbers): EngineMethod => {
  const unit = unitSteps(m.steps(n))
  return { ...m, steps: () => unit, stages: () => groupSteps(unit.map((s) => ({ ...s }))) }
}
