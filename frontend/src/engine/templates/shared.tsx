import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { ExerciseShellProps } from './ExerciseShell'

/** The four exercise templates. */
export type TemplateKind = 'drag' | 'tap' | 'draw' | 'story'

export type Pt = { x: number; y: number }
export type Box = Pt & { w: number; h: number }

/** The props every template shares (the shell's, minus what the template fills in itself). */
export type TemplateBase = Omit<ExerciseShellProps, 'stage' | 'footer' | 'phase'>

/** What a round can carry besides its objects. */
export type RoundExtras = {
  /** the lesson warns before this turn. */
  harder?: boolean
  /** The round summary line shown at the round's end ("68 is 6 tens and 8 ones"). */
  summary?: string
}

/** Builds each turn's round once and keeps it (turn 0 is the demo, 1 the turn together, then the alone turns). */
export const useRounds = <R,>(make: (turn: number) => R) => {
  const cache = useRef(new Map<number, R>())
  return (t: number): R => {
    let r = cache.current.get(t)
    if (!r) {
      r = make(t)
      cache.current.set(t, r)
    }
    return r
  }
}

/** Later calls, all cleared when the board goes away. */
export const useLater = () => {
  const ts = useRef<number[]>([])
  useEffect(() => {
    const list = ts.current
    return () => list.forEach((t) => window.clearTimeout(t))
  }, [])
  return (ms: number, fn: () => void) => {
    ts.current.push(window.setTimeout(fn, ms))
  }
}

/** The size in pixels of the box a board fills (1 unit = 1 pixel, so objects are real sizes on a phone). */
export const useBoxSize = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setSize({ w: Math.round(el.clientWidth), h: Math.round(el.clientHeight) })
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return { ref, ...size }
}

/**
 * Lay `count` objects out in rows that wrap, as big as fits (up to `max`) inside the w x h box starting at y0.
 * Objects are never smaller than `min` (default 64 px): with very many, they wrap onto more rows and `height` grows past h,
 * so the caller scrolls instead of shrinking them. `height` is the space the rows use, from y0.
 */
export const fitGrid = (count: number, w: number, h: number, o: { y0?: number; max?: number; gap?: number; min?: number } = {}) => {
  const { y0 = 0, max = 120, gap = 10, min = 64 } = o
  const n = Math.max(1, count)
  const low = Math.min(min, max)
  let size = low
  let per = Math.max(1, Math.floor((w + gap) / (low + gap)))
  for (let s = max; s >= low; s -= 2) {
    const p = Math.max(1, Math.floor((w + gap) / (s + gap)))
    const rows = Math.ceil(n / p)
    if (rows * (s + gap) - gap <= h) {
      size = s
      per = p
      break
    }
  }
  const rows = Math.ceil(n / per)
  const used = rows * (size + gap) - gap
  const top = y0 + Math.max(0, (h - used) / 2)
  const pts: Pt[] = Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / per)
    const inRow = r === rows - 1 ? n - r * per : per
    return { x: w / 2 + ((i % per) - (inRow - 1) / 2) * (size + gap), y: top + r * (size + gap) + size / 2 }
  })
  return { size, pts, height: y0 + Math.max(h, used) }
}

/** The finger from the colour sorting demo, as an svg group. (x, y) is the fingertip. */
export type FingerAt = { x: number; y: number; press?: boolean; ms?: number }
export const Finger = ({ at }: { at: FingerAt | null }) =>
  at ? (
    <g
      aria-hidden="true"
      style={{
        transform: `translate(${at.x}px, ${at.y}px) scale(${at.press ? 0.68 : 0.8}) translate(-48px, -2px)`,
        transition: `transform ${at.ms ?? 700}ms ease-in-out`,
        pointerEvents: 'none',
      }}
    >
      <path d="M38 10 a10 10 0 0 1 20 0 v34 h4 a9 9 0 0 1 9 9 v2 a9 9 0 0 1 9 9 v14 c0 14 -10 24 -26 24 h-10 c-12 0 -20 -6 -26 -16 l-12 -20 a8 8 0 0 1 13 -9 l9 10 z" fill="#FFFFFF" stroke="#14111F" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ) : null

/** The sun dashed ring that says "this one". */
export const Ring = ({ r }: { r: number }): ReactNode => (
  <circle r={r} fill="none" stroke="#FFC81E" strokeWidth={6} strokeDasharray="16 10" className="animate-pulse" />
)

/** Enter or Space runs `fn`. */
export const onKey = (e: { key: string; preventDefault: () => void }, fn: () => void) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    fn()
  }
}
