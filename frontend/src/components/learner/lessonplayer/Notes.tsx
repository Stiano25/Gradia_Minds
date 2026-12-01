import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import type { NoteTone } from '@/pages/learner/player/types'

export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export interface NoteSpec {
  key: string
  text: string
  /** Part ids. Each id matches every element with that data-pid inside the stage. */
  targets: string[]
  side?: 'above' | 'below' | 'right' | 'left'
  tone?: NoteTone
  tilt?: number
  dist?: number
}

interface Arrow { d: string; head: string; len: number }
interface Placed { x: number; y: number; arrows: Arrow[] }

const f1 = (n: number) => n.toFixed(1)

/** Approximate length of a quadratic curve (for the self-drawing stroke). */
function qLen(sx: number, sy: number, cx: number, cy: number, ex: number, ey: number) {
  let len = 0, px = sx, py = sy
  for (let i = 1; i <= 16; i++) {
    const t = i / 16, u = 1 - t
    const x = u * u * sx + 2 * u * t * cx + t * t * ex
    const y = u * u * sy + 2 * u * t * cy + t * t * ey
    len += Math.hypot(x - px, y - py)
    px = x; py = y
  }
  return len
}

/**
 * Place a note beside its targets and compute one curved arrow per target, from the note edge to that
 * target's real position in the DOM. Arrows fan outward: two targets fan left and right, many fan from one point.
 */
function place(stage: HTMLElement, noteEl: HTMLElement, spec: NoteSpec): Placed | null {
  const sr = stage.getBoundingClientRect()
  const els = spec.targets.flatMap((id) => [...stage.querySelectorAll<HTMLElement>(`[data-pid="${id}"]`)])
  if (!els.length) return null
  const rs = els.map((e) => {
    const r = e.getBoundingClientRect()
    return { l: r.left - sr.left, t: r.top - sr.top, r: r.right - sr.left, b: r.bottom - sr.top, cx: (r.left + r.right) / 2 - sr.left }
  })
  const U = { l: Math.min(...rs.map((r) => r.l)), t: Math.min(...rs.map((r) => r.t)), r: Math.max(...rs.map((r) => r.r)), b: Math.max(...rs.map((r) => r.b)), cx: 0 }
  U.cx = (U.l + U.r) / 2
  const side = spec.side ?? 'above'
  const dist = spec.dist ?? 44
  const gap = 8
  const w = noteEl.offsetWidth, h = noteEl.offsetHeight
  let x: number, y: number
  if (side === 'above') { x = U.cx - w / 2; y = U.t - dist - h }
  else if (side === 'below') { x = U.cx - w / 2; y = U.b + dist }
  else if (side === 'right') { x = U.r + dist; y = U.t - h * 0.6 }
  else { x = U.l - dist - w; y = U.t - h * 0.6 }
  // Keep the whole note inside the stage so nothing is cropped.
  x = Math.max(2, Math.min(sr.width - w - 2, x))
  y = Math.max(0, y)
  const arrows: Arrow[] = rs.map((r, k) => {
    const spread = rs.length > 2 ? 0 : rs.length > 1 ? (k / (rs.length - 1) - 0.5) * Math.min(w * 0.7, (U.r - U.l) * 0.8) : 0
    let sx: number, sy: number, ex: number, ey: number
    if (side === 'above') { sx = x + w / 2 + spread; sy = y + h - 2; ex = r.cx; ey = r.t - gap }
    else if (side === 'below') { sx = x + w / 2 + spread; sy = y + 4; ex = r.cx; ey = r.b + gap }
    else if (side === 'right') { sx = x - 2; sy = y + h * 0.65; ex = r.r + gap * 0.5; ey = r.t + (r.b - r.t) * 0.3 }
    else { sx = x + w + 2; sy = y + h * 0.65; ex = r.l - gap * 0.5; ey = r.t + (r.b - r.t) * 0.3 }
    const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy) || 1
    let sign: number
    if (side === 'above') sign = dx < -3 ? 1 : dx > 3 ? -1 : 1
    else if (side === 'below') sign = dx < -3 ? -1 : 1
    else sign = dx / len < 0 ? 1 : -1
    const bow = (rs.length > 2 ? Math.min(10, len * 0.15) : Math.min(34, len * 0.4)) * sign
    const cx = (sx + ex) / 2 + (-dy / len) * bow
    const cy = (sy + ey) / 2 + (dx / len) * bow
    const a = Math.atan2(ey - cy, ex - cx), L = 11
    return {
      d: `M${f1(sx)},${f1(sy)} Q${f1(cx)},${f1(cy)} ${f1(ex)},${f1(ey)}`,
      head: `M${f1(ex - L * Math.cos(a - 0.55))},${f1(ey - L * Math.sin(a - 0.55))} L${f1(ex)},${f1(ey)} L${f1(ex - L * Math.cos(a + 0.55))},${f1(ey - L * Math.sin(a + 0.55))}`,
      len: qLen(sx, sy, cx, cy, ex, ey),
    }
  })
  return { x, y, arrows }
}

function NoteView({ spec, stageRef, tick }: { spec: NoteSpec; stageRef: RefObject<HTMLDivElement | null>; tick: number }) {
  const noteRef = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<Placed | null>(null)
  const drawn = useRef(false)
  const [maxW, setMaxW] = useState<number | undefined>(undefined)

  useLayoutEffect(() => {
    const stage = stageRef.current, el = noteRef.current
    if (!stage || !el) return
    setMaxW(stage.clientWidth - 4)
    const p = place(stage, el, spec)
    if (p) setPlaced(p)
  }, [spec, stageRef, tick, maxW])

  // Targets can move after the note lands (choices appear, groups slide): follow them.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      const el = noteRef.current
      if (!el) return
      const p = place(stage, el, spec)
      if (p) setPlaced(p)
    })
    ro.observe(stage)
    spec.targets.forEach((id) => stage.querySelectorAll(`[data-pid="${id}"]`).forEach((t) => ro.observe(t)))
    return () => ro.disconnect()
  }, [spec, stageRef])

  const arrowRefs = useRef<(SVGPathElement | null)[]>([])
  const headRefs = useRef<(SVGPathElement | null)[]>([])
  useEffect(() => {
    if (!placed || drawn.current) return
    drawn.current = true
    const rm = reducedMotion()
    placed.arrows.forEach((a, k) => {
      const path = arrowRefs.current[k], head = headRefs.current[k]
      if (!path || !head) return
      if (rm) { path.style.strokeDashoffset = '0'; head.style.opacity = '1'; return }
      path.animate([{ strokeDashoffset: a.len }, { strokeDashoffset: 0 }], { duration: 380, delay: 260 + k * 120, easing: 'ease-out', fill: 'forwards' })
      head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 600 + k * 120, fill: 'both' })
    })
  }, [placed])

  const tone = spec.tone && spec.tone !== 'plum' ? spec.tone : ''
  return (
    <>
      <div
        ref={noteRef}
        className={`tl-anno ${tone}`}
        data-note
        style={{
          ['--r' as string]: `${spec.tilt ?? -4}deg`,
          left: placed?.x ?? 0,
          top: placed?.y ?? 0,
          visibility: placed ? 'visible' : 'hidden',
          maxWidth: maxW,
        }}
      >
        {pp(spec.text)}
      </div>
      {placed && (
        <svg className="tl-annosvg" aria-hidden="true">
          <g className={`tl-annog ${tone}`}>
            {placed.arrows.map((a, k) => (
              <g key={k}>
                <path ref={(e) => { arrowRefs.current[k] = e }} d={a.d} style={{ strokeDasharray: a.len, strokeDashoffset: a.len }} />
                <path ref={(e) => { headRefs.current[k] = e }} d={a.head} style={{ opacity: 0 }} />
              </g>
            ))}
          </g>
        </svg>
      )}
    </>
  )
}

/** All handwritten notes for one stage. Waits for fonts and a settled layout before placing anything. */
export function NoteLayer({ stageRef, notes }: { stageRef: RefObject<HTMLDivElement | null>; notes: NoteSpec[] }) {
  const [ready, setReady] = useState(false)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => live && setReady(true)))
    if (typeof document !== 'undefined' && document.fonts?.ready) document.fonts.ready.then(settle)
    else settle()
    const onResize = () => setTick((t) => t + 1)
    window.addEventListener('resize', onResize)
    return () => { live = false; window.removeEventListener('resize', onResize) }
  }, [])
  if (!ready) return null
  return (
    <>
      {notes.map((n) => (
        <NoteView key={n.key} spec={n} stageRef={stageRef} tick={tick} />
      ))}
    </>
  )
}
