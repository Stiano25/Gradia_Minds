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
  /** On a recap: every note that will be written on the card, so room is planned before they appear. */
  all?: { targets: string[]; side?: NoteSpec['side'] }[]
}

interface Arrow { d: string; head: string; len: number; pts: Pt[] }
interface Placed { x: number; y: number; arrows: Arrow[]; ok: boolean }

type Pt = [number, number]
const f1 = (n: number) => n.toFixed(1)

/** The arrows each note on a stage has drawn (as polylines in stage coordinates), so later notes keep their text and arrows off them. */
const arrowReg = new WeakMap<Element, Map<Element, Pt[][]>>()
/** Each note's last placement, with a summary of everything it was placed against. */
const lastPlaced = new WeakMap<Element, { sig: string; placed: Placed; dx: number; dy: number; pinned?: boolean }>()

/** The rows of a recap that some target ids sit on, top first. */
function rowsOf(stage: HTMLElement, ids: string[]): number[] {
  const rows = [...stage.querySelectorAll('.tl-recap > .tl-eq')]
  const on = ids.flatMap((id) => [...stage.querySelectorAll(`[data-pid="${id}"]`)].map((e) => rows.indexOf(e.closest('.tl-recap > .tl-eq')!)))
  return [...new Set(on.filter((i) => i >= 0))].sort((a, b) => a - b)
}

/**
 * Which notes of a recap stand in the gap between its rows. A note about both rows always does. A note about one row
 * belongs outside the pair, unless it cannot go there: its target is on a lower line of a wrapped row, or it asks for
 * the gap and another note already has the outer side. Only a card with a note about two rows is planned this way.
 */
function sharing(stage: HTMLElement, spec: NoteSpec) {
  const rows = [...stage.querySelectorAll('.tl-recap > .tl-eq')]
  const all = spec.all ?? []
  const on = all.map((o) => rowsOf(stage, o.targets))
  const mine = rowsOf(stage, spec.targets)
  const split = on.some((r) => r.length > 1) && mine.length > 0
  const inward = (i: number) => (on[i][0] === 0 ? all[i].side === 'below' : all[i].side !== 'below')
  const buried = (i: number) => {
    const row = rows[on[i][0]].getBoundingClientRect()
    const parts = all[i].targets.flatMap((id) => [...stage.querySelectorAll(`[data-pid="${id}"]`)]).map((e) => e.getBoundingClientRect())
    return parts.every((p) => (on[i][0] === 0 ? p.top - row.top : row.bottom - p.bottom) > p.height * 0.7)
  }
  const gapped = all.flatMap((_, i) => {
    if (!split || !on[i].length) return []
    const taken = () => on.some((r, j) => j !== i && r.length === 1 && r[0] === on[i][0] && !inward(j))
    return on[i].length > 1 || buried(i) || (inward(i) && taken()) ? [i] : []
  })
  // The targets are the same arrays the recap was given, so they tell the notes apart.
  const me = all.findIndex((o) => o.targets === spec.targets)
  return { split, mine, shared: gapped, between: gapped.includes(me), lane: gapped.indexOf(me) }
}

/** Height a gap between two rows needs on top of the note in it, for an arrow up and an arrow down. */
const ARROW_ROOM = 80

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
  if (apart(a, b, gap)) return false
  for (let i = 1; i < a.length; i++) {
    for (let j = 1; j < b.length; j++) {
      if (segCross(a[i - 1], a[i], b[j - 1], b[j])) return true
    }
  }
  for (const p of a) for (const q of b) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < gap) return true
  return false
}

/** Are two polylines too far apart to meet at all? */
function apart(a: Pt[], b: Pt[], gap: number): boolean {
  for (const i of [0, 1]) {
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity
    for (const p of a) { if (p[i] < a0) a0 = p[i]; if (p[i] > a1) a1 = p[i] }
    for (const p of b) { if (p[i] < b0) b0 = p[i]; if (p[i] > b1) b1 = p[i] }
    if (a0 - gap > b1 || b0 - gap > a1) return true
  }
  return false
}

/** How long one note may spend looking for a clear spot, so a crowded card never freezes a slow phone. */
const SEARCH_MS = 30
/** The same while fitting a finished recap above the sheet: a spot is harder to find on a tighter card. */
const FIT_SEARCH_MS = 60
/** All the time the fitting may take before it leaves the card as it is. */
const FIT_BUDGET_MS = 2500
/** Recap maths is never set smaller than this on screen to make it fit. */
const FIT_MIN_PX = 15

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
    // A highlighted base with a highlighted raised number: the yellow box reaches past the base (and arrows may graze
    // 3px), so keep well clear of it, or the arrow to the raised number runs along its underside.
    if (e.matches('.tl-recap .tl-base:is(.tl-hl, .tl-hlr)') && e.nextElementSibling?.matches('.tl-idx:is(.tl-hl, .tl-hlr)')) out.push({ l: b.l - 9, t: b.t, r: b.r + 9, b: b.b + 14 })
    else out.push(b)
  }
  stage.querySelectorAll(sel).forEach(add)
  stage.ownerDocument.querySelectorAll('input, textarea, [data-avoid]').forEach(add)
  // Every other word on the card (lines, the question, "and", the found-it sentence): line by line, not whole paragraphs.
  const walker = stage.ownerDocument.createTreeWalker(stage, NodeFilter.SHOW_TEXT)
  const range = stage.ownerDocument.createRange()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement
    if (!n.textContent?.trim() || !el || el.closest('[data-note], .tl-annosvg, .tl-toast, .sr-only, .tl-sr')) continue
    range.selectNodeContents(n)
    for (const r of range.getClientRects()) {
      if (r.width < 2 || r.height < 2) continue
      // The line box is taller than the letters.
      const cut = r.height * 0.15
      // Arrows are allowed to graze a box by 3px, which is fine for a tile but not for a letter: so words are widened by that.
      out.push({ l: (r.left - sr.left) / z - 3, t: (r.top + cut - sr.top) / z, r: (r.right - sr.left) / z + 3, b: (r.bottom - cut - sr.top) / z })
    }
  }
  return out
}

/**
 * Place a note beside its targets and compute one curved arrow per target, from the note edge to that
 * target's real position in the DOM. Arrows fan outward: two targets fan left and right, many fan from one point.
 * The note never covers a word or a number, its arrows run over nothing, and they stop short of their target.
 */
function place(stage: HTMLElement, noteEl: HTMLElement, spec: NoteSpec, searchMs = SEARCH_MS, within?: { lo: number; hi: number }): Placed | null {
  const sr = stage.getBoundingClientRect()
  // Measurements from getBoundingClientRect are on screen; the note's own left/top and sizes are in the stage's own px.
  // They differ when an ancestor is zoomed (the phone auto-fit sets CSS zoom), so everything is converted to stage px.
  const z = stage.offsetWidth > 0 && sr.width > 0 ? sr.width / stage.offsetWidth : 1
  const SW = sr.width / z, SH = sr.height / z
  const els = spec.targets.flatMap((id) => [...stage.querySelectorAll<HTMLElement>(`[data-pid="${id}"]`)])
  if (!els.length) return null
  const each = els.map((e) => {
    const r = e.getBoundingClientRect()
    return { l: (r.left - sr.left) / z, t: (r.top - sr.top) / z, r: (r.right - sr.left) / z, b: (r.bottom - sr.top) / z, cx: ((r.left + r.right) / 2 - sr.left) / z }
  })
  const U = { l: Math.min(...each.map((r) => r.l)), t: Math.min(...each.map((r) => r.t)), r: Math.max(...each.map((r) => r.r)), b: Math.max(...each.map((r) => r.b)), cx: 0 }
  U.cx = (U.l + U.r) / 2
  // On a card with a note about two rows, that note goes between them and, where they can, the others stay outside.
  const { split, shared, mine, between, lane } = sharing(stage, spec)
  const recapRows = [...stage.querySelectorAll<HTMLElement>('.tl-recap > .tl-eq')]
  // A whole group of tiles takes one arrow to the group: one each would run across the tiles in front.
  // A group spread over two rows takes one arrow to each row.
  const rs = each.length <= 3 ? each : mine.length < 2 ? [U] : mine.map((row) => {
    const on = each.filter((_, i) => els[i].closest('.tl-recap > .tl-eq') === recapRows[row])
    const l = Math.min(...on.map((r) => r.l)), r = Math.max(...on.map((o) => o.r))
    return { l, r, t: Math.min(...on.map((o) => o.t)), b: Math.max(...on.map((o) => o.b)), cx: (l + r) / 2 }
  })
  const dist = spec.dist ?? 44
  const gap = TIP_GAP
  // A tilted note reaches above and below its own box, so it is placed as the taller box that holds it.
  const lean = Math.ceil((Math.sin((Math.abs(spec.tilt ?? -4) * Math.PI) / 180) * noteEl.offsetWidth) / 2)
  const w = noteEl.offsetWidth, h = noteEl.offsetHeight + 2 * lean
  // Recap notes keep a margin from the card edge (their rows are wide, so a note over an end would otherwise touch it).
  const minX = stage.querySelector('.tl-recap') ? 12 : 2
  const maxX = Math.max(minX, SW - w - minX)
  let x: number, y: number
  const want = !split || mine.length > 1 ? spec.side ?? 'above' : (mine[0] === 0) !== between ? 'above' : 'below'
  if (want === 'above') { x = U.cx - w / 2; y = U.t - dist - h }
  else if (want === 'below') { x = U.cx - w / 2; y = U.b + dist }
  else if (want === 'right') { x = U.r + dist; y = U.t - h * 0.6 }
  else { x = U.l - dist - w; y = U.t - h * 0.6 }
  // Several notes about two rows stand side by side between them, in the order they are written.
  if (between && shared.length > 1) x = minX + (lane * (maxX - minX)) / (shared.length - 1)
  // Keep the whole note inside the stage so nothing is cropped.
  x = Math.max(minX, Math.min(maxX, x))
  y = Math.max(0, y)
  // Where on the card this note belongs: between the rows it is about, or outside the pair.
  const rowRects = recapRows.map((e) => {
    const r = e.getBoundingClientRect()
    return { t: (r.top - sr.top) / z, b: (r.bottom - sr.top) / z }
  })
  const band = !split ? null
    : between ? { lo: rowRects[Math.max(0, mine[mine.length - 1] - 1)].b, hi: rowRects[Math.max(1, mine[mine.length - 1])].t }
    : mine[0] === 0 ? { lo: -Infinity, hi: rowRects[0].b }
    : { lo: rowRects[mine[0]].t, hi: Infinity }
  const inBand = (py: number) => !band || (py >= band.lo - 1 && py + h <= band.hi + 1)
  const obs = obstacles(stage, sr, z, noteEl)
  // Arrows other notes have already drawn: this note and its arrows keep clear of them.
  const others: Pt[][] = []
  arrowReg.get(stage)?.forEach((lines, el) => { if (el !== noteEl) others.push(...lines) })
  const otherBoxes: Box[] = others.flatMap((l) => l.slice(1).map((p, i) => ({ l: Math.min(p[0], l[i][0]) - 2, t: Math.min(p[1], l[i][1]) - 2, r: Math.max(p[0], l[i][0]) + 2, b: Math.max(p[1], l[i][1]) + 2 })))
  // Nothing moved since this note was last placed: keep it where it is.
  const sig = JSON.stringify([w, h, SW, SH, rs, obs, others], (_, v) => (typeof v === 'number' ? Math.round(v) : v))
  const last = lastPlaced.get(noteEl)
  if (last && last.sig === sig) return last.placed
  // A note of a fitted recap stays exactly where the fit put it, for as long as the fit holds.
  if (last?.pinned && stage.dataset.tight) return last.placed
  // What each arrow must not run over: everything except the box that holds its own target.
  const blockers = rs.map((r) => obs.filter((o) => !(o.l <= r.l + 1 && o.t <= r.t + 1 && o.r >= r.r - 1 && o.b >= r.b - 1)))
  // The other rows of maths on the card, to tell when an arrow would pass a whole row, over its words or numbers.
  const parts = [...stage.querySelectorAll<HTMLElement>('[data-pid]')].map((e) => {
    const r = e.getBoundingClientRect()
    return { t: (r.top - sr.top) / z, b: (r.bottom - sr.top) / z, w: r.width }
  })
  const passed = (r: { t: number; b: number }, py: number) =>
    parts.some((o) => o.w > 0 && ((o.t >= r.b - 2 && o.b <= py + 2) || (o.b <= r.t + 2 && o.t >= py + h - 2)))
  /**
   * The arrows for a note placed at (px,py). Each leaves from the side of the note that faces its own target, so a note
   * between two rows points up to one and down to the other. A few curves are tried until one runs over nothing.
   */
  const build = (px: number, py: number, limit = Infinity) => {
    const own: Box = { l: px, t: py, r: px + w, b: py + h }
    let bad = 0
    const arrows: Arrow[] = []
    // On a recap every target gets its arrow, whatever the spot: a poor spot is scored, never answered by leaving an
    // arrow out. Elsewhere an arrow that would pass a whole row is left out, and its target keeps its highlight.
    const skip = rs.map((r) => !recapRows.length && passed(r, py))
    // At least one arrow is always drawn: the one to the nearest target. Such a spot counts against itself.
    if (skip.every(Boolean)) {
      skip[rs.reduce((m, r, i) => (Math.abs(r.t - py) < Math.abs(rs[m].t - py) ? i : m), 0)] = false
      bad++
    }
    rs.every((r, k) => {
      if (skip[k]) return true
      const side = py + h <= r.t + 2 ? 'above' : py >= r.b - 2 ? 'below' : px >= r.r - 2 ? 'right' : px + w <= r.l + 2 ? 'left' : want
      const vertical = side === 'above' || side === 'below'
      const inNote = (v: number) => Math.max(px + 12, Math.min(px + w - 12, v))
      const spread = rs.length > 2 ? 0 : rs.length > 1 ? (k / (rs.length - 1) - 0.5) * Math.min(w * 0.7, (U.r - U.l) * 0.8) : 0
      // Where on the note's edge the arrow may start. First choice: just beside the target, so it does not run back across the words.
      const starts = vertical
        ? [rs.length > 1 ? px + w / 2 + spread : inNote(r.cx + (px + w / 2 > r.cx ? 16 : -16)), inNote(r.cx), px + w / 2, px + 12, px + w - 12]
        : [py + h * 0.65, py + h * 0.3, py + h * 0.9]
      // Where along the target the tip may land. Notes that share a target each take their own part of it.
      const along = (v: number) => Math.max(r.l + 4, Math.min(r.r - 4, v))
      const tips = vertical && between && shared.length > 1
        ? [along(r.l + ((lane + 0.5) / shared.length) * (r.r - r.l)), r.cx, along(px + w / 2), r.l + 4, r.r - 4]
        : [r.cx]
      let best: Arrow | null = null, bestBad = Infinity
      // Wider bends last: a long arrow may have to swing round something in its way.
      for (const bend of Math.abs(py - r.t) > 90 ? [1, -1, 0.35, -0.35, 2.2, -2.2] : [1, -1, 0.35, -0.35]) {
        for (const [at, tip] of tips.flatMap((tx) => starts.map((a) => [a, tx] as const))) {
          let sx: number, sy: number, ex: number, ey: number
          if (side === 'above') { sx = at; sy = py + h + 1; ex = tip; ey = r.t - gap }
          else if (side === 'below') { sx = at; sy = py - 1; ex = tip; ey = r.b + gap }
          else if (side === 'right') { sx = px - 2; sy = at; ex = r.r + gap; ey = r.t + (r.b - r.t) * 0.3 }
          else { sx = px + w + 2; sy = at; ex = r.l - gap; ey = r.t + (r.b - r.t) * 0.3 }
          const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy) || 1
          let sign: number
          if (side === 'above') sign = dx < -3 ? 1 : dx > 3 ? -1 : 1
          else if (side === 'below') sign = dx < -3 ? -1 : 1
          else sign = dx / len < 0 ? 1 : -1
          const bow = (rs.length > 2 ? Math.min(10, len * 0.15) : Math.min(34, len * 0.4)) * sign * bend
          const cx = (sx + ex) / 2 + (-dy / len) * bow
          const cy = (sy + ey) / 2 + (dx / len) * bow
          const pts = qPts(sx, sy, cx, cy, ex, ey)
          const box = { l: Math.min(sx, cx, ex) - 6, t: Math.min(sy, cy, ey) - 6, r: Math.max(sx, cx, ex) + 6, b: Math.max(sy, cy, ey) + 6 }
          let n = 0
          for (const o of blockers[k]) if (hits(box, o, 0) && lineHitsBox(pts, o)) n++
          // Nor may it sweep through the words of what it points at, on the way to the tip.
          for (const t of rs) if (lineHitsBox(pts, t)) n++
          if (recapRows.length && passed(r, py)) n++
          if (n >= bestBad) continue
          for (const l of others) if (linesMeet(pts, l, 6)) n++
          for (const a of arrows) if (linesMeet(pts.slice(0, -3), a.pts.slice(0, -3), 4)) n++
          if (pts.some(([qx]) => qx < 2 || qx > SW - 2)) n++
          // Nor may it arc past its tip and graze the highlight it points at.
          if (side === 'above' ? pts.some(([, qy]) => qy > ey + 3) : side === 'below' && pts.some(([, qy]) => qy < ey - 3)) n++
          if (lineHitsBox(pts, { l: own.l - 3, t: own.t - 1, r: own.r + 3, b: own.b + 1 })) n++
          // A very short arrow is only a tick, and its head reaches back into the words.
          if (len < 26) n++
          // It has to travel away from the note: a flat arrow from a note tight against its target runs back over it.
          if ((side === 'above' ? dy : side === 'below' ? -dy : side === 'right' ? -dx : dx) < 14) n++
          if (n >= bestBad) continue
          const a = Math.atan2(ey - cy, ex - cx), L = 11
          bestBad = n
          best = {
            d: `M${f1(sx)},${f1(sy)} Q${f1(cx)},${f1(cy)} ${f1(ex)},${f1(ey)}`,
            head: `M${f1(ex - L * Math.cos(a - 0.55))},${f1(ey - L * Math.sin(a - 0.55))} L${f1(ex)},${f1(ey)} L${f1(ex - L * Math.cos(a + 0.55))},${f1(ey - L * Math.sin(a + 0.55))}`,
            len: qLen(sx, sy, cx, cy, ex, ey),
            pts,
          }
          if (n === 0) break
        }
        if (bestBad === 0) break
      }
      bad += bestBad
      arrows.push(best!)
      return bad < limit
    })
    return { arrows, bad }
  }
  const boxFree = (cx: number, cy: number, clr: number) => {
    const b = { l: cx, t: cy, r: cx + w, b: cy + h }
    return !obs.some((o) => hits(b, o, clr)) && !otherBoxes.some((o) => hits(b, o, 4))
  }
  /** At least how long the arrows from (cx,cy) must be, plus a little for straying from where the note wants to be. */
  const stacked = Math.max(...rs.map((r) => r.t)) > Math.min(...rs.map((r) => r.b))
  const cost = (cx: number, cy: number) =>
    rs.reduce((t, r) => t + Math.hypot(Math.max(r.l - cx - w, 0, cx - r.r), Math.max(r.t - cy - h, 0, cy - r.b)), 0) / (stacked ? 1 : rs.length) +
    // A note about two rows belongs between them, so the side it asked for counts for less.
    (stacked ? 0.2 : 0.6) * Math.hypot(cx - x, cy - y)
  /** The closest spot where the note has `clr` px of room and its arrows run over nothing; failing that, the one that runs over least. */
  const search = () => {
    const spots: { x: number; y: number; c: number }[] = [{ x, y, c: -1 }]
    const top = Math.max(0, SH - h - 2)
    for (let cy = 0; cy <= top; cy += 10) for (let cx = minX; cx <= maxX; cx += 10) spots.push({ x: cx, y: cy, c: cost(cx, cy) })
    // Between two rows the free height is often only a few px, so the middle of it is tried too.
    if (between && band) for (let cx = minX; cx <= maxX; cx += 5) {
      const cy = (band.lo + band.hi - h) / 2
      spots.push({ x: cx, y: cy, c: cost(cx, cy) })
    }
    spots.sort((a, b) => a.c - b.c)
    // A recap being fitted keeps each note in the gap between rows where it was.
    const fitting = within ? spots.filter((p) => p.y >= within.lo && p.y + h <= within.hi) : spots
    const banded = fitting.filter((p) => inBand(p.y))
    // A note about two rows never leaves the gap. Another may, if there is nowhere else for it.
    const passes = between || !split ? [banded] : [banded, fitting]
    let least: { x: number; y: number } | null = null, leastBad = Infinity
    // A note already placed stays beside its target as long as that spot is still clear, so notes do not jump about.
    if (last?.placed.ok) {
      const px = Math.max(minX, Math.min(maxX, rs[0].l + last.dx)), py = Math.max(0, Math.min(top, rs[0].t + last.dy))
      if (inBand(py) && boxFree(px, py, 4) && !build(px, py).bad) return { x: px, y: py }
    }
    for (const tried of passes) {
      for (const clr of [CLEAR, 4]) {
        const until = performance.now() + searchMs
        for (const p of tried) {
          if (!boxFree(p.x, p.y, clr)) continue
          const { bad } = build(p.x, p.y, leastBad)
          if (!bad) return p
          if (bad < leastBad) { least = p; leastBad = bad }
          if (performance.now() > until) break
        }
      }
    }
    return least
  }
  const best = search()
  if (best) { x = best.x; y = best.y }
  else if (between && band) y = (band.lo + band.hi - h) / 2
  // Never let a nudge push the note out of the bottom of the stage.
  y = Math.max(0, Math.min(y, SH - h - 2))
  const { arrows, bad } = build(x, y)
  const ok = !bad && boxFree(x, y, 4) && inBand(y)
  let reg = arrowReg.get(stage)
  if (!reg) arrowReg.set(stage, (reg = new Map()))
  reg.set(noteEl, arrows.map((a) => a.pts))
  const placed = { x, y: y + lean, arrows, ok }
  lastPlaced.set(noteEl, { sig, placed, dx: x - rs[0].l, dy: y - rs[0].t })
  return placed
}

/** Most extra room a stage may be given, on each of its top and bottom, for its notes. */
const ROOM_MAX = 150

/** A note could not be placed clear of everything: give the stage a little more room on the side the note wants. Returns false at the limit. */
function growRoom(stage: HTMLElement, below: boolean): boolean {
  const key = below ? 'noteExtraB' : 'noteExtraT'
  const extra = Number(stage.dataset[key] || 0)
  if (extra >= ROOM_MAX) return false
  // Room above the maths goes under the "I do" label, not over it, so a note never has to point across the label.
  const tag = below ? null : stage.querySelector<HTMLElement>(':scope > .tl-stage-tag')
  // Likewise a note under the maths goes between it and the sentence that says what was found.
  const said = below ? stage.querySelector<HTMLElement>(':scope > p.tl-note') : null
  const el = said ?? (tag && getComputedStyle(tag).position === 'static' ? tag : stage)
  const prop = el === said ? 'marginTop' : el === tag ? 'marginBottom' : below ? 'paddingBottom' : 'paddingTop'
  const baseKey = below ? 'noteBaseB' : 'noteBaseT'
  if (!stage.dataset[baseKey]) stage.dataset[baseKey] = String(parseFloat(getComputedStyle(el)[prop]) || 0)
  const next = extra + 30
  stage.dataset[key] = String(next)
  el.style[prop] = `${Number(stage.dataset[baseKey]) + next}px`
  // Stacked rows of a recap also move apart: a note that belongs to both goes between them.
  const recap = stage.querySelector<HTMLElement>('.tl-recap')
  if (recap) {
    if (!stage.dataset.noteGap) stage.dataset.noteGap = String(parseFloat(getComputedStyle(recap).rowGap) || 0)
    const grown = Number(stage.dataset.noteExtraT || 0) + Number(stage.dataset.noteExtraB || 0)
    recap.style.rowGap = `${Math.max(Number(stage.dataset.sharedGap || 0), Number(stage.dataset.noteGap) + Math.min(ROOM_MAX, grown * 0.7))}px`
  }
  return true
}

/** Before a note about two rows is placed, the rows move far enough apart to hold it and an arrow to each. */
function openGap(stage: HTMLElement, noteEl: HTMLElement, spec: NoteSpec) {
  const recap = stage.querySelector<HTMLElement>('.tl-recap')
  if (!recap || stage.dataset.tight || !sharing(stage, spec).between) return
  const need = noteEl.offsetHeight + ARROW_ROOM
  if (need <= Number(stage.dataset.sharedGap || 0)) return
  if (!stage.dataset.noteGap) stage.dataset.noteGap = String(parseFloat(getComputedStyle(recap).rowGap) || 0)
  stage.dataset.sharedGap = String(need)
  if (need <= (parseFloat(getComputedStyle(recap).rowGap) || 0)) return
  recap.style.rowGap = `${need}px`
  // The rows have moved: every note looks again.
  stage.dispatchEvent(new Event('tl-room'))
}

/** Room on the side the note wants first, then on the other. */
function makeRoom(stage: HTMLElement, spec: NoteSpec) {
  // A recap fitted above the sheet keeps its size.
  if (stage.dataset.tight) return
  const below = spec.side === 'below'
  // Everything on the stage has moved: every note looks again.
  if (growRoom(stage, below) || growRoom(stage, !below)) stage.dispatchEvent(new Event('tl-room'))
}

function resetRoom(stage: HTMLElement | null) {
  if (!stage || !(stage.dataset.noteBaseT || stage.dataset.noteBaseB || stage.dataset.noteGap || stage.dataset.tight)) return
  if (stage.dataset.tight) {
    delete stage.dataset.tight
    stage.querySelectorAll<HTMLElement>('.tl-recap > .tl-eq').forEach((r) => { r.style.zoom = ''; r.style.marginTop = '' })
    const card = stage.querySelector<HTMLElement>('.tl-recap')
    if (card) card.style.marginTop = ''
  }
  stage.style.paddingTop = ''
  stage.style.paddingBottom = ''
  const tag = stage.querySelector<HTMLElement>(':scope > .tl-stage-tag')
  if (tag) tag.style.marginBottom = ''
  const said = stage.querySelector<HTMLElement>(':scope > p.tl-note')
  if (said) said.style.marginTop = ''
  const recap = stage.querySelector<HTMLElement>('.tl-recap')
  if (recap) recap.style.rowGap = ''
  for (const k of ['noteBaseT', 'noteBaseB', 'noteExtraT', 'noteExtraB', 'noteGap', 'sharedGap']) delete stage.dataset[k]
}

/** Each note on a stage, so a finished recap can be laid out again as a whole. */
const specOf = new WeakMap<Element, NoteSpec>()

/** The sheet's top edge when the sheet lies under the card (on a wide screen it sits beside it), else null. */
export function sheetTop(stage: HTMLElement): { root: HTMLElement; top: number } | null {
  const root = stage.closest<HTMLElement>('.tl-root.fixed')
  const d = stage.closest('.tl-col')?.querySelector('.tl-dockbar')?.getBoundingClientRect()
  const c = stage.getBoundingClientRect()
  if (!root || !d || !(d.left < c.right - 40 && d.right > c.left + 40)) return null
  return { root, top: root.getBoundingClientRect().bottom - d.height }
}

/** The lowest edge of any note or row of recap maths, on screen. */
export const lowestOnCard = (stage: HTMLElement) =>
  Math.max(0, ...[...stage.querySelectorAll('[data-note], .tl-recap > .tl-eq')].map((e) => e.getBoundingClientRect().bottom))

/**
 * A finished recap that runs under the sheet is laid out again in the space above it: first with the room shared out
 * afresh between the rows, and only then with slightly smaller maths. A layout is taken only when every note finds a
 * clear spot and keeps all its arrows; if none does, the card is left as it was. Each try is made and undone in one
 * task, so nothing half-done is ever painted. Returns a function that stops it.
 */
function fitRecap(stage: HTMLElement): () => void {
  let timer = 0
  const stop = () => window.clearTimeout(timer)
  const recap = stage.querySelector<HTMLElement>(':scope > .tl-recap')
  const sheet = sheetTop(stage)
  if (!recap || !sheet || stage.dataset.tight) return stop
  const { root } = sheet
  // The recap scrolled after each note as it was written; a finished one rests at the top, title and all.
  const toTop = () => root.scrollTo?.({ top: 0, behavior: 'smooth' })
  if (lowestOnCard(stage) + root.scrollTop <= sheet.top - 2) { toTop(); return stop }
  const rows = [...recap.querySelectorAll<HTMLElement>(':scope > .tl-eq')]
  const notes = [...stage.querySelectorAll<HTMLElement>('[data-note]')]
  if (!rows.length || notes.some((n) => !specOf.has(n))) return stop
  const screenZoom = stage.offsetWidth > 0 ? stage.getBoundingClientRect().width / stage.offsetWidth : 1
  let spent = 0
  // What the fitted card must keep: the gap between rows each note is in, the order down the card, and the row each
  // drawn arrow ends on.
  const rowBoxes = () => {
    const top = stage.getBoundingClientRect().top
    return rows.map((r) => { const b = r.getBoundingClientRect(); return { t: (b.top - top) / screenZoom, b: (b.bottom - top) / screenZoom } })
  }
  const middle = (n: HTMLElement) => n.offsetTop + n.offsetHeight / 2
  const bandOf = (y: number, boxes: { t: number; b: number }[]) => boxes.filter((r) => (r.t + r.b) / 2 < y).length
  const endRow = (pts: Pt[] | undefined, boxes: { t: number; b: number }[]) => {
    if (!pts) return -1
    const y = pts[pts.length - 1][1]
    const far = boxes.map((r) => Math.max(r.t - y, 0, y - r.b))
    return far.indexOf(Math.min(...far))
  }
  const boxesBefore = rowBoxes()
  const bands = notes.map((n) => bandOf(middle(n), boxesBefore))
  const order = notes.map((_, i) => i).sort((a, b) => middle(notes[a]) - middle(notes[b]))
  // Only the arrows the child can see count: one added after a note first drew itself stays undrawn.
  const drawnBefore = notes.map((n) => [...(n.nextElementSibling?.querySelectorAll<SVGPathElement>('g > g > path:last-child') ?? [])]
    .flatMap((head, j) => (head.style.opacity === '1' || head.getAnimations().length > 0 ? [{ j, row: endRow(arrowReg.get(stage)?.get(n)?.[j], boxesBefore) }] : [])))

  // How many notes sit above the first row, between each pair, and under the last: each gap gets room to match.
  const wanted = Array<number>(rows.length + 1).fill(0)
  bands.forEach((band) => { wanted[band]++ })
  // A gap with a note about two rows in it must be tall enough for the note and both its arrows. Such notes stand side
  // by side, so they need the height of the tallest, not of all of them.
  const across = wanted.map((_, i) => Math.max(0, ...notes.map((n, j) => (bands[j] === i && sharing(stage, specOf.get(n)!).between ? n.offsetHeight + ARROW_ROOM - 8 : 0))))
  const demand = wanted.map((k, i) => (across[i] ? Math.max(across[i], 14 + 76) : (i === 0 ? 46 : 14) + k * 76))
  const ends = (i: number) => i === 0 || i === rows.length
  const shares = [
    demand,
    demand.map((d, i) => (ends(i) ? d : d * 1.5)),
    demand.map((d, i) => (ends(i) ? d * 1.5 : d)),
    demand.map((d, i) => (i === rows.length ? d * 1.8 : d)),
    demand.map((d, i) => (i === 0 ? d * 1.8 : d)),
    demand.map(() => 1),
  ]
  const tries = [1, 0.9, 0.82, 0.74].flatMap((k) => shares.map((share) => ({ k, share })))

  const attempt = ({ k, share }: (typeof tries)[number]): boolean => {
    const scroll = root.scrollTop
    const kept = arrowReg.get(stage)
    const was = notes.map((n) => ({ last: lastPlaced.get(n), css: n.style.cssText }))
    const stageCss = stage.style.cssText, recapCss = recap.style.cssText, rowCss = rows.map((r) => r.style.cssText)
    const undo = () => {
      stage.style.cssText = stageCss
      recap.style.cssText = recapCss
      rows.forEach((r, i) => { r.style.cssText = rowCss[i] })
      notes.forEach((n, i) => { n.style.cssText = was[i].css; if (was[i].last) lastPlaced.set(n, was[i].last!); else lastPlaced.delete(n) })
      if (kept) arrowReg.set(stage, kept)
      delete stage.dataset.tight
      root.scrollTop = scroll
    }
    stage.dataset.tight = '1'
    root.scrollTop = 0
    // A row already shrunk to the card's width is left at that size.
    const scale = rows.map((r) => (!r.style.fontSize && parseFloat(getComputedStyle(r).fontSize) * screenZoom * k >= FIT_MIN_PX ? k : 1))
    if (k < 1 && scale.every((v) => v === 1)) { undo(); return false }
    rows.forEach((r, i) => { r.style.zoom = scale[i] < 1 ? String(scale[i]) : ''; r.style.marginTop = '' })
    recap.style.marginTop = '0px'
    recap.style.rowGap = '0px'
    const room = (sheet.top - stage.getBoundingClientRect().top) / screenZoom - 6
    const rowsH = rows.reduce((t, r) => t + r.getBoundingClientRect().height / screenZoom, 0)
    const free = room - rowsH
    const total = share.reduce((a, b) => a + b, 0)
    // Never more than a comfortable amount: spare height stays spare.
    const used = Math.min(free, demand.reduce((a, b) => a + b, 0) * 1.25)
    const slot = share.map((v) => Math.floor((used * v) / total))
    // The gaps that hold a note about two rows take their height first.
    slot.forEach((v, i) => {
      for (let j = 0; v < across[i] && j < slot.length; j++) {
        const spare = j === i || across[j] ? 0 : Math.min(across[i] - slot[i], slot[j] - (j ? 0 : 40))
        if (spare > 0) { slot[j] -= spare; slot[i] += spare }
      }
    })
    if (free < 0 || slot[0] < 40 || slot.some((v, i) => v < across[i])) { undo(); return false }
    stage.style.paddingTop = `${slot[0]}px`
    stage.style.paddingBottom = `${slot[rows.length]}px`
    rows.forEach((r, i) => { if (i) r.style.marginTop = `${slot[i] / scale[i]}px` })
    arrowReg.set(stage, new Map())
    notes.forEach((n) => { lastPlaced.delete(n); n.style.visibility = 'hidden' })
    const boxes = rowBoxes()
    const clear = notes.every((n, i) => {
      const within = { lo: bands[i] ? boxes[bands[i] - 1].b : 0, hi: bands[i] < rows.length ? boxes[bands[i]].t : Infinity }
      const p = place(stage, n, specOf.get(n)!, FIT_SEARCH_MS, within)
      if (!p || !p.ok || drawnBefore[i].some(({ j, row }) => endRow(p.arrows[j]?.pts, boxes) !== row)) return false
      n.style.left = `${p.x}px`
      n.style.top = `${p.y}px`
      n.style.visibility = 'visible'
      return bandOf(middle(n), boxes) === bands[i]
    })
    const sameOrder = order.every((i, k) => !k || middle(notes[order[k - 1]]) <= middle(notes[i]))
    // A highlight reaches a little past its row: the first row also stays clear of the screen label.
    const tag = stage.querySelector(':scope > .tl-stage-tag')?.getBoundingClientRect()
    const clearOfTag = !tag || rows[0].getBoundingClientRect().top >= tag.bottom + 8 * screenZoom
    if (!clear || !sameOrder || !clearOfTag || lowestOnCard(stage) > sheet.top - 4) { undo(); return false }
    notes.forEach((n) => { const fitted = lastPlaced.get(n); if (fitted) fitted.pinned = true })
    // Kept: the notes on screen are told to look again, and find the spots just chosen.
    notes.forEach((n, i) => { n.style.cssText = was[i].css })
    stage.dispatchEvent(new Event('tl-room'))
    return true
  }
  const next = (i: number) => {
    // Nothing clean: the card is left as it was, shown from the top, and "More below" takes over.
    if (i >= tries.length || spent > FIT_BUDGET_MS) { toTop(); return }
    const t0 = performance.now()
    if (attempt(tries[i])) return
    spent += performance.now() - t0
    timer = window.setTimeout(() => next(i + 1), 0)
  }
  next(0)
  return stop
}

/** The widest a note may be on this card, so a long one wraps instead of running off it. */
function widthFor(stage: HTMLElement, spec: NoteSpec) {
  // Recap notes on a phone also wrap early, which leaves a way past them for the other notes' arrows.
  if (stage.querySelector('.tl-recap')) {
    const most = Math.min(stage.clientWidth - 28, stage.clientWidth < 440 ? 240 : 420)
    // Several notes about two rows share the width of the card.
    const { shared, between } = sharing(stage, spec)
    return between && shared.length > 1 ? Math.min(most, Math.floor((stage.clientWidth - 24 - 8 * (shared.length - 1)) / shared.length)) : most
  }
  return stage.clientWidth - 12
}

function NoteView({ spec, stageRef, tick }: { spec: NoteSpec; stageRef: RefObject<HTMLDivElement | null>; tick: number }) {
  const noteRef = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<Placed | null>(null)
  const drawn = useRef(false)
  const [maxW, setMaxW] = useState<number | undefined>(undefined)

  useEffect(() => {
    if (noteRef.current) specOf.set(noteRef.current, spec)
  }, [spec])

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
    // Room for the margin kept at each side, so a long note wraps instead of running off the card.
    setMaxW(widthFor(stage, spec))
    openGap(stage, el, spec)
    const p = place(stage, el, spec)
    if (p) {
      settle(p)
      if (!p.ok) makeRoom(stage, spec)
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
        // The card can get narrower after the note was written (the phone auto-fit).
        setMaxW(widthFor(stage, spec))
        openGap(stage, el, spec)
        const p = place(stage, el, spec)
        if (p) {
          settle(p)
          if (!p.ok) makeRoom(stage, spec)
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
    stage.addEventListener('tl-room', rerun)
    stage.addEventListener('transitionend', rerun, true)
    const poll = window.setInterval(rerun, 300)
    const stopPoll = window.setTimeout(() => window.clearInterval(poll), 4500)
    return () => {
      stage.removeEventListener('animationend', rerun, true)
      stage.removeEventListener('tl-room', rerun)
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
    if (!placed) return
    if (drawn.current) {
      // An arrow that was not there for the drawing-on is shown at once.
      placed.arrows.forEach((_, k) => {
        const path = arrowRefs.current[k], head = headRefs.current[k]
        if (path && head && !path.getAnimations().length) { path.style.strokeDashoffset = '0'; head.style.opacity = '1' }
      })
      return
    }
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
export function NoteLayer({ stageRef, notes, fit }: { stageRef: RefObject<HTMLDivElement | null>; notes: NoteSpec[]; fit?: boolean }) {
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
  // A finished recap (and again after the screen changes size) is fitted above the sheet.
  useEffect(() => {
    if (!fit || !ready) return
    let stop = () => {}
    const timer = window.setTimeout(() => { if (stageRef.current) stop = fitRecap(stageRef.current) }, 400)
    return () => { window.clearTimeout(timer); stop() }
  }, [fit, ready, tick, stageRef])
  if (!ready) return null
  return (
    <>
      {notes.map((n) => (
        <NoteView key={n.key} spec={n} stageRef={stageRef} tick={tick} />
      ))}
    </>
  )
}
