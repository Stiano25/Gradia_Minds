import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { gsap } from '@/lib/gsap'
import { getThing, thingArt } from '../things/catalog'
import { addMotion, hop, type MotionState } from '../motion/motions'
import * as jumpBackToTen from '../methods/jumpBackToTen'
import {
  checkLineTap,
  getMethod,
  landingName,
  lineHelp,
  nextHopLead,
  stageShowHead,
  stageTotal,
  stageTryLead,
  type EngineNumbers,
  type LineMistake,
} from '../methods'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolMode, type ToolSay } from './events'
import { ALL_MODES, ALONE_LINE, MODE_LABELS, isChildTurn, type OfferedMode } from '../core/modes'
import { reducedMotion, useGuide, usePulse } from '../core/guide'
import { DecisionCard, useDecision } from '../core/DecisionCard'
import { decisionResult, showSentence, type DecisionPick, type DecisionPoint } from '../core/decision'
import { patternChoices, patternHelp, patternSentence, predictedRight, type PatternStep } from '../core/pattern'
import { playableLevel } from '../core/toolLadder'
import { NUMBER_LINE_LADDER, DEFAULT_LINE_LEVEL } from '../packs/maths/toolLadders'
import { countOnStartDecision, hasLineDecisions, hopSizeDecision, hundredCallout, lineDecision, lineRule, linePattern } from '../packs/maths/decisions'
import { LineZoomButton } from './LineZoomButton'
import { buildViews, type LineView } from './lineView'
import { onesLine, onesLineFits, stagesOf } from './lineStages'
import { OpenNumberLine } from './OpenNumberLine'
import { openLineFits } from '../packs/maths/openLine'
import { TensOnesBlocks, tensOnesSentence } from './TensOnesBlocks'
import { ShowSteps } from './ShowSteps'
import { useWalkthrough, type WalkStep } from '../core/useWalkthrough'
import { ModeControls } from '../core/SystemDriven'

/**
 * Block B — Tool: number line. Plays any number-line method from the registry.
 * Every hop is its own small arc (+1, −1, +10, +100 ...). At the end of each stage of equal
 * hops the stage total ("3 hops") shows under the line.
 *
 * Show me = I do: it plays every stage by itself, counting each hop out loud in the text as it lands.
 * Let me try = we do: one instruction at a time; the landing to tap is marked with a dashed outline.
 * After a correct tap the jumper hops and the next instruction appears by itself. After two wrong taps on one
 * hop the tool does that hop and carries on.
 * On my own = you do: no instructions and no outline until a miss; after a miss the next landing is marked.
 * Every stage of equal hops has its own view of the line (see lineView.ts): evenly spaced ticks, every tick
 * numbered. When the hop size changes the line zooms to the next view.
 * Add or take away "tens, then ones" first breaks the second number into tens sticks and ones cubes;
 * each piece is used up by its hop. Nothing waits on a step button.
 */

const VB_W = 640
const VB_H = 226
const X0 = 40
const X1 = 600
const LINE_Y = 150
const REST_Y = LINE_Y - 4
const SVGNS = 'http://www.w3.org/2000/svg'
/** Gap between two hops while Show me plays (ms); a hop itself takes about 0.65 s. */
const HOP_GAP = 150
const HOP_SECONDS = 0.65

/** A small seeded random source, so numbers picked for an item are the same on every render. */
const seededRand = (key: string) => {
  let s = 2166136261
  for (let i = 0; i < key.length; i++) s = Math.imul(s ^ key.charCodeAt(i), 16777619) >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

type Mode = ToolMode
type Say = ToolSay

export type NumberLineEvent = ToolEvent

type NumberLineToolProps = {
  thingId: string
  /** Which number-line method to play (default jump_back_to_ten, so older saved plans still play). */
  methodId?: string
  numbers?: EngineNumbers
  onNumbersChange?: (n: EngineNumbers) => void
  onEvent?: (e: NumberLineEvent) => void
  /** Which buttons to offer (default all three). */
  modes?: OfferedMode[]
  /** Offer "New numbers" (playground yes, lessons no). */
  allowNew?: boolean
  /** Start straight away in the only offered mode. */
  autoStart?: boolean
  /** Learner grade (1-3): "New numbers" and the starting numbers fit it. */
  grade?: number
  /** Tool ladder level (see NUMBER_LINE_LADDER): 1 tens then zoom (default), 2 the child picks the hop size and the line. */
  toolLevel?: number
}

/**
 * The number line. Plays the ladder level asked for (NUMBER_LINE_LADDER): 0 every one marked (small numbers), 1 tens then zoom,
 * 2 the child chooses the hop and the line, 3 the open number line (a blank line the child draws on). A level the plan cannot
 * use (the ones line for big numbers, the open line for skip counting) plays the nearest level below it.
 */
export const NumberLineTool = (props: NumberLineToolProps) => {
  const { methodId = jumpBackToTen.METHOD_ID, numbers, onNumbersChange, grade, toolLevel = DEFAULT_LINE_LEVEL } = props
  const m = getMethod(methodId)
  const [own, setOwn] = useState<EngineNumbers>(() => numbers ?? m.random(grade))
  const requested = numbers ?? own
  const seedKey = `${m.id}|${requested.a}|${requested.b}|${requested.count ?? ''}|${grade ?? ''}`
  const usable = (() => {
    try {
      return m.steps(requested).length > 0
    } catch {
      return false
    }
  })()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fallback = useMemo(() => m.random(grade, seededRand(seedKey)), [seedKey])
  const n = usable ? requested : fallback
  const wantsOpen = playableLevel(NUMBER_LINE_LADDER, toolLevel) >= 3
  const open = wantsOpen && m.id !== 'skip_count' && openLineFits(stagesOf(m, n, m.steps(n)), 520)
  const shared = { ...props, numbers: n, onNumbersChange: onNumbersChange ?? setOwn }
  return open ? <OpenNumberLine {...shared} /> : <LinedNumberLine {...shared} />
}

const LinedNumberLine = ({
  thingId,
  methodId = jumpBackToTen.METHOD_ID,
  numbers,
  onNumbersChange,
  onEvent,
  modes = ALL_MODES,
  allowNew = true,
  autoStart = false,
  grade,
  toolLevel = DEFAULT_LINE_LEVEL,
}: NumberLineToolProps) => {
  const baseM = getMethod(methodId)
  const skip = baseM.id === 'skip_count'
  const [own, setOwn] = useState<EngineNumbers>(() => numbers ?? baseM.random(grade))
  const requested = numbers ?? own
  const seedKey = `${baseM.id}|${requested.a}|${requested.b}|${requested.count ?? ''}|${grade ?? ''}`
  // Saved numbers always play, even ones the method would not pick today. Only numbers that give
  // no hops (or make the method throw) are swapped for ones that fit, so the line never reads an empty plan.
  const usable = (() => {
    try {
      return baseM.steps(requested).length > 0
    } catch {
      return false
    }
  })()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fallback = useMemo(() => baseM.random(grade, seededRand(seedKey)), [seedKey])
  const n = usable ? requested : fallback
  const setNumbers = (next: EngineNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  // Level 0: every hop is a hop of one, on a line with every one marked (only when the whole line fits in 21 ticks).
  const onesOk = toolLevel <= 0 && onesLineFits(baseM, n)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const m = useMemo(() => (onesOk ? onesLine(baseM, n) : baseM), [baseM, onesOk, n.a, n.b, n.count])
  const line = m.line

  const numKey = `${m.id}|${n.a}|${n.b}|${n.count ?? ''}|${onesOk ? 'ones' : ''}`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const plan = useMemo(() => m.steps(n), [numKey])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stageList = useMemo(() => stagesOf(m, n, plan), [numKey])
  // For every hop: which stage it belongs to and whether it is the first hop of that stage.
  const hopInfo = useMemo(() => stageList.flatMap((s, si) => Array.from({ length: s.hops }, (_, k) => ({ stage: si, k, last: k === s.hops - 1 }))), [stageList])
  const startAt = plan[0].from
  // One uniform view of the line per run of equal hops (see lineView.ts).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { views, stageView } = useMemo(() => buildViews(stageList), [numKey])
  const viewsRef = useRef<LineView[]>(views)
  viewsRef.current = views
  const viewIdxRef = useRef(0)
  const [viewIdx, setViewIdx] = useState(0)
  const view = views[Math.min(viewIdx, views.length - 1)]
  /** x of a number in the view being drawn (reads refs, so timers always see the current view). */
  const xOf = useCallback((v: number) => {
    const w = viewsRef.current[Math.min(viewIdxRef.current, viewsRef.current.length - 1)]
    return X0 + ((v - w.min) * (X1 - X0)) / (w.max - w.min)
  }, [])
  // "Break it apart": add/take away tens then ones starts from the second number as tens and ones.
  const splits = !onesOk && (m.id === 'add_tens_ones' || m.id === 'sub_tens_ones')
  const tensHops = stageList.filter((s) => s.size === 10).reduce((a, s) => a + s.hops, 0)
  // Count up to a missing number hops tens too, but its split is the answer, so the pieces show at the end.
  const countUp = m.id === 'count_up_missing'
  const isCountOn = m.id === 'count_on'
  const sizes = useMemo(() => [...new Set(plan.map((p) => p.size))], [plan])
  const decisionsOn = hasLineDecisions(stageList)
  const mixed = decisionsOn && sizes.length > 1
  const level = onesOk ? 0 : Math.max(1, playableLevel(NUMBER_LINE_LADDER, toolLevel))
  /** Level 2: the child picks the hop size, then the line. */
  const chooses = level >= 2 && decisionsOn
  const ruleText = lineRule(sizes)
  /** A stage whose hop size differs from the one before it: the line has to change. */
  const switchAt = (si: number) => decisionsOn && si > 0 && stageList[si].size !== stageList[si - 1].size
  const asksLine = (si: number) => decisionsOn && (chooses || switchAt(si))
  /** Going from bigger hops down to ones: the line zooms into the last ten. */
  const isZoom = (si: number) => si > 0 && stageList[si - 1].size > 1 && stageList[si].size === 1 && stageView[si] !== stageView[si - 1]

  const svgRef = useRef<SVGSVGElement>(null)
  const arcLayerRef = useRef<SVGGElement>(null)
  const jumperRef = useRef<SVGGElement>(null)
  const shadowRef = useRef<SVGEllipseElement>(null)
  const tapRef = useRef<SVGCircleElement>(null)
  const autoRef = useRef<number | undefined>(undefined)
  const st = useRef({ pos: startAt, step: 0, wrong: 0, busy: false, arcs: [] as SVGGElement[] })
  const zoomRef = useRef<SVGGElement>(null)
  const tickLayerRef = useRef<SVGGElement>(null)
  const [mode, setMode] = useState<Mode>('idle')
  const modeRef = useRef<Mode>('idle')
  const guide = useGuide(mode)
  const [stepNow, setStepNow] = useState(0)
  const [piecesUsed, setPiecesUsed] = useState(0)
  const [blocksShown, setBlocksShown] = useState(false)
  const [say, setSay] = useState<Say>({ text: '' })
  const [keyNums, setKeyNums] = useState<number[]>([])
  const [doneStages, setDoneStages] = useState<number[]>([])
  const [glow, setGlow] = useState<number | null>(null)
  const [solved, setSolved] = useState(false)
  const decision = useDecision()
  const [zoomTarget, setZoomTarget] = useState<number | null>(null)
  const zoomThen = useRef<() => void>(() => {})
  const [magShow, setMagShow] = useState(false)
  const magRef = useRef<HTMLButtonElement>(null)
  /** Level 2: the line is blank until the child has chosen it (the tick drawn is where the jumper stands). */
  const [lineHidden, setLineHidden] = useState<number | null>(null)
  const [predict, setPredict] = useState<{ pat: PatternStep; hop: number; wrong: number[] } | null>(null)
  const asked = useRef<Record<string, boolean>>({})
  const patternDone = useRef<Record<number, boolean>>({})
  const decisionOpen = decision.active !== null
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
    viewIdxRef.current = 0
    const j = jumperRef.current
    if (j) {
      gsap.killTweensOf(j)
      gsap.set(j, { x: xOf(startAt), y: REST_Y, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
    }
    st.current.arcs.forEach((a) => a.remove())
    st.current = { pos: startAt, step: 0, wrong: 0, busy: false, arcs: [] }
    walkStopRef.current()
    const z = zoomRef.current
    if (z) {
      gsap.killTweensOf(z)
      gsap.set(z, { scaleX: 1, opacity: 1 })
    }
    viewIdxRef.current = 0
    setViewIdx(0)
    modeRef.current = 'idle'
    setMode('idle')
    guide.clear()
    setStepNow(0)
    setPiecesUsed(0)
    setBlocksShown(false)
    setSay({ text: '' })
    setKeyNums([])
    setDoneStages([])
    setGlow(null)
    setSolved(false)
    decision.close()
    setZoomTarget(null)
    setMagShow(false)
    setLineHidden(null)
    setPredict(null)
    asked.current = {}
    patternDone.current = {}
    syncShadow()
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  /** One hop to v: the jumper hops and a small arc with its own label (+1, −1, +10 ...) is drawn. */
  const jumpTo = (v: number, wrong: boolean, done?: () => void, hopIndex?: number) => {
    const j = jumperRef.current
    const layer = arcLayerRef.current
    if (!j || !layer) return
    st.current.busy = true
    // The piece (tens stick or ones cube) for this hop is used up as the hop starts.
    if (hopIndex !== undefined && !wrong) setPiecesUsed(hopIndex + 1)
    const from = st.current.pos
    const x1 = xOf(from)
    const x2 = xOf(v)
    const dx = Math.abs(x2 - x1)
    const mid = (x1 + x2) / 2
    const arcH = Math.max(14, Math.min(62, 10 + dx * 0.45))
    const base = LINE_Y - 14
    const g = document.createElementNS(SVGNS, 'g')
    const path = document.createElementNS(SVGNS, 'path')
    path.setAttribute('d', `M${x1} ${base} Q ${mid} ${base - arcH * 2} ${x2} ${base}`)
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', wrong ? '#DC2626' : '#6D28D9')
    path.setAttribute('stroke-width', dx < 24 ? '2.5' : '3.5')
    path.setAttribute('stroke-linecap', 'round')
    const label = document.createElementNS(SVGNS, 'text')
    // Narrow arcs get a smaller label, and every other one sits a little higher so neighbours do not touch.
    const stagger = dx < 26 && st.current.arcs.length % 2 === 1 ? 13 : 0
    label.setAttribute('x', String(mid))
    label.setAttribute('y', String(base - arcH - 5 - stagger))
    label.setAttribute('text-anchor', 'middle')
    label.setAttribute('font-size', String(Math.max(10, Math.min(17, dx * 0.75))))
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
    hop(tl, j, feel, Math.min(60, 20 + dx * 0.3), { baseY: REST_Y, dx: x2 - x1, crouch: 1.3 })
    const d = tl.duration()
    tl.to(path, { strokeDashoffset: 0, duration: d * 0.75, ease: 'power1.inOut' }, 0)
    tl.to(label, { opacity: 1, duration: 0.25 }, d * 0.5)
    // Keep each hop brisk so a run of unit hops does not drag.
    tl.timeScale(Math.max(1, d / HOP_SECONDS))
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

  /** Move the line to view `vi` (zoom out, swap, zoom in; the numbers appear one by one), then carry on. */
  const toView = (vi: number, then: () => void) => {
    if (vi === viewIdxRef.current) {
      then()
      return
    }
    const grp = zoomRef.current
    const j = jumperRef.current
    const swap = () => {
      st.current.arcs.forEach((a) => a.remove())
      st.current.arcs = []
      viewIdxRef.current = vi
      flushSync(() => setViewIdx(vi))
      if (j) gsap.set(j, { x: xOf(st.current.pos) })
      syncShadow()
    }
    if (!grp || reducedMotion()) {
      swap()
      st.current.busy = false
      then()
      return
    }
    st.current.busy = true
    const cx = xOf(st.current.pos)
    gsap.to(grp, {
      opacity: 0,
      scaleX: 2.4,
      svgOrigin: `${cx} ${LINE_Y}`,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        swap()
        const nx = xOf(st.current.pos)
        gsap.set(grp, { opacity: 1, scaleX: 0.5, svgOrigin: `${nx} ${LINE_Y}` })
        const kids = tickLayerRef.current ? Array.from(tickLayerRef.current.children) : []
        gsap.fromTo(kids, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.045 })
        gsap.to(grp, {
          scaleX: 1,
          duration: 0.5,
          ease: 'power2.out',
          onComplete: () => {
            gsap.set(grp, { clearProps: 'transform' })
            st.current.busy = false
            then()
          },
        })
      },
    })
  }

  /** Put view `vi` on the line straight away (no zoom animation). */
  const swapView = (vi: number) => {
    st.current.arcs.forEach((a) => a.remove())
    st.current.arcs = []
    viewIdxRef.current = vi
    flushSync(() => setViewIdx(vi))
    const j = jumperRef.current
    if (j) gsap.set(j, { x: xOf(st.current.pos) })
    syncShadow()
  }

  const itemKey = `${m.id}-${n.a}-${n.b}`
  /** Tell the page how a decision went (try and alone only). */
  const emitDecision = (point: DecisionPoint, outcome: DecisionPick['outcome'], hints: number, ms: number) => {
    const md = modeRef.current
    if (md !== 'try' && md !== 'alone') return
    onEventRef.current?.({
      type: 'step_result',
      result: decisionResult(point, { itemId: itemKey, seed: n.a, mode: md, representation: 'pictorial', outcome, hintsUsed: hints, ms, toolLevel: level, methodId: m.id }),
    })
  }

  /** Ask a decision as a card (try, or alone after a miss); when it is settled, carry on with `then`. */
  const askCard = (point: DecisionPoint, then: () => void, miss?: DecisionPick['outcome']) => {
    setSay({ text: '' })
    setGlow(null)
    if (miss) emitDecision(point, miss, 0, 0)
    decision.open(point, {
      onPick: (pick, _id, ms) => {
        emitDecision(point, pick.outcome, pick.state.wrong.length, ms)
        setSay({ text: pick.say, tone: pick.outcome === 'wrong' ? 'bad' : 'good' })
        if (pick.outcome !== 'correct') guide.miss()
      },
      onSettled: () => {
        decision.close()
        then()
      },
    })
  }

  const ZOOM_SAY = 'Tap the magnifier to zoom in on the last ten.'

  /** Before stage `si`: ask what the mode asks, then put the right line on screen (the child zooms with the magnifier). */
  const gate = (si: number, then: () => void) => {
    const md = modeRef.current
    const s = stageList[si]
    const target = stageView[si]
    const arrange = () => {
      if (chooses) {
        // Level 2: the line the child chose appears.
        if (target !== viewIdxRef.current) swapView(target)
        setLineHidden(null)
        const kids = tickLayerRef.current ? Array.from(tickLayerRef.current.children) : []
        if (kids.length && !reducedMotion()) gsap.fromTo(kids, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.03 })
        st.current.busy = false
        then()
        return
      }
      if (target === viewIdxRef.current) {
        st.current.busy = false
        then()
        return
      }
      if (isZoom(si)) {
        zoomThen.current = then
        st.current.busy = false
        setSay({ text: ZOOM_SAY })
        setZoomTarget(target)
        return
      }
      toView(target, then)
    }
    const askLine = () => {
      if (!asksLine(si) || (md === 'alone' && !chooses)) return arrange()
      asked.current[`line:${si}`] = true
      askCard(lineDecision(s.size, sizes), arrange)
    }
    if (chooses) {
      setLineHidden(st.current.pos)
      asked.current[`hop:${si}`] = true
      askCard(hopSizeDecision(s, sizes), askLine)
    } else askLine()
  }

  /** The child taps the magnifier: the line zooms into the last ten, then the next hop is asked. */
  const onZoomTap = () => {
    if (zoomTarget === null || mode === 'show') return
    const t = zoomTarget
    setZoomTarget(null)
    toView(t, () => zoomThen.current())
  }

  /** Show me: the magnifier lights up, then the line zooms. */
  const zoomShow = (si: number, go: () => void) => {
    if (!isZoom(si)) return toView(stageView[si], go)
    setMagShow(true)
    autoRef.current = window.setTimeout(() => {
      setMagShow(false)
      toView(stageView[si], go)
    }, 1100)
  }

  const markKey = (v: number) => setKeyNums((k) => (k.includes(v) ? k : [...k, v]))
  const markStage = (si: number) => setDoneStages((d) => (d.includes(si) ? d : [...d, si]))

  const finish = (m2: Mode) => {
    setSolved(true)
    if (m2 !== 'show') react('happy')
    onEventRef.current?.({ type: 'finished', mode: m2 })
  }

  const walk = useWalkthrough(() => finish('show'))
  walkStopRef.current = walk.stop

  // ---- Show me (I do): every stage plays by itself -------------------------
  const showSteps = (): WalkStep[] => {
    let idx0 = 0
    const out: WalkStep[] = []
    if (splits)
      out.push({
        say: tensOnesSentence(n.b),
        pause: 1500,
        run: (done) => {
          setBlocksShown(true)
          autoRef.current = window.setTimeout(done, 1600)
        },
      })
    /** Show me says the decision as a sentence (reason, then the rule) and lights the right option. */
    const narrate = (d: DecisionPoint): WalkStep => {
      const text = showSentence(d)
      return {
        say: text,
        pause: 500,
        run: (done) => {
          decision.present(d)
          autoRef.current = window.setTimeout(() => {
            decision.close()
            done()
          }, Math.max(2600, text.length * 55))
        },
      }
    }
    if (isCountOn) out.push(narrate(countOnStartDecision(n.a, n.b)))
    stageList.forEach((s, si) => {
      const from0 = idx0
      idx0 += s.hops
      const head = stageShowHead(s, { first: si === 0, skip })
      if (chooses) out.push(narrate(hopSizeDecision(s, sizes)))
      if (asksLine(si)) out.push(narrate(lineDecision(s.size, sizes)))
      out.push({
        say: isZoom(si) ? `Zoom in to the last ten. ${head}:` : `${head}:`,
        pause: si === stageList.length - 1 ? 900 : 1200,
        run: (done) => {
          const counted: number[] = []
          const goHop = (k: number) => {
            if (k >= s.hops) {
              markStage(si)
              const call = hundredCallout(s.to)
              walk.sayLive(`${head}: ${counted.join(', ')}.${call ? ` ${call}` : ''}`)
              done()
              return
            }
            const p = plan[from0 + k]
            jumpTo(
              p.to,
              false,
              () => {
                markKey(p.to)
                counted.push(p.to)
                // A new hundred is called out, and after the second hop the pattern is said once.
                const call = hundredCallout(p.to)
                const pat = k === 1 ? linePattern(s) : null
                const extra = [call, pat ? patternSentence(pat) : null].filter(Boolean).join(' ')
                walk.sayLive(`${head}: ${counted.join(', ')}${extra ? `. ${extra}` : ''}`)
                autoRef.current = window.setTimeout(() => goHop(k + 1), HOP_GAP + (pat ? 1800 : call ? 900 : 0))
              },
              from0 + k
            )
          }
          const go = () => {
            if (si === 0) {
              markKey(startAt)
              react('pop')
            }
            autoRef.current = window.setTimeout(() => goHop(0), si === 0 ? 900 : 350)
          }
          zoomShow(si, go)
        },
      })
    })
    out.push({
      say: `${(line?.done(n) ?? '').replace(/^Well done! /, '')}${countUp && tensHops > 0 ? ` ${tensOnesSentence(n.b - n.a)}` : ''}`,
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
    modeRef.current = 'show'
    setMode('show')
    walk.start(showSteps())
  }

  // ---- Let me try (we do): one instruction at a time ------------------------
  /** The instruction for hop i. The first hop of a stage says what the stage is and names the number to tap. */
  const instruction = (i: number) => {
    const h = hopInfo[i]
    const s = stageList[h.stage]
    if (h.k === 0) return `${stageTryLead(s, { first: h.stage === 0, skip })}. Tap ${plan[i].to}.`
    return `${nextHopLead(plan[i], skip)}.`
  }

  const askHop = (i: number, prefix = '', tone?: Say['tone']) => {
    setSay({ text: `${prefix}${instruction(i)}`, tone })
    setGlow(plan[i].to)
    setStepNow(i)
  }

  /** Hop i has landed (the child tapped it, or the tool hopped it): say what happened and carry on. */
  const landed = (i: number, v: number, helped: boolean) => {
    const h = hopInfo[i]
    markKey(v)
    st.current.wrong = 0
    setGlow(null)
    guide.clear()
    if (h.last) markStage(h.stage)
    onEventRef.current?.({ type: 'step_done', step: i, helped })
    const callout = hundredCallout(v)
    if (i < plan.length - 1) {
      st.current.step = i + 1
      const next = hopInfo[i + 1]
      const prefix = callout ? `${callout} ` : h.last ? `${v}${landingName(v)}! ` : ''
      if (next.stage !== h.stage) {
        // A new run of hops: the line may have to change, and the child may have to choose it.
        if (stageView[next.stage] === viewIdxRef.current && !asksLine(next.stage)) return askHop(i + 1, prefix)
        st.current.busy = true
        setSay({ text: prefix.trim() })
        autoRef.current = window.setTimeout(() => gate(next.stage, () => askHop(i + 1, prefix)), 900)
        return
      }
      // We do: after the second hop of a run the pattern is said once and the child predicts the next landing.
      const pat = modeRef.current === 'try' && h.k === 1 && !patternDone.current[h.stage] ? linePattern(stageList[h.stage]) : null
      if (pat) {
        patternDone.current[h.stage] = true
        setPredict({ pat, hop: i + 1, wrong: [] })
        setSay({ text: `${prefix}${patternSentence(pat)} What comes next?` })
        setStepNow(i + 1)
        return
      }
      askHop(i + 1, prefix)
    } else {
      st.current.step = plan.length
      const tail = countUp && tensHops > 0 ? ` ${tensOnesSentence(n.b - n.a)}` : ''
      setSay({ text: `${callout ? `${callout} ` : ''}${line?.done(n) ?? ''}${tail}`, tone: 'good' })
      finish(modeRef.current)
    }
  }

  /** The child predicts the next landing (we do). */
  const onPredict = (v: number) => {
    if (!predict) return
    const { pat, hop } = predict
    if (predictedRight(pat, v)) {
      setPredict(null)
      setSay({ text: `Yes, ${v}.`, tone: 'good' })
      jumpTo(v, false, () => landed(hop, v, predict.wrong.length >= 2), hop)
      return
    }
    guide.miss()
    onEventRef.current?.({ type: 'mistake', step: hop, tapped: v, mistake: 'wrong_prediction' })
    const wrong = [...predict.wrong, v]
    if (wrong.length >= 2) {
      setPredict(null)
      hopForChild(hop, pat.next)
      return
    }
    setPredict({ ...predict, wrong })
    setSay({ text: patternHelp(pat), tone: 'bad' })
  }

  /** Let me try (we do) and On my own (you do) play the same way; only the help differs. */
  const begin = (as: 'try' | 'alone') => {
    reset()
    modeRef.current = as
    setMode(as)
    setBlocksShown(true)
    st.current.step = 0
    const lead = as === 'try' && splits ? `${tensOnesSentence(n.b)} ` : ''
    const first = () => (chooses ? gate(0, () => askHop(0, lead)) : askHop(0, lead))
    // Count on: where do we start? Asked in we do; in you do only after a miss (level 2 always: choosing is the action).
    if (isCountOn && (as === 'try' || chooses)) {
      asked.current.start = true
      askCard(countOnStartDecision(n.a, n.b), first)
    } else first()
  }
  const onTry = () => begin('try')
  const onAlone = () => begin('alone')

  // In a lesson, one step offers one mode: begin it without an extra tap.
  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') onTry()
    else if (modes.length === 1 && modes[0] === 'alone') onAlone()
    else if (modes.length === 1 && modes[0] === 'show') onShowMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, numKey])

  const onNew = () => {
    let next = m.random(grade)
    for (let k = 0; k < 20 && next.a === n.a && next.b === n.b && next.count === n.count; k++) next = m.random(grade)
    setNumbers(next)
  }

  /** After two wrong taps on one hop, the tool hops it and carries on. */
  const hopForChild = (i: number, to: number) => {
    setSay({ text: `Let me hop this one for you: ${to}.` })
    setGlow(null)
    jumpTo(to, false, () => landed(i, to, true), i)
  }

  /** On my own: the decision that belongs to this hop, asked only after a miss. */
  const decisionAfterMiss = (i: number): DecisionPoint | null => {
    const h = hopInfo[i]
    if (i === 0 && isCountOn && !asked.current.start) return countOnStartDecision(n.a, n.b)
    if (h.k === 0 && switchAt(h.stage) && !asked.current[`line:${h.stage}`]) return lineDecision(stageList[h.stage].size, sizes)
    return null
  }

  const onLineClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isChildTurn(mode) || solved || decisionOpen || predict || lineHidden !== null) return
    if (zoomTarget !== null) {
      // The line has to change first. In we do the magnifier is pointed out; in you do the question comes after this miss.
      guide.miss()
      const next = stageList[hopInfo[Math.min(st.current.step, plan.length - 1)].stage]
      const key = `line:${hopInfo[Math.min(st.current.step, plan.length - 1)].stage}`
      if (mode === 'alone' && !asked.current[key]) {
        asked.current[key] = true
        askCard(lineDecision(next.size, sizes), () => setSay({ text: ZOOM_SAY }), 'wrong')
      } else setSay({ text: ZOOM_SAY, tone: 'bad' })
      return
    }
    if (st.current.busy || st.current.step >= plan.length) return
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const vx = ((e.clientX - r.left) / r.width) * VB_W
    // Taps land on the nearest tick, so a small slip of the finger still counts as that number.
    let v = view.ticks[0]
    for (const t of view.ticks) if (Math.abs(xOf(t) - vx) < Math.abs(xOf(v) - vx)) v = t
    const tap = tapRef.current
    if (tap) {
      gsap.set(tap, { attr: { cx: xOf(v) } })
      gsap.fromTo(tap, { opacity: 0.9, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.8, duration: 0.5 })
    }
    const stepIndex = st.current.step
    const from = st.current.pos
    const check = checkLineTap(m, n, stepIndex, from, v)
    if (check.correct) {
      jumpTo(
        v,
        false,
        () => {
          if (hopInfo[stepIndex].k === 0 && stepIndex === 0) react('happy')
          landed(stepIndex, v, false)
        },
        stepIndex
      )
      return
    }
    const mistake = check.mistake as LineMistake
    onEventRef.current?.({ type: 'mistake', step: stepIndex, tapped: v, mistake })
    st.current.wrong += 1
    guide.miss()
    // After a miss on a hop that carries on a pattern, the pattern is said again.
    const pat = hopInfo[stepIndex].k >= 2 ? linePattern(stageList[hopInfo[stepIndex].stage]) : null
    const help = `${lineHelp(m, n, stepIndex, v, mistake)}${pat ? ` ${patternSentence(pat)}` : ''}`
    // You do: a miss on the first hop after a change brings up the question, with the rule.
    const afterMiss = () => {
      if (st.current.wrong >= 2) return hopForChild(stepIndex, check.expected)
      const d = mode === 'alone' ? decisionAfterMiss(stepIndex) : null
      if (!d) return
      asked.current[d.id === 'count_on_start' ? 'start' : `line:${hopInfo[stepIndex].stage}`] = true
      askCard(d, () => askHop(stepIndex), 'wrong')
    }
    if (mistake === 'jumped_forward' || mistake === 'wrong_way') {
      react('oops')
      if (st.current.wrong < 2) setSay({ text: help, tone: 'bad' })
      afterMiss()
      return
    }
    jumpTo(v, true, () => {
      setSay({ text: help, tone: 'bad' })
      react('oops', () => hopBack(from, afterMiss))
    })
  }

  // ---- Drawing ---------------------------------------------------------------
  const keys = new Set([startAt, ...keyNums])
  const gap = (X1 - X0) / Math.max(1, view.ticks.length - 1)
  const drawTick = (v: number) => {
    const isKey = keys.has(v)
    const digits = String(v).length
    // Every tick has its number; the size shrinks a little when the ticks are close together.
    const fit = Math.max(10, Math.min(16, gap / (digits * 0.62 + 0.5)))
    const fs = isKey ? Math.min(19, fit + 3) : fit
    return (
      <g key={v}>
        <line
          x1={xOf(v)}
          x2={xOf(v)}
          y1={LINE_Y - (isKey ? 11 : 8)}
          y2={LINE_Y + (isKey ? 11 : 8)}
          stroke={isKey ? '#1E293B' : '#64748B'}
          strokeWidth={isKey ? 2.5 : 1.75}
        />
        <text x={xOf(v)} y={LINE_Y + 34} textAnchor="middle" fontSize={fs} fontWeight={isKey ? 800 : 700} fill={isKey ? '#0F172A' : '#64748B'}>
          {v}
        </text>
      </g>
    )
  }

  const title = m.title(n)
  const rawSay: Say = mode === 'show' ? { text: walk.say, tone: walk.current?.tone } : say
  // On my own: no instructions until a miss. Feedback (good or bad) always shows.
  const sayNow: Say = mode === 'alone' && !guide.missed && !rawSay.tone ? { text: ALONE_LINE } : rawSay
  const clampX = (x: number) => Math.max(X0 - 6, Math.min(X1 + 6, x))
  const inView = (si: number) => view.stages.includes(si)
  const earlier = doneStages.filter((si) => !inView(si))
  const pointing = guide.on && !solved
  const nextHop = stepNow < plan.length ? hopInfo[stepNow] : null
  const usedTens = Math.min(piecesUsed, tensHops)
  const usedOnes = Math.max(0, piecesUsed - tensHops)
  const nextKind = nextHop && stageList[nextHop.stage].size === 10 ? 'ten' : 'one'
  // Tens a stage has reached are lit up; so is every hundred the child lands on ("800, a new hundred!").
  const litTens = doneStages.map((si) => stageList[si].to).filter((to) => to > 0 && to % 10 === 0 && to % 100 !== 0 && view.ticks.includes(to))
  const litHundreds = [...new Set([...doneStages.map((si) => stageList[si].to), ...keyNums])].filter((v) => v > 0 && v % 100 === 0 && view.ticks.includes(v))
  const showRule = mixed && mode !== 'idle' && (mode !== 'alone' || guide.missed) && !decisionOpen
  const showBlocks = (splits && blocksShown && mode !== 'idle') || (countUp && tensHops > 0 && solved)
  const blockValue = splits ? n.b : n.b - n.a
  const shownTicks = lineHidden !== null ? [lineHidden] : view.ticks
  const magPointing = magShow || (zoomTarget !== null && guide.on)
  usePulse(() => magRef.current, magPointing, `mag-${zoomTarget ?? 'show'}`)
  const pulsePiece = splits && pointing && nextHop ? { kind: nextKind as 'ten' | 'one', index: nextKind === 'ten' ? usedTens : usedOnes } : null

  return (
    <div className="space-y-3">
      <div className="font-brand text-3xl sm:text-4xl font-bold text-brand-ink" aria-live="polite">
        {title.before}
        <span className="text-brand-purple">{solved ? m.answer(n) : '?'}</span>
        {title.after}
      </div>
      <p
        className={`${isChildTurn(mode) ? 'min-h-[6.5rem]' : 'min-h-8'} font-brand-body text-xl sm:text-2xl font-bold ${sayNow.tone === 'good' ? 'text-emerald-600' : sayNow.tone === 'bad' ? 'rounded-xl bg-brand-sun-10 px-3 py-1 text-brand-ink' : 'text-brand-ink'}`}
        aria-live="polite"
      >
        {sayNow.text}
      </p>
      {decision.active && (
        <DecisionCard active={decision.active} onPick={decision.pick} showRule={mode !== 'alone' || guide.missed} />
      )}
      {showRule && <p className="font-brand-body text-base font-bold text-brand-purple">{ruleText}</p>}
      {showBlocks && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <TensOnesBlocks value={blockValue} usedTens={splits ? usedTens : 0} usedOnes={splits ? usedOnes : 0} pulse={splits ? pulsePiece : null} />
        </div>
      )}
      <div className="relative rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100">
        {(zoomTarget !== null || magShow) && <LineZoomButton ref={magRef} onClick={onZoomTap} disabled={mode === 'show'} />}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className={`block w-full h-auto ${isChildTurn(mode) && !solved ? 'cursor-pointer' : ''}`}
          role="img"
          aria-label={`Number line from ${view.min} to ${view.max}`}
          onClick={onLineClick}
          style={{ touchAction: 'manipulation' }}
        >
          <line x1={X0 - 14} y1={LINE_Y} x2={X1 + 14} y2={LINE_Y} stroke="#1E293B" strokeWidth={3} strokeLinecap="round" />
          <g ref={zoomRef}>
            {litTens.map((v) => (
              <circle key={`hl${v}`} cx={xOf(v)} cy={LINE_Y} r={15} fill="#F5A524" opacity={0.35} />
            ))}
            {litHundreds.map((v) => (
              <circle key={`hh${v}`} cx={xOf(v)} cy={LINE_Y} r={18} fill="#F5A524" opacity={0.6} stroke="#B45309" strokeWidth={2} />
            ))}
            {pointing && isChildTurn(mode) && glow !== null && view.ticks.includes(glow) && (
              <circle
                cx={xOf(glow)}
                cy={LINE_Y}
                r={15}
                fill="#F5A524"
                fillOpacity={0.2}
                stroke="#F5A524"
                strokeWidth={3}
                strokeDasharray="5 4"
                className="motion-safe:animate-pulse"
                style={{ filter: 'drop-shadow(0 0 5px rgba(245,165,36,0.9))' }}
              />
            )}
            <g ref={tickLayerRef}>{shownTicks.map((v) => drawTick(v))}</g>
            <g ref={arcLayerRef} />
            {/* Stage totals under the line, e.g. "3 hops". */}
            {doneStages.filter(inView).map((si) => {
              const s = stageList[si]
              const a = xOf(Math.min(s.from, s.to))
              const b = xOf(Math.max(s.from, s.to))
              const y = LINE_Y + 46
              return (
                <g key={`tot${si}`} stroke="#6D28D9" fill="#6D28D9">
                  <path d={`M${a} ${y - 5} V${y} H${b} V${y - 5}`} fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                  <text x={clampX((a + b) / 2)} y={y + 20} textAnchor="middle" fontSize={16} fontWeight={800} stroke="none">
                    {stageTotal(s, skip)}
                  </text>
                </g>
              )
            })}
          </g>
          <circle ref={tapRef} r={9} cx={0} cy={LINE_Y} fill="#F59E0B" opacity={0} />
          {/* cx/rx are driven by GSAP (syncShadow); keep the JSX values constant so re-renders don't reset them. */}
          <ellipse ref={shadowRef} cx={0} cy={LINE_Y - 2} rx={17} ry={4} fill="#0F172A" opacity={0.25} />
          <g ref={jumperRef}>
            <g transform="translate(-21,-41) scale(0.875)" dangerouslySetInnerHTML={{ __html: thingArt(thingId) }} />
          </g>
        </svg>
      </div>
      {/* The row keeps its height whether or not the choices show, so the page does not shift under the child's finger. */}
      {(predict || (mode === 'try' && stageList.some((s) => linePattern(s)))) && (
        <div className="flex min-h-14 flex-wrap gap-2" role="group" aria-label="What comes next?">
          {predict &&
            patternChoices(predict.pat).map((v) => (
              <button key={v} type="button" disabled={predict.wrong.includes(v)} onClick={() => onPredict(v)} className={`${toolButtonSide} min-w-14 text-xl disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-white`}>
                {v}
              </button>
            ))}
        </div>
      )}
      {earlier.length > 0 && (
        <p className="font-brand-body text-base font-bold text-brand-purple">
          So far: {earlier.map((si) => stageTotal(stageList[si], skip)).join(', then ')}
        </p>
      )}
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}
      <ModeControls className="flex flex-wrap gap-2">
        {modes.includes('show') && mode !== 'show' && (
          <button type="button" onClick={onShowMe} className={toolButtonMain}>
            {MODE_LABELS.show}
          </button>
        )}
        {modes.includes('try') && (
          <button type="button" onClick={onTry} className={toolButtonSide}>
            {mode === 'try' ? 'Start again' : MODE_LABELS.try}
          </button>
        )}
        {modes.includes('alone') && (
          <button type="button" onClick={onAlone} className={toolButtonSide}>
            {mode === 'alone' ? 'Start again' : MODE_LABELS.alone}
          </button>
        )}
        {allowNew && (
          <button type="button" onClick={onNew} className={toolButtonQuiet}>
            New numbers
          </button>
        )}
      </ModeControls>
    </div>
  )
}
