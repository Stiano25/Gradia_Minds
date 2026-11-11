import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { getThing, thingArt } from '../things/catalog'
import { addMotion, hop, type MotionState } from '../motion/motions'
import {
  answerOf,
  checkJump,
  lineRange,
  mistakeHelp,
  randomNumbers,
  steps as methodSteps,
  type JumpBackNumbers,
  type JumpMistake,
} from '../methods/jumpBackToTen'

/**
 * Block B — Tool: number line, playing the "jump back to a ten" method.
 * Show me = I do (one step per tap). Let me try = we do (child taps where to jump).
 */

const VB_W = 640
const VB_H = 210
const X0 = 40
const X1 = 600
const LINE_Y = 160
const REST_Y = LINE_Y - 4
const SVGNS = 'http://www.w3.org/2000/svg'

type Mode = 'idle' | 'show' | 'try'
type Say = { text: string; tone?: 'good' | 'bad' }

export type NumberLineEvent =
  | { type: 'step_done'; step: number; helped: boolean }
  | { type: 'mistake'; step: number; tapped: number; mistake: JumpMistake }
  | { type: 'finished'; mode: Mode }

type NumberLineToolProps = {
  thingId: string
  numbers?: JumpBackNumbers
  onNumbersChange?: (n: JumpBackNumbers) => void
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
  numbers,
  onNumbersChange,
  onEvent,
  modes = ['show', 'try'],
  allowNew = true,
  autoStart = false,
}: NumberLineToolProps) => {
  const [own, setOwn] = useState<JumpBackNumbers>(numbers ?? { a: 34, b: 8 })
  const n = numbers ?? own
  const setNumbers = (next: JumpBackNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))

  const range = useMemo(() => lineRange(n), [n])
  const plan = useMemo(() => methodSteps(n), [n])
  const xOf = useCallback((v: number) => X0 + ((v - range.min) * (X1 - X0)) / (range.max - range.min), [range])

  const svgRef = useRef<SVGSVGElement>(null)
  const arcLayerRef = useRef<SVGGElement>(null)
  const jumperRef = useRef<SVGGElement>(null)
  const shadowRef = useRef<SVGEllipseElement>(null)
  const tapRef = useRef<SVGCircleElement>(null)
  const st = useRef({ pos: n.a, step: 0, wrong: 0, busy: false, arcs: [] as SVGGElement[] })
  const [mode, setMode] = useState<Mode>('idle')
  const [showStep, setShowStep] = useState(0)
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

  const reset = useCallback(() => {
    const j = jumperRef.current
    if (j) {
      gsap.killTweensOf(j)
      gsap.set(j, { x: xOf(n.a), y: REST_Y, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
    }
    st.current.arcs.forEach((a) => a.remove())
    st.current = { pos: n.a, step: 0, wrong: 0, busy: false, arcs: [] }
    setMode('idle')
    setShowStep(0)
    setSay({ text: '' })
    setKeyNums([])
    setSolved(false)
    syncShadow()
  }, [n.a, xOf, syncShadow])

  // New numbers or first mount: put the jumper at the start.
  useEffect(() => {
    reset()
  }, [reset, n.b])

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
    react('happy')
    onEventRef.current?.({ type: 'finished', mode: m })
  }

  const onShowMe = () => {
    if (st.current.busy) return
    if (mode !== 'show' || showStep > 2) {
      reset()
      setMode('show')
      setShowStep(1)
      setSay({ text: `Start at ${n.a}. Take ${n.b} away by jumping back.` })
      react('pop')
      return
    }
    const s = plan[showStep - 1]
    if (showStep === 1) {
      setSay({ text: `Jump back ${s.size} to reach ${s.to}, a ten.` })
      jumpTo(s.to, false, () => markKey(s.to))
      setShowStep(2)
    } else if (showStep === 2) {
      setSay({ text: `Jump back ${s.size} more. We land on ${s.to}.`, tone: 'good' })
      jumpTo(s.to, false, () => {
        markKey(s.to)
        finish('show')
      })
      setShowStep(3)
    }
  }

  const onTry = () => {
    reset()
    setMode('try')
    st.current.step = 0
    setSay({ text: 'Tap the line: jump back to the nearest ten.' })
  }

  // In a lesson, one step offers one mode: begin it without an extra tap.
  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') onTry()
    else if (modes.length === 1 && modes[0] === 'show') onShowMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, n.a, n.b])

  const onNew = () => {
    let next = randomNumbers()
    while (next.a === n.a && next.b === n.b) next = randomNumbers()
    setNumbers(next)
  }

  const onLineClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (mode !== 'try' || st.current.busy || st.current.step > 1 || solved) return
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const vx = ((e.clientX - r.left) / r.width) * VB_W
    const v = Math.max(range.min, Math.min(range.max, Math.round(range.min + ((vx - X0) / (X1 - X0)) * (range.max - range.min))))
    const tap = tapRef.current
    if (tap) {
      gsap.set(tap, { attr: { cx: xOf(v) } })
      gsap.fromTo(tap, { opacity: 0.9, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.8, duration: 0.5 })
    }
    const stepIndex = st.current.step
    const from = st.current.pos
    const check = checkJump(n, stepIndex, from, v)
    if (check.correct) {
      jumpTo(v, false, () => {
        markKey(v)
        st.current.wrong = 0
        onEventRef.current?.({ type: 'step_done', step: stepIndex, helped: false })
        if (stepIndex === 0) {
          react('happy')
          st.current.step = 1
          setSay({ text: `Yes, ${v}! Now jump back ${plan[1].size} more.`, tone: 'good' })
        } else {
          st.current.step = 2
          setSay({ text: `Well done! ${n.a} − ${n.b} = ${answerOf(n)}.`, tone: 'good' })
          finish('try')
        }
      })
      return
    }
    const mistake = check.mistake as JumpMistake
    onEventRef.current?.({ type: 'mistake', step: stepIndex, tapped: v, mistake })
    if (mistake === 'jumped_forward') {
      setSay({ text: mistakeHelp(n, stepIndex, v, mistake), tone: 'bad' })
      react('oops')
      return
    }
    st.current.wrong += 1
    jumpTo(v, true, () => {
      setSay({ text: mistakeHelp(n, stepIndex, v, mistake), tone: 'bad' })
      react('oops', () =>
        hopBack(from, () => {
          if (st.current.wrong < 2) return
          // Two misses on this step: show it, then let the child carry on.
          setSay({ text: 'Let me show you this step.' })
          jumpTo(check.expected, false, () => {
            markKey(check.expected)
            st.current.wrong = 0
            onEventRef.current?.({ type: 'step_done', step: stepIndex, helped: true })
            if (stepIndex === 0) {
              st.current.step = 1
              setSay({ text: `Now you: jump back ${plan[1].size} more.` })
            } else {
              st.current.step = 2
              setSay({ text: `${n.a} − ${n.b} = ${answerOf(n)}.`, tone: 'good' })
              finish('try')
            }
          })
        })
      )
    })
  }

  const ticks = []
  for (let v = range.min; v <= range.max; v++) {
    const major = v % 5 === 0
    const isKey = v === n.a || keyNums.includes(v)
    ticks.push(
      <g key={v}>
        <line
          x1={xOf(v)}
          x2={xOf(v)}
          y1={LINE_Y - (major ? 10 : 6)}
          y2={LINE_Y + (major ? 10 : 6)}
          stroke={major ? '#1E293B' : '#64748B'}
          strokeWidth={major ? 2 : 1.5}
        />
        {(major || isKey) && (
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
  }

  const showLabel = mode === 'show' ? (showStep === 0 || showStep > 2 ? 'Show me' : 'Next') : 'Show me'

  return (
    <div className="space-y-3">
      <div className="text-3xl sm:text-4xl font-bold text-slate-900" aria-live="polite">
        {n.a} − {n.b} = <span className="text-violet-700">{solved ? answerOf(n) : '?'}</span>
      </div>
      <p
        className={`min-h-6 font-bold ${say.tone === 'good' ? 'text-emerald-600' : say.tone === 'bad' ? 'text-red-600' : 'text-slate-700'}`}
        aria-live="polite"
      >
        {say.text}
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
      <div className="flex flex-wrap gap-2">
        {modes.includes('show') && (
        <button
          type="button"
          onClick={onShowMe}
          className="min-h-11 rounded-full bg-violet-700 px-5 font-bold text-white hover:bg-violet-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          {showLabel}
        </button>
        )}
        {modes.includes('try') && (
        <button
          type="button"
          onClick={onTry}
          className="min-h-11 rounded-full border-2 border-violet-700 bg-white px-5 font-bold text-violet-700 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          {mode === 'try' ? 'Start again' : 'Let me try'}
        </button>
        )}
        {allowNew && (
        <button
          type="button"
          onClick={onNew}
          className="min-h-11 rounded-full border-2 border-slate-300 bg-white px-5 font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          New numbers
        </button>
        )}
      </div>
    </div>
  )
}
