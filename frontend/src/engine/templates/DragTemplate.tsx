import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { ExerciseShell, type TurnCtx, type TurnPhase } from './ExerciseShell'
import { Finger, useBoxSize, type FingerAt, type RoundExtras, type TemplateBase } from './shared'

/** match: one item to one target. sort: items go to the target of their group. group: all items go into one area. */
export type DragMode = 'match' | 'sort' | 'group'

export type DragItem = { id: string; /** Which group it belongs to (sort). */ group?: string; /** Draws it centred on 0, 0, `size` across. */ art: (size: number) => ReactNode; label?: string; /** A fixed place on the 1000 x 600 board (story scenes). */ at?: { x: number; y: number }; /** Order mode: drawn this many times the smallest size (1 = the smallest). */ grow?: number }
export type DragTarget = { id: string; group?: string; art: (size: number) => ReactNode; label?: string; /** Width and height as a multiple of the item size (default 1; a basket is bigger). */ scale?: number; /** A fixed place and size on the 1000 x 600 board (story scenes: the fridge door, a drawer). */ box?: { x: number; y: number; w: number; h: number } }
export type DragRound = RoundExtras & { items: DragItem[]; targets: DragTarget[] }

export type PlaceEvent = { phase: TurnPhase; turn: number; item: DragItem; target: DragTarget; ok: boolean; ms: number }

export type DragTemplateProps = TemplateBase & {
  template?: 'drag' | 'story'
  mode: DragMode
  /** The items and targets of a turn (0 is the demo, 1 the turn together, then the alone turns). */
  round?: (turn: number) => DragRound
  /** Same as `round` (the name the other templates use). */
  rounds?: (turn: number) => DragRound
  /** Story scenes: drawn behind everything on the 1000 x 600 board. */
  scene?: (o: { ctx: TurnCtx; round: DragRound }) => ReactNode
  /** Is this drop right? Default: match = the target is free, sort = same group, group = always. */
  validate?: (item: DragItem, target: DragTarget, placed: Readonly<Record<string, string>>) => boolean
  /** Match: what is left over (items with no target, or targets with no item) glows when everything else is matched. Default on for match. */
  glowLeftover?: boolean
  /** Every drop on a target, right or wrong (the caller reports it). */
  onPlace?: (e: PlaceEvent, ctx: TurnCtx) => void
  /** Said by Vibe when a demo or together turn is complete. */
  doneSay?: (round: DragRound) => string
  /** Said after a drop that does not fit. */
  wrongSay?: string
  /** Order by size: the targets are one shelf of empty slots (left to right, `group` = the rank that fits), the items a mixed row under it, each drawn `grow` times the base size and standing on one line. A wrong drop glows the next right thing. Use with mode 'sort'. */
  order?: boolean
  /** The alone turn's last part (answer buttons) once everything is placed. It must call ctx.finishTurn() when done. Without it the turn ends by itself. */
  answer?: (o: { round: DragRound; ctx: TurnCtx }) => ReactNode
}

const W = 1000
const H0 = 600
const REACH = 0.3

type Pos = { x: number; y: number }
type Box = Pos & { w: number; h: number }

/** Rows of `count` objects, wrapped at `perRow`, centred on the board; the first row's centre is at y0 + size / 2. */
const rowCentres = (count: number, size: number, y0: number, gap: number, perRow: number): Pos[] => {
  const rows = Math.ceil(count / perRow)
  return Array.from({ length: count }, (_, i) => {
    const r = Math.floor(i / perRow)
    const inRow = r === rows - 1 ? count - r * perRow : perRow
    return { x: W / 2 + ((i % perRow) - (inRow - 1) / 2) * (size + gap), y: y0 + size / 2 + r * (size + gap) }
  })
}

const DragBoard = ({ round, ctx, props }: { round: DragRound; ctx: TurnCtx; props: DragTemplateProps }) => {
  const { mode, validate, glowLeftover = mode === 'match', onPlace, doneSay, wrongSay = 'Try another spot.', answer, order = false } = props
  const { items, targets } = round
  const svgRef = useRef<SVGSVGElement>(null)
  const started = useRef(Date.now())
  const grab = useRef<{ id: string; dx: number; dy: number; sx: number; sy: number } | null>(null)
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [nudge, setNudge] = useState(false)
  const ctxRef = useRef(ctx)
  ctxRef.current = ctx
  const phase = ctx.phase

  // The board is 1000 units wide and drawn at `scale` pixels per unit, so 64 px is 64 / scale units. Objects never go below that:
  // when they do not fit in a row they wrap onto more rows and the board grows taller (it scrolls) instead of shrinking them.
  const box = useBoxSize()
  const scale = box.w > 0 ? Math.min(box.w / W, box.h > 0 ? box.h / H0 : Infinity) : 1
  const floor = Math.max(64, Math.ceil(64 / scale))

  const layout = useMemo(() => {
    const gap = 10
    if (order) {
      // one shelf of slots on top, the mixed row under it; things are never under 64 px (the smallest is `size`), the biggest is `grow` times that
      const og = 14
      const n = Math.max(1, items.length, targets.length)
      const tall = Math.max(1, ...items.map((m) => m.grow ?? 1))
      const base = Math.max(floor, Math.min(100, Math.floor((940 - (n - 1) * og) / (n * tall))))
      const cell = Math.ceil(base * tall + 16)
      const per = Math.max(1, Math.min(n, Math.floor((940 + og) / (cell + og))))
      const rowsOf = (c: number) => Math.ceil(c / per)
      const shelf = rowCentres(targets.length, cell, 30, og, per)
      const trayTop = 30 + rowsOf(targets.length) * (cell + og) - og + 50
      const tray = rowCentres(items.length, cell, trayTop, og, per)
      const drawn = items.map((m) => base * (m.grow ?? 1))
      // every thing stands on the bottom of its cell, so only its size tells them apart
      const rest = (c: Pos, d: number): Pos => ({ x: c.x, y: c.y + (cell - d) / 2 - 8 })
      return {
        size: base,
        H: Math.max(H0, trayTop + rowsOf(items.length) * (cell + og) - og + 30),
        homes: tray.map((c, i) => rest(c, drawn[i])),
        boxes: shelf.map((c) => ({ ...c, w: cell, h: cell })),
        draws: drawn,
        rest,
      }
    }
    const per = (n: number) => Math.ceil(n / (n > 8 ? 2 : 1))
    const widest = Math.max(1, per(items.length), mode === 'match' ? per(targets.length) : 1)
    const size = Math.max(floor, Math.min(130, 940 / widest))
    const fit = Math.max(1, Math.floor((940 + gap) / (size + gap)))
    const perRow = (n: number) => Math.max(1, Math.min(fit, per(n)))
    const rowsOf = (n: number) => Math.ceil(n / perRow(n))
    const itemsBottom = 40 + rowsOf(items.length) * (size + gap) - gap
    let boxes: Box[]
    let top = 0
    let H = H0
    if (mode === 'match') {
      const tr = rowsOf(targets.length)
      const th = targets.length ? tr * (size + gap) - gap : 0
      H = Math.max(H0, itemsBottom + 80 + th + 70)
      top = H - 70 - th
      const c = rowCentres(targets.length, size, top, gap, perRow(targets.length))
      boxes = c.map((p) => ({ ...p, w: size, h: size }))
    } else {
      // targets wrap into rows too, each at least as big as an item (a basket is `scale` times bigger, up to the board width)
      const widths = targets.map((t) => Math.min(940, (t.scale ?? 1) * size))
      const heights = targets.map((t) => (t.scale ?? 1) * size)
      const rows: number[][] = []
      let cur: number[] = []
      let used = 0
      widths.forEach((w, i) => {
        if (cur.length && used + 30 + w > 940) {
          rows.push(cur)
          cur = []
          used = 0
        }
        used += (cur.length ? 30 : 0) + w
        cur.push(i)
      })
      if (cur.length) rows.push(cur)
      const rowH = rows.map((r) => Math.max(...r.map((i) => heights[i])))
      const th = rowH.reduce((n, h) => n + h, 0) + Math.max(0, rows.length - 1) * 30
      H = Math.max(H0, itemsBottom + 80 + th + 40)
      let y = H - 40 - th
      const out: Box[] = new Array(targets.length)
      rows.forEach((r, ri) => {
        const total = r.reduce((n, i) => n + widths[i], 0) + (r.length - 1) * 30
        let x = W / 2 - total / 2
        r.forEach((i) => {
          out[i] = { x: x + widths[i] / 2, y: y + rowH[ri] / 2, w: widths[i], h: heights[i] }
          x += widths[i] + 30
        })
        y += rowH[ri] + 30
      })
      boxes = out
    }
    const homes = rowCentres(items.length, size, 40, gap, perRow(items.length))
    return { size, H, homes: homes.map((h, i) => items[i]?.at ?? h), boxes: boxes.map((b, i) => targets[i]?.box ?? b), draws: items.map(() => size), rest: undefined }
  }, [items, targets, mode, floor, order])

  const { size, homes, boxes, H, draws, rest } = layout
  const occupied = (tid: string) => Object.values(placed).includes(tid)
  const isOk = (it: DragItem, t: DragTarget) => (validate ? validate(it, t, placed) : mode === 'match' ? !occupied(t.id) : mode === 'sort' ? it.group === t.group : true)
  const need = mode === 'match' ? Math.min(items.length, targets.length) : items.length
  const complete = Object.keys(placed).length >= need
  const open = phase !== 'demo' && !complete

  const slot = (it: DragItem): Pos => {
    const tid = placed[it.id]
    const b = boxes[targets.findIndex((t) => t.id === tid)]
    if (!b) return homes[items.indexOf(it)]
    if (rest) return rest(b, draws[items.indexOf(it)])
    if (mode === 'match') return b
    const mates = items.filter((m) => placed[m.id] === tid)
    const k = mates.indexOf(it)
    const step = size * 0.8
    const cols = Math.max(1, Math.floor(b.w / step))
    const rows = Math.max(1, Math.ceil(mates.length / cols))
    return { x: b.x + ((k % cols) - (Math.min(cols, mates.length) - 1) / 2) * step, y: b.y + (Math.floor(k / cols) - (rows - 1) / 2) * step }
  }

  const drop = (it: DragItem, t: DragTarget) => {
    const ok = isOk(it, t)
    onPlace?.({ phase: ctxRef.current.phase, turn: ctxRef.current.turn, item: it, target: t, ok, ms: Date.now() - started.current }, ctxRef.current)
    if (ok) {
      setPlaced((p) => ({ ...p, [it.id]: t.id }))
      setNudge(false)
      ctxRef.current.say('')
    } else {
      if (order) setNudge(true)
      ctxRef.current.react('wrong', wrongSay)
    }
    started.current = Date.now()
  }

  const nearest = (p: Pos) => {
    let best = -1
    let d = Infinity
    boxes.forEach((b, i) => {
      const dx = Math.abs(p.x - b.x)
      const dy = Math.abs(p.y - b.y)
      if (dx <= b.w / 2 + size * REACH && dy <= b.h / 2 + size * REACH && dx + dy < d) {
        d = dx + dy
        best = i
      }
    })
    return best
  }

  const toSvg = (e: PointerEvent): Pos => {
    const svg = svgRef.current
    const m = svg?.getScreenCTM()
    if (!svg || !m) return { x: 0, y: 0 }
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const q = pt.matrixTransform(m.inverse())
    return { x: q.x, y: q.y }
  }

  const down = (e: PointerEvent, it: DragItem, i: number) => {
    if (!open || placed[it.id]) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = toSvg(e)
    grab.current = { id: it.id, dx: p.x - homes[i].x, dy: p.y - homes[i].y, sx: p.x, sy: p.y }
    setDrag({ id: it.id, ...homes[i] })
  }
  const move = (e: PointerEvent) => {
    const g = grab.current
    if (!g) return
    const p = toSvg(e)
    setDrag({ id: g.id, x: p.x - g.dx, y: p.y - g.dy })
  }
  const up = (e: PointerEvent, it: DragItem) => {
    const g = grab.current
    grab.current = null
    setDrag(null)
    if (!g) return
    const p = toSvg(e)
    if (Math.hypot(p.x - g.sx, p.y - g.sy) < 8) {
      setSelected((s) => (s === it.id ? null : it.id))
      return
    }
    const t = nearest({ x: p.x - g.dx, y: p.y - g.dy })
    if (t >= 0) drop(it, targets[t])
  }
  const key = (e: KeyboardEvent, fn: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn()
    }
  }
  const pickTarget = (t: DragTarget) => {
    const it = items.find((m) => m.id === selected)
    if (!it || !open) return
    setSelected(null)
    drop(it, t)
  }

  // Vibe's demo: the finger takes the first two items to their places, the rest follow quickly
  const [finger, setFinger] = useState<FingerAt | null>(null)
  useEffect(() => {
    if (phase !== 'demo') return
    const timers: number[] = []
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    const taken = new Set<string>()
    let n = 0
    let t = 800
    // order: the smallest goes first, then the next one
    const rankOf = (m: DragItem) => targets.findIndex((x) => x.group === m.group)
    for (const it of order ? [...items].sort((a, b) => rankOf(a) - rankOf(b)) : items) {
      const ti = targets.findIndex((x) => !(mode === 'match' && taken.has(x.id)) && (mode === 'match' || (mode === 'sort' ? it.group === x.group : true)))
      if (ti < 0 || n >= need) continue
      const tg = targets[ti]
      taken.add(tg.id)
      if (n < 2) {
        const a = homes[items.indexOf(it)]
        const b = boxes[ti]
        later(t, () => setFinger({ x: a.x + 6, y: a.y + 8, ms: 650 }))
        later(t + 700, () => setFinger({ x: a.x + 6, y: a.y + 8, press: true, ms: 120 }))
        later(t + 850, () => setFinger({ x: b.x + 6, y: b.y + 8, press: true, ms: 800 }))
        later(t + 1700, () => {
          setFinger({ x: b.x + 6, y: b.y + 8, ms: 120 })
          setPlaced((p) => ({ ...p, [it.id]: tg.id }))
        })
        t += 2200
      } else {
        later(t, () => setPlaced((p) => ({ ...p, [it.id]: tg.id })))
        t += 600
      }
      n += 1
    }
    later(t, () => setFinger(null))
    return () => timers.forEach((x) => window.clearTimeout(x))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // everything is placed: Vibe says what happened, or the child answers
  const waits = phase === 'alone' && !!answer
  useEffect(() => {
    if (!complete || need === 0 || waits) return
    if (round.summary) {
      ctxRef.current.react('right')
      ctxRef.current.summary(round.summary)
    } else if (doneSay) ctxRef.current.react('right', doneSay(round))
    else if (ctxRef.current.phase !== 'demo') ctxRef.current.react('right')
    const t = window.setTimeout(() => ctxRef.current.finishTurn(), 2200)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complete])

  // order: the next right thing is the one that fits the first empty slot
  const freeSlot = order ? targets.find((t) => !occupied(t.id)) : undefined
  const nextRight = freeSlot ? items.find((m) => !placed[m.id] && m.group === freeSlot.group) : undefined
  const hintItem = order ? (open && (phase === 'together' || nudge) ? nextRight : undefined) : phase === 'together' && open ? items.find((m) => !placed[m.id]) : undefined
  const hintTarget = order ? (hintItem ? freeSlot : undefined) : hintItem ? targets.find((t) => isOk(hintItem, t)) : undefined
  const leftItems = complete && glowLeftover && mode === 'match' ? items.filter((m) => !placed[m.id]) : []
  const leftTargets = complete && glowLeftover && mode === 'match' ? targets.filter((t) => !occupied(t.id)) : []
  const ring = (r: number) => <circle r={r} fill="none" stroke="#FFC81E" strokeWidth={8} strokeDasharray="22 14" className="animate-pulse" />

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={box.ref} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        {box.w > 0 ? (
          <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="mx-auto block select-none" style={{ touchAction: 'none', width: W * scale, height: H * scale }} role="application" aria-label="Drag each one to its place">
        {props.scene ? props.scene({ ctx, round }) : null}
        {targets.map((t, i) => {
          const b = boxes[i]
          return (
            <g key={t.id} transform={`translate(${b.x} ${b.y})`} tabIndex={0} role="button" aria-label={t.label ?? `spot ${i + 1}`} onClick={() => pickTarget(t)} onKeyDown={(e) => key(e, () => pickTarget(t))}>
              <rect x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={b.h * 0.2} fill="#FFFFFF" fillOpacity={0.7} stroke="#D2F0DF" strokeWidth={4} strokeDasharray={order ? '14 10' : undefined} />
              {order ? <rect x={-b.w / 2 - 7} y={b.h / 2 - 2} width={b.w + 14} height={12} rx={5} fill="#C9A27A" /> : null}
              {t.art(Math.min(b.w, b.h) * 0.8)}
              {hintTarget === t || leftTargets.includes(t) ? ring(Math.max(b.w, b.h) * 0.62) : null}
            </g>
          )
        })}
        {items.map((it, i) => {
          const at = drag?.id === it.id ? drag : placed[it.id] ? slot(it) : homes[i]
          const lifted = drag?.id === it.id || selected === it.id
          const locked = !open || !!placed[it.id]
          return (
            <g
              key={it.id}
              tabIndex={locked ? -1 : 0}
              role="button"
              aria-label={it.label ?? `item ${i + 1}`}
              onPointerDown={(e) => down(e, it, i)}
              onPointerMove={move}
              onPointerUp={(e) => up(e, it)}
              onPointerCancel={() => {
                grab.current = null
                setDrag(null)
              }}
              onKeyDown={(e) => key(e, () => !locked && setSelected((s) => (s === it.id ? null : it.id)))}
              style={{ transform: `translate(${at.x}px, ${at.y}px) scale(${lifted ? 1.12 : 1})`, transition: drag?.id === it.id ? 'none' : 'transform .4s ease', cursor: locked ? 'default' : 'grab', touchAction: 'none' }}
            >
              <circle r={draws[i] * 0.55} fill="transparent" />
              {it.art(draws[i])}
              {selected === it.id || hintItem === it || leftItems.includes(it) ? ring(draws[i] * 0.62) : null}
            </g>
          )
        })}
        <Finger at={finger} />
          </svg>
        ) : null}
      </div>
      {waits && complete ? <div className="shrink-0 pb-1">{answer?.({ round, ctx })}</div> : null}
    </div>
  )
}

/**
 * A drag-and-drop exercise on the ExerciseShell: big items you drag (pointer events, so mouse, pen and touch; or tap an item
 * then a spot; or Enter on each) to targets. A right drop snaps in; a wrong one slides softly back. Modes: match (one item to
 * one target, the leftover glows), sort (items to the target of their group) and group (everything into one area).
 * Items are 64 to 130 units on a 1000 wide board that scales to fit the stage.
 */
export const DragTemplate = (props: DragTemplateProps) => {
  const { template: _t, mode: _m, round: round1, rounds, scene: _s, validate: _v, glowLeftover: _g, onPlace: _p, doneSay: _d, wrongSay: _w, answer: _a, order: _o, ...shell } = props
  const round = (rounds ?? round1)!
  const cache = useRef(new Map<number, DragRound>())
  const get = (t: number) => {
    let r = cache.current.get(t)
    if (!r) {
      r = round(t)
      cache.current.set(t, r)
    }
    return r
  }
  return <ExerciseShell {...shell} harder={(t) => !!get(t).harder} stage={(ctx) => <DragBoard key={ctx.turn} round={get(ctx.turn)} ctx={ctx} props={props} />} />
}
