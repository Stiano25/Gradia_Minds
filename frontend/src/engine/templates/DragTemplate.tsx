import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { ExerciseShell, type ExerciseShellProps, type TurnCtx, type TurnPhase } from './ExerciseShell'

/** match: one item to one target. sort: items go to the target of their group. group: all items go into one area. */
export type DragMode = 'match' | 'sort' | 'group'

export type DragItem = { id: string; /** Which group it belongs to (sort). */ group?: string; /** Draws it centred on 0, 0, `size` across. */ art: (size: number) => ReactNode; label?: string }
export type DragTarget = { id: string; group?: string; art: (size: number) => ReactNode; label?: string; /** Width and height as a multiple of the item size (default 1; a basket is bigger). */ scale?: number }
export type DragRound = { items: DragItem[]; targets: DragTarget[] }

export type PlaceEvent = { phase: TurnPhase; turn: number; item: DragItem; target: DragTarget; ok: boolean; ms: number }

export type DragTemplateProps = Omit<ExerciseShellProps, 'stage' | 'footer' | 'phase'> & {
  mode: DragMode
  /** The items and targets of a turn (0 is the demo, 1 the turn together, then the alone turns). */
  round: (turn: number) => DragRound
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
  /** The alone turn's last part (answer buttons) once everything is placed. It must call ctx.finishTurn() when done. Without it the turn ends by itself. */
  answer?: (o: { round: DragRound; ctx: TurnCtx }) => ReactNode
}

const W = 1000
const H = 600
const REACH = 0.3

type Pos = { x: number; y: number }
type Box = Pos & { w: number; h: number }

const rowCentres = (count: number, size: number, y0: number, gap: number): Pos[] => {
  const rows = count > 8 ? 2 : 1
  const per = Math.ceil(count / rows)
  return Array.from({ length: count }, (_, i) => {
    const r = Math.floor(i / per)
    const inRow = r === rows - 1 ? count - r * per : per
    return { x: W / 2 + ((i % per) - (inRow - 1) / 2) * (size + gap), y: y0 + r * (size + gap) }
  })
}

const DragBoard = ({ round, ctx, props }: { round: DragRound; ctx: TurnCtx; props: DragTemplateProps }) => {
  const { mode, validate, glowLeftover = mode === 'match', onPlace, doneSay, wrongSay = 'Not there. Try another spot.', answer } = props
  const { items, targets } = round
  const svgRef = useRef<SVGSVGElement>(null)
  const started = useRef(Date.now())
  const grab = useRef<{ id: string; dx: number; dy: number; sx: number; sy: number } | null>(null)
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const ctxRef = useRef(ctx)
  ctxRef.current = ctx
  const phase = ctx.phase

  const layout = useMemo(() => {
    const per = (n: number) => Math.ceil(n / (n > 8 ? 2 : 1))
    const widest = Math.max(1, per(items.length), mode === 'match' ? per(targets.length) : 1)
    const size = Math.max(64, Math.min(130, 940 / widest))
    const homes = rowCentres(items.length, size, 40 + size / 2, 10)
    let boxes: Box[]
    if (mode === 'match') {
      const c = rowCentres(targets.length, size, H - 70 - size / 2 - (targets.length > 8 ? size + 10 : 0), 10)
      boxes = c.map((p) => ({ ...p, w: size, h: size }))
    } else {
      const total = targets.reduce((n, t) => n + (t.scale ?? 1) * size + 30, -30)
      const k = Math.min(1, 940 / Math.max(1, total))
      let x = W / 2 - (total * k) / 2
      boxes = targets.map((t) => {
        const w = (t.scale ?? 1) * size * k
        const b = { x: x + w / 2, y: H - 40 - ((t.scale ?? 1) * size) / 2, w, h: (t.scale ?? 1) * size }
        x += w + 30 * k
        return b
      })
    }
    return { size, homes, boxes }
  }, [items.length, targets, mode])

  const { size, homes, boxes } = layout
  const occupied = (tid: string) => Object.values(placed).includes(tid)
  const isOk = (it: DragItem, t: DragTarget) => (validate ? validate(it, t, placed) : mode === 'match' ? !occupied(t.id) : mode === 'sort' ? it.group === t.group : true)
  const need = mode === 'match' ? Math.min(items.length, targets.length) : items.length
  const complete = Object.keys(placed).length >= need
  const open = phase !== 'demo' && !complete

  const slot = (it: DragItem): Pos => {
    const tid = placed[it.id]
    const b = boxes[targets.findIndex((t) => t.id === tid)]
    if (!b) return homes[items.indexOf(it)]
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
      ctxRef.current.say('')
    } else ctxRef.current.say(wrongSay, 'soft')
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

  // Vibe's demo: every item goes to its place, one after another
  useEffect(() => {
    if (phase !== 'demo') return
    const timers: number[] = []
    const taken = new Set<string>()
    let n = 0
    for (const it of items) {
      const t = targets.find((x) => !(mode === 'match' && taken.has(x.id)) && (mode === 'match' || (mode === 'sort' ? it.group === x.group : true)))
      if (!t || n >= need) continue
      taken.add(t.id)
      timers.push(window.setTimeout(() => setPlaced((p) => ({ ...p, [it.id]: t.id })), 900 + n * 750))
      n += 1
    }
    return () => timers.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // everything is placed: Vibe says what happened, or the child answers
  const waits = phase === 'alone' && !!answer
  useEffect(() => {
    if (!complete || need === 0 || waits) return
    if (doneSay) ctxRef.current.say(doneSay(round), 'praise')
    const t = window.setTimeout(() => ctxRef.current.finishTurn(), 1800)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complete])

  const hintItem = phase === 'together' && open ? items.find((m) => !placed[m.id]) : undefined
  const hintTarget = hintItem ? targets.find((t) => isOk(hintItem, t)) : undefined
  const leftItems = complete && glowLeftover && mode === 'match' ? items.filter((m) => !placed[m.id]) : []
  const leftTargets = complete && glowLeftover && mode === 'match' ? targets.filter((t) => !occupied(t.id)) : []
  const ring = (r: number) => <circle r={r} fill="none" stroke="#F5A524" strokeWidth={8} strokeDasharray="22 14" className="animate-pulse" />

  return (
    <div className="flex h-full min-h-0 flex-col">
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="min-h-0 w-full flex-1 select-none" style={{ touchAction: 'none' }} role="application" aria-label="Drag each one to its place">
        {targets.map((t, i) => {
          const b = boxes[i]
          return (
            <g key={t.id} transform={`translate(${b.x} ${b.y})`} tabIndex={0} role="button" aria-label={t.label ?? `spot ${i + 1}`} onClick={() => pickTarget(t)} onKeyDown={(e) => key(e, () => pickTarget(t))}>
              <rect x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={b.h * 0.2} fill="#FFFFFF" fillOpacity={0.7} stroke="#DED9EE" strokeWidth={4} />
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
              <circle r={size * 0.55} fill="transparent" />
              {it.art(size)}
              {selected === it.id || hintItem === it || leftItems.includes(it) ? ring(size * 0.62) : null}
            </g>
          )
        })}
      </svg>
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
  const { mode: _m, round, validate: _v, glowLeftover: _g, onPlace: _p, doneSay: _d, wrongSay: _w, answer: _a, ...shell } = props
  const rounds = useRef(new Map<number, DragRound>())
  const get = (t: number) => {
    let r = rounds.current.get(t)
    if (!r) {
      r = round(t)
      rounds.current.set(t, r)
    }
    return r
  }
  return <ExerciseShell {...shell} stage={(ctx) => <DragBoard key={ctx.turn} round={get(ctx.turn)} ctx={ctx} props={props} />} />
}
