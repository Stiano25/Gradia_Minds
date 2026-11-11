import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { getThing, thingArt } from '../things/catalog'
import { addMotion, hop, type MotionState } from '../motion/motions'
import * as jumpBackToTen from '../methods/jumpBackToTen'
import { checkLineTap, getMethod, lineHelp, type EngineMethod, type EngineNumbers, type LineMistake, type MethodStep } from '../methods'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolMode, type ToolSay } from './events'
import { ShowSteps } from './ShowSteps'
import { useWalkthrough, type WalkStep } from './useWalkthrough'

/**
 * Block B — Tool: number line. Plays any number-line method from the registry:
 * hops forward or back, of any size, taken from the method's steps().
 * Show me = I do (one step per tap). Let me try = we do (child taps where to jump).
 */

const VB_W = 640
const VB_H = 210
const X0 = 40
const X1 = 600
const LINE_Y = 160
const REST_Y = LINE_Y - 4
const SVGNS = 'http://www.w3.org/2000/svg'

type Mode = ToolMode
type Say = ToolSay

export type NumberLineEvent = ToolEvent

/** The part of the line we draw: a window that fits the hops, with sensible ticks for its size. */
type LineWindow = { min: number; max: number; tick: number; label: number; snap: number }

const lineWindow = (m: EngineMethod, n: EngineNumbers, plan: MethodStep[]): LineWindow => {
  if (m.id === jumpBackToTen.METHOD_ID) return { ...jumpBackToTen.lineRange(n), tick: 1, label: 5, snap: 1 }
  const ends = plan.flatMap((s) => [s.from, s.to])
  const lo = Math.min(...ends)
  const hi = Math.max(...ends)
  const pad = Math.max(2, Math.round((hi - lo) * 0.15))
  const rough = hi - lo + 2 * pad
  // Taps land on the biggest unit all the hops end on (tens, fives, hundreds).
  const snap = [100, 10, 5].find((u) => plan.every((s) => s.to % u === 0)) ?? 1
  const tick = Math.max(snap, rough <= 30 ? 1 : rough <= 70 ? 5 : rough <= 150 ? 10 : 100)
  const cap = hi <= 100 ? 100 : 1000
  return {
    min: Math.max(0, Math.floor((lo - pad) / tick) * tick),
    max: Math.min(cap, Math.ceil((hi + pad) / tick) * tick),
    tick,
    label: tick === 1 ? (rough <= 14 ? 1 : 5) : tick,
    snap,
  }
}

type NumberLineToolProps = {
  thingId: string
  /** Which number-line method to play (default jump_back_to_ten, so older saved plans still play). */
  methodId?: string
  numbers?: EngineNumbers
  onNumbersChange?: (n: EngineNumbers) => void
  onEvent?: (e: NumberLineEvent) => void
  /** Which buttons to offer (default both). */
  modes?: ('show' | 'try')[]
  /** Offer "New numbers" (playground yes, lessons no). */
  allowNew?: boolean
  /** Start straight away in the only offered mode. */
  autoStart?: boolean
}

export const NumberLineTool = ({
  thingId,
  methodId = jumpBackToTen.METHOD_ID,
  numbers,
  onNumbersChange,
  onEvent,
  modes = ['show', 'try'],
  allowNew = true,
  autoStart = false,
}: NumberLineToolProps) => {
  const m = getMethod(methodId)
  const [own, setOwn] = useState<EngineNumbers>(numbers ?? m.random())
  const n = numbers ?? own
  const setNumbers = (next: EngineNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const line = m.line

  const numKey = `${m.id}|${n.a}|${n.b}|${n.count ?? ''}`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const plan = useMemo(() => m.steps(n), [numKey])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const range = useMemo(() => lineWindow(m, n, plan), [numKey])
  const startAt = plan[0].from
  const xOf = useCallback((v: number) => X0 + ((v - range.min) * (X1 - X0)) / (range.max - range.min), [range])

  const svgRef = useRef<SVGSVGElement>(null)
  const arcLayerRef = useRef<SVGGElement>(null)
  const jumperRef = useRef<SVGGElement>(null)
  const shadowRef = useRef<SVGEllipseElement>(null)
  const tapRef = useRef<SVGCircleElement>(null)
  const autoRef = useRef<number | undefined>(undefined)
  const st = useRef({ pos: startAt, step: 0, wrong: 0, busy: false, arcs: [] as SVGGElement[] })
  const [mode, setMode] = useState<Mode>('idle')
  const [say, setSay] = useState<Say>({ text: '' })
  const [keyNums, setKeyNums] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const feel = getThing(thingId).feel

  const syncShadow = useCallback(() => {
    const j = jumperRef.current
    const sh = shadowRef.current
    if (!j || !sh) return
    const y = Number(gsap.getProperty(j, 'y')) || 0
    const x = Number(gsap.getProperty(j, 'x')) || 0
    const k = Math.max(0.35, Math.min(1, 1 - (REST_Y - y) / 160))
    gsap.set(sh, { attr: { cx: x, rx: 17 * k }, opacity: 0.08 + 0.2 * k })
  }, [])

  const walkStopRef = useRef<() => void>(() => {})
  const reset = useCallback(() => {
    window.clearTimeout(autoRef.current)
    const j = jumperRef.current
    if (j) {
      gsap.killTweensOf(j)
      gsap.set(j, { x: xOf(startAt), y: REST_Y, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
    }
    st.current.arcs.forEach((a) => a.remove())
    st.current = { pos: startAt, step: 0, wrong: 0, busy: false, arcs: [] }
    walkStopRef.current()
    setMode('idle')
    setSay({ text: '' })
    setKeyNums([])
    setSolved(false)
    syncShadow()
  }, [startAt, xOf, syncShadow])

  // New numbers or first mount: put the jumper at the start.
  useEffect(() => {
    reset()
  }, [reset, numKey])
  useEffect(() => () => window.clearTimeout(autoRef.current), [])

  const react = (state: MotionState, onComplete?: () => void) => {
    const j = jumperRef.current
    if (!j) return
    const tl = gsap.timeline({ onUpdate: syncShadow, onComplete })
    addMotion(tl, state, j, feel, { baseY: REST_Y })
  }

  const jumpTo = (v: number, wrong: boolean, done?: () => void) => {
    const j = jumperRef.current
    const layer = arcLayerRef.current
    if (!j || !layer) return
    st.current.busy = true
    const from = st.current.pos
    const x1 = xOf(from)
    const x2 = xOf(v)
    const mid = (x1 + x2) / 2
    const h = 40 + Math.abs(x2 - x1) * 0.35
    const top = LINE_Y - 14 - h * 1.15
    const g = document.createElementNS(SVGNS, 'g')
    const path = document.createElementNS(SVGNS, 'path')
    path.setAttribute('d', `M${x1} ${LINE_Y - 14} Q ${mid} ${top} ${x2} ${LINE_Y - 14}`)
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', wrong ? '#DC2626' : '#6D28D9')
    path.setAttribute('stroke-width', '3.5')
    path.setAttribute('stroke-linecap', 'round')
    const label = document.createElementNS(SVGNS, 'text')
    label.setAttribute('x', String(mid))
    label.setAttribute('y', String(top + (LINE_Y - 14 - top) / 2 - 8))
    label.setAttribute('text-anchor', 'middle')
    label.setAttribute('font-size', '17')
    label.setAttribute('font-weight', '800')
    label.setAttribute('fill', wrong ? '#DC2626' : '#6D28D9')
    label.textContent = `${v < from ? '−' : '+'}${Math.abs(from - v)}`
    g.appendChild(path)
    g.appendChild(label)
    layer.appendChild(g)
    st.current.arcs.push(g)
    const len = path.getTotalLength()
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    gsap.set(label, { opacity: 0 })
    const tl = gsap.timeline({
      onUpdate: syncShadow,
      onComplete: () => {
        st.current.pos = v
        st.current.busy = false
        done?.()
      },
    })
    hop(tl, j, feel, h, { baseY: REST_Y, dx: x2 - x1, crouch: 1.3 })
    const d = tl.duration()
    tl.to(path, { strokeDashoffset: 0, duration: d * 0.75, ease: 'power1.inOut' }, 0)
    tl.to(label, { opacity: 1, duration: 0.25 }, d * 0.5)
  }

  const hopBack = (to: number, done: () => void) => {
    const j = jumperRef.current
    if (!j) return
    const last = st.current.arcs.pop()
    if (last) gsap.to(last, { opacity: 0, duration: 0.3, onComplete: () => last.remove() })
    st.current.busy = true
    const tl = gsap.timeline({
      onUpdate: syncShadow,
      onComplete: () => {
        st.current.pos = to
        st.current.busy = false
        done()
      },
    })
    hop(tl, j, feel, 30, { baseY: REST_Y, dx: xOf(to) - xOf(st.current.pos), noCrouch: true })
  }

  const markKey = (v: number) => setKeyNums((k) => (k.includes(v) ? k : [...k, v]))

  const finish = (m: Mode) => {
    setSolved(true)
    if (m !== 'show') react('happy')
    onEventRef.current?.({ type: 'finished', mode: m })
  }

  const walk = useWalkthrough(() => finish('show'))
  walkStopRef.current = walk.stop

  /** Hop through plan steps from..to-1 one after another, then call done. */
  const hopThrough = (from: number, to: number, done: () => void) => {
    if (from >= to) return done()
    const s = plan[from]
    jumpTo(s.to, false, () => {
      markKey(s.to)
      autoRef.current = window.setTimeout(() => hopThrough(from + 1, to, done), 120)
    })
  }

  const showSteps = (): WalkStep[] => {
    const out: WalkStep[] = [
      {
        say: line?.intro(n) ?? `Start at ${startAt}.`,
        run: (done) => {
          markKey(startAt)
          react('pop', done)
        },
        pause: 1100,
      },
    ]
    if (plan.length > 3) {
      // Many small hops: one step, counted out loud as it hops.
      out.push({
        say: `Count the hops: ${plan.map((p) => p.to).join(', ')}.`,
        run: (done) => hopThrough(0, plan.length, done),
        pause: 900,
      })
    } else {
      plan.forEach((p, i) => {
        out.push({ say: line?.hop(p, i, plan, n) ?? `${p.to}.`, run: (done) => hopThrough(i, i + 1, done) })
      })
    }
    out.push({
      say: (line?.done(n) ?? '').replace(/^Well done! /, ''),
      tone: 'good',
      run: (done) => {
        setSolved(true)
        react('happy', done)
      },
    })
    return out
  }

  const onShowMe = () => {
    reset()
    setMode('show')
    walk.start(showSteps())
  }

  const onTry = () => {
    reset()
    setMode('try')
    st.current.step = 0
    setSay({ text: line?.ask(plan[0], 0, plan, n) ?? '' })
  }

  // In a lesson, one step offers one mode: begin it without an extra tap.
  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') onTry()
    else if (modes.length === 1 && modes[0] === 'show') onShowMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, numKey])

  const onNew = () => {
    let next = m.random()
    for (let k = 0; k < 20 && next.a === n.a && next.b === n.b && next.count === n.count; k++) next = m.random()
    setNumbers(next)
  }

  const onLineClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (mode !== 'try' || st.current.busy || st.current.step >= plan.length || solved) return
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const vx = ((e.clientX - r.left) / r.width) * VB_W
    const raw = range.min + ((vx - X0) / (X1 - X0)) * (range.max - range.min)
    const v = Math.max(range.min, Math.min(range.max, Math.round(raw / range.snap) * range.snap))
    const tap = tapRef.current
    if (tap) {
      gsap.set(tap, { attr: { cx: xOf(v) } })
      gsap.fromTo(tap, { opacity: 0.9, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.8, duration: 0.5 })
    }
    const stepIndex = st.current.step
    const from = st.current.pos
    const check = checkLineTap(m, n, stepIndex, from, v)
    const lastStep = stepIndex === plan.length - 1
    const nextAsk = () => line?.ask(plan[stepIndex + 1], stepIndex + 1, plan, n) ?? ''
    if (check.correct) {
      jumpTo(v, false, () => {
        markKey(v)
        st.current.wrong = 0
        onEventRef.current?.({ type: 'step_done', step: stepIndex, helped: false })
        if (!lastStep) {
          if (stepIndex === 0) react('happy')
          st.current.step = stepIndex + 1
          setSay({ text: nextAsk(), tone: 'good' })
        } else {
          st.current.step = plan.length
          setSay({ text: line?.done(n) ?? '', tone: 'good' })
          finish('try')
        }
      })
      return
    }
    const mistake = check.mistake as LineMistake
    onEventRef.current?.({ type: 'mistake', step: stepIndex, tapped: v, mistake })
    if (mistake === 'jumped_forward' || mistake === 'wrong_way') {
      setSay({ text: lineHelp(m, n, stepIndex, v, mistake), tone: 'bad' })
      react('oops')
      return
    }
    st.current.wrong += 1
    jumpTo(v, true, () => {
      setSay({ text: lineHelp(m, n, stepIndex, v, mistake), tone: 'bad' })
      react('oops', () =>
        hopBack(from, () => {
          if (st.current.wrong < 2) return
          // Two misses on this step: show it, then let the child carry on.
          setSay({ text: 'Let me show you this step.' })
          jumpTo(check.expected, false, () => {
            markKey(check.expected)
            st.current.wrong = 0
            onEventRef.current?.({ type: 'step_done', step: stepIndex, helped: true })
            if (!lastStep) {
              st.current.step = stepIndex + 1
              setSay({ text: nextAsk() })
            } else {
              st.current.step = plan.length
              setSay({ text: line?.done(n) ?? '', tone: 'good' })
              finish('try')
            }
          })
        })
      )
    })
  }

  const ticks = []
  const keys = [startAt, ...keyNums]
  const near = (range.max - range.min) * 0.05
  const drawTick = (v: number, major: boolean, isKey: boolean, labelled: boolean) => (
    <g key={v}>
      <line
        x1={xOf(v)}
        x2={xOf(v)}
        y1={LINE_Y - (major || isKey ? 10 : 6)}
        y2={LINE_Y + (major || isKey ? 10 : 6)}
        stroke={major || isKey ? '#1E293B' : '#64748B'}
        strokeWidth={major || isKey ? 2 : 1.5}
      />
      {labelled && (
        <text
          x={xOf(v)}
          y={LINE_Y + 32}
          textAnchor="middle"
          fontSize={isKey ? 18 : 15}
          fontWeight={isKey ? 800 : 700}
          fill={isKey ? '#0F172A' : '#64748B'}
        >
          {v}
        </text>
      )}
    </g>
  )
  for (let v = range.min; v <= range.max; v += range.tick) {
    const major = v % range.label === 0
    const isKey = keys.includes(v)
    const crowded = !isKey && keys.some((k) => Math.abs(k - v) < near)
    ticks.push(drawTick(v, major, isKey, (major || isKey) && !crowded))
  }
  // Numbers the hops land on that fall between the ticks still get their own mark.
  for (const k of keys) {
    if (k >= range.min && k <= range.max && (k - range.min) % range.tick !== 0) ticks.push(drawTick(k, false, true, true))
  }

  const title = m.title(n)
  const sayNow: Say = mode === 'show' && walk.current ? { text: walk.current.say, tone: walk.current.tone } : say

  return (
    <div className="space-y-3">
      <div className="font-brand text-3xl sm:text-4xl font-bold text-brand-ink" aria-live="polite">
        {title.before}
        <span className="text-brand-purple">{solved ? m.answer(n) : '?'}</span>
        {title.after}
      </div>
      <p
        className={`min-h-7 font-brand-body text-lg font-bold ${sayNow.tone === 'good' ? 'text-emerald-600' : sayNow.tone === 'bad' ? 'text-red-600' : 'text-brand-ink'}`}
        aria-live="polite"
      >
        {sayNow.text}
      </p>
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className={`block w-full h-auto ${mode === 'try' && !solved ? 'cursor-pointer' : ''}`}
          role="img"
          aria-label={`Number line from ${range.min} to ${range.max}`}
          onClick={onLineClick}
          style={{ touchAction: 'manipulation' }}
        >
          <line x1={X0 - 14} y1={LINE_Y} x2={X1 + 14} y2={LINE_Y} stroke="#1E293B" strokeWidth={3} strokeLinecap="round" />
          {ticks}
          <g ref={arcLayerRef} />
          <circle ref={tapRef} r={9} cx={0} cy={LINE_Y} fill="#F59E0B" opacity={0} />
          {/* cx/rx are driven by GSAP (syncShadow); keep the JSX values constant so re-renders don't reset them. */}
          <ellipse ref={shadowRef} cx={0} cy={LINE_Y - 2} rx={17} ry={4} fill="#0F172A" opacity={0.25} />
          <g ref={jumperRef}>
            <g transform="translate(-21,-41) scale(0.875)" dangerouslySetInnerHTML={{ __html: thingArt(thingId) }} />
          </g>
        </svg>
      </div>
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}
      <div className="flex flex-wrap gap-2">
        {modes.includes('show') && mode !== 'show' && (
        <button
          type="button"
          onClick={onShowMe}
          className={toolButtonMain}
        >
          Show me
        </button>
        )}
        {modes.includes('try') && (
        <button
          type="button"
          onClick={onTry}
          className={toolButtonSide}
        >
          {mode === 'try' ? 'Start again' : 'Let me try'}
        </button>
        )}
        {allowNew && (
        <button
          type="button"
          onClick={onNew}
          className={toolButtonQuiet}
        >
          New numbers
        </button>
        )}
      </div>
    </div>
  )
}
