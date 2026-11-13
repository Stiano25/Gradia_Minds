import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { getThing, thingArt } from '../things/catalog'
import { addMotion, hop, type MotionState } from '../motion/motions'
import { getMethod, nextHopLead, stageShowHead, stageTotal, stageTryLead, type EngineNumbers } from '../methods'
import { ALL_MODES, isChildTurn, type OfferedMode } from '../core/modes'
import { DecisionCard } from '../core/DecisionCard'
import { showSentence, type DecisionPick, type DecisionPoint } from '../core/decision'
import type { WalkStep } from '../core/useWalkthrough'
import { hopSizeDecision } from '../packs/maths/decisions'
import { clampTo, defaultLanding, landingCallout, landingWindow, openDir, openHops, stageCrossing, startZone } from '../packs/maths/openLine'
import { ShowSteps } from './ShowSteps'
import { stagesOf } from './lineStages'
import { ModeButtons } from './placeValue/Shell'
import { usePvSession } from './placeValue/session'
import type { ToolEvent } from './events'
import { toolButtonSide } from './events'

/**
 * Number line, level 3: the open number line. A blank line with no ticks. The child puts the start on it, chooses the hop size
 * (a decision, with its reason) and taps to draw each jump; the tool draws the arc and writes the landing number where the child
 * tapped. An open line is not to scale, so a tap only has to go the right way and be roughly as long as the hop deserves: a hop of
 * ten is drawn longer than a hop of one, and there is always room left for the hops still to come. Tens first, then ones; every
 * ten and hundred crossed is called out.
 *
 * Show me (I do): the line is explained, the start is put on, each hop size is said with its reason and the hops are drawn.
 * Let me try (we do): the hop size is asked as a card with the rule; the part of the line to tap is outlined.
 * On my own (you do): choose the hop size from the buttons and tap the line. Nothing is asked until a miss; then the question
 * comes up with the rule and the place to tap is outlined.
 */

const VB_W = 640
const VB_H = 226
const X0 = 40
const X1 = 600
const LINE_Y = 150
const REST_Y = LINE_Y - 4
const SVGNS = 'http://www.w3.org/2000/svg'
const HOP_GAP = 200
const HOP_SECONDS = 0.65
const LO = X0 + 8
const HI = X1 - 8

export type OpenNumberLineProps = {
  thingId: string
  methodId?: string
  numbers: EngineNumbers
  onNumbersChange?: (n: EngineNumbers) => void
  onEvent?: (e: ToolEvent) => void
  modes?: OfferedMode[]
  allowNew?: boolean
  autoStart?: boolean
  grade?: number
}

type Phase = 'none' | 'start' | 'size' | 'hop' | 'done'

export const OpenNumberLine = ({ thingId, methodId, numbers, onNumbersChange, onEvent, modes = ALL_MODES, allowNew = true, autoStart = false, grade }: OpenNumberLineProps) => {
  const m = getMethod(methodId ?? 'jump_back_to_ten')
  const n = numbers
  const numKey = `${m.id}|${n.a}|${n.b}|${n.count ?? ''}`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const plan = useMemo(() => m.steps(n), [numKey])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stages = useMemo(() => stagesOf(m, n, plan), [numKey])
  const hops = useMemo(() => openHops(stages), [stages])
  const dir = openDir(stages)
  const sizes = useMemo(() => [...new Set(stages.map((s) => s.size))], [stages])
  const startAt = plan[0].from
  const feel = getThing(thingId).feel

  const S = usePvSession({ itemKey: `open|${numKey}`, seed: n.a, representation: 'pictorial', toolLevel: 3, methodId: m.id, onEvent })
  const { mode, guide, decision, walk, later } = S
  const childTurn = isChildTurn(mode)

  const svgRef = useRef<SVGSVGElement>(null)
  const jumperRef = useRef<SVGGElement>(null)
  const arcLayerRef = useRef<SVGGElement>(null)
  const markLayerRef = useRef<SVGGElement>(null)
  const tapRef = useRef<SVGCircleElement>(null)
  const st = useRef({ x: 0, v: startAt, hop: 0, stage: 0, wrong: 0, size: 0, busy: false, token: 0, arcs: 0, shortSaid: false })
  const [phase, setPhase] = useState<Phase>('none')
  const phaseRef = useRef<Phase>('none')
  const [win, setWin] = useState<{ min: number; max: number } | null>(null)
  const [sizeChoices, setSizeChoices] = useState<DecisionPoint | null>(null)
  const goPhase = (p: Phase) => {
    phaseRef.current = p
    setPhase(p)
  }

  const react = (state: MotionState, onComplete?: () => void) => {
    const j = jumperRef.current
    if (!j) return
    const tl = gsap.timeline({ onComplete })
    addMotion(tl, state, j, feel, { baseY: REST_Y })
  }

  const reset = useCallback(() => {
    S.clear()
    st.current.token += 1
    const j = jumperRef.current
    if (j) {
      gsap.killTweensOf(j)
      gsap.set(j, { x: LO, y: REST_Y, opacity: 0, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
    }
    arcLayerRef.current?.replaceChildren()
    markLayerRef.current?.replaceChildren()
    st.current = { ...st.current, x: 0, v: startAt, hop: 0, stage: 0, wrong: 0, size: 0, busy: false, arcs: 0, shortSaid: false }
    goPhase('none')
    setWin(null)
    setSizeChoices(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numKey])

  useEffect(() => {
    reset()
  }, [reset])

  // ---- drawing ---------------------------------------------------------------------------------------------------------

  /** A tick on the line with the number under it (only the numbers the child needs). */
  const drawMark = (x: number, v: number) => {
    const layer = markLayerRef.current
    if (!layer) return
    const g = document.createElementNS(SVGNS, 'g')
    const tick = document.createElementNS(SVGNS, 'line')
    tick.setAttribute('x1', String(x))
    tick.setAttribute('x2', String(x))
    tick.setAttribute('y1', String(LINE_Y - 11))
    tick.setAttribute('y2', String(LINE_Y + 11))
    tick.setAttribute('stroke', '#1E293B')
    tick.setAttribute('stroke-width', '2.5')
    const label = document.createElementNS(SVGNS, 'text')
    label.setAttribute('x', String(x))
    label.setAttribute('y', String(LINE_Y + 34))
    label.setAttribute('text-anchor', 'middle')
    label.setAttribute('font-size', '18')
    label.setAttribute('font-weight', '800')
    label.setAttribute('fill', '#0F172A')
    label.textContent = String(v)
    g.appendChild(tick)
    g.appendChild(label)
    layer.appendChild(g)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.fromTo(g, { opacity: 0, scale: 0.6, svgOrigin: `${x} ${LINE_Y}` }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' })
  }

  /** A bracket under a finished stage with its total ("3 tens"). */
  const drawBracket = (x1: number, x2: number, text: string) => {
    const layer = markLayerRef.current
    if (!layer) return
    const a = Math.min(x1, x2)
    const b = Math.max(x1, x2)
    const y = LINE_Y + 48
    const g = document.createElementNS(SVGNS, 'g')
    const path = document.createElementNS(SVGNS, 'path')
    path.setAttribute('d', `M${a} ${y - 5} V${y} H${b} V${y - 5}`)
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', '#6D28D9')
    path.setAttribute('stroke-width', '2.5')
    path.setAttribute('stroke-linecap', 'round')
    path.setAttribute('stroke-linejoin', 'round')
    const label = document.createElementNS(SVGNS, 'text')
    label.setAttribute('x', String(Math.max(X0 - 6, Math.min(X1 + 6, (a + b) / 2))))
    label.setAttribute('y', String(y + 20))
    label.setAttribute('text-anchor', 'middle')
    label.setAttribute('font-size', '16')
    label.setAttribute('font-weight', '800')
    label.setAttribute('fill', '#6D28D9')
    label.textContent = text
    g.appendChild(path)
    g.appendChild(label)
    layer.appendChild(g)
  }

  /** One hop from where the jumper stands to x2: the jumper hops and a small arc with its label (+10, +1 ...) is drawn. */
  const jumpTo = (x2: number, v: number, done: () => void) => {
    const j = jumperRef.current
    const layer = arcLayerRef.current
    if (!j || !layer) return
    const token = st.current.token
    st.current.busy = true
    const from = st.current.v
    const x1 = st.current.x
    const dx = Math.abs(x2 - x1)
    const mid = (x1 + x2) / 2
    const arcH = Math.max(14, Math.min(62, 10 + dx * 0.45))
    const base = LINE_Y - 14
    const g = document.createElementNS(SVGNS, 'g')
    const path = document.createElementNS(SVGNS, 'path')
    path.setAttribute('d', `M${x1} ${base} Q ${mid} ${base - arcH * 2} ${x2} ${base}`)
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', '#6D28D9')
    path.setAttribute('stroke-width', dx < 30 ? '2.5' : '3.5')
    path.setAttribute('stroke-linecap', 'round')
    const label = document.createElementNS(SVGNS, 'text')
    const stagger = dx < 34 && st.current.arcs % 2 === 1 ? 13 : 0
    label.setAttribute('x', String(mid))
    label.setAttribute('y', String(base - arcH - 5 - stagger))
    label.setAttribute('text-anchor', 'middle')
    label.setAttribute('font-size', String(Math.max(11, Math.min(17, dx * 0.6))))
    label.setAttribute('font-weight', '800')
    label.setAttribute('fill', '#6D28D9')
    label.textContent = `${v < from ? '−' : '+'}${Math.abs(from - v)}`
    g.appendChild(path)
    g.appendChild(label)
    layer.appendChild(g)
    st.current.arcs += 1
    const len = path.getTotalLength()
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    gsap.set(label, { opacity: 0 })
    const tl = gsap.timeline({
      onComplete: () => {
        if (token !== st.current.token) return
        st.current.x = x2
        st.current.v = v
        st.current.busy = false
        drawMark(x2, v)
        done()
      },
    })
    hop(tl, j, feel, Math.min(60, 20 + dx * 0.3), { baseY: REST_Y, dx: x2 - x1, crouch: 1.3 })
    const d = tl.duration()
    tl.to(path, { strokeDashoffset: 0, duration: d * 0.75, ease: 'power1.inOut' }, 0)
    tl.to(label, { opacity: 1, duration: 0.25 }, d * 0.5)
    tl.timeScale(Math.max(1, d / HOP_SECONDS))
  }

  const putStart = (x: number) => {
    const j = jumperRef.current
    st.current.x = x
    st.current.v = startAt
    if (j) gsap.set(j, { x, y: REST_Y, opacity: 1 })
    drawMark(x, startAt)
    react('pop')
  }

  // ---- the plan, hop by hop ------------------------------------------------------------------------------------------------

  const winFor = (i: number) => landingWindow(dir, st.current.x, hops[i], hops.slice(i + 1), LO, HI)

  const finish = (mm: typeof mode, helped: boolean) => {
    goPhase('done')
    setWin(null)
    S.setSolved(true)
    const say = (m.line?.done(n) ?? '').replace(/^Well done! /, '')
    if (mm === 'show') walk.sayLive(say)
    S.setSay({ text: m.line?.done(n) ?? say, tone: 'good' })
    if (mm !== 'show') react('happy')
    onEvent?.({ type: 'step_done', step: hops.length - 1, helped })
    S.finish(mm)
  }

  const ask = (point: DecisionPoint, after: () => void, wrongId?: string) => {
    S.setSay({ text: '' })
    decision.open(point, {
      onPick: (pick: DecisionPick, _id: string, ms: number) => {
        S.emitDecision(point, pick.outcome, pick.state.wrong.length, ms)
        S.setSay({ text: pick.say, tone: pick.outcome === 'wrong' ? 'bad' : 'good' })
        if (pick.outcome !== 'correct') guide.miss()
      },
      onSettled: () => {
        decision.close()
        after()
      },
    })
    if (wrongId) decision.pick(wrongId)
  }

  const instruction = (i: number) => {
    const h = hops[i]
    const s = stages[h.stage]
    if (h.k === 0) return `${stageTryLead(s, { first: h.stage === 0, skip: false })}. Tap the line where it lands.`
    return `${nextHopLead({ from: h.from, to: h.to, size: h.size }, false)}.`
  }

  /** The hop size is settled: now the child draws the hops of this stage. */
  const startHops = (si: number) => {
    const first = hops.findIndex((h) => h.stage === si)
    st.current.hop = first
    st.current.wrong = 0
    st.current.size = stages[si].size
    setSizeChoices(null)
    goPhase('hop')
    setWin(winFor(first))
    S.setSay({ text: S.modeRef.current === 'alone' ? '' : instruction(first) })
  }

  const beginStage = (si: number) => {
    st.current.stage = si
    markStageStart(si)
    goPhase('size')
    setWin(null)
    const point = hopSizeDecision(stages[si], sizes)
    if (S.modeRef.current === 'try') ask(point, () => startHops(si))
    else {
      setSizeChoices(point)
      S.setSay({ text: '' })
    }
  }

  const landed = (i: number, helped: boolean) => {
    const h = hops[i]
    const stg = stages[h.stage]
    const callout = landingCallout(h.to, h.size)
    onEvent?.({ type: 'step_done', step: i, helped })
    st.current.wrong = 0
    guide.clear()
    if (h.last) drawBracket(xOfStage(stg.from, h.stage), st.current.x, stageTotal(stg, false))
    if (i >= hops.length - 1) {
      const cross = stageCrossing(stg)
      S.setSay({ text: [callout, cross].filter(Boolean).join(' ') })
      later(() => finish(S.modeRef.current, helped), callout || cross ? 1400 : 300)
      return
    }
    const next = hops[i + 1]
    if (next.stage !== h.stage) {
      const cross = stageCrossing(stg)
      S.setSay({ text: [callout, cross].filter(Boolean).join(' ') })
      setWin(null)
      later(() => beginStage(next.stage), 1300)
      return
    }
    st.current.hop = i + 1
    setWin(winFor(i + 1))
    S.setSay({ text: `${callout ? `${callout} ` : ''}${S.modeRef.current === 'alone' ? '' : instruction(i + 1)}`.trim() })
  }

  // x where a stage started (the landing mark drawn when that stage began)
  const stageStartX = useRef<Record<number, number>>({})
  const xOfStage = (_from: number, stage: number) => stageStartX.current[stage] ?? st.current.x

  const markStageStart = (si: number) => {
    stageStartX.current[si] = st.current.x
  }

  const toolHop = (i: number) => {
    S.setSay({ text: `Let me draw this one for you: ${hops[i].to}.` })
    setWin(null)
    const x = defaultLanding(dir, st.current.x, hops[i], hops.slice(i + 1), LO, HI)
    jumpTo(x, hops[i].to, () => landed(i, true))
  }

  // ---- what the child does -------------------------------------------------------------------------------------------------

  const tapAt = (x: number) => {
    const tap = tapRef.current
    if (tap) {
      gsap.set(tap, { attr: { cx: x } })
      gsap.fromTo(tap, { opacity: 0.9, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.8, duration: 0.5 })
    }
  }

  const onLineClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!childTurn || S.solved || decision.active || st.current.busy) return
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * VB_W
    const ph = phaseRef.current
    if (ph === 'start') {
      const zone = startZone(dir, LO, HI)
      const sx = clampTo(x, zone)
      tapAt(sx)
      putStart(sx)
      S.setSay({ text: `${startAt} is on the line. That is where we start.`, tone: 'good' })
      later(() => beginStage(0), 1100)
      goPhase('size')
      return
    }
    if (ph === 'size') {
      S.setSay({ text: 'First choose the hop size.', tone: 'bad' })
      guide.miss()
      return
    }
    if (ph !== 'hop') return
    const i = st.current.hop
    const h = hops[i]
    tapAt(x)
    if ((x - st.current.x) * dir <= 6) {
      st.current.wrong += 1
      guide.miss()
      onEvent?.({ type: 'mistake', step: i, tapped: h.to, mistake: 'wrong_way' })
      if (st.current.wrong >= 2) return toolHop(i)
      S.setSay({ text: dir > 0 ? 'This one goes on, to the right.' : 'This one goes back, to the left.', tone: 'bad' })
      return
    }
    const w = winFor(i)
    const toX = clampTo(x, w)
    if (toX > x + 1 && dir > 0 && !st.current.shortSaid) {
      st.current.shortSaid = true
      S.setSay({ text: 'A little longer, so there is room for the number.' })
    }
    setWin(null)
    jumpTo(toX, h.to, () => landed(i, false))
  }

  const pickSize = (id: string) => {
    if (!childTurn || phase !== 'size' || !sizeChoices || decision.active) return
    const si = st.current.stage
    if (id === sizeChoices.correct) {
      guide.clear()
      S.emitDecision(sizeChoices, 'correct', 0, 0)
      startHops(si)
      return
    }
    guide.miss()
    ask(sizeChoices, () => startHops(si), id)
  }

  const begin = (as: 'try' | 'alone') => {
    reset()
    S.setModeNow(as)
    stageStartX.current = {}
    goPhase('start')
    setWin(startZone(dir, LO, HI))
    S.setSay({ text: as === 'try' ? `An open line has no marks. Tap the line to put ${startAt} on it.` : '' })
  }

  // ---- Show me -----------------------------------------------------------------------------------------------------------------

  const narrate = (d: DecisionPoint): WalkStep => ({
    say: showSentence(d),
    run: (done) => {
      decision.present(d)
      later(() => {
        decision.close()
        done()
      }, Math.max(2600, showSentence(d).length * 55))
    },
  })

  const showSteps = (): WalkStep[] => {
    const out: WalkStep[] = []
    stageStartX.current = {}
    out.push({
      say: 'An open number line has no marks. We only write the numbers we need.',
      run: (done) => later(done, 2600),
    })
    out.push({
      say: `Put ${startAt} on the line. That is where we start.`,
      run: (done) => {
        const zone = startZone(dir, LO, HI)
        putStart(dir > 0 ? zone.min + 8 : zone.max - 8)
        markStageStart(0)
        later(done, 1500)
      },
    })
    stages.forEach((stg, si) => {
      out.push(narrate(hopSizeDecision(stg, sizes)))
      const head = stageShowHead(stg, { first: si === 0, skip: false })
      out.push({
        say: `${head}:`,
        pause: 1000,
        run: (done) => {
          const counted: number[] = []
          const idxs = hops.map((h, i) => (h.stage === si ? i : -1)).filter((i) => i >= 0)
          if (si > 0) markStageStart(si)
          const go = (k: number) => {
            if (k >= idxs.length) {
              drawBracket(stageStartX.current[si] ?? st.current.x, st.current.x, stageTotal(stg, false))
              const cross = stageCrossing(stg)
              walk.sayLive(`${head}: ${counted.join(', ')}.${cross ? ` ${cross}` : ''}`)
              later(done, cross ? 1800 : 600)
              return
            }
            const i = idxs[k]
            const x = defaultLanding(dir, st.current.x, hops[i], hops.slice(i + 1), LO, HI)
            jumpTo(x, hops[i].to, () => {
              counted.push(hops[i].to)
              const call = landingCallout(hops[i].to, hops[i].size)
              walk.sayLive(`${head}: ${counted.join(', ')}${call ? `. ${call}` : ''}`)
              later(() => go(k + 1), HOP_GAP + (call ? 800 : 0))
            })
          }
          go(0)
        },
      })
    })
    out.push({
      say: (m.line?.done(n) ?? '').replace(/^Well done! /, ''),
      tone: 'good',
      run: (done) => {
        S.setSolved(true)
        goPhase('done')
        react('happy', done)
      },
    })
    return out
  }

  const onShowMe = () => {
    reset()
    S.setModeNow('show')
    goPhase('start')
    walk.start(showSteps())
  }

  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') begin('try')
    else if (modes.length === 1 && modes[0] === 'alone') begin('alone')
    else if (modes.length === 1 && modes[0] === 'show') onShowMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, numKey])

  const onNew = () => {
    let next = m.random(grade)
    for (let k = 0; k < 20 && next.a === n.a && next.b === n.b && next.count === n.count; k++) next = m.random(grade)
    onNumbersChange?.(next)
  }

  // ---- guide ---------------------------------------------------------------------------------------------------------------------

  const pointing = guide.on && !S.solved && childTurn && win !== null

  const title = m.title(n)
  const chips = sizeChoices && childTurn && phase === 'size' && !decision.active ? sizeChoices.options : []
  const showNote = mode === 'show' || mode === 'try' || guide.missed

  return (
    <div className="space-y-3">
      <div className="font-brand text-3xl font-bold text-brand-ink sm:text-4xl" aria-live="polite">
        {title.before}
        <span className="text-brand-purple">{S.solved ? m.answer(n) : '?'}</span>
        {title.after}
      </div>
      <ToolTitleSay say={S.sayNow} />
      {decision.active && <DecisionCard active={decision.active} onPick={decision.pick} showRule={mode !== 'alone' || guide.missed} />}
      <div className="relative rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className={`block h-auto w-full ${childTurn && !S.solved && (phase === 'start' || phase === 'hop') ? 'cursor-pointer' : ''}`}
          role="img"
          aria-label="An open number line with no marks"
          onClick={onLineClick}
          style={{ touchAction: 'manipulation' }}
        >
          <line x1={X0 - 14} y1={LINE_Y} x2={X1 + 14} y2={LINE_Y} stroke="#1E293B" strokeWidth={3} strokeLinecap="round" />
          {pointing && win && (
            <rect
              x={win.min - 4}
              y={LINE_Y - 30}
              width={Math.max(24, win.max - win.min + 8)}
              height={44}
              rx={12}
              fill="#F5A524"
              fillOpacity={0.15}
              stroke="#F5A524"
              strokeWidth={3}
              strokeDasharray="6 5"
              className="motion-safe:animate-pulse"
              style={{ filter: 'drop-shadow(0 0 5px rgba(245,165,36,0.9))' }}
              pointerEvents="none"
            />
          )}
          <g ref={markLayerRef} />
          <g ref={arcLayerRef} />
          <circle ref={tapRef} r={9} cx={0} cy={LINE_Y} fill="#F59E0B" opacity={0} />
          <g ref={jumperRef} style={{ opacity: 0 }}>
            <g transform="translate(-21,-41) scale(0.875)" dangerouslySetInnerHTML={{ __html: thingArt(thingId) }} />
          </g>
        </svg>
      </div>
      {showNote && phase !== 'none' && <p className="font-brand-body text-base font-bold text-brand-purple">An open number line is not to scale. We only mark the numbers we need.</p>}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="How big should each hop be?">
          {chips.map((o) => (
            <button key={o.id} type="button" onClick={() => pickSize(o.id)} className={toolButtonSide}>
              {o.label}
            </button>
          ))}
        </div>
      )}
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}
      <ModeButtons modes={modes} mode={mode} onShow={onShowMe} onTry={() => begin('try')} onAlone={() => begin('alone')} onNew={onNew} allowNew={allowNew} />
    </div>
  )
}

/** The sentence under the title. */
const ToolTitleSay = ({ say }: { say: { text: string; tone?: 'good' | 'bad' } }) => (
  <p className={`min-h-8 font-brand-body text-xl font-bold sm:text-2xl ${say.tone === 'good' ? 'text-emerald-600' : say.tone === 'bad' ? 'rounded-xl bg-brand-sun-10 px-3 py-1 text-brand-ink' : 'text-brand-ink'}`} aria-live="polite">
    {say.text}
  </p>
)

