/**
 * Open number line (number line ladder level 3): a blank line with no ticks. The child puts the start on it,
 * chooses the hop size and taps to draw each jump; the tool draws the arc and the landing label where the child
 * tapped. An open line is not to scale, so positions only have to be "proportional-ish": a hop of ten is drawn
 * longer than a hop of one, and there is always room left for the hops still to come. Pure logic (no drawing).
 * Mirrors backend/engine/packs/maths/openLine.js (generated: npm run gen:engine).
 *
 * Positions are in line units (the tool draws the line from `lo` to `hi`).
 */
import { hasLineDecisions, hundredCallout } from './decisions'

export type OpenStage = { from: number; to: number; size: number; hops: number }

export type OpenHop = {
  stage: number
  /** Which hop of its stage (0 first). */
  k: number
  from: number
  to: number
  size: number
  /** The last hop of its stage. */
  last: boolean
}

/** Every hop of a plan, in order. */
export const openHops = (stages: OpenStage[]): OpenHop[] =>
  stages.flatMap((s, si) => {
    const dir = s.to > s.from ? 1 : -1
    return Array.from({ length: s.hops }, (_, k) => ({
      stage: si,
      k,
      from: s.from + dir * s.size * k,
      to: s.from + dir * s.size * (k + 1),
      size: s.size,
      last: k === s.hops - 1,
    }))
  })

/** The shortest and longest a hop may be drawn, by hop size (so a bigger hop always looks bigger). */
export const MIN_HOP: Record<number, number> = { 1: 18, 10: 40, 100: 70 }
export const MAX_HOP: Record<number, number> = { 1: 36, 10: 100, 100: 170 }

/** 1 when the plan hops forward, -1 when it hops back. */
export const openDir = (stages: OpenStage[]): 1 | -1 => (stages[0] && stages[0].to < stages[0].from ? -1 : 1)

/** The most hops that fit on a line of this width at their shortest. */
const minTotal = (hops: OpenHop[]) => hops.reduce((s, h) => s + (MIN_HOP[h.size] ?? MIN_HOP[10]), 0)

/** Can the open line draw this plan? Hops of 1, 10 or 100, one way, and room for every hop on a line this wide. */
export const openLineFits = (stages: OpenStage[], width: number): boolean => {
  if (!hasLineDecisions(stages)) return false
  const dir = openDir(stages)
  if (!stages.every((s) => (s.to > s.from ? 1 : -1) === dir)) return false
  const hops = openHops(stages)
  return hops.length > 0 && minTotal(hops) <= width * 0.8
}

/** Where the start may be put: forward plans start in the left third, back plans in the right third. */
export const startZone = (dir: 1 | -1, lo: number, hi: number) => {
  const w = hi - lo
  return dir > 0 ? { min: lo + 12, max: lo + w * 0.3 } : { min: hi - w * 0.3, max: hi - 12 }
}

/**
 * Where the next landing may be drawn: the shortest hop for its size to the longest, but never so far that the hops
 * still to come would run off the end of the line. `after` are the hops that come after this one.
 */
export const landingWindow = (dir: 1 | -1, curX: number, hop: OpenHop, after: OpenHop[], lo: number, hi: number) => {
  const minStep = MIN_HOP[hop.size] ?? MIN_HOP[10]
  const maxStep = MAX_HOP[hop.size] ?? MAX_HOP[10]
  const reserve = minTotal(after)
  if (dir > 0) {
    const min = curX + minStep
    return { min, max: Math.max(min, Math.min(curX + maxStep, hi - reserve)) }
  }
  const max = curX - minStep
  return { min: Math.min(max, Math.max(curX - maxStep, lo + reserve)), max }
}

export const clampTo = (x: number, win: { min: number; max: number }) => Math.max(win.min, Math.min(win.max, x))

/** Where Show me draws a landing: a little under halfway between the shortest and longest hop for its size. */
export const defaultLanding = (dir: 1 | -1, curX: number, hop: OpenHop, after: OpenHop[], lo: number, hi: number) => {
  const win = landingWindow(dir, curX, hop, after, lo, hi)
  const ideal = curX + dir * ((MIN_HOP[hop.size] ?? 40) + ((MAX_HOP[hop.size] ?? 100) - (MIN_HOP[hop.size] ?? 40)) * 0.4)
  return clampTo(ideal, win)
}

/** What is said when a hop lands on a new ten or a new hundred (null for any other landing). */
export const landingCallout = (v: number, size: number): string | null => hundredCallout(v) ?? (size === 1 && v > 0 && v % 10 === 0 ? `${v}, a new ten!` : null)

/** A sentence that names the ten or hundred a stage crosses, e.g. "We cross 30, a ten." (null when it crosses none). */
export const stageCrossing = (s: OpenStage): string | null => {
  const step = s.size === 1 ? 10 : s.size === 10 ? 100 : 0
  if (!step) return null
  const lo = Math.min(s.from, s.to)
  const hi = Math.max(s.from, s.to)
  const word = step === 10 ? 'ten' : 'hundred'
  const first = Math.ceil(lo / step) * step
  for (let m = first; m <= hi; m += step) {
    if (m <= 0) continue
    // a mark the stage starts on is not crossed
    if (m === s.from) continue
    return m === s.to ? `We land on ${m}, a new ${word}.` : `We cross ${m}, a ${word}.`
  }
  return null
}

/** The number of hops per stage and in all. */
export const openHopCount = (stages: OpenStage[]) => stages.reduce((n, s) => n + s.hops, 0)
