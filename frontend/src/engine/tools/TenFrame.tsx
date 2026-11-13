import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { ThingArt } from '../components/ThingArt'
import { getMethod, threePlan, type EngineNumbers } from '../methods'
import { getThing, thingName } from '../things/catalog'
import { land } from '../motion/motions'
import { AnswerChoices } from './AnswerChoices'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolMode, type ToolSay } from './events'
import { useStageWidth } from './useStageWidth'
import { ShowSteps } from './ShowSteps'
import { useWalkthrough, type WalkStep } from '../core/useWalkthrough'
import { ALL_MODES, ALONE_LINE, MODE_LABELS, isChildTurn, type OfferedMode } from '../core/modes'
import { carryHand, hideHand, useGuide, usePulse } from '../core/guide'
import { GuideHand, GuideOutline } from '../core/GuideMarks'
import { DecisionCard, useDecision } from '../core/DecisionCard'
import { decisionResult, showSentence, type DecisionPick, type DecisionPoint } from '../core/decision'
import { addThreeDecision, makeTenDecision } from '../packs/maths/decisions'
import { ModeControls } from '../core/SystemDriven'

/**
 * Block B — Tool: ten frame. Plays "make a ten" (e.g. 8 + 5): fill the first frame
 * with the bigger group, move some of the other group in to make ten, count the rest.
 * The two groups keep their own colours, so the child sees which ones moved.
 * Show me = I do, step by step: a hand picks up each thing and carries it into the first frame.
 * Let me try = we do: the child taps things to fill the frame (the next thing pulses and the next empty cell is
 * outlined), then picks the answer.
 * On my own = you do: no pulse and no outline until a miss, then they show for that move.
 * Decision "What do we do first?" (fill the ten, or count everything): Show me says why; Let me try asks it first;
 * On my own does not ask, and brings the question up only after a miss (a tap in the full first frame).
 *
 * Method "add three numbers" (a + b + c) plays on a third frame: the group of the two that make 10 (5 when the sum is 10 or less)
 * are moved into the first frame, and the third group waits in the third frame. Its decision is "Which two make 10 first?"
 * (add_three_pair). When no two make 10 there is nothing to move: the decision is "none", then the child adds.
 */

type Loc = { frame: 0 | 1 | 2; cell: number }

/** Each group keeps its own colour (a third group only in add three). */
const GROUP_LOOK = ['bg-brand-purple-soft ring-brand-purple/50', 'bg-brand-sun-soft ring-brand-sun', 'bg-emerald-50 ring-emerald-500']
type Phase = 'none' | 'fill' | 'answer' | 'done'

type TenFrameProps = {
  thingId: string
  methodId?: string
  numbers?: EngineNumbers
  onNumbersChange?: (n: EngineNumbers) => void
  onEvent?: (e: ToolEvent) => void
  modes?: OfferedMode[]
  allowNew?: boolean
  autoStart?: boolean
  /** Learner grade (1-3): "New numbers" and the starting numbers fit it. */
  grade?: number
}

export const TenFrame = ({
  thingId,
  methodId = 'make_ten',
  numbers,
  onNumbersChange,
  onEvent,
  modes = ALL_MODES,
  allowNew = true,
  autoStart = false,
  grade,
}: TenFrameProps) => {
  const m = getMethod(methodId)
  const [own, setOwn] = useState<EngineNumbers>(numbers ?? m.random(grade))
  const n = numbers ?? own
  const setNumbers = (next: EngineNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const three = m.id === 'add_three'
  // The groups in frame order: the pair added first (two frames), then what is left (a third frame; add three only).
  const plan = three ? threePlan(n) : null
  const g0 = plan ? plan.first : n.a
  const g1 = plan ? plan.second : n.b
  const g2 = plan ? plan.third : 0
  const goal = plan ? (plan.makes ?? 0) : 10
  const total = g0 + g1 + g2
  const need = plan ? (plan.makes ? g1 : 0) : 10 - n.a
  const rest = plan ? g2 : total - 10
  const base = plan ? (plan.makes ?? g0 + g1) : 10
  const full = goal === 5 ? 'A full row of five' : 'A full ten'
  const frames = three ? 3 : 2
  // Add three with no two that make 10 (or 5): nothing to move, the child adds.
  const noMove = !!plan && !plan.makes
  const answer = m.answer(n)
  const numKey = `${m.id}|${n.a}|${n.b}|${n.c ?? ''}`
  const groupOf = (i: number) => (i < g0 ? 0 : i < g0 + g1 ? 1 : 2)

  const [stageRef, width] = useStageWidth()
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const locs = useRef<Loc[]>([])
  const moved = useRef(0)
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])
  const handRef = useRef<HTMLDivElement>(null)
  const handTl = useRef<gsap.core.Timeline | null>(null)
  const feel = getThing(thingId).feel
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const [mode, setMode] = useState<ToolMode>('idle')
  const modeRef = useRef<ToolMode>('idle')
  const guide = useGuide(mode)
  const [phase, setPhase] = useState<Phase>('none')
  const [started, setStarted] = useState(false)
  const [filled, setFilled] = useState(0)
  const [hint, setHint] = useState(false)
  const [wrong, setWrong] = useState<number[]>([])
  const [say, setSay] = useState<ToolSay>({ text: '' })
  const [solved, setSolved] = useState(false)
  const decision = useDecision()
  const asked = useRef(false)
  const first = useMemo(() => (three ? addThreeDecision(n.a, n.b, n.c ?? 0) : makeTenDecision(n.a, n.b)), [three, n.a, n.b, n.c])

  const s = Math.max(three ? 18 : 26, Math.min(52, ((width || 480) - 40) / (three ? 17.3 : 11.5)))
  const gap = s * 0.8
  const frameSpan = three ? 15 * s + 2 * gap : 10 * s + gap
  const fx = Array.from({ length: frames }, (_, k) => ((width || 480) - frameSpan) / 2 + k * (5 * s + gap))
  const Y0 = 34
  const posOf = (l: Loc) => ({ x: fx[l.frame] + (l.cell % 5) * s, y: Y0 + Math.floor(l.cell / 5) * s })
  const posRef = useRef(posOf)
  posRef.current = posOf

  const finish = (m2: ToolMode) => {
    setSolved(true)
    setPhase('done')
    onEventRef.current?.({ type: 'finished', mode: m2 })
  }
  const walk = useWalkthrough(() => finish('show'))
  const timers = useRef<number[]>([])
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const initLocs = () => {
    locs.current = Array.from({ length: total }, (_, i): Loc => (i < g0 ? { frame: 0, cell: i } : i < g0 + g1 ? { frame: 1, cell: i - g0 } : { frame: 2, cell: i - g0 - g1 }))
    moved.current = 0
  }

  const reset = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    walk.stop()
    handTl.current?.kill()
    handTl.current = null
    if (handRef.current) gsap.set(handRef.current, { opacity: 0 })
    initLocs()
    itemRefs.current.slice(0, total).forEach((el, i) => {
      if (!el) return
      const p = posRef.current(locs.current[i])
      gsap.killTweensOf(el)
      gsap.set(el, { x: p.x, y: p.y, opacity: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
    })
    modeRef.current = 'idle'
    setMode('idle')
    guide.clear()
    setPhase('none')
    setStarted(false)
    setFilled(0)
    setHint(false)
    setWrong([])
    setSay({ text: '' })
    setSolved(false)
    decision.close()
    asked.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, g0, g1, walk.stop])

  useLayoutEffect(() => {
    itemRefs.current.slice(0, total).forEach((el, i) => {
      const l = locs.current[i]
      if (!el || !l) return
      const p = posOf(l)
      gsap.set(el, { x: p.x, y: p.y, transformOrigin: '50% 100%' })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, total])

  useEffect(() => {
    reset()
    return () => timers.current.forEach((t) => window.clearTimeout(t))
  }, [reset, numKey])

  const appear = () => {
    setStarted(true)
    setFilled(g0)
    itemRefs.current.slice(0, total).forEach((el, i) => {
      if (!el) return
      const p = posOf(locs.current[i])
      gsap.killTweensOf(el)
      const tl = gsap.timeline({ delay: i * 0.07 })
      tl.fromTo(el, { y: p.y - 150, opacity: 0 }, { y: p.y, opacity: 1, duration: 0.42 + feel.mass * 0.06, ease: 'power2.in' })
      land(tl, el, feel)
    })
  }

  /** Move thing i into the next empty cell of the first frame; the second frame closes the gap. */
  const moveIn = (i: number, delay = 0, repack = true) => {
    const el = itemRefs.current[i]
    if (!el) return
    locs.current[i] = { frame: 0, cell: g0 + moved.current }
    moved.current += 1
    setFilled(g0 + moved.current)
    const to = posOf(locs.current[i])
    const from = { x: Number(gsap.getProperty(el, 'x')), y: Number(gsap.getProperty(el, 'y')) }
    gsap.to(el, { x: to.x, duration: 0.7, delay, ease: 'power2.inOut', overwrite: 'auto' })
    const tl = gsap.timeline({ delay })
    tl.to(el, { y: Math.min(from.y, to.y) - 40, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }).to(el, { y: to.y, duration: 0.35, ease: 'power2.in' })
    land(tl, el, feel)
    if (!repack) return
    let c = 0
    locs.current.forEach((l, k) => {
      if (l.frame !== 1) return
      l.cell = c++
      const e2 = itemRefs.current[k]
      if (!e2 || k === i) return
      const p = posOf(l)
      gsap.to(e2, { x: p.x, y: p.y, duration: 0.5, delay: delay + 0.5, ease: 'power2.inOut' })
    })
  }

  /** Say "head 1, 2, 3 ..." one number at a time (aloud in the text); returns how long it takes (ms). */
  const countAloud = (head: string, from: number, to: number, every = 380, startAt = 150) => {
    for (let v = from; v <= to; v++) {
      later(() => walk.sayLive(`${head} ${Array.from({ length: v - from + 1 }, (_, c) => from + c).join(', ')}`), startAt + (v - from) * every)
    }
    return startAt + (to - from + 1) * every + 200
  }

  const showSteps = (): WalkStep[] => {
    const firstHead = `First frame: ${g0} ${thingName(thingId, g0)}.`
    const secondHead = `Second frame: ${g1} ${thingName(thingId, g1)}.`
    const thirdHead = `Third frame: ${g2} ${thingName(thingId, g2)}.`
    const askStep: WalkStep = {
      say: showSentence(first),
      run: (done) => {
        decision.present(first)
        later(() => {
          decision.close()
          done()
        }, Math.max(2800, showSentence(first).length * 55))
      },
    }
    // Add three, and no two make ten: nothing to move. Say the groups, the question, then add them.
    if (plan && !plan.makes) {
      return [
        { say: firstHead, run: (done) => { appear(); later(done, countAloud(firstHead, 1, g0, 380, 900 + total * 70)) } },
        { say: secondHead, run: (done) => later(done, countAloud(secondHead, 1, g1)) },
        { say: thirdHead, run: (done) => later(done, countAloud(thirdHead, 1, g2)) },
        askStep,
        {
          say: `Add two of them first: ${g0} + ${g1} = ${g0 + g1}. Then add ${g2}: ${g0 + g1} + ${g2} = ${answer}.`,
          tone: 'good',
          run: (done) => {
            setSolved(true)
            later(done, 1200)
          },
        },
      ]
    }
    return [
      {
        say: firstHead,
        run: (done) => {
          appear()
          later(done, countAloud(firstHead, 1, g0, 380, 900 + total * 70))
        },
      },
      {
        say: secondHead,
        run: (done) => later(done, countAloud(secondHead, 1, g1)),
      },
      ...(three ? [{ say: thirdHead, run: (done: () => void) => later(done, countAloud(thirdHead, 1, g2)) }] : []),
      askStep,
      {
        say: `The first frame has ${g0}. It needs ${need} more to make ${goal === 5 ? 'a full row of five' : 'ten'}.`,
        run: (done) => {
          setHint(true)
          later(done, 1000)
        },
      },
      {
        say: `Move ${need} over to make ${goal === 5 ? 'five' : 'ten'}:`,
        run: (done) => {
          setHint(false)
          const hand = handRef.current
          // A hand picks up each thing from the second frame and carries it into the next empty cell of the first.
          const carry = (k: number) => {
            const item = g0 + k
            const el = itemRefs.current[item]
            if (!hand || !el) {
              moveIn(item, 0, k === need - 1)
              later(() => (k + 1 < need ? carry(k + 1) : done()), 700)
              return
            }
            const from = { x: Number(gsap.getProperty(el, 'x')) + s / 2, y: Number(gsap.getProperty(el, 'y')) + s / 2 }
            const cell = posOf({ frame: 0, cell: g0 + k })
            handTl.current = carryHand(hand, from, { x: cell.x + s / 2, y: cell.y + s / 2 }, {
              first: k === 0,
              reach: k === 0 ? 0.7 : 0.35,
              carry: 0.7,
              onGrab: () => {
                walk.sayLive(`Move ${need} over to make ${goal === 5 ? 'five' : 'ten'}: ${Array.from({ length: k + 1 }, (_, c) => c + 1).join(', ')}`)
                moveIn(item, 0, k === need - 1)
              },
              onDone: () => {
                if (k + 1 < need) carry(k + 1)
                else {
                  hideHand(hand)
                  later(done, 1000)
                }
              },
            })
          }
          carry(0)
        },
      },
      {
        say: `${full} and ${rest} more. Count on:`,
        run: (done) => later(done, countAloud(`${full} and ${rest} more. Count on:`, base, base + rest, 450, 300)),
      },
      {
        say: `${base} + ${rest} = ${answer}. So ${three ? `${n.a} + ${n.b} + ${n.c}` : `${n.a} + ${n.b}`} = ${answer}.`,
        tone: 'good',
        run: (done) => {
          setSolved(true)
          later(done, 400)
        },
      },
    ]
  }

  const onShowMe = () => {
    reset()
    modeRef.current = 'show'
    setMode('show')
    walk.start(showSteps())
  }

  const FILL_SAY = goal === 5 ? 'Tap things to move them in. Fill the first row to make five.' : 'Tap things to move them in. Fill the first frame to make ten.'
  const ADD_SAY = 'No two make ten. Add them up. How many altogether?'

  const emitDecision = (point: DecisionPoint, outcome: DecisionPick['outcome'], hints: number, ms: number) => {
    const md = modeRef.current
    if (md !== 'try' && md !== 'alone') return
    onEventRef.current?.({
      type: 'step_result',
      result: decisionResult(point, { itemId: numKey, seed: n.a, mode: md, representation: 'concrete', outcome, hintsUsed: hints, ms, methodId: m.id }),
    })
  }

  /** Ask "What do we do first?" as a card; the child cannot move things until it is settled. */
  const askFirst = (miss?: DecisionPick['outcome']) => {
    asked.current = true
    setSay({ text: '' })
    if (miss) emitDecision(first, miss, 0, 0)
    decision.open(first, {
      onPick: (pick, _id, ms) => {
        emitDecision(first, pick.outcome, pick.state.wrong.length, ms)
        setSay({ text: pick.say, tone: pick.outcome === 'wrong' ? 'bad' : 'good' })
        if (pick.outcome !== 'correct') guide.miss()
      },
      onSettled: () => {
        decision.close()
        if (noMove) {
          if (modeRef.current === 'try') onEventRef.current?.({ type: 'step_done', step: 0, helped: false })
          setPhase('answer')
          setSay({ text: ADD_SAY })
        } else setSay({ text: FILL_SAY })
      },
    })
  }

  /** Let me try (we do) and On my own (you do) play the same way; only the help differs. */
  const begin = (as: 'try' | 'alone') => {
    reset()
    modeRef.current = as
    setMode(as)
    appear()
    setPhase(noMove ? 'answer' : 'fill')
    setSay({ text: noMove ? (as === 'try' ? '' : ADD_SAY) : FILL_SAY })
    if (noMove && as === 'alone') onEventRef.current?.({ type: 'step_done', step: 0, helped: false })
    // We do: ask what to do first. You do: not asked until a miss.
    if (as === 'try') askFirst()
  }
  const onTry = () => begin('try')
  const onAlone = () => begin('alone')

  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') onTry()
    else if (modes.length === 1 && modes[0] === 'alone') onAlone()
    else if (modes.length === 1 && modes[0] === 'show') onShowMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, numKey])

  const onNew = () => {
    let next = m.random(grade)
    for (let k = 0; k < 20 && next.a === n.a && next.b === n.b && next.c === n.c; k++) next = m.random(grade)
    setNumbers(next)
  }

  const onThing = (i: number) => {
    if (!isChildTurn(mode) || phase !== 'fill' || decision.active) return
    if (locs.current[i]?.frame !== 1) {
      // A thing already in the first frame cannot move: a miss, so the next move is pointed out.
      guide.miss()
      setSay({ text: goal === 5 ? 'Tap a thing in the second frame to move it into the first row.' : 'Tap a thing in the second frame to move it into the first frame.' })
      // You do: the miss brings up the question, with the rule.
      if (mode === 'alone' && !asked.current) askFirst('wrong')
      return
    }
    guide.clear()
    moveIn(i)
    if (moved.current === need) {
      setHint(false)
      onEventRef.current?.({ type: 'step_done', step: 0, helped: false })
      setPhase('answer')
      setSay({ text: `${full}! ${rest} more. How many altogether?`, tone: 'good' })
    } else {
      setSay({ text: `${need - moved.current} more to make ${goal === 5 ? 'five' : 'ten'}.` })
    }
  }

  const onPick = (v: number) => {
    if (v === answer) {
      onEventRef.current?.({ type: 'step_done', step: 1, helped: wrong.length >= 2 })
      setSay({ text: `Well done! ${three ? `${n.a} + ${n.b} + ${n.c}` : `${n.a} + ${n.b}`} = ${answer}.`, tone: 'good' })
      finish(modeRef.current)
      return
    }
    guide.miss()
    // You do, and no two make ten: the miss brings up the question, with the rule.
    if (noMove && mode === 'alone' && !asked.current) askFirst('wrong')
    onEventRef.current?.({ type: 'mistake', step: 1, tapped: v, mistake: v > answer ? 'too_many' : 'too_few' })
    const next = [...wrong, v]
    setWrong(next)
    if (next.length >= 2) {
      setSay({ text: `${base} and ${rest} more is ${answer}.` })
      onEventRef.current?.({ type: 'step_done', step: 1, helped: true })
      finish(modeRef.current)
    } else {
      setSay({ text: noMove ? `Not quite. ${g0} and ${g1} make ${g0 + g1}. Then add ${g2}.` : `Not quite. ${full} and ${rest} more.`, tone: 'bad' })
    }
  }

  const title = m.title(n)
  const rawSay: ToolSay = mode === 'show' ? { text: walk.say, tone: walk.current?.tone } : say
  // On my own: no instructions until a miss. Feedback (good or bad) always shows.
  const sayNow: ToolSay = mode === 'alone' && !guide.missed && !rawSay.tone ? { text: ALONE_LINE } : rawSay
  // The next thing to move (the first one still in the second frame) and the cell it goes to.
  const canMove = isChildTurn(mode) && phase === 'fill' && !solved && !decision.active
  const guideItem = canMove ? locs.current.findIndex((l) => l.frame === 1) : -1
  const targetCell = canMove && guideItem >= 0 ? posOf({ frame: 0, cell: g0 + moved.current }) : null
  usePulse(() => buttonRefs.current[guideItem], guide.on && guideItem >= 0, `${guideItem}-${filled}`)
  const countHint = hint || (mode === 'try' && phase === 'fill')
  const height = Y0 + 2 * s + 44
  const cells = (three ? ([0, 1, 2] as const) : ([0, 1] as const)).flatMap((f) =>
    Array.from({ length: 10 }, (_, c) => ({ f, c, ...posOf({ frame: f, cell: c }) }))
  )

  return (
    <div className="space-y-3">
      <div className="font-brand text-3xl sm:text-4xl font-bold text-brand-ink" aria-live="polite">
        {title.before}
        <span className="text-brand-purple">{solved ? answer : '?'}</span>
        {title.after}
      </div>
      <p
        className={`min-h-8 font-brand-body text-xl sm:text-2xl font-bold ${sayNow.tone === 'good' ? 'text-emerald-600' : sayNow.tone === 'bad' ? 'rounded-xl bg-brand-sun-10 px-3 py-1 text-brand-ink' : 'text-brand-ink'}`}
        aria-live="polite"
      >
        {sayNow.text}
      </p>
      <div
        ref={stageRef}
        className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100"
        style={{ height }}
      >
        {cells.map(({ f, c, x, y }) => (
          <div
            key={`${f}-${c}`}
            aria-hidden
            className={`absolute rounded-md border-2 ${
              hint && f === 0 && c >= filled && c < goal ? 'border-brand-sun bg-brand-sun-soft' : 'border-brand-purple/40 bg-white'
            }`}
            style={{ left: x + 1, top: y + 1, width: s - 2, height: s - 2 }}
          />
        ))}
        {started && (
          <>
            <span className="absolute text-sm font-bold text-brand-ink" style={{ left: fx[0], top: Y0 + 2 * s + 8 }}>
              {goal > 0 && filled >= goal ? full : countHint && goal > 0 ? `${goal - filled} more to make ${goal === 5 ? 'five' : 'ten'}` : `${filled} in the frame`}
            </span>
            <span className="absolute text-sm font-bold text-brand-ink" style={{ left: fx[1], top: Y0 + 2 * s + 8 }}>
              {!three && filled >= 10 ? `${rest} more` : 'Second frame'}
            </span>
            {three && (
              <span className="absolute text-sm font-bold text-brand-ink" style={{ left: fx[2], top: Y0 + 2 * s + 8 }}>
                {goal > 0 && filled >= goal ? `${rest} more` : 'Third frame'}
              </span>
            )}
          </>
        )}
        {guide.on && targetCell && <GuideOutline x={targetCell.x} y={targetCell.y} w={s} h={s} radius={8} />}
        <GuideHand ref={handRef} />
        {Array.from({ length: total }, (_, i) => (
          <div
            key={`${numKey}-${i}`}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            className="absolute left-0 top-0"
            style={{ width: s, height: s, minWidth: 44, minHeight: 44, opacity: 0 }}
          >
            <button
              type="button"
              ref={(el) => {
                buttonRefs.current[i] = el
              }}
              aria-disabled={!isChildTurn(mode) || phase !== 'fill' || locs.current[i]?.frame !== 1}
              onClick={() => onThing(i)}
              aria-label={`${thingName(thingId, 1)} ${i + 1}`}
              className={`block h-full w-full rounded-md p-0.5 ring-2 ${GROUP_LOOK[groupOf(i)]} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60`}
            >
              <ThingArt id={thingId} decorative className="block h-full w-full" />
            </button>
          </div>
        ))}
      </div>
      {decision.active && <DecisionCard active={decision.active} onPick={decision.pick} showRule={mode !== 'alone' || guide.missed} />}
      {phase === 'answer' && !decision.active && <AnswerChoices answer={answer} wrong={wrong} onPick={onPick} />}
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
