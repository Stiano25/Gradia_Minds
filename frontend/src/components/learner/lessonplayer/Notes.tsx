import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { Hand } from './handwritten'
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

interface Arrow { d: string; head: string; len: number; pts: Pt[] }
interface Placed { x: number; y: number; arrows: Arrow[]; ok: boolean }

type Pt = [number, number]
const f1 = (n: number) => n.toFixed(1)

/** The arrows each note on a stage has drawn (as polylines in stage coordinates), so later notes keep their text and arrows off them. */
const arrowReg = new WeakMap<Element, Map<Element, Pt[][]>>()

/** Points along a quadratic curve. */
function qPts(sx: number, sy: number, cx: number, cy: number, ex: number, ey: number, n = 14): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t
    out.push([u * u * sx + 2 * u * t * cx + t * t * ex, u * u * sy + 2 * u * t * cy + t * t * ey])
  }
  return out
}

/** Do segments p1-p2 and p3-p4 cross? */
function segCross(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const o = (p: Pt, q: Pt, r: Pt) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0
}

/** Does the polyline pass through the box? */
const lineHitsBox = (pts: Pt[], o: Box) => pts.some((p, i) => i > 0 && segHitsBox(pts[i - 1][0], pts[i - 1][1], p[0], p[1], o))

/** Do two polylines cross, or run closer than `gap` px? */
function linesMeet(a: Pt[], b: Pt[], gap: number): boolean {
  for (let i = 1; i < a.length; i++) {
    for (let j = 1; j < b.length; j++) {
      if (segCross(a[i - 1], a[i], b[j - 1], b[j])) return true
    }
  }
  for (const p of a) for (const q of b) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < gap) return true
  return false
}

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

interface Box { l: number; t: number; r: number; b: number }

/** Room kept between a note and anything it must not cover. */
const CLEAR = 12
/** Arrow tips stop this far short of the edge of what they point at. */
const TIP_GAP = 10

const hits = (a: Box, o: Box, clr: number) => a.l < o.r + clr && a.r > o.l - clr && a.t < o.b + clr && a.b > o.t - clr

/** Does the segment (x1,y1)-(x2,y2) pass through the box (shrunk a little)? */
function segHitsBox(x1: number, y1: number, x2: number, y2: number, o: Box): boolean {
  const l = o.l + 3, r = o.r - 3, t = o.t + 3, b = o.b - 3
  if (r <= l || b <= t) return false
  let t0 = 0, t1 = 1
  const dx = x2 - x1, dy = y2 - y1
  for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, b - y1]] as const) {
    if (p === 0) { if (q < 0) return false }
    else {
      const k = q / p
      if (p < 0) { if (k > t1) return false; if (k > t0) t0 = k }
      else { if (k < t0) return false; if (k < t1) t1 = k }
    }
  }
  return true
}

/** Everything a note must stay clear of, in stage coordinates: the maths parts, tiles, choices, groups, inputs and other notes. */
function obstacles(stage: HTMLElement, sr: DOMRect, z: number, self: HTMLElement): Box[] {
  const sel = '[data-pid], [data-tile], .tl-tile, .tl-grp, .tl-cg, .tl-csrc, .tl-tray, .tl-ctray, .tl-chip, .tl-qrow, .tl-rule, .tl-mistake, input, textarea, [data-avoid], [data-note]'
  const seen = new Set<Element>()
  const out: Box[] = []
  const add = (e: Element) => {
    if (seen.has(e) || e === self || self.contains(e)) return
    seen.add(e)
    // A note that has not been placed yet is hidden at the corner: it is not in anyone's way.
    if (e.hasAttribute('data-note') && getComputedStyle(e).visibility === 'hidden') return
    const r = e.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) return
    const b = { l: (r.left - sr.left) / z, t: (r.top - sr.top) / z, r: (r.right - sr.left) / z, b: (r.bottom - sr.top) / z }
    // Ignore anything wholly outside the stage (page-level inputs scrolled far away).
    if (b.r < -40 || b.l > sr.width / z + 40 || b.b < -80 || b.t > sr.height / z + 80) return
    out.push(b)
  }
  stage.querySelectorAll(sel).forEach(add)
  stage.ownerDocument.querySelectorAll('input, textarea, [data-avoid]').forEach(add)
  return out
}

/**
 * Move a note until it clears every obstacle by CLEAR px. Tries right, left, above, then below, each time stepping
 * past whatever it still overlaps. Returns the first position with nothing overlapping, or null if every direction fails.
 */
function nudge(x: number, y: number, w: number, h: number, obs: Box[], minX: number, maxX: number): { x: number; y: number } | null {
  const free = (cx: number, cy: number) => !obs.some((o) => hits({ l: cx, t: cy, r: cx + w, b: cy + h }, o, CLEAR))
  if (free(x, y)) return { x, y }
  for (const dir of ['right', 'left', 'above', 'below'] as const) {
    let cx = x, cy = y
    for (let i = 0; i < 14; i++) {
      const hit = obs.find((o) => hits({ l: cx, t: cy, r: cx + w, b: cy + h }, o, CLEAR))
      if (!hit) return { x: cx, y: cy }
      const px = cx, py = cy
      if (dir === 'right') cx = hit.r + CLEAR + 1
      else if (dir === 'left') cx = hit.l - w - CLEAR - 1
      else if (dir === 'above') cy = hit.t - h - CLEAR - 1
      else cy = hit.b + CLEAR + 1
      cx = Math.max(minX, Math.min(maxX, cx))
      cy = Math.max(0, cy)
      if (cx === px && cy === py) break
    }
    if (free(cx, cy)) return { x: cx, y: cy }
  }
  return null
}

/**
 * Place a note beside its targets and compute one curved arrow per target, from the note edge to that
 * target's real position in the DOM. Arrows fan outward: two targets fan left and right, many fan from one point.
 * The note never covers a number: it is nudged clear of every part, tile and input, and arrows stop short of their target.
 */
function place(stage: HTMLElement, noteEl: HTMLElement, spec: NoteSpec): Placed | null {
  const sr = stage.getBoundingClientRect()
  // Measurements from getBoundingClientRect are on screen; the note's own left/top and sizes are in the stage's own px.
  // They differ when an ancestor is zoomed (the phone auto-fit sets CSS zoom), so everything is converted to stage px.
  const z = stage.offsetWidth > 0 && sr.width > 0 ? sr.width / stage.offsetWidth : 1
  const SW = sr.width / z, SH = sr.height / z
  const els = spec.targets.flatMap((id) => [...stage.querySelectorAll<HTMLElement>(`[data-pid="${id}"]`)])
  if (!els.length) return null
  const rs = els.map((e) => {
    const r = e.getBoundingClientRect()
    return { l: (r.left - sr.left) / z, t: (r.top - sr.top) / z, r: (r.right - sr.left) / z, b: (r.bottom - sr.top) / z, cx: ((r.left + r.right) / 2 - sr.left) / z }
  })
  const U = { l: Math.min(...rs.map((r) => r.l)), t: Math.min(...rs.map((r) => r.t)), r: Math.max(...rs.map((r) => r.r)), b: Math.max(...rs.map((r) => r.b)), cx: 0 }
  U.cx = (U.l + U.r) / 2
  const dist = spec.dist ?? 44
  const gap = TIP_GAP
  const w = noteEl.offsetWidth, h = noteEl.offsetHeight
  // Recap notes keep a margin from the card edge (their rows are wide, so a note over an end would otherwise touch it).
  const minX = stage.querySelector('.tl-recap') ? 12 : 2
  const maxX = Math.max(minX, SW - w - minX)
  let x: number, y: number
  const want = spec.side ?? 'above'
  if (want === 'above') { x = U.cx - w / 2; y = U.t - dist - h }
  else if (want === 'below') { x = U.cx - w / 2; y = U.b + dist }
  else if (want === 'right') { x = U.r + dist; y = U.t - h * 0.6 }
  else { x = U.l - dist - w; y = U.t - h * 0.6 }
  // Keep the whole note inside the stage so nothing is cropped.
  x = Math.max(minX, Math.min(maxX, x))
  y = Math.max(0, y)
  const obs = obstacles(stage, sr, z, noteEl)
  const moved = nudge(x, y, w, h, obs, minX, maxX)
  if (moved) { x = moved.x; y = moved.y }
  // Arrows other notes have already drawn: this note and its arrows keep clear of them.
  const others: Pt[][] = []
  arrowReg.get(stage)?.forEach((lines, el) => { if (el !== noteEl) others.push(...lines) })
  const otherBoxes: Box[] = others.flatMap((l) => l.slice(1).map((p, i) => ({ l: Math.min(p[0], l[i][0]) - 2, t: Math.min(p[1], l[i][1]) - 2, r: Math.max(p[0], l[i][0]) + 2, b: Math.max(p[1], l[i][1]) + 2 })))
  const otherNotes: Box[] = [...stage.querySelectorAll<HTMLElement>('[data-note]')]
    .filter((e) => e !== noteEl && getComputedStyle(e).visibility !== 'hidden')
    .map((e) => { const r = e.getBoundingClientRect(); return { l: (r.left - sr.left) / z, t: (r.top - sr.top) / z, r: (r.right - sr.left) / z, b: (r.bottom - sr.top) / z } })
  const blockers = obs.filter((o) => !rs.some((r) => o.l <= r.l + 1 && o.t <= r.t + 1 && o.r >= r.r - 1 && o.b >= r.b - 1))
  /** The arrows for a note placed at (px,py). The side they leave from follows where the note really is. */
  const build = (px: number, py: number) => {
    const side: 'above' | 'below' | 'right' | 'left' =
      py + h <= U.t + 2 ? 'above' : py >= U.b - 2 ? 'below' : px >= U.r - 2 ? 'right' : px + w <= U.l + 2 ? 'left' : want
    const arrows: Arrow[] = rs.map((r, k) => {
      const spread = rs.length > 2 ? 0 : rs.length > 1 ? (k / (rs.length - 1) - 0.5) * Math.min(w * 0.7, (U.r - U.l) * 0.8) : 0
      let sx: number, sy: number, ex: number, ey: number
      // One target: the arrow leaves the note just beside the target, so it runs down (or up) to it and not back across the words.
      const from = rs.length > 1 ? px + w / 2 + spread : Math.max(px + 12, Math.min(px + w - 12, r.cx + (px + w / 2 > r.cx ? 16 : -16)))
      if (side === 'above') { sx = from; sy = py + h + 1; ex = r.cx; ey = r.t - gap }
      else if (side === 'below') { sx = from; sy = py + 1; ex = r.cx; ey = r.b + gap }
      else if (side === 'right') { sx = px - 2; sy = py + h * 0.65; ex = r.r + gap; ey = r.t + (r.b - r.t) * 0.3 }
      else { sx = px + w + 2; sy = py + h * 0.65; ex = r.l - gap; ey = r.t + (r.b - r.t) * 0.3 }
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
        pts: qPts(sx, sy, cx, cy, ex, ey),
      }
    })
    return { side, arrows }
  }
  const boxFree = (cx: number, cy: number) => {
    const b = { l: cx, t: cy, r: cx + w, b: cy + h }
    return !obs.some((o) => hits(b, o, CLEAR)) && !otherBoxes.some((o) => hits(b, o, 4))
  }
  // Tier 1: the note box is clear and every arrow, as drawn, misses all other text, notes and arrows.
  const tier1 = (cx: number, cy: number) =>
    boxFree(cx, cy) &&
    build(cx, cy).arrows.every((a) => !blockers.some((o) => lineHitsBox(a.pts, o)) && !others.some((l) => linesMeet(a.pts, l, 6)))
  // Tier 2: box clear of everything and the straight line to each target is clear.
  const tier2 = (cx: number, cy: number) =>
    boxFree(cx, cy) && rs.every((r) => !blockers.some((o) => segHitsBox(cx + w / 2, cy + h / 2, r.cx, (r.t + r.b) / 2, o)))
  const search = (ok: (cx: number, cy: number) => boolean) => {
    const top = Math.max(0, SH - h - 2)
    let best: { x: number; y: number } | null = null, bestD = Infinity
    for (let cy = 0; cy <= top; cy += 6) {
      for (let cx = minX; cx <= maxX; cx += 6) {
        const d = Math.hypot(cx - x, cy - y)
        if (d < bestD && ok(cx, cy)) { best = { x: cx, y: cy }; bestD = d }
      }
    }
    return best
  }
  /** Settled: the note box is clear of everything and no arrow crosses another note or arrow. */
  const settled = (cx: number, cy: number) =>
    boxFree(cx, cy) &&
    build(cx, cy).arrows.every((a) => !otherNotes.some((o) => lineHitsBox(a.pts, o)) && !others.some((l) => linesMeet(a.pts, l, 6)))
  if (!tier1(x, y)) {
    const best = search(tier1) ?? (tier2(x, y) ? null : search(tier2)) ?? (boxFree(x, y) ? null : search(boxFree))
    if (best) { x = best.x; y = best.y }
  }
  // Never let a nudge push the note out of the bottom of the stage.
  y = Math.max(0, Math.min(y, SH - h - 2))
  const { arrows } = build(x, y)
  const ok = settled(x, y)
  let reg = arrowReg.get(stage)
  if (!reg) arrowReg.set(stage, (reg = new Map()))
  reg.set(noteEl, arrows.map((a) => a.pts))
  return { x, y, arrows, ok }
}

/** Most extra room a stage may be given, on each of its top and bottom, for its notes. */
const ROOM_MAX = 150

/** A note could not be placed clear of everything: give the stage a little more room on the side the note wants. Returns false at the limit. */
function growRoom(stage: HTMLElement, below: boolean): boolean {
  const key = below ? 'noteExtraB' : 'noteExtraT'
  const extra = Number(stage.dataset[key] || 0)
  if (extra >= ROOM_MAX) return false
  const pad = below ? 'paddingBottom' : 'paddingTop'
  const baseKey = below ? 'noteBaseB' : 'noteBaseT'
  if (!stage.dataset[baseKey]) stage.dataset[baseKey] = String(parseFloat(getComputedStyle(stage)[pad]) || 0)
  const next = extra + 30
  stage.dataset[key] = String(next)
  stage.style[pad] = `${Number(stage.dataset[baseKey]) + next}px`
  return true
}

function resetRoom(stage: HTMLElement | null) {
  if (!stage || !(stage.dataset.noteBaseT || stage.dataset.noteBaseB)) return
  stage.style.paddingTop = ''
  stage.style.paddingBottom = ''
  for (const k of ['noteBaseT', 'noteBaseB', 'noteExtraT', 'noteExtraB']) delete stage.dataset[k]
}

function NoteView({ spec, stageRef, tick }: { spec: NoteSpec; stageRef: RefObject<HTMLDivElement | null>; tick: number }) {
  const noteRef = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<Placed | null>(null)
  const drawn = useRef(false)
  const [maxW, setMaxW] = useState<number | undefined>(undefined)

  // Only re-render when the note really moved, so observers never feed on their own result.
  const settle = (p: Placed) =>
    setPlaced((old) =>
      old && Math.abs(old.x - p.x) < 0.5 && Math.abs(old.y - p.y) < 0.5 && old.arrows.length === p.arrows.length && old.arrows.every((a, i) => a.d === p.arrows[i].d)
        ? old
        : p
    )

  useLayoutEffect(() => {
    const stage = stageRef.current, el = noteRef.current
    if (!stage || !el) return
    setMaxW(stage.clientWidth - 4)
    const p = place(stage, el, spec)
    if (p) {
      settle(p)
      if (!p.ok) growRoom(stage, spec.side === 'below')
    }
  }, [spec, stageRef, tick, maxW])

  // Targets can move after the note lands (choices appear, groups slide) and content can change: follow them.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const noteEl = noteRef.current
    let raf = 0
    const rerun = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = noteRef.current
        if (!el) return
        const p = place(stage, el, spec)
        if (p) {
          settle(p)
          if (!p.ok) growRoom(stage, spec.side === 'below')
        }
      })
    }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(rerun) : null
    ro?.observe(stage)
    if (ro) spec.targets.forEach((id) => stage.querySelectorAll(`[data-pid="${id}"]`).forEach((t) => ro.observe(t)))
    // Content change (tiles added, choices shown, other notes written). Changes made by notes themselves are ignored.
    const mo = typeof MutationObserver !== 'undefined'
      ? new MutationObserver((recs) => {
          const own = (n: Node) => {
            const e = n instanceof Element ? n : n.parentElement
            return !!e?.closest('[data-note], .tl-annosvg')
          }
          if (recs.every((r) => own(r.target) && [...r.addedNodes, ...r.removedNodes].every(own))) return
          rerun()
        })
      : null
    mo?.observe(stage, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'], characterData: true })
    // Things can also slide into place without changing size (centred content, entrance animations): look again when
    // an animation or transition ends and a few times while the screen settles.
    stage.addEventListener('animationend', rerun, true)
    stage.addEventListener('transitionend', rerun, true)
    const poll = window.setInterval(rerun, 300)
    const stopPoll = window.setTimeout(() => window.clearInterval(poll), 4500)
    return () => {
      stage.removeEventListener('animationend', rerun, true)
      stage.removeEventListener('transitionend', rerun, true)
      window.clearInterval(poll)
      window.clearTimeout(stopPoll)
      cancelAnimationFrame(raf)
      if (noteEl) arrowReg.get(stage)?.delete(noteEl)
      ro?.disconnect()
      mo?.disconnect()
    }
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
        <Hand text={pp(spec.text)} />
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
    const onResize = () => { resetRoom(stageRef.current); setTick((t) => t + 1) }
    window.addEventListener('resize', onResize)
    return () => { live = false; window.removeEventListener('resize', onResize); resetRoom(stageRef.current) }
  }, [stageRef])
  if (!ready) return null
  return (
    <>
      {notes.map((n) => (
        <NoteView key={n.key} spec={n} stageRef={stageRef} tick={tick} />
      ))}
    </>
  )
}
