import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { PathMap, PathMapStep } from '@/types'

export type StopStatus = 'done' | 'current' | 'locked'

export type Box = { x: number; y: number; w: number; h: number }
export type Pt = { x: number; y: number }

export const LEARN_PATH = '/learner/learn'

/**
 * Guided path (Grades 1-3 with unit data): the map with its units standing in as sections, so every board draws
 * one stretch per unit and ends it with a badge. Older grades, or a map without units, come back unchanged.
 */
export const isGuided = (map: PathMap): boolean => map.grade >= 1 && map.grade <= 3 && !!map.units && map.units.length > 0

export const guidedView = (map: PathMap): PathMap =>
  isGuided(map) ? { ...map, sections: map.units!.map((u) => ({ key: u.id, title: u.title, done: u.done, total: u.total, steps: u.steps })) } : map

/** The current stop is the one named by currentStepId, not just any step marked current. */
export const statusOf = (step: PathMapStep, currentStepId: string | null): StopStatus => {
  if (currentStepId && step.id === currentStepId) return 'current'
  if (step.state === 'done') return 'done'
  return 'locked'
}

/**
 * Which section to focus: the one holding currentStepId; otherwise the first with
 * work left (current step belongs to another grade); otherwise the last one.
 */
export const focusSectionIndex = (map: PathMap): number => {
  const { sections, currentStepId } = map
  if (sections.length === 0) return -1
  if (currentStepId) {
    const i = sections.findIndex((s) => s.steps.some((st) => st.id === currentStepId))
    if (i >= 0) return i
  }
  const open = sections.findIndex((s) => s.done < s.total)
  return open >= 0 ? open : sections.length - 1
}

export const sectionHasCurrent = (map: PathMap, sectionIdx: number) =>
  !!map.currentStepId && !!map.sections[sectionIdx]?.steps.some((s) => s.id === map.currentStepId)

/** Index of the step the road is "done up to" inside a section. -1 means none. */
export const progressIndex = (map: PathMap, sectionIdx: number): number => {
  const section = map.sections[sectionIdx]
  if (!section) return -1
  const cur = section.steps.findIndex((s) => s.id === map.currentStepId)
  if (cur >= 0) return cur
  let last = -1
  section.steps.forEach((s, i) => {
    if (s.state === 'done') last = i
  })
  return last
}

/** Layout width of an element (ignores transforms), 0 until measured. Updates on resize. */
export const useMeasuredWidth = (ref: RefObject<HTMLElement | null>) => {
  const [width, setWidth] = useState(0)
  const observed = useRef<HTMLElement | null>(null)
  const ro = useRef<ResizeObserver | null>(null)
  const cleanup = useRef<(() => void) | null>(null)
  // Runs after every render: if the element behind the ref changed (or first appeared), re-attach.
  useLayoutEffect(() => {
    const el = ref.current
    if (el === observed.current) return
    ro.current?.disconnect()
    cleanup.current?.()
    observed.current = el
    if (!el) return
    const update = (w: number) => {
      const r = Math.round(w)
      if (r > 0) setWidth(r)
    }
    update(el.clientWidth)
    ro.current = new ResizeObserver((entries) => {
      const e = entries[entries.length - 1]
      update(e ? e.contentRect.width : el.clientWidth)
    })
    ro.current.observe(el)
    // The first layout can still settle after mount (scrollbar, sidebar width): re-read a few times.
    const timers = [0, 100, 400, 1000].map((ms) => window.setTimeout(() => update(el.clientWidth), ms))
    const onResize = () => update(el.clientWidth)
    window.addEventListener('resize', onResize)
    cleanup.current = () => {
      timers.forEach((t) => window.clearTimeout(t))
      window.removeEventListener('resize', onResize)
    }
  })
  useLayoutEffect(
    () => () => {
      ro.current?.disconnect()
      cleanup.current?.()
      observed.current = null
    },
    [],
  )
  return width
}

/** Current value of the learner scale (--ev-s, 0.8 to 1) for JS geometry; follows resize and zoom. */
export const useEvScale = () => {
  const read = () => {
    const h = typeof window === 'undefined' ? 1100 : window.innerHeight
    return Math.min(1, Math.max(0.8, 0.8 + (h - 600) * 0.0004))
  }
  const [v, setV] = useState(read)
  useLayoutEffect(() => {
    const on = () => setV(read())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return Math.round(v * 100) / 100
}

export const useElementWidth = (ref: RefObject<HTMLElement | null>, fallback: number) => {
  const w = useMeasuredWidth(ref)
  return w > 0 ? w : fallback
}

/** Smooth road through points (Catmull-Rom converted to cubic beziers). */
export const roadPath = (pts: Pt[]): string => {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M${pts[0].x},${pts[0].y}`
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
  }
  return d
}

/** One road segment as an SVG path string (same curve roadPath draws between pts[i] and pts[i + 1]). */
const segmentPath = (pts: Pt[], i: number): string => {
  const p0 = pts[i - 1] ?? pts[i]
  const p1 = pts[i]
  const p2 = pts[i + 1]
  const p3 = pts[i + 2] ?? p2
  const c1x = p1.x + (p2.x - p0.x) / 6
  const c1y = p1.y + (p2.y - p0.y) / 6
  const c2x = p2.x - (p3.x - p1.x) / 6
  const c2y = p2.y - (p3.y - p1.y) / 6
  return `M${p1.x.toFixed(1)},${p1.y.toFixed(1)} C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
}

const curveLength = (d: string): number | null => {
  if (typeof document === 'undefined') return null
  try {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    el.setAttribute('d', d)
    const len = el.getTotalLength()
    return Number.isFinite(len) ? len : null
  } catch {
    return null
  }
}

/** Fraction of the road covered up to point index `upTo`: measured along the drawn curve (chord length as a fallback). */
export const roadFraction = (pts: Pt[], upTo: number): number => {
  if (pts.length < 2 || upTo <= 0) return 0
  let total = 0
  let part = 0
  for (let i = 0; i < pts.length - 1; i++) {
    const len = curveLength(segmentPath(pts, i)) ?? Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y)
    total += len
    if (i < upTo) part += len
  }
  return total > 0 ? Math.min(1, part / total) : 0
}

export const stopMetrics = (status: StopStatus, scale = 1) => {
  const w = Math.round((status === 'current' ? 104 : 84) * scale)
  const topH = w * 0.58
  const off = status === 'current' ? 14 : 11
  const cy = topH / 2 + 1
  const h = topH + off + 2
  return { w, topH, off, cy, h }
}

export const TAG_SPACE = 40

/** Rectangle a stop occupies, centred on road point (x, y). Includes the "You're here" tag. */
export const stopBox = (x: number, y: number, status: StopStatus, scale = 1): Box => {
  const m = stopMetrics(status, scale)
  const box = { x: x - m.w / 2, y: y - m.cy, w: m.w, h: m.h }
  if (status === 'current') {
    box.y -= TAG_SPACE
    box.h += TAG_SPACE
  }
  return box
}

export const LABEL_H = 42
export const LABEL_MAX = 140
const GAP = 8
const EDGE = 12

/** Box of the "You're here" tag above a current stop, so labels can avoid it. */
export const tagBox = (stop: Box): Box => ({ x: stop.x + stop.w / 2 - 50, y: stop.y, w: 100, h: TAG_SPACE - 4 })

export const estimateLabelWidth = (text: string, maxW = LABEL_MAX) => Math.min(maxW, Math.round(text.length * 7.6 + 20))

export type LabelSide = 'below' | 'above' | 'right' | 'left'

export type LabelRequest = {
  id: string
  text: string
  /** Box of the thing the label belongs to. */
  anchor: Box
  prefer: LabelSide[]
}

const hit = (a: Box, b: Box, pad = 4) =>
  a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y

/**
 * Places each label beside its anchor on the first side where it stays inside the
 * container, avoids every stop box and every earlier label, and fits its text.
 * If no side fits the full text, the label is narrowed (ellipsis) rather than overlapping.
 */
/** Lines a label needs at width w (text estimated, up to 3; the pill clamps beyond that). */
export const labelLines = (text: string, w: number) => Math.min(3, Math.max(1, Math.ceil((text.length * 7.8) / Math.max(40, w - 18))))
export const labelHeight = (text: string, w: number) => Math.max(34, labelLines(text, w) * 17 + 12)

export const solveLabels = (
  reqs: LabelRequest[],
  obstacles: Box[],
  width: number,
  height: number,
  opts: { maxW?: number; labelH?: number } = {},
): Record<string, Box> => {
  const placed: Record<string, Box> = {}
  const others = (id: string, anchor: Box) => [
    ...obstacles.filter((o) => o !== anchor),
    ...Object.entries(placed)
      .filter(([k]) => k !== id)
      .map(([, b]) => b),
  ]
  for (const req of reqs) {
    const want = estimateLabelWidth(req.text, opts.maxW)
    const a = req.anchor
    const cx = a.x + a.w / 2
    const cy = a.y + a.h / 2
    const hOf = (w: number) => labelHeight(req.text, w)
    let bestFit: Box | null = null
    let bestNarrow: Box | null = null
    for (const side of req.prefer) {
      let box: Box
      if (side === 'below' || side === 'above') {
        const w = Math.min(want, width - 2 * EDGE)
        const mk = (bw: number): Box => {
          const h = hOf(bw)
          return {
            x: Math.max(EDGE, Math.min(cx - bw / 2, width - EDGE - bw)),
            y: side === 'below' ? a.y + a.h + GAP : a.y - GAP - h,
            w: bw,
            h,
          }
        }
        box = mk(w)
        // Too wide to clear a neighbour: narrow it (taller, more lines) until it clears, down to 72px.
        for (let nw = w - 8; nw >= 72 && others(req.id, a).some((o) => hit(box, o)); nw -= 8) box = mk(nw)
      } else if (side === 'right') {
        const x = a.x + a.w + 10
        const w = Math.min(want, width - EDGE - x)
        const h = hOf(w)
        box = { x, y: cy - h / 2, w, h }
      } else {
        const right = a.x - 10
        const w = Math.min(want, right - EDGE)
        const h = hOf(w)
        box = { x: right - w, y: cy - h / 2, w, h }
      }
      if (box.w < 72 || box.y < 2 || box.y + box.h > height - 2) continue
      if (others(req.id, a).some((o) => hit(box, o))) continue
      if (box.w >= want) {
        bestFit = box
        break
      }
      if (!bestNarrow || box.w > bestNarrow.w) bestNarrow = box
    }
    const fh = hOf(72)
    placed[req.id] = bestFit ?? bestNarrow ?? {
      x: Math.max(EDGE, Math.min(cx - 36, width - EDGE - 72)),
      y: Math.min(height - fh - 2, a.y + a.h + GAP),
      w: 72,
      h: fh,
    }
  }
  return placed
}
