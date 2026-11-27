import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ExerciseShell, type TurnCtx, type TurnPhase } from './ExerciseShell'
import { Finger, Ring, fitGrid, onKey, useBoxSize, useLater, useRounds, type FingerAt, type Pt, type RoundExtras, type TemplateBase } from './shared'

/** count: tap each object once and the lesson counts. pick: tap the right ones. build: make a number, by tapping objects or with big + buttons. */
export type TapMode = 'count' | 'pick' | 'build'

export type TapItem = { id: string; /** Draws it centred on 0, 0, `size` across. */ art: (size: number) => ReactNode; label?: string; /** Pick: tap these. */ correct?: boolean; /** A fixed place on the 1000 x 600 story board. */ at?: Pt }
export type TapTarget = { id: string; art: (size: number) => ReactNode; label?: string }
/** A big, text-free + button for build mode: each press adds one piece worth `value` (a rod is 10, a cube is 1). */
export type TapDispenser = { id: string; art: (size: number) => ReactNode; value: number; label?: string }
export type TapRound = RoundExtras & {
  items: TapItem[]
  /** Decorative spots drawn behind the objects (a tray, a ten frame). */
  targets?: TapTarget[]
  /** Build: the number to make. */
  answer?: number
  /** Build with + buttons: the pieces you can add. `items` are then not used. */
  dispensers?: TapDispenser[]
}

export type TapEvent = { phase: TurnPhase; turn: number; id: string; ok: boolean; ms: number; /** Build: the total so far. */ total?: number }

export type TapTemplateProps = TemplateBase & {
  template: 'tap'
  mode: TapMode
  rounds: (turn: number) => TapRound
  /** Every tap, right or wrong (the caller reports it). */
  onTap?: (e: TapEvent, ctx: TurnCtx) => void
  /** Said when a turn is complete (a few words). Default for count is the number. */
  doneSay?: (round: TapRound) => string
  /** Said after a wrong tap (a few words). */
  wrongSay?: string
  /** Story scenes: drawn behind the objects on a fixed 1000 x 600 board. */
  scene?: (o: { ctx: TurnCtx; round: TapRound }) => ReactNode
}

const GREEN = '#05BE55'

export const TapBoard = ({ round, ctx, props }: { round: TapRound; ctx: TurnCtx; props: TapTemplateProps }) => {
  const { mode, onTap, doneSay, wrongSay = 'Not that one.', scene } = props
  const fixed = !!scene
  const box = useBoxSize()
  const W = fixed ? 1000 : box.w
  const H = fixed ? 600 : box.h
  const disp = mode === 'build' ? round.dispensers : undefined
  const later = useLater()
  const started = useRef(Date.now())
  const ctxRef = useRef(ctx)
  ctxRef.current = ctx
  const phase = ctx.phase
  const [taps, setTaps] = useState<string[]>([]) // object ids tapped (count, pick, build by objects)
  const [pieces, setPieces] = useState<string[]>([]) // dispenser ids added, in order
  const [finger, setFinger] = useState<FingerAt | null>(null)
  const [shake, setShake] = useState<string | null>(null)

  const { items } = round
  const answer = round.answer ?? 0
  const value = (id: string) => disp?.find((d) => d.id === id)?.value ?? 0
  const total = disp ? pieces.reduce((n, id) => n + value(id), 0) : taps.length

  const correctIds = useMemo(() => items.filter((i) => i.correct).map((i) => i.id), [items])
  const done =
    mode === 'count' ? taps.length >= items.length && items.length > 0 : mode === 'pick' ? correctIds.length > 0 && correctIds.every((id) => taps.includes(id)) : answer > 0 && total === answer
  const open = phase !== 'demo' && !done

  // layout: the pieces region, and the + buttons under it
  const dh = disp ? Math.min(130, Math.max(88, H * 0.3)) : 0
  const areaH = Math.max(40, H - dh - 8)
  const shown: TapItem[] = disp
    ? pieces.map((id, i) => {
        const d = disp.find((x) => x.id === id)!
        return { id: `p${i}`, art: d.art, label: d.label }
      })
    : items
  // Story scenes draw on a 1000 x 600 board scaled to the stage: 64 px is then more units. Other boards are 1 unit = 1 px.
  const px = fixed && box.w > 0 ? Math.min(box.w / 1000, box.h > 0 ? box.h / 600 : Infinity) : 1
  const minSize = Math.ceil(64 / px)
  const grid = useMemo(() => fitGrid(shown.length || 1, W - 16, areaH - 8, { y0: 4, max: Math.max(minSize, disp ? 100 : 130), min: minSize }), [shown.length, W, areaH, disp, minSize])
  const size = grid.size
  // many objects: the board grows taller than the stage and scrolls, the objects keep their size
  const Hs = fixed ? H : Math.max(H, grid.height + dh + 8)

  const record = (id: string, ok: boolean, t: number) => {
    onTap?.({ phase: ctxRef.current.phase, turn: ctxRef.current.turn, id, ok, ms: Date.now() - started.current, total: t }, ctxRef.current)
    started.current = Date.now()
  }
  const wrong = (id: string, text = wrongSay) => {
    ctxRef.current.react('wrong', text)
    setShake(id)
    window.setTimeout(() => setShake(null), 500)
  }

  const tapItem = (it: TapItem, force = false) => {
    if (!force && !open) return
    if (mode === 'count') {
      if (taps.includes(it.id)) return wrong(it.id, 'Count it once.')
      setTaps((t) => [...t, it.id])
      record(it.id, true, taps.length + 1)
    } else if (mode === 'pick') {
      if (taps.includes(it.id)) return
      if (it.correct) {
        setTaps((t) => [...t, it.id])
        record(it.id, true, taps.length + 1)
      } else {
        record(it.id, false, taps.length)
        wrong(it.id)
      }
    } else {
      if (taps.includes(it.id)) {
        setTaps((t) => t.filter((x) => x !== it.id))
        return
      }
      if (taps.length + 1 > answer) {
        record(it.id, false, taps.length)
        return ctxRef.current.react(taps.length + 1 === answer + 1 ? 'close' : 'wrong', 'One too many.')
      }
      setTaps((t) => [...t, it.id])
      record(it.id, true, taps.length + 1)
    }
  }

  const add = (d: TapDispenser, force = false) => {
    if (!force && !open) return
    if (total + d.value > answer) {
      record(d.id, false, total)
      return ctxRef.current.react(total + d.value - answer <= d.value ? 'close' : 'wrong', 'Too many.')
    }
    setPieces((p) => [...p, d.id].sort((a, b) => value(b) - value(a)))
    record(d.id, true, total + d.value)
  }
  const removePiece = (i: number) => {
    if (!open) return
    setPieces((p) => p.filter((_, k) => k !== i))
  }

  // the next right thing: the lesson's hint in the turn together, and the demo's script
  const nextDisp = (rem: number) => disp?.filter((d) => d.value <= rem).sort((a, b) => b.value - a.value)[0]
  const dispPos = (id: string): Pt => {
    const k = disp!.findIndex((d) => d.id === id)
    return { x: W / 2 + (k - (disp!.length - 1) / 2) * Math.min(W / disp!.length, 190), y: Hs - dh / 2 }
  }
  const itemPos = (i: number): Pt => items[i].at ?? grid.pts[i]
  const hintId = (() => {
    if (phase !== 'together' || done) return undefined
    if (disp) return nextDisp(answer - total)?.id
    if (mode === 'build') return items.find((i) => !taps.includes(i.id))?.id
    return (mode === 'pick' ? items.find((i) => i.correct && !taps.includes(i.id)) : items.find((i) => !taps.includes(i.id)))?.id
  })()

  // the lesson's demo: the finger taps, one object after another
  useEffect(() => {
    if (phase !== 'demo' || W === 0) return
    let t = 800
    let shownFingers = 0
    const act = (p: Pt, fn: () => void) => {
      if (shownFingers < 3) {
        shownFingers += 1
        later(t, () => setFinger({ x: p.x + 6, y: p.y + 8, ms: 650 }))
        later(t + 700, () => setFinger({ x: p.x + 6, y: p.y + 8, press: true, ms: 150 }))
        later(t + 850, () => {
          setFinger({ x: p.x + 6, y: p.y + 8, ms: 150 })
          fn()
        })
        t += 1300
      } else {
        later(t, fn)
        t += 450
      }
    }
    if (disp) {
      let rem = answer
      let k = 0
      while (rem > 0) {
        const d = nextDisp(rem)
        if (!d) break
        rem -= d.value
        const id = d.id
        const n = k++
        act(dispPos(id), () => setPieces((p) => [...p, id].sort((a, b) => value(b) - value(a))))
        void n
      }
    } else {
      const list = mode === 'pick' ? items.map((it, i) => ({ it, i })).filter((x) => x.it.correct) : items.map((it, i) => ({ it, i })).slice(0, mode === 'build' ? answer : items.length)
      list.forEach(({ it, i }) => act(itemPos(i), () => setTaps((s) => [...s, it.id])))
    }
    later(t + 200, () => setFinger(null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [W > 0])

  // done: the lesson reacts, the summary shows, the turn ends
  useEffect(() => {
    if (!done) return
    const c = ctxRef.current
    const say = doneSay ? doneSay(round) : mode === 'count' ? String(items.length) : ''
    if (round.summary) {
      c.react('right')
      c.summary(round.summary)
    } else if (say) c.react('right', say)
    else if (c.phase !== 'demo') c.react('right')
    const t = window.setTimeout(() => ctxRef.current.finishTurn(), 2200)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const cell = (it: TapItem, i: number, p: Pt, onClick: () => void, key: string) => {
    const tapped = taps.includes(it.id)
    const num = mode === 'count' && tapped ? taps.indexOf(it.id) + 1 : 0
    const locked = !open
    return (
      <g
        key={key}
        role="button"
        tabIndex={locked ? -1 : 0}
        aria-label={it.label ?? `object ${i + 1}`}
        onClick={onClick}
        onKeyDown={(e) => onKey(e, onClick)}
        style={{ transform: `translate(${p.x}px, ${p.y}px) scale(${shake === it.id ? 0.9 : 1})`, transition: 'transform .35s ease', cursor: locked ? 'default' : 'pointer' }}
      >
        <circle r={Math.max(size, 64) * 0.56} fill="transparent" />
        {it.art(size)}
        {tapped && mode !== 'count' ? <circle r={size * 0.58} fill="none" stroke={GREEN} strokeWidth={6} /> : null}
        {num ? (
          <g transform={`translate(${size * 0.32} ${-size * 0.32})`}>
            <circle r={Math.max(13, size * 0.2)} fill="#038A43" />
            <text textAnchor="middle" dy="0.35em" fontSize={Math.max(14, size * 0.22)} fontWeight={700} fill="#FFFFFF">
              {num}
            </text>
          </g>
        ) : null}
        {hintId === it.id ? <Ring r={size * 0.62} /> : null}
      </g>
    )
  }

  const view = fixed ? `0 0 ${W} ${H}` : `0 0 ${Math.max(W, 1)} ${Math.max(Hs, 1)}`
  return (
    <div ref={box.ref} className="h-full min-h-0 w-full overflow-x-hidden overflow-y-auto">
      {W > 0 ? (
        <svg viewBox={view} width={fixed ? '100%' : W} height={fixed ? '100%' : Hs} className="block select-none" role="application" aria-label="Tap the objects" style={{ touchAction: 'manipulation' }}>
          {scene ? scene({ ctx, round }) : null}
          {round.targets?.map((t, i) => (
            <g key={t.id} transform={`translate(${W / 2 + (i - (round.targets!.length - 1) / 2) * (size + 12)} ${Hs - dh - size * 0.4})`} aria-label={t.label}>
              {t.art(size)}
            </g>
          ))}
          {disp
            ? shown.map((it, i) => cell(it, i, grid.pts[i], () => removePiece(i), `${it.id}`))
            : items.map((it, i) => cell(it, i, itemPos(i), () => tapItem(it), it.id))}
          {disp
            ? disp.map((d) => {
                const p = dispPos(d.id)
                const bs = Math.min(dh - 8, 120)
                return (
                  <g
                    key={d.id}
                    role="button"
                    tabIndex={open ? 0 : -1}
                    aria-label={d.label ?? `add ${d.value}`}
                    onClick={() => add(d)}
                    onKeyDown={(e) => onKey(e, () => add(d))}
                    style={{ transform: `translate(${p.x}px, ${p.y}px)`, cursor: open ? 'pointer' : 'default' }}
                  >
                    <rect x={-bs * 0.7} y={-bs / 2} width={bs * 1.4} height={bs} rx={bs * 0.22} fill="#FFFFFF" stroke="#038A43" strokeWidth={4} />
                    <g transform={`translate(${bs * 0.12} 0)`}>{d.art(bs * 0.62)}</g>
                    <g transform={`translate(${-bs * 0.45} ${-bs * 0.05})`}>
                      <circle r={bs * 0.2} fill="#FFC81E" />
                      <path d={`M${-bs * 0.1} 0 H${bs * 0.1} M0 ${-bs * 0.1} V${bs * 0.1}`} stroke="#14111F" strokeWidth={5} strokeLinecap="round" />
                    </g>
                    {hintId === d.id ? <rect x={-bs * 0.76} y={-bs * 0.56} width={bs * 1.52} height={bs * 1.12} rx={bs * 0.26} fill="none" stroke="#FFC81E" strokeWidth={6} strokeDasharray="16 10" className="animate-pulse" /> : null}
                  </g>
                )
              })
            : null}
          <Finger at={finger} />
        </svg>
      ) : null}
    </div>
  )
}

/**
 * A tap exercise on the ExerciseShell: the child taps the objects themselves, so there are no answer buttons.
 * Modes: count (tap each once, the lesson counts), pick (tap the right ones), build (make a number: tap objects, or press big
 * + buttons that add a rod or a cube; tap a piece to take it back). The board fills the stage at real pixel sizes, so many
 * objects wrap into rows and shrink to fit with no scrolling. The demo shows the finger tapping.
 */
export const TapTemplate = (props: TapTemplateProps) => {
  const { template: _t, mode: _m, rounds, onTap: _o, doneSay: _d, wrongSay: _w, scene: _s, ...shell } = props
  const get = useRounds(rounds)
  return <ExerciseShell {...shell} harder={(t) => !!get(t).harder} stage={(ctx) => <TapBoard key={ctx.turn} round={get(ctx.turn)} ctx={ctx} props={props} />} />
}
