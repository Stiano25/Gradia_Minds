/**
 * Number line views: which part of the line to draw, and which ticks. Pure logic, no drawing.
 *
 * A view is uniform: every tick is the same distance from the next and every tick gets its number.
 * Hops of one show a small window (at most 21 ticks). Hops of 10, 100 or any other size get ticks at that
 * size, anchored on where the hops land. When the hop size changes (tens, then ones) the line moves to a
 * new view; going from bigger hops to ones, the view zooms into the last ten.
 * Pure and free of imports so the server tests can run it.
 */

export type ViewStage = { from: number; to: number; size: number; hops: number }

export type LineView = {
  /** First and last tick (the ends of the drawn window). */
  min: number
  max: number
  /** Distance between two ticks. */
  spacing: number
  /** Every tick, left to right; all of them are labelled. */
  ticks: number[]
  /** Which stages are drawn in this view. */
  stages: number[]
}

export const MAX_UNIT_TICKS = 21
/** A ones view that follows bigger hops shows at least this many numbers' worth of line (a whole ten). */
const ZOOM_SPAN = 10
const UNIT_PAD = 2

const range = (a: number, b: number, step: number) => {
  const out: number[] = []
  for (let v = a; v <= b; v += step) out.push(v)
  return out
}

export const buildViews = (stages: ViewStage[]): { views: LineView[]; stageView: number[] } => {
  const groups: { size: number; idx: number[] }[] = []
  stages.forEach((s, i) => {
    const g = groups[groups.length - 1]
    if (g && g.size === s.size) g.idx.push(i)
    else groups.push({ size: s.size, idx: [i] })
  })
  const stageView: number[] = Array(stages.length).fill(0)
  const views = groups.map((g, gi) => {
    g.idx.forEach((i) => (stageView[i] = gi))
    const ends = g.idx.flatMap((i) => [stages[i].from, stages[i].to])
    const lo = Math.min(...ends)
    const hi = Math.max(...ends)
    const last = stages[g.idx[g.idx.length - 1]]
    const down = last.to < last.from
    let ticks: number[]
    if (g.size === 1) {
      let L = lo
      let H = hi
      const zoom = gi > 0 && groups[gi - 1].size > 1
      if (zoom && H - L < ZOOM_SPAN) {
        if (down) L = H - ZOOM_SPAN
        else H = L + ZOOM_SPAN
      }
      // A little room at both ends, less when the hops already fill the line (never more than 21 ticks).
      const pad = Math.max(0, Math.min(UNIT_PAD, Math.floor((MAX_UNIT_TICKS - 1 - (H - L)) / 2)))
      ticks = range(Math.max(0, L - pad), H + pad, 1)
    } else {
      // lo is a landing, so every tick below stays in step with the hops.
      let first = lo - g.size
      while (first < 0) first += g.size
      ticks = range(first, hi + g.size, g.size)
    }
    return { min: ticks[0], max: ticks[ticks.length - 1], spacing: g.size, ticks, stages: g.idx }
  })
  return { views, stageView }
}
