/**
 * The Grade 1 colour-sorting game: one demo (Vibe shows a ball), one guided turn, three on your own = 4 stars, then the ending
 * (Well done card, rainbow slide, goggles, slide to the sun button with three mini Vibes, brand wipe). Ported from the agreed
 * prototype. It drives the SVG that BallSort.tsx renders, and Vibe through his handle. Every duration comes from VIBE_T.
 * Wrong answers never show red: the ball wobbles and rolls home, and Vibe does the "no".
 */
import { decisionResult } from '../../core/decision'
import type { ThingColour } from '../../things/catalog'
import { THING_COLOURS } from '../../things/art'
import { BALL_ALONE, BALL_DEMO, BALL_GUIDED, type SortScene } from '../../packs/maths/numberSense/sorting'
import type { ToolEvent } from '../events'
import { ease, clamp, lerp, smooth, Timeline } from '../../vibe/motion'
import type { MiniHandle } from '../../vibe/MiniVibe'
import type { VibeHandle } from '../../vibe/rig'
import { VIBE_T as T } from '../../vibe/timings'

const NS = 'http://www.w3.org/2000/svg'
const VS = 0.55 // Vibe's scale on the stage
export const BASKET_Y = 528
const BASKET_X = [250, 544]
/** Where the five balls sit, in play order (p0 is the demo, p2 the guided turn). */
export const HOMES = [
  { x: 278, y: 296 },
  { x: 466, y: 382 },
  { x: 566, y: 282 },
  { x: 676, y: 376 },
  { x: 758, y: 278 },
]
export const STAR = 'M12 2.8 L14.8 8.6 L21.2 9.5 L16.6 14 L17.7 20.4 L12 17.4 L6.3 20.4 L7.4 14 L2.8 9.5 L9.2 8.6 Z'
const SPARK = 'M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z'
const MARK = { x: 950, y: 686 }
const ROAD = 'M140 575 C 260 575, 310 690, 470 702 S 780 716, 886 722' // the slide: high at Vibe's end, sloping down to the button
const STRIPES = ['#C23A7B', '#FF7A59', '#F5A524', '#1FA79A', '#3D8BDB', '#5B3FA8'] // berry, coral, sun, mint, sky, purple
const SLOT_X = [407, 477, 547, 617]

type Phase = 'demo' | 'guided' | 'alone' | 'end'
type Basket = { id: 'x' | 'y'; c: ThingColour; x: number; root: SVGGElement; hov: SVGGElement; sq: SVGGElement; glow: SVGElement; balls: Ball[]; mouth: { x: number; y: number }; hover: number; sx: number; sy: number; clipId: string }
type Ball = { id: string; c: ThingColour; x: number; y: number; hx: number; hy: number; s: number; rot: number; el: SVGGElement; wrap: SVGGElement; ring: SVGElement; sel: SVGElement; spin: SVGElement; shadow: SVGElement; state: 'home' | 'moving' | 'sorted'; basket: Basket | null; inside: boolean; misses: number; startedAt: number }

export type BallSortConfig = {
  svg: SVGSVGElement
  scene: SortScene
  vibe: VibeHandle
  minis: MiniHandle[]
  timeline: Timeline
  itemKey: string
  seed: number
  toolLevel: number
  emit: (e: ToolEvent) => void
  /** The ending has finished (after the wipe). */
  onEnd: () => void
}

export const createBallSort = (cfg: BallSortConfig) => {
  const { svg, scene, vibe, minis, timeline: tl } = cfg
  const q = <E extends Element = SVGElement>(sel: string) => svg.querySelector(sel) as E
  const layer = (n: string) => q<SVGGElement>(`[data-layer="${n}"]`)
  const ctl = new AbortController()
  const { signal } = ctl
  const tween = tl.tween.bind(tl)
  const wait = tl.wait.bind(tl)
  const ms = (k: keyof typeof T) => T[k].ms as number
  const el = (tag: string, attrs: Record<string, string | number> = {}, parent?: Element) => {
    const n = document.createElementNS(NS, tag)
    for (const k in attrs) n.setAttribute(k, String(attrs[k]))
    parent?.appendChild(n)
    return n as SVGElement
  }
  let alive = true
  let gen = 0 // bumps on restart; stale sequences stop
  const live = (g: number) => alive && g === gen

  // ---------- baskets ----------
  const baskets: Basket[] = scene.boxes.map((b, i) => {
    const root = q<SVGGElement>(`[data-basket="${b.id}"]`)
    const x = BASKET_X[i]
    return {
      id: b.id, c: (b.colour ?? 'red') as ThingColour, x, root,
      hov: root.querySelector('[data-bk="hov"]') as SVGGElement, sq: root.querySelector('[data-bk="sq"]') as SVGGElement, glow: root.querySelector('[data-bk="glow"]') as SVGElement,
      balls: [], mouth: { x: x + 115, y: BASKET_Y + 52 }, hover: 1, sx: 1, sy: 1, clipId: root.getAttribute('data-clip') ?? '',
    }
  })
  const basketT = (k: Basket) => `translate(${k.x} ${BASKET_Y}) translate(115 206) scale(${k.hover * k.sx} ${k.hover * k.sy}) translate(-115 -206)`
  function applyBasket(k: Basket) {
    k.hov.setAttribute('transform', `translate(115 206) scale(${k.hover}) translate(-115 -206)`)
    k.sq.setAttribute('transform', `translate(115 206) scale(${k.sx} ${k.sy}) translate(-115 -206)`)
    k.balls.forEach((b) => b.inside && drawBall(b))
  }
  const setSquash = (k: Basket, sx: number, sy: number) => { k.sx = sx; k.sy = sy; applyBasket(k) }
  const setHover = (k: Basket, s: number) => { if (k.hover !== s) { k.hover = s; applyBasket(k) } }
  const glow = (k: Basket, on: boolean) => { k.glow.classList.toggle('bs-glow-on', on); k.glow.setAttribute('opacity', on ? '1' : '0') }
  const slotsFor = (n: number) => Array.from({ length: n }, (_, i) => 115 + (i - (n - 1) / 2) * 62)

  // ---------- balls ----------
  const balls: Ball[] = scene.pieces.map((p, i) => {
    const home = HOMES[i]
    const g = q<SVGGElement>(`[data-ball="${p.id}"]`)
    const b: Ball = {
      id: p.id, c: (p.colour ?? 'red') as ThingColour, x: home.x, y: home.y, hx: home.x, hy: home.y, s: 1, rot: 0, el: g,
      wrap: q<SVGGElement>(`[data-wrap="${p.id}"]`), ring: g.querySelector('[data-b="ring"]') as SVGElement, sel: g.querySelector('[data-b="sel"]') as SVGElement, spin: g.querySelector('[data-b="spin"]') as SVGElement,
      shadow: q(`[data-shadow="${p.id}"]`), state: 'home', basket: null, inside: false, misses: 0, startedAt: Date.now(),
    }
    g.addEventListener('pointerdown', (e) => onBallDown(e as PointerEvent, b), { signal })
    g.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); onBallTap(b) } }, { signal })
    return b
  })
  const byId = (id: string) => balls.find((b) => b.id === id) as Ball
  const basketOf = (c: ThingColour) => baskets.find((k) => k.c === c) as Basket
  const stagePt = (b: Ball) => (b.inside && b.basket ? { x: b.basket.x + b.x, y: BASKET_Y + b.y } : { x: b.x, y: b.y })
  function drawBall(b: Ball) {
    if (b.inside && b.basket) {
      b.wrap.setAttribute('transform', basketT(b.basket))
      b.wrap.setAttribute('clip-path', `url(#${b.basket.clipId})`)
    } else {
      b.wrap.removeAttribute('transform')
      b.wrap.removeAttribute('clip-path')
    }
    if (b.state === 'moving' || b === selected) { const p = stagePt(b); vibe.lookAt({ x: p.x, y: p.y }) }
    b.el.setAttribute('transform', `translate(${b.x} ${b.y}) scale(${b.s})`)
    b.spin.setAttribute('transform', `rotate(${b.rot})`)
    if (b.state === 'home' || b.state === 'moving') b.shadow.setAttribute('cx', String(b.x))
  }
  const setShadow = (b: Ball, op: number) => b.shadow.setAttribute('fill-opacity', String(op))
  const ringPulse = (b: Ball, on: boolean) => { b.ring.classList.toggle('bs-pulse', on); b.ring.setAttribute('opacity', on ? '.95' : '0') }

  // ---------- stars ----------
  const slots = SLOT_X.map((x, i) => {
    const g = q<SVGGElement>(`[data-slot="${i}"]`)
    return { inner: g.querySelector('[data-s="inner"]') as SVGElement, star: g.querySelector('[data-s="star"]') as SVGElement, x, y: 54 }
  })
  let earned = 0
  const setEarned = (n: number) => {
    earned = n
    slots.forEach((s, i) => {
      s.star.setAttribute('fill', i < n ? '#F5A524' : '#EFECF6')
      s.star.setAttribute('stroke', i < n ? '#D98A0B' : '#D9D2EC')
      s.inner.removeAttribute('transform')
    })
  }

  // ---------- state ----------
  let phase: Phase = 'demo'
  let busy = false
  let selected: Ball | null = null
  let drag: { b: Ball; start: { x: number; y: number }; ox: number; oy: number; moved: boolean } | null = null
  let target: Ball | null = null
  let idleTimer: number | null = null
  let handActive = false
  let vibeState: string = 'idle'
  let glanceTimer: number | null = null
  const hand = q<SVGGElement>('[data-hand]')
  const setVibe = (s: Parameters<VibeHandle['setState']>[0]) => { vibeState = s; return vibe.setState(s) }

  const interactive = (b: Ball) => {
    if (busy || b.state !== 'home') return false
    if (phase === 'guided') return b === target
    return phase === 'alone'
  }
  const accepts = (k: Basket, b: Ball) => phase !== 'guided' || k.c === b.c
  function refreshLocks() {
    balls.forEach((b) => {
      const dim = phase === 'guided' && b !== target && b.state === 'home'
      b.el.style.opacity = dim ? '.4' : '1'
      b.el.classList.toggle('bs-locked', !interactive(b))
    })
    baskets.forEach((k) => { k.root.style.opacity = phase === 'guided' && target && k.c !== target.c ? '.35' : '1' })
  }

  // ---------- input ----------
  const svgPoint = (e: PointerEvent) => {
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    return pt.matrixTransform((svg.getScreenCTM() as DOMMatrix).inverse())
  }
  const basketAt = (p: { x: number; y: number }) => baskets.find((k) => p.x > k.x - 20 && p.x < k.x + 250 && p.y > BASKET_Y - 70 && p.y < BASKET_Y + 220) || null
  function onBallDown(e: PointerEvent, b: Ball) {
    if (!interactive(b)) return
    e.preventDefault()
    e.stopPropagation()
    svg.setPointerCapture(e.pointerId)
    const p = svgPoint(e)
    drag = { b, start: p, ox: p.x - b.x, oy: p.y - b.y, moved: false }
    noteActivity()
  }
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return
    const p = svgPoint(e)
    if (!drag.moved && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 8) {
      drag.moved = true
      if (selected && selected !== drag.b) void deselect(selected)
      selected = drag.b
      drag.b.state = 'moving'
      drag.b.sel.setAttribute('opacity', '1')
      setShadow(drag.b, 0.06)
    }
    if (drag.moved) {
      const b = drag.b
      b.x = p.x - drag.ox
      b.y = p.y - drag.oy
      b.s = 1.15
      drawBall(b)
      const k = basketAt(p)
      baskets.forEach((kk) => setHover(kk, kk === k && accepts(kk, b) ? 1.05 : 1))
    }
  }, { signal })
  svg.addEventListener('pointerup', (e) => {
    const p = svgPoint(e)
    if (drag) {
      const { b, moved } = drag
      drag = null
      baskets.forEach((kk) => setHover(kk, 1))
      if (moved) {
        const k = basketAt(p)
        if (k && accepts(k, b)) void resolve(b, k)
        else void returnHome(b)
      } else onBallTap(b)
      return
    }
    const k = basketAt(p)
    if (k && selected) onBasketTap(k)
    else if (selected && !busy) void deselect(selected)
  }, { signal })
  baskets.forEach((k) => k.root.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); onBasketTap(k) } }, { signal }))

  function onBallTap(b: Ball) {
    if (!interactive(b)) return
    noteActivity()
    if (selected === b) { void deselect(b); return }
    if (selected) void deselect(selected)
    void select(b)
  }
  function onBasketTap(k: Basket) {
    if (busy || !selected || !accepts(k, selected)) return
    noteActivity()
    void resolve(selected, k)
  }
  async function select(b: Ball) {
    const g = gen
    selected = b
    stopHand()
    const y0 = b.y
    const s0 = b.s
    await tween(ms('select'), (e) => { b.s = lerp(s0, 1.12, e); b.y = lerp(y0, b.hy - 12, e); drawBall(b); b.sel.setAttribute('opacity', String(e)); setShadow(b, lerp(0.16, 0.07, e)) }, ease.outBack)
    if (live(g) && phase === 'alone') armIdle()
  }
  async function deselect(b: Ball) {
    if (selected === b) selected = null
    const y0 = b.y
    const s0 = b.s
    await tween(ms('select'), (e) => { b.s = lerp(s0, 1, e); b.y = lerp(y0, b.hy, e); drawBall(b); b.sel.setAttribute('opacity', String(1 - e)); setShadow(b, lerp(0.07, 0.16, e)) }, ease.outCubic)
  }
  async function returnHome(b: Ball) {
    const g = gen
    busy = true
    const x0 = b.x
    const y0 = b.y
    const s0 = b.s
    await tween(300, (e) => { b.x = lerp(x0, b.hx, e); b.y = lerp(y0, b.hy, e); b.s = lerp(s0, 1, e); drawBall(b) }, ease.outBack)
    if (!live(g)) return
    b.sel.setAttribute('opacity', '0')
    setShadow(b, 0.16)
    b.state = 'home'
    if (selected === b) selected = null
    busy = false
    refreshLocks()
    armIdle()
  }

  // ---------- moments ----------
  async function relayout(k: Basket, skip: Ball) {
    const xs = slotsFor(k.balls.length)
    const from = k.balls.map((b) => b.x)
    await tween(250, (e) => { k.balls.forEach((b, i) => { if (b === skip) return; b.x = lerp(from[i], xs[i], e); drawBall(b) }) }, ease.outCubic)
  }
  async function flyInto(b: Ball, k: Basket, dur: number, arcH: number) {
    const g = gen
    b.state = 'moving'
    setShadow(b, 0)
    b.sel.setAttribute('opacity', '0')
    ringPulse(b, false)
    b.basket = k
    k.balls.push(b)
    const xs = slotsFor(k.balls.length)
    const slotX = xs[xs.length - 1]
    const x0 = b.x
    const y0 = b.y
    const s0 = b.s
    const r0 = b.rot
    const tx = k.x + slotX
    const ty = BASKET_Y + 52
    void relayout(k, b)
    await tween(dur, (e, t) => {
      const x = lerp(x0, tx, e)
      const y = lerp(y0, ty, e) - arcH * 4 * e * (1 - e)
      b.s = lerp(s0, 0.7, e)
      b.rot = r0 + 180 * e
      if (!b.inside && t >= 0.8) b.inside = true
      if (b.inside) { b.x = x - k.x; b.y = y - BASKET_Y } else { b.x = x; b.y = y }
      drawBall(b)
      vibe.lookAt({ x, y })
    }, ease.inOutSine)
    if (!live(g)) return
    b.inside = true
    b.x = slotX
    b.y = 52
    drawBall(b)
    b.state = 'sorted'
    b.shadow.remove()
    b.el.classList.add('bs-locked')
    b.el.removeAttribute('tabindex')
  }
  async function squash(k: Basket) {
    await tween(ms('squash') * 0.35, (e) => setSquash(k, lerp(1, 1.07, e), lerp(1, 0.88, e)), ease.outCubic)
    await tween(ms('squash') * 0.65, (e) => setSquash(k, lerp(1.07, 1, e), lerp(0.88, 1, e)), ease.outElastic)
  }
  function sparkles(k: Basket, c: ThingColour) {
    const col = THING_COLOURS[c].fill
    const colors = [col, '#F5A524', '#7C65B9', col, '#F5A524']
    for (let i = 0; i < 9; i++) {
      const a = ((-160 + (140 * i) / 8) * Math.PI) / 180
      const dist = 70 + Math.random() * 60
      const size = 10 + Math.random() * 14
      const p = el('path', { d: SPARK, fill: colors[i % colors.length] }, layer('fx'))
      const x0 = k.mouth.x
      const y0 = k.mouth.y - 10
      const spin = (Math.random() - 0.5) * 180
      void tween(ms('sparkles'), (e, t) => {
        const x = x0 + Math.cos(a) * dist * e
        const y = y0 + Math.sin(a) * dist * e
        const s = (size / 24) * (t < 0.3 ? t / 0.3 : 1)
        p.setAttribute('transform', `translate(${x} ${y}) rotate(${spin * e}) scale(${s}) translate(-12 -12)`)
        p.setAttribute('opacity', String(t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5))
      }, ease.outCubic).then(() => p.remove())
    }
  }
  async function starFly(k: Basket, idx: number) {
    const slot = slots[idx]
    if (!slot) return
    const p = el('path', { d: STAR, fill: '#F5A524', stroke: '#D98A0B', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, layer('fx'))
    const x0 = k.mouth.x
    const y0 = k.mouth.y - 20
    const x2 = slot.x
    const y2 = slot.y
    const cx = (x0 + x2) / 2 + 140
    const cy = Math.min(y0, y2) + 60
    const ok = await tween(ms('starFly'), (e) => {
      const u = 1 - e
      const x = u * u * x0 + 2 * u * e * cx + e * e * x2
      const y = u * u * y0 + 2 * u * e * cy + e * e * y2
      p.setAttribute('transform', `translate(${x} ${y}) rotate(${360 * e}) scale(${lerp(2.4, 1.6, e)}) translate(-12 -12)`)
    }, ease.inOutSine)
    p.remove()
    if (!ok) return
    slot.star.setAttribute('fill', '#F5A524')
    slot.star.setAttribute('stroke', '#D98A0B')
    await tween(ms('starPop'), (_e, t) => { slot.inner.setAttribute('transform', `scale(${t < 0.4 ? lerp(1, 1.35, t / 0.4) : lerp(1.35, 1, ease.outBack((t - 0.4) / 0.6))})`) })
  }

  // ---------- evidence: guided and alone balls report like any other decision ----------
  const reportBall = (b: Ball, outcome: 'correct' | 'wrong' | 'helped') => {
    const step = scene.steps.find((s) => s.meta?.piece === b.id)
    if (!step?.decision) return
    const result = decisionResult(step.decision, {
      itemId: cfg.itemKey, seed: cfg.seed, mode: phase === 'alone' ? 'alone' : 'try', representation: 'concrete', outcome, hintsUsed: outcome === 'correct' ? 0 : b.misses,
      ms: Date.now() - b.startedAt, toolLevel: cfg.toolLevel, methodId: 'sorting_sort_rule',
    })
    cfg.emit({ type: 'step_result', result })
    if (outcome === 'wrong') cfg.emit({ type: 'mistake', step: scene.pieces.findIndex((p) => p.id === b.id), tapped: 0, mistake: 'sort_where' })
  }

  async function resolve(b: Ball, k: Basket) {
    const g = gen
    busy = true
    clearIdle()
    stopHand()
    if (selected === b) selected = null
    baskets.forEach((kk) => glow(kk, false))
    if (k.c === b.c) {
      if (phase !== 'demo') reportBall(b, b.misses > 0 ? 'helped' : 'correct')
      const dist = Math.hypot(k.mouth.x - b.x, k.mouth.y - b.y)
      await flyInto(b, k, dist < 140 ? 260 : ms('flight'), Math.max(30, dist * 0.22))
      if (!live(g)) return
      void squash(k)
      sparkles(k, b.c)
      vibe.lookAt('front')
      const idx = earned
      earned += 1
      void setVibe('joy')
      await Promise.all([starFly(k, idx), wait(ms('cheer'))])
      if (!live(g)) return
      void setVibe('watch')
      vibe.lookAt(null)
      await wait(ms('nextDelay'))
      if (!live(g)) return
      advance()
    } else {
      await wrong(b, k)
      if (!live(g)) return
      busy = false
      refreshLocks()
      armIdle()
    }
  }
  async function wrong(b: Ball, k: Basket) {
    const g = gen
    b.misses += 1
    reportBall(b, 'wrong')
    b.state = 'moving'
    b.sel.setAttribute('opacity', '0')
    setShadow(b, 0)
    const right = basketOf(b.c)
    const x0 = b.x
    const y0 = b.y
    const s0 = b.s
    const tx = k.mouth.x
    const ty = BASKET_Y + 8
    await tween(ms('wrongFly'), (e) => { b.x = lerp(x0, tx, e); b.y = lerp(y0, ty, e) - 50 * 4 * e * (1 - e); b.s = lerp(s0, 1, e); drawBall(b) }, ease.outCubic)
    if (!live(g)) return
    glow(right, true)
    // oops: sad brows and frown, THEN the head droops, THEN the eyes close, THEN three slow head turns, THEN the eyes reopen (all inside Vibe's 'no' state)
    const shaking = setVibe('no')
    await tween(ms('wobble'), (_e, t) => { b.rot = Math.sin(t * Math.PI * 6) * 14 * (1 - t); b.x = tx + Math.sin(t * Math.PI * 6) * 6 * (1 - t); drawBall(b) })
    if (!live(g)) return
    const x1 = b.x
    const y1 = b.y
    const r1 = b.rot
    await tween(ms('rollBack'), (e) => { b.x = lerp(x1, b.hx, e); b.y = lerp(y1, b.hy, e) - 70 * 4 * e * (1 - e); b.rot = r1 - 360 * e; drawBall(b); setShadow(b, 0.16 * e) }, ease.inOutSine)
    if (!live(g)) return
    b.rot = 0
    b.state = 'home'
    b.startedAt = Date.now()
    drawBall(b)
    await shaking
    if (!live(g)) return
    void setVibe('encourage')
    vibe.lookAt({ x: right.mouth.x, y: right.mouth.y })
    void wait(ms('encourage')).then((ok) => {
      if (!ok || !live(g)) return
      glow(right, false)
      if (vibeState === 'encourage') { void setVibe('watch'); vibe.lookAt(null) }
    })
  }

  function advance() {
    if (phase === 'demo') { startGuided(); return }
    if (phase === 'guided') { startAlone(); return }
    if (balls.some((b) => b.state === 'home')) { busy = false; refreshLocks(); armIdle() } else void allDone()
  }

  // ---------- hints ----------
  function noteActivity() {
    clearIdle()
    stopHand()
    balls.forEach((b) => { if (b !== target || phase !== 'guided') ringPulse(b, false) })
  }
  function clearIdle() { if (idleTimer) { window.clearTimeout(idleTimer); idleTimer = null } }
  function armIdle() {
    clearIdle()
    const g = gen
    const sp = tl.speed
    if (phase === 'guided') { idleTimer = window.setTimeout(() => { if (live(g) && !busy && !selected) void handLoop(g) }, ms('guidedHint') / sp); return }
    if (phase !== 'alone') return
    idleTimer = window.setTimeout(() => {
      if (!live(g) || busy) return
      if (selected) glow(basketOf(selected.c), true)
      else { const b = balls.find((x) => x.state === 'home'); if (b) ringPulse(b, true) }
    }, ms('idleHint') / sp)
  }
  function placeHand(x: number, y: number, s: number, op: number) {
    if (op > 0.5) vibe.lookAt({ x, y })
    hand.setAttribute('transform', `translate(${x} ${y}) scale(${s}) translate(-48 -2)`)
    hand.setAttribute('opacity', String(op))
  }
  async function handLoop(g: number) {
    handActive = true
    const b = target as Ball
    const k = basketOf(b.c)
    while (handActive && live(g) && phase === 'guided' && b.state === 'home') {
      await tween(200, (e) => placeHand(b.x + 6, b.y + 4, 0.8, e))
      for (let i = 0; i < 2 && handActive; i++) await tween(500, (_e, t) => placeHand(b.x + 6, b.y + 4, 0.8 - Math.sin(t * Math.PI) * 0.12, 1))
      if (!handActive) break
      await tween(800, (e) => placeHand(lerp(b.x + 6, k.mouth.x, e), lerp(b.y + 4, k.mouth.y - 10, e), 0.8, 1), ease.inOutSine)
      if (!handActive) break
      await tween(300, (_e, t) => placeHand(k.mouth.x, k.mouth.y - 10, 0.8 - Math.sin(t * Math.PI) * 0.12, 1))
      await tween(200, (e) => placeHand(k.mouth.x, k.mouth.y - 10, 0.8, 1 - e))
      if (!handActive) break
      await wait(1200)
    }
    hand.setAttribute('opacity', '0')
  }
  function stopHand() { handActive = false; hand.setAttribute('opacity', '0') }

  // ---------- phases ----------
  function drawTrail(from: { x: number; y: number }, to: { x: number; y: number }, arcH: number) {
    layer('trail').innerHTML = ''
    const cx = (from.x + to.x) / 2
    const cy = (from.y + to.y) / 2 - arcH * 2
    return el('path', { d: `M${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y - 14}`, fill: 'none', stroke: '#9D8CCB', 'stroke-width': 5, 'stroke-dasharray': '1 14', 'stroke-linecap': 'round' }, layer('trail'))
  }
  async function startDemo() {
    const g = gen
    phase = 'demo'
    busy = true
    refreshLocks()
    void setVibe('idle')
    const b = byId(BALL_DEMO)
    const k = basketOf(b.c)
    await wait(500)
    if (!live(g)) return
    ringPulse(b, true)
    vibe.lookAt({ x: b.x, y: b.y })
    await setVibe('point') // the arm draws back first, then points
    if (!live(g)) return
    await wait(ms('demoPoint'))
    if (!live(g)) return
    const y0 = b.y
    await tween(ms('demoLift'), (e) => { b.s = lerp(1, 1.12, e); b.y = lerp(y0, y0 - 14, e); drawBall(b); setShadow(b, lerp(0.16, 0.06, e)) }, ease.outBack)
    if (!live(g)) return
    const trail = drawTrail({ x: b.x, y: b.y }, k.mouth, 70)
    trail.style.opacity = '0'
    await tween(300, (e) => { trail.style.opacity = String(e) })
    if (!live(g)) return
    await flyInto(b, k, ms('demoFlight'), 140)
    if (!live(g)) return
    layer('trail').innerHTML = ''
    void squash(k)
    sparkles(k, b.c)
    await setVibe('joy')
    if (!live(g)) return
    void setVibe('watch')
    await wait(ms('nextDelay'))
    if (!live(g)) return
    startGuided()
  }
  function startGuided() {
    phase = 'guided'
    target = byId(BALL_GUIDED)
    target.startedAt = Date.now()
    busy = false
    void setVibe('watch')
    refreshLocks()
    ringPulse(target, true)
    glow(basketOf(target.c), true)
    vibe.lookAt({ x: target.x, y: target.y })
    armIdle()
  }
  function startAlone() {
    phase = 'alone'
    target = null
    busy = false
    baskets.forEach((k) => glow(k, false))
    void setVibe('watch')
    refreshLocks()
    armIdle()
    BALL_ALONE.forEach((id) => { byId(id).startedAt = Date.now() })
    // Vibe glances at a sorted ball now and then while the child thinks
    const g = gen
    const glance = () => {
      if (!live(g) || phase !== 'alone') return
      if (!busy && !selected && !drag) {
        const home = balls.filter((b) => b.state === 'home')
        const pick = Math.random() < 0.7 && home.length ? home[Math.floor(Math.random() * home.length)] : null
        vibe.lookAt(pick ? { x: pick.x, y: pick.y } : null)
      }
      glanceTimer = window.setTimeout(glance, (2200 + Math.random() * 2000) / tl.speed)
    }
    glanceTimer = window.setTimeout(glance, 3000 / tl.speed)
  }

  // ---------- the ending ----------
  const roadGeom = q<SVGPathElement>('[data-road-geom]')
  let roadLen = 0
  let markerG: SVGElement | null = null
  // point on the slide at distance s, pushed sideways by lat px (so the minis ride in lanes)
  function roadAt(s: number, lat = 0) {
    const a = roadGeom.getPointAtLength(clamp(s, 0, roadLen))
    const b = roadGeom.getPointAtLength(clamp(s + 2, 0, roadLen))
    const c = roadGeom.getPointAtLength(clamp(s - 2, 0, roadLen))
    const dx = b.x - c.x
    const dy = b.y - c.y
    const n = Math.hypot(dx, dy) || 1
    return { x: a.x - (dy / n) * lat, y: a.y + (dx / n) * lat }
  }
  const slopeAt = (s: number) => {
    const a = roadGeom.getPointAtLength(clamp(s - 6, 0, roadLen))
    const b = roadGeom.getPointAtLength(clamp(s + 6, 0, roadLen))
    return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  }
  const placeVibe = (s: number) => { const pt = roadAt(s); vibe.setPos(pt.x - 150 * VS, pt.y - 292 * VS + 4) }
  function popSparkle(x: number, y: number, n = 7) {
    const colors = ['#F5A524', '#7C65B9', '#FFFFFF', '#F5A524', '#7C65B9']
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4
      const dist = 30 + Math.random() * 26
      const size = 9 + Math.random() * 8
      const p = el('path', { d: SPARK, fill: colors[i % colors.length] }, layer('fx'))
      void tween(520, (e, t) => {
        p.setAttribute('transform', `translate(${x + Math.cos(a) * dist * e} ${y + Math.sin(a) * dist * e}) rotate(${e * 120}) scale(${(size / 24) * (t < 0.3 ? t / 0.3 : 1)}) translate(-12 -12)`)
        p.setAttribute('opacity', String(t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5))
      }, ease.outCubic).then(() => p.remove())
    }
  }
  function speedLine(x: number, y: number, ang: number, len: number, col: string) {
    const p = el('path', { d: `M0 0 L${-len} 0`, fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }, layer('fx'))
    const r = (ang * Math.PI) / 180
    void tween(280, (e, t) => {
      p.setAttribute('transform', `translate(${x - Math.cos(r) * 30 * e} ${y - Math.sin(r) * 30 * e}) rotate(${ang})`)
      p.setAttribute('opacity', String(0.75 * (1 - t)))
    }).then(() => p.remove())
  }
  function trailSparkle(x: number, y: number, col: string) {
    const p = el('path', { d: SPARK, fill: col }, layer('fx'))
    const size = 8 + Math.random() * 7
    void tween(420, (e, t) => {
      p.setAttribute('transform', `translate(${x} ${y - 16 * e}) rotate(${e * 140}) scale(${(size / 24) * (1 - t * 0.6)}) translate(-12 -12)`)
      p.setAttribute('opacity', String(1 - t))
    }, ease.outCubic).then(() => p.remove())
  }
  // one mini: pops out of Vibe's belly as he starts, lands on the top of the slide, slides after him at its own speed
  async function miniSlide(i: number, g: number, shared: { bump: () => void }) {
    const h = minis[i]
    const m = h.m
    h.show(true)
    const lat = [-15, 2, 16][i]
    const sL = 12 + i * 8
    const land = roadAt(sL, lat)
    const vp = vibe.getPos()
    const bx = vp.x + 150 * VS
    const by = vp.y + 190 * VS
    Object.assign(m, { phase: i * 0.17, x: bx, y: by, pop: 0.05, sx: 0.88, sy: 1.15, cheer: 0, happy: 0, roll: 0, lean: 0, amt: 0, hop: 0 })
    popSparkle(bx, by - 10, 5)
    vibe.squash(1.07, 0.93)
    void wait(120).then((ok) => { if (ok && live(g)) vibe.squash(1.05, 0.93) })
    await tween(ms('miniFlight'), (_e, t) => {
      const k = ease.outCubic(t)
      m.pop = lerp(0.08, 1, ease.outBack(Math.min(1, t * 1.25)))
      m.x = lerp(bx, land.x, k)
      m.y = lerp(by, land.y + 4, k) - Math.sin(Math.PI * t) * 40
    })
    if (!live(g)) return
    m.sx = 1.15
    m.sy = 0.85
    m.cheer = 0.8
    m.happy = 1
    const dur = [700, 650, 600][i]
    const pw = [1.4, 1.65, 1.5][i]
    const sF = roadLen - 34 - 30 - i * 24
    const latF = [-12, 4, 14][i]
    await tween(dur, (_e, t) => {
      const s = lerp(sL, sF, Math.pow(t, pw))
      const pt = roadAt(s, lerp(lat, latF, t))
      m.x = pt.x
      m.y = pt.y + 4
      m.lean = slopeAt(s)
      m.sx = lerp(1.15, 1.04, smooth(t * 3))
      m.sy = lerp(0.85, 0.92, smooth(t * 3))
      if (i === 1) m.roll = 360 * smooth((t - 0.3) / 0.4) // the one roll
    })
    if (!live(g)) return
    m.roll = 0
    m.lean = 0
    // bump into Vibe
    shared.bump()
    popSparkle(m.x + 14, m.y - 18, 3)
    await tween(170, (e) => { m.sx = lerp(1.28, 1, e); m.sy = lerp(0.74, 1, e) }, ease.outBack)
    if (!live(g)) return
    await tween(260, (_e, t) => { m.hop = Math.sin(Math.PI * t) * 9; m.cheer = 1 })
    m.hop = 0
  }
  async function bumpMarker() {
    const mk = markerG
    if (!mk) return
    await tween(300, (_e, t) => { mk.setAttribute('transform', `translate(${MARK.x} ${MARK.y}) scale(${1 + 0.13 * Math.sin(Math.PI * t)})`) })
  }
  // the rainbow slide: six parallel stripes sampled along the road path, drawn from the top down
  async function drawRoad() {
    const g = layer('road')
    const pts = (lat: number) => {
      let d = ''
      for (let s = 0; s <= roadLen + 6; s += 6) {
        const p = roadAt(Math.min(s, roadLen), lat)
        d += (s ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)
      }
      return d
    }
    const sh = el('path', { d: pts(8), fill: 'none', stroke: '#1E1B2E', 'stroke-opacity': 0.1, 'stroke-width': 62, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
    const edge = el('path', { d: pts(0), fill: 'none', stroke: '#FFFFFF', 'stroke-width': 62, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
    const bands = STRIPES.map((c, k) => el('path', { d: pts((k - 2.5) * 9), fill: 'none', stroke: c, 'stroke-width': 9.6, 'stroke-linejoin': 'round' }, g))
    const all = [sh, edge, ...bands] as unknown as SVGPathElement[]
    const lens = all.map((p) => p.getTotalLength())
    all.forEach((p, k) => { p.setAttribute('stroke-dasharray', String(lens[k])); p.setAttribute('stroke-dashoffset', String(lens[k])) })
    await tween(ms('rainbowDraw'), (e) => { all.forEach((p, k) => p.setAttribute('stroke-dashoffset', String(lens[k] * (1 - e)))) }, ease.outCubic)
  }
  async function popMarker() {
    const g = el('g', { transform: `translate(${MARK.x} ${MARK.y}) scale(0)`, role: 'button', tabindex: 0, 'aria-label': 'Next lesson', style: 'cursor:pointer' }, layer('road'))
    g.innerHTML = `<ellipse cx="0" cy="58" rx="40" ry="9" fill="#1E1B2E" fill-opacity=".12"/>
      <circle class="bs-pulse" r="54" fill="none" stroke="#F5A524" stroke-width="6" opacity=".9"/>
      <circle r="44" fill="#C97F08"/><circle r="40" fill="#F5A524"/>
      <path d="M-10 -16 L18 0 L-10 16 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
      <circle r="60" fill="transparent"/>`
    // the sun button is a real button too: a tap or Enter skips the wait and goes straight on
    const go = () => { if (phase === 'end' && !skipped) { skipped = true; void wipe().then(() => finish()) } }
    g.addEventListener('click', go, { signal })
    g.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); go() } }, { signal })
    markerG = g
    await wait(ms('rainbowDraw') * 0.3)
    await tween(350, (e) => g.setAttribute('transform', `translate(${MARK.x} ${MARK.y}) scale(${e})`), ease.outBack)
  }
  async function wipe() {
    const t = layer('transition')
    t.innerHTML = `<rect width="1024" height="768" fill="#5B3FA8"/>
      <g transform="translate(512 384)"><g data-wipe-mark>
        <path d="M-80 -10 C -30 -18, 20 -26, 60 -38" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/>
        <path d="M-80 46 C -20 28, 30 2, 62 -34" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/>
        <path d="M-30 96 C 10 60, 44 20, 64 -30" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/>
        <circle cx="78" cy="-50" r="22" fill="#F5A524"/></g></g>`
    const m = t.querySelector('[data-wipe-mark]') as SVGElement
    t.style.pointerEvents = 'all'
    await tween(ms('transition'), (e, tt) => { t.setAttribute('opacity', String(Math.min(1, tt * 2))); m.setAttribute('transform', `scale(${lerp(0.4, 1, e)})`) }, ease.outBack)
  }
  function confetti() {
    const cols = ['#3D8BDB', '#1FA79A', '#C23A7B', '#FF7A59', '#F5A524', '#5B3FA8']
    if (tl.reduced) return
    for (let i = 0; i < 40; i++) {
      const x0 = 80 + Math.random() * 864
      const w = 8 + Math.random() * 8
      const h = Math.random() < 0.5 ? w : w * 2
      const r = el('rect', { width: w, height: h, rx: Math.random() < 0.5 ? w / 2 : 2, fill: cols[i % cols.length] }, layer('confetti'))
      const dur = 1600 + Math.random() * 900
      const sway = 20 + Math.random() * 40
      const spin = (Math.random() - 0.5) * 720
      const delay = Math.random() * 300
      void wait(delay).then((ok) => ok && tween(dur, (e, t) => {
        r.setAttribute('transform', `translate(${x0 + Math.sin(t * Math.PI * 3) * sway} ${lerp(-30, 720, e)}) rotate(${spin * t})`)
        r.setAttribute('opacity', String(t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1))
      })).then(() => r.remove())
    }
  }
  const card = layer('endCard')
  async function showCard() {
    const stars = [-126, -42, 42, 126].map((x, i) => {
      const r = [-10, -4, 4, 10][i]
      const y = i === 1 || i === 2 ? -52 : -40
      return `<path d="${STAR}" fill="#F5A524" stroke="#D98A0B" stroke-width="1.3" stroke-linejoin="round" transform="translate(${x} ${y}) rotate(${r}) scale(2.7) translate(-12 -12)"/>`
    }).join('')
    card.innerHTML = `<rect x="-250" y="-112" width="500" height="240" rx="36" fill="#E4DEF3"/>
      <rect x="-250" y="-120" width="500" height="240" rx="36" fill="#FFFFFF"/>${stars}
      <text x="0" y="72" text-anchor="middle" font-family="Outfit, Segoe UI, sans-serif" font-weight="700" font-size="56" fill="#1E1B2E">Well done!</text>`
    await tween(ms('endIn'), (e) => { card.setAttribute('opacity', String(Math.min(1, e * 1.6))); card.setAttribute('transform', `translate(512 326) scale(${lerp(0.8, 1, e)})`) }, ease.outBack)
  }
  const hideCard = () => tween(380, (e) => { card.setAttribute('opacity', String(1 - e)); card.setAttribute('transform', `translate(512 326) scale(${lerp(1, 0.7, e)})`) }, ease.inOutSine)

  let skipped = false
  let finished = false
  const finish = () => {
    if (finished || !alive) return
    finished = true
    cfg.onEnd()
  }

  async function allDone() {
    const g = gen
    phase = 'end'
    busy = true
    clearIdle()
    refreshLocks()
    if (glanceTimer) window.clearTimeout(glanceTimer)
    vibe.pose('cheer')
    vibe.lookAt('front')
    confetti()
    void showCard()
    if (!(await vibe.jump(36, 720, false)) || !live(g)) return
    if (!(await vibe.jump(26, 620, true)) || !live(g)) return
    if (!(await wait(ms('cardHold'))) || !live(g)) return
    // ---- the ending proper: from here to the wipe is about 2.5 to 3 s ----
    roadGeom.setAttribute('d', ROAD)
    roadLen = roadGeom.getTotalLength()
    void setVibe('idle')
    vibe.lookAt(MARK)
    vibe.happy(true)
    const top = roadAt(0)
    const hop = wait(40).then((ok) => ok && vibe.hopTo(top.x - 150 * VS, top.y - 292 * VS + 4))
    await Promise.all([hideCard(), tween(300, (e) => layer('baskets').setAttribute('opacity', String(1 - e))), drawRoad(), popMarker(), hop])
    if (!live(g) || skipped) return
    vibe.lookAt('front')
    await setVibe('goggles') // goggles snap on, one nod
    if (!live(g) || skipped) return
    await setVibe('crouch') // sit low, lean back
    if (!live(g) || skipped) return
    // whoosh
    void setVibe('slide')
    const shared = { n: 0, bump: () => { shared.n += 1; vibe.lean(7); vibe.squash(1.1, 0.92); void wait(100).then(() => { vibe.lean(0); vibe.squash(1, 1) }) } }
    const minisDone = Promise.all([0, 1, 2].map((i) => wait(40 + i * 70).then(async (ok) => { if (ok && live(g)) await miniSlide(i, g, shared) })))
    const sEnd = roadLen - 34
    const DUR = ms('slide')
    let lastFx = 0
    let lastSp = 0
    await tween(DUR, (_e, t) => {
      const s = sEnd * Math.pow(t, 1.7)
      const spd = (sEnd * 1.7 * Math.pow(t, 0.7)) / (DUR / 1000)
      placeVibe(s)
      const ang = slopeAt(s)
      vibe.setTilt(ang * 0.95)
      vibe.setStream(spd)
      const tm = t * DUR
      const vp = vibe.getPos()
      const cx = vp.x + 150 * VS
      const cy = vp.y + 190 * VS
      const r = (ang * Math.PI) / 180
      while (spd > 200 && tm - lastFx >= 45) {
        lastFx += 45
        const off = (Math.random() - 0.5) * 120
        speedLine(cx - Math.cos(r) * 70 - Math.sin(r) * off, cy - Math.sin(r) * 70 + Math.cos(r) * off, ang, 34 + Math.random() * 40, STRIPES[Math.floor(Math.random() * 6)])
      }
      while (spd > 120 && tm - lastSp >= 80) {
        lastSp += 80
        const pt = roadAt(Math.max(0, s - 24), (Math.random() - 0.5) * 40)
        trailSparkle(pt.x, pt.y - 8, STRIPES[Math.floor(Math.random() * 6)])
      }
      if (spd <= 120) { lastFx = tm; lastSp = tm }
    })
    if (!live(g) || skipped) return
    // landing at the button: squash, arms up
    vibe.setStream(0)
    placeVibe(sEnd)
    void setVibe('armsUp')
    popSparkle(MARK.x - 40, MARK.y - 30, 6)
    void bumpMarker()
    await minisDone
    if (!live(g) || skipped) return
    await wait(150)
    if (!live(g) || skipped) return
    skipped = true
    await wipe()
    finish()
  }

  // ---------- reset and start ----------
  function reset() {
    gen += 1
    tl.stop()
    busy = false
    selected = null
    drag = null
    target = null
    skipped = false
    finished = false
    clearIdle()
    stopHand()
    if (glanceTimer) window.clearTimeout(glanceTimer)
    ;['fx', 'trail', 'confetti', 'road'].forEach((n) => { layer(n).innerHTML = '' })
    card.setAttribute('opacity', '0')
    card.innerHTML = ''
    layer('transition').innerHTML = ''
    layer('transition').setAttribute('opacity', '0')
    layer('transition').style.pointerEvents = 'none'
    layer('baskets').setAttribute('opacity', '1')
    markerG = null
    vibe.reset()
    vibe.setPos(20, 586)
    minis.forEach((h) => { h.reset(); h.show(false) })
    baskets.forEach((k) => { k.balls = []; k.sx = 1; k.sy = 1; k.hover = 1; applyBasket(k); glow(k, false); k.root.style.opacity = '1' })
    balls.forEach((b) => {
      b.x = b.hx; b.y = b.hy; b.s = 1; b.rot = 0; b.state = 'home'; b.basket = null; b.inside = false; b.misses = 0
      b.sel.setAttribute('opacity', '0'); ringPulse(b, false); setShadow(b, 0.16)
      if (!b.shadow.parentNode) layer('shadows').appendChild(b.shadow)
      b.shadow.setAttribute('cx', String(b.hx))
      b.el.classList.remove('bs-locked')
      b.el.setAttribute('tabindex', '0')
      drawBall(b)
    })
    setEarned(0)
  }
  function start() {
    reset()
    void startDemo()
  }

  return {
    start,
    destroy: () => {
      alive = false
      ctl.abort()
      tl.stop()
      clearIdle()
      if (glanceTimer) window.clearTimeout(glanceTimer)
    },
  }
}
