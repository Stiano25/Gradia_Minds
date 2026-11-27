import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ExerciseShell, type TurnCtx, type TurnPhase } from './ExerciseShell'
import { Finger, Ring, fitGrid, onKey, useBoxSize, useLater, useRounds, type FingerAt, type Pt, type RoundExtras, type TemplateBase } from './shared'

/** ring: draw a loop round the right objects. line: draw a line from each object to its partner. */
export type DrawMode = 'ring' | 'line'

export type DrawItem = { id: string; /** Draws it centred on 0, 0, `size` across. */ art: (size: number) => ReactNode; label?: string; /** Ring: these are inside the ring. */ correct?: boolean; /** Line: which group it belongs to (matches a target's group). */ group?: string }
export type DrawTarget = { id: string; art: (size: number) => ReactNode; label?: string; group?: string }
export type DrawRound = RoundExtras & {
  items: DrawItem[]
  /** Line: the partners (right column). */
  targets?: DrawTarget[]
  /** Ring: the ids to ring (default: the items marked correct). Line: item id to target id (default: same group, then same position). */
  answer?: string[] | Record<string, string>
}

export type DrawEvent = { phase: TurnPhase; turn: number; ok: boolean; ms: number; /** Ring: the ids inside the loop. Line: the item id. */ ids: string[]; /** Line: the target id. */ target?: string }

export type DrawTemplateProps = TemplateBase & {
  template: 'draw'
  mode: DrawMode
  rounds: (turn: number) => DrawRound
  /** Every drawing, right or wrong (the caller reports it). */
  onDraw?: (e: DrawEvent, ctx: TurnCtx) => void
  doneSay?: (round: DrawRound) => string
  /** Said after a drawing that does not fit (a few words). */
  wrongSay?: string
}

const W = 1000
const H0 = 600
const INK = '#038A43'

const inside = (p: Pt, poly: Pt[]) => {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const b = poly[j]
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c
  }
  return c
}
const d2 = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
const line = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')

const DrawBoard = ({ round, ctx, props }: { round: DrawRound; ctx: TurnCtx; props: DrawTemplateProps }) => {
  const { mode, onDraw, doneSay, wrongSay = 'Not there. Try again.' } = props
  const { items } = round
  const targets = round.targets ?? []
  const svgRef = useRef<SVGSVGElement>(null)
  const later = useLater()
  const started = useRef(Date.now())
  const ctxRef = useRef(ctx)
  ctxRef.current = ctx
  const phase = ctx.phase
  const [stroke, setStroke] = useState<Pt[]>([])
  const [from, setFrom] = useState<string | null>(null)
  const [matched, setMatched] = useState<Record<string, string>>({})
  const [ringed, setRinged] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [finger, setFinger] = useState<FingerAt | null>(null)
  const drawing = useRef(false)

  // 1000 units wide drawn at `scale` px per unit: 64 px is 64 / scale units. Objects never go below that; when they do not fit
  // the board grows taller (the stage scrolls) instead of shrinking them.
  const box = useBoxSize()
  const scale = box.w > 0 ? Math.min(box.w / W, box.h > 0 ? box.h / H0 : Infinity) : 1
  const floor = Math.max(64, Math.ceil(64 / scale))

  const layout = useMemo(() => {
    if (mode === 'ring') {
      const g = fitGrid(items.length, 920, 440, { y0: 80, max: Math.max(110, floor), min: floor })
      return { size: g.size, H: Math.max(H0, g.height + 40), ipts: g.pts.map((p) => ({ x: p.x + 40, y: p.y })), tpts: [] as Pt[] }
    }
    const n = Math.max(items.length, targets.length, 1)
    const size = Math.max(floor, Math.min(120, (H0 - 60) / n - 14))
    const H = Math.max(H0, n * (size + 14) + 80)
    const ys = (k: number, i: number) => 40 + size / 2 + ((H - 80 - size) / Math.max(1, k - 1)) * (k === 1 ? 0.5 : i)
    return { size, H, ipts: items.map((_, i) => ({ x: 230, y: ys(items.length, i) })), tpts: targets.map((_, i) => ({ x: 770, y: ys(targets.length, i) })) }
  }, [mode, items, targets, floor])
  const { size, ipts, tpts, H } = layout

  const expectedRing = useMemo(() => (Array.isArray(round.answer) ? round.answer : items.filter((i) => i.correct).map((i) => i.id)), [round.answer, items])
  const partner = (it: DrawItem, i: number): string | undefined => {
    if (round.answer && !Array.isArray(round.answer)) return round.answer[it.id]
    const byGroup = it.group ? targets.find((t) => t.group === it.group)?.id : undefined
    return byGroup ?? targets[i]?.id
  }
  const need = mode === 'line' ? Math.min(items.length, targets.length) : 1
  const done = mode === 'line' ? Object.keys(matched).length >= need && need > 0 : ringed
  const open = phase !== 'demo' && !done

  const toSvg = (e: PointerEvent): Pt => {
    const svg = svgRef.current
    const m = svg?.getScreenCTM()
    if (!svg || !m) return { x: 0, y: 0 }
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const q = pt.matrixTransform(m.inverse())
    return { x: q.x, y: q.y }
  }

  const report = (ok: boolean, ids: string[], target?: string) => {
    onDraw?.({ phase: ctxRef.current.phase, turn: ctxRef.current.turn, ok, ms: Date.now() - started.current, ids, target }, ctxRef.current)
    started.current = Date.now()
  }

  // ring: is the loop closed, and which objects are inside it?
  const judgeRing = (path: Pt[]) => {
    const c = ctxRef.current
    const xs = path.map((p) => p.x)
    const ys = path.map((p) => p.y)
    const diag = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
    if (path.length < 8 || d2(path[0], path[path.length - 1]) > Math.max(110, diag * 0.35)) {
      c.react('close', 'Close the loop.')
      return false
    }
    const ids = items.filter((_, i) => inside(ipts[i], path)).map((it) => it.id)
    const diff = ids.filter((id) => !expectedRing.includes(id)).length + expectedRing.filter((id) => !ids.includes(id)).length
    if (diff === 0 && ids.length > 0) {
      report(true, ids)
      setRinged(true)
      return true
    }
    report(false, ids)
    c.react(diff === 1 ? 'close' : 'wrong', diff === 1 ? 'Almost!' : wrongSay)
    return false
  }

  const connect = (itemId: string, t: DrawTarget) => {
    const c = ctxRef.current
    const i = items.findIndex((x) => x.id === itemId)
    const ok = partner(items[i], i) === t.id && !Object.values(matched).includes(t.id)
    report(ok, [itemId], t.id)
    if (ok) setMatched((m) => ({ ...m, [itemId]: t.id }))
    else c.react('wrong', wrongSay)
    return ok
  }

  const nearest = (p: Pt, pts: Pt[]) => {
    let best = -1
    let d = size * 0.7
    pts.forEach((q, i) => {
      if (d2(p, q) < d) {
        d = d2(p, q)
        best = i
      }
    })
    return best
  }

  const down = (e: PointerEvent) => {
    if (!open) return
    const p = toSvg(e)
    if (mode === 'ring') {
      drawing.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      setStroke([p])
      return
    }
    const i = nearest(p, ipts)
    if (i < 0 || matched[items[i].id]) return
    drawing.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    setFrom(items[i].id)
    setSelected(null)
    setStroke([ipts[i], p])
  }
  const move = (e: PointerEvent) => {
    if (!drawing.current) return
    const p = toSvg(e)
    setStroke((s) => (mode === 'ring' ? (s.length && d2(s[s.length - 1], p) < 6 ? s : [...s, p]) : [s[0], p]))
  }
  const up = (e: PointerEvent) => {
    if (!drawing.current) return
    drawing.current = false
    const p = toSvg(e)
    if (mode === 'ring') {
      const path = stroke
      if (!judgeRing(path)) later(900, () => setStroke([]))
      return
    }
    const id = from
    setFrom(null)
    setStroke([])
    if (!id) return
    const k = nearest(p, tpts)
    if (k >= 0) connect(id, targets[k])
    else if (d2(p, ipts[items.findIndex((x) => x.id === id)]) < 12) setSelected((s) => (s === id ? null : id))
  }

  const pick = (t: DrawTarget) => {
    if (!open || !selected) return
    const id = selected
    setSelected(null)
    connect(id, t)
  }

  // the lesson's demo: the finger draws
  useEffect(() => {
    if (phase !== 'demo') return
    let t = 800
    if (mode === 'ring') {
      const ids = items.map((it, i) => ({ it, p: ipts[i] })).filter((x) => expectedRing.includes(x.it.id))
      if (!ids.length) return
      const x0 = Math.min(...ids.map((x) => x.p.x)) - size * 0.75
      const x1 = Math.max(...ids.map((x) => x.p.x)) + size * 0.75
      const y0 = Math.min(...ids.map((x) => x.p.y)) - size * 0.75
      const y1 = Math.max(...ids.map((x) => x.p.y)) + size * 0.75
      const cx = (x0 + x1) / 2
      const cy = (y0 + y1) / 2
      const N = 28
      const path: Pt[] = Array.from({ length: N + 1 }, (_, k) => {
        const a = -Math.PI / 2 + (k / N) * Math.PI * 2
        return { x: cx + Math.cos(a) * ((x1 - x0) / 2) * 1.05, y: cy + Math.sin(a) * ((y1 - y0) / 2) * 1.05 }
      })
      later(t, () => setFinger({ x: path[0].x, y: path[0].y + 8, ms: 600 }))
      path.forEach((p, k) => {
        later(t + 800 + k * 90, () => {
          setFinger({ x: p.x, y: p.y + 8, press: true, ms: 90 })
          setStroke(path.slice(0, k + 1))
        })
      })
      later(t + 900 + path.length * 90, () => {
        setFinger(null)
        judgeRing(path)
      })
    } else {
      let shown = 0
      items.forEach((it, i) => {
        const tid = partner(it, i)
        const k = targets.findIndex((x) => x.id === tid)
        if (k < 0) return
        if (shown < 2) {
          shown += 1
          const a = ipts[i]
          const b = tpts[k]
          later(t, () => setFinger({ x: a.x + 6, y: a.y + 8, ms: 600 }))
          later(t + 700, () => setFinger({ x: a.x + 6, y: a.y + 8, press: true, ms: 120 }))
          for (let s = 1; s <= 8; s++) later(t + 850 + s * 90, () => {
            const q = { x: a.x + ((b.x - a.x) * s) / 8, y: a.y + ((b.y - a.y) * s) / 8 }
            setFinger({ x: q.x + 6, y: q.y + 8, press: true, ms: 90 })
            setStroke([a, q])
          })
          later(t + 1700, () => {
            setStroke([])
            setFinger(null)
            setMatched((m) => ({ ...m, [it.id]: tid! }))
          })
          t += 2100
        } else {
          later(t, () => setMatched((m) => ({ ...m, [it.id]: tid! })))
          t += 500
        }
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // done: the lesson reacts, the summary shows, the turn ends
  useEffect(() => {
    if (!done) return
    const c = ctxRef.current
    const say = doneSay?.(round) ?? ''
    if (round.summary) {
      c.react('right')
      c.summary(round.summary)
    } else if (say) c.react('right', say)
    else c.react('right')
    const t = window.setTimeout(() => ctxRef.current.finishTurn(), 2200)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const hintItem = phase === 'together' && open && mode === 'line' ? items.findIndex((it) => !matched[it.id]) : -1
  return (
    <div ref={box.ref} className="h-full min-h-0 w-full overflow-x-hidden overflow-y-auto">
    {box.w > 0 ? (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto block select-none"
      style={{ touchAction: 'none', width: W * scale, height: H * scale }}
      role="application"
      aria-label={mode === 'ring' ? 'Draw a ring round the right ones' : 'Draw a line to the partner'}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        drawing.current = false
        setStroke([])
        setFrom(null)
      }}
    >
      {mode === 'line'
        ? Object.entries(matched).map(([iid, tid]) => {
            const a = ipts[items.findIndex((x) => x.id === iid)]
            const b = tpts[targets.findIndex((x) => x.id === tid)]
            return a && b ? <line key={iid} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={INK} strokeWidth={9} strokeLinecap="round" /> : null
          })
        : null}
      {targets.map((t, i) => (
        <g key={t.id} transform={`translate(${tpts[i].x} ${tpts[i].y})`} role="button" tabIndex={0} aria-label={t.label ?? `partner ${i + 1}`} onClick={() => pick(t)} onKeyDown={(e) => onKey(e, () => pick(t))}>
          <circle r={size * 0.6} fill="#FFFFFF" fillOpacity={0.7} stroke="#E2E0EC" strokeWidth={4} />
          {t.art(size)}
        </g>
      ))}
      {items.map((it, i) => (
        <g
          key={it.id}
          transform={`translate(${ipts[i].x} ${ipts[i].y})`}
          role="button"
          tabIndex={mode === 'line' && open ? 0 : -1}
          aria-label={it.label ?? `object ${i + 1}`}
          onKeyDown={(e) => onKey(e, () => mode === 'line' && open && !matched[it.id] && setSelected((s) => (s === it.id ? null : it.id)))}
        >
          <circle r={size * 0.58} fill="transparent" />
          {it.art(size)}
          {selected === it.id || hintItem === i ? <Ring r={size * 0.62} /> : null}
        </g>
      ))}
      {stroke.length > 1 ? <path d={line(stroke)} fill="none" stroke={INK} strokeWidth={mode === 'ring' ? 10 : 9} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} pointerEvents="none" /> : null}
      <Finger at={finger} />
    </svg>
    ) : null}
    </div>
  )
}

/**
 * A drawing exercise on the ExerciseShell: the child draws on the picture with a finger, pen or mouse (pointer events, an SVG
 * overlay). Modes: ring (draw a loop round the right objects; a loop that is one object off makes the lesson anticipate) and line
 * (draw from each object to its partner; or tap an object then its partner by keyboard). A wrong drawing fades away.
 * The demo shows the finger drawing. The board is 1000 x 600 units and scales to fit the stage.
 */
export const DrawTemplate = (props: DrawTemplateProps) => {
  const { template: _t, mode: _m, rounds, onDraw: _o, doneSay: _d, wrongSay: _w, ...shell } = props
  const get = useRounds(rounds)
  return <ExerciseShell {...shell} harder={(t) => !!get(t).harder} stage={(ctx) => <DrawBoard key={ctx.turn} round={get(ctx.turn)} ctx={ctx} props={props} />} />
}
