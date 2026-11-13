import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { ThingArt } from '../components/ThingArt'
import { getMethod, type EngineNumbers } from '../methods'
import { getThing, thingName } from '../things/catalog'
import { land } from '../motion/motions'
import { AnswerChoices } from './AnswerChoices'
import { ShowSteps } from './ShowSteps'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolMode, type ToolSay } from './events'
import { useStageWidth } from './useStageWidth'
import { useWalkthrough, type WalkStep } from '../core/useWalkthrough'
import { ALL_MODES, ALONE_LINE, MODE_LABELS, isChildTurn, type OfferedMode } from '../core/modes'
import { carryHand, hideHand, useGuide, usePulse } from '../core/guide'
import { GuideHand, GuideOutline } from '../core/GuideMarks'
import { ModeControls } from '../core/SystemDriven'

/**
 * Block B — Tool: counting tray. Plays "count all" (add) and "take away" (subtract).
 *
 * Adding keeps the two groups apart first, so the child sees "6 and 2":
 * the first group on the left, a big +, the second group on the right in
 * another colour. Then the groups slide together (keeping their colours)
 * and get counted all together.
 *
 * Taking away moves the taken things into a "taken away" box instead of
 * making them vanish, so the child sees both parts.
 *
 * Show me = I do: it plays by itself and counts each thing out loud in the text as it is counted.
 * Taking away in Show me: a hand picks up each thing and carries it to the "taken away" box.
 * Let me try = we do, with the same groups: the next thing pulses and the next spot in the box is outlined.
 * On my own = you do: no pulse and no outline until a miss, then they show for that move.
 * Nothing waits on a button except the answer choices.
 */

type Phase = 'none' | 'countA' | 'countB' | 'remove' | 'count' | 'answer' | 'done'
type View = 'split' | 'joined'

type CountingTrayProps = {
  thingId: string
  /** count_all or take_away (default count_all). */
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

const SIGN_W = 52

/** Rows of things with room above each row for its count badge, and room below for a label. */
const trayGrid = (width: number, count: number, s: number) => {
  const gap = s * 0.2
  const rowGap = gap + 20
  const cols = Math.min(count, Math.max(1, Math.floor((width - 24 + gap) / (s + gap))))
  const rows = Math.ceil(count / cols)
  const x0 = (width - (cols * s + (cols - 1) * gap)) / 2
  const pos = Array.from({ length: count }, (_, i) => ({ x: x0 + (i % cols) * (s + gap), y: 32 + Math.floor(i / cols) * (s + rowGap) }))
  return { pos, h: 32 + rows * s + (rows - 1) * rowGap + 48 }
}
const COUNT_MS = 380

export const CountingTray = ({
  thingId,
  methodId = 'count_all',
  numbers,
  onNumbersChange,
  onEvent,
  modes = ALL_MODES,
  allowNew = true,
  autoStart = false,
  grade,
}: CountingTrayProps) => {
  const m = getMethod(methodId)
  const adding = m.op === 'add'
  const [own, setOwn] = useState<EngineNumbers>(numbers ?? m.random(grade))
  const n = numbers ?? own
  const setNumbers = (next: EngineNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const total = adding ? n.a + n.b : n.a
  const answer = m.answer(n)
  const numKey = `${m.id}|${n.a}|${n.b}`
  const name = (k: number) => thingName(thingId, k)

  const [stageRef, width] = useStageWidth()
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const badgeRefs = useRef<(HTMLSpanElement | null)[]>([])
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])
  const handRef = useRef<HTMLDivElement>(null)
  const handTl = useRef<gsap.core.Timeline | null>(null)
  const timers = useRef<number[]>([])
  const feel = getThing(thingId).feel
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const [mode, setMode] = useState<ToolMode>('idle')
  const modeRef = useRef<ToolMode>('idle')
  const guide = useGuide(mode)
  const [phase, setPhase] = useState<Phase>('none')
  const [view, setView] = useState<View>('split')
  const [taken, setTaken] = useState<number[]>([])
  const [nums, setNums] = useState<number[]>([])
  const [labels, setLabels] = useState<{ a?: number; b?: number }>({})
  const [showSign, setShowSign] = useState(false)
  const [wrong, setWrong] = useState<number[]>([])
  const [say, setSay] = useState<ToolSay>({ text: '' })
  const [solved, setSolved] = useState(false)

  const finish = (m2: ToolMode) => {
    setSolved(true)
    setPhase('done')
    onEventRef.current?.({ type: 'finished', mode: m2 })
  }
  const walk = useWalkthrough(() => finish('show'))

  // ---- Layout -------------------------------------------------------------
  const W = width || 480
  const size = Math.max(28, Math.min(44, W / 14))
  const zoneW = (W - SIGN_W) / 2
  const A = trayGrid(zoneW, Math.max(1, n.a), size)
  const B = trayGrid(zoneW, Math.max(1, n.b), size)
  const J = trayGrid(W, Math.max(1, total), size)
  const height = Math.max(A.h, B.h, adding ? J.h : 0) + 8
  const zoneA = { x: 6, w: zoneW - 12 }
  const zoneB = { x: zoneW + SIGN_W + 6, w: zoneW - 12 }

  const viewRef = useRef<View>('split')
  const takenRef = useRef<number[]>([])
  const posOf = (i: number) => {
    if (adding) {
      if (viewRef.current === 'joined') return J.pos[i]
      return i < n.a ? A.pos[i] : { x: B.pos[i - n.a].x + zoneW + SIGN_W, y: B.pos[i - n.a].y }
    }
    const t = takenRef.current.indexOf(i)
    if (t >= 0) return { x: B.pos[t].x + zoneW + SIGN_W, y: B.pos[t].y }
    return A.pos[i]
  }
  const posRef = useRef(posOf)
  posRef.current = posOf

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const reset = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    walk.stop()
    handTl.current?.kill()
    handTl.current = null
    if (handRef.current) gsap.set(handRef.current, { opacity: 0 })
    viewRef.current = 'split'
    takenRef.current = []
    itemRefs.current.slice(0, total).forEach((el, i) => {
      const p = posRef.current(i)
      if (!el || !p) return
      gsap.killTweensOf(el)
      gsap.set(el, { x: p.x, y: p.y, opacity: 0, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
    })
    modeRef.current = 'idle'
    setMode('idle')
    guide.clear()
    setPhase('none')
    setView('split')
    setTaken([])
    setNums(Array(total).fill(0))
    setLabels({})
    setShowSign(false)
    setWrong([])
    setSay({ text: '' })
    setSolved(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, walk.stop])

  // Keep things where they belong when the screen size changes.
  useLayoutEffect(() => {
    if (!width) return
    itemRefs.current.slice(0, total).forEach((el, i) => {
      const p = posRef.current(i)
      if (el && p) gsap.set(el, { x: p.x, y: p.y, transformOrigin: '50% 100%' })
    })
  }, [width, total])

  useEffect(() => {
    reset()
    return () => timers.current.forEach((t) => window.clearTimeout(t))
  }, [reset, numKey])

  // ---- Small animations ---------------------------------------------------
  /** Drop things from..to-1 onto the tray. Returns how long it takes (ms). */
  const appear = (from: number, to: number) => {
    for (let k = from; k < to; k++) {
      const el = itemRefs.current[k]
      const p = posRef.current(k)
      if (!el || !p) continue
      gsap.killTweensOf(el)
      const tl = gsap.timeline({ delay: (k - from) * 0.08 })
      tl.fromTo(el, { x: p.x, y: p.y - 150, opacity: 0 }, { y: p.y, opacity: 1, duration: 0.42 + feel.mass * 0.06, ease: 'power2.in' })
      land(tl, el, feel)
    }
    return 700 + (to - from) * 80
  }

  /** Slide thing i to where it now belongs, with a small hop. */
  const slide = (i: number, delay = 0) => {
    const el = itemRefs.current[i]
    const p = posRef.current(i)
    if (!el || !p) return
    gsap.to(el, { x: p.x, duration: 0.6, delay, ease: 'power2.inOut', overwrite: 'auto' })
    const fromY = Number(gsap.getProperty(el, 'y'))
    gsap
      .timeline({ delay })
      .to(el, { y: Math.min(fromY, p.y) - 30, duration: 0.3, ease: 'power2.out' })
      .to(el, { y: p.y, duration: 0.3, ease: 'power2.in' })
  }

  const badge = (idx: number, num: number) => {
    setNums((v) => v.map((x, i) => (i === idx ? num : x)))
    const el = itemRefs.current[idx]
    const p = posRef.current(idx)
    requestAnimationFrame(() => {
      const b = badgeRefs.current[idx]
      if (b) gsap.fromTo(b, { scale: 0.4 }, { scale: 1, duration: 0.3, ease: 'back.out(3)' })
    })
    if (el && p) {
      const tl = gsap.timeline()
      tl.to(el, { y: p.y - 12, duration: 0.12, ease: 'power2.out' }).to(el, { y: p.y, duration: 0.12, ease: 'power2.in' })
      land(tl, el, feel)
    }
  }

  /** Count the given things 1, 2, 3 … one by one, then call done. */
  const countThese = (idxs: number[], done: () => void, startDelay = 150, sayCount?: (counted: number[]) => void) => {
    idxs.forEach((idx, k) =>
      later(() => {
        badge(idx, k + 1)
        sayCount?.(Array.from({ length: k + 1 }, (_, c) => c + 1))
      }, startDelay + k * COUNT_MS)
    )
    later(done, startDelay + idxs.length * COUNT_MS + 200)
  }

  const clearBadges = () => setNums(Array(total).fill(0))
  const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i)

  const takeAway = (i: number, delay = 0) => {
    takenRef.current = [...takenRef.current, i]
    setTaken(takenRef.current)
    setNums((v) => v.map((x, k) => (k === i ? 0 : x)))
    slide(i, delay)
  }

  const join = () => {
    viewRef.current = 'joined'
    setView('joined')
    setShowSign(false)
    setLabels({})
    clearBadges()
    for (let i = 0; i < total; i++) slide(i, i >= n.a ? 0.15 : 0)
  }

  // ---- Show me (I do) -----------------------------------------------------
  const upTo = (k: number) => Array.from({ length: k }, (_, c) => c + 1).join(', ')

  const addSteps = (): WalkStep[] => {
    const first = `First group: ${n.a} ${name(n.a)}.`
    const second = `Second group: ${n.b} ${name(n.b)}.`
    return [
      {
        say: first,
        run: (done) => {
          const t = appear(0, n.a)
          later(() => countThese(range(0, n.a), () => (setLabels((l) => ({ ...l, a: n.a })), done()), 150, (c) => walk.sayLive(`${first} ${c.join(', ')}`)), t)
        },
      },
      {
        say: second,
        run: (done) => {
          setShowSign(true)
          const t = appear(n.a, total)
          later(() => countThese(range(n.a, total), () => (setLabels((l) => ({ ...l, b: n.b })), done()), 150, (c) => walk.sayLive(`${second} ${c.join(', ')}`)), t)
        },
      },
      {
        say: `${n.a} and ${n.b}. Plus means we put them together.`,
        run: (done) => {
          join()
          later(done, 1100)
        },
      },
      {
        say: 'Now count them all:',
        run: (done) => countThese(range(0, total), done, 150, (c) => walk.sayLive(`Now count them all: ${c.join(', ')}`)),
        pause: 900,
      },
      {
        say: `${n.a} + ${n.b} = ${answer}.`,
        tone: 'good',
        run: (done) => {
          setSolved(true)
          later(done, 400)
        },
      },
    ]
  }

  const subSteps = (): WalkStep[] => {
    const first = `Here are ${n.a} ${name(n.a)}.`
    return [
      {
        say: first,
        run: (done) => {
          const t = appear(0, n.a)
          later(() => countThese(range(0, n.a), () => (setLabels({ a: n.a }), done()), 150, (c) => walk.sayLive(`${first} ${c.join(', ')}`)), t)
        },
      },
      {
        say: `Take away ${n.b}. Minus means we take some away.`,
        run: (done) => {
          clearBadges()
          setShowSign(true)
          const hand = handRef.current
          // A hand picks up each thing and carries it to the next spot in the "taken away" box.
          const carry = (k: number) => {
            const item = n.a - 1 - k
            const p = posRef.current(item)
            const slot = B.pos[k]
            if (!hand || !p || !slot) {
              takeAway(item)
              later(() => (k + 1 < n.b ? carry(k + 1) : (setLabels({ b: n.b }), done())), 350)
              return
            }
            handTl.current = carryHand(
              hand,
              { x: p.x + size / 2, y: p.y + size / 2 },
              { x: slot.x + zoneW + SIGN_W + size / 2, y: slot.y + size / 2 },
              {
                first: k === 0,
                reach: k === 0 ? 0.7 : 0.35,
                carry: 0.6,
                onGrab: () => {
                  takeAway(item)
                  walk.sayLive(`Take away ${n.b}: ${upTo(k + 1)}`)
                },
                onDone: () => {
                  if (k + 1 < n.b) carry(k + 1)
                  else {
                    hideHand(hand)
                    later(() => (setLabels({ b: n.b }), done()), 500)
                  }
                },
              }
            )
          }
          carry(0)
        },
      },
      {
        say: answer === 0 ? 'None are left.' : 'Count what is left:',
        run: (done) => {
          const end = () => (setLabels({ a: answer, b: n.b }), done())
          if (answer === 0) later(end, 500)
          else countThese(range(0, answer), end, 150, (c) => walk.sayLive(`Count what is left: ${c.join(', ')}`))
        },
        pause: 900,
      },
      {
        say: `${n.a} − ${n.b} = ${answer}.`,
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
    walk.start(adding ? addSteps() : subSteps())
  }

  // ---- Let me try (we do) -------------------------------------------------
  /** Let me try (we do) and On my own (you do) play the same way; only the help differs. */
  const begin = (as: 'try' | 'alone') => {
    reset()
    modeRef.current = as
    setMode(as)
    if (adding) {
      setShowSign(true)
      appear(0, total)
      setPhase('countA')
      setSay({ text: `Tap each ${name(1)} in the first group to count.` })
    } else {
      appear(0, n.a)
      setLabels({ a: n.a })
      setPhase('remove')
      setSay({ text: `Tap ${n.b} ${name(n.b)} to take them away.` })
    }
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
    for (let k = 0; k < 20 && next.a === n.a && next.b === n.b; k++) next = m.random(grade)
    setNumbers(next)
  }

  const counted = (from: number, to: number) => nums.slice(from, to).filter((x) => x > 0).length

  const canTap = (i: number) => {
    if (!isChildTurn(mode)) return false
    if (phase === 'countA') return i < n.a && nums[i] === 0
    if (phase === 'countB') return i >= n.a && nums[i] === 0
    if (phase === 'remove') return !taken.includes(i)
    if (phase === 'count') return !taken.includes(i) && nums[i] === 0
    return false
  }

  /** The words for the move the child is on (shown again after a miss). */
  const instruction = () => {
    if (phase === 'countA') return `Tap each ${name(1)} in the first group to count.`
    if (phase === 'countB') return 'Now count the other group.'
    if (phase === 'remove') {
      const left = n.b - taken.length
      return `Tap ${left} ${name(left)} to take them away.`
    }
    if (phase === 'count') return 'Tap each one that is left to count.'
    return adding ? 'How many altogether?' : 'How many are left?'
  }

  const onThing = (i: number) => {
    if (!isChildTurn(mode) || phase === 'answer' || phase === 'done' || phase === 'none') return
    if (!canTap(i)) {
      // A tap on the wrong thing is a miss: from now on the next move is pointed out.
      guide.miss()
      setSay({ text: instruction() })
      return
    }
    guide.clear()
    if (phase === 'countA') {
      const c = counted(0, n.a) + 1
      badge(i, c)
      if (c === n.a) {
        setLabels({ a: n.a })
        setPhase('countB')
        setSay({ text: `${n.a}! Now count the other group.`, tone: 'good' })
      }
    } else if (phase === 'countB') {
      const c = counted(n.a, total) + 1
      badge(i, c)
      if (c === n.b) {
        setLabels({ a: n.a, b: n.b })
        onEventRef.current?.({ type: 'step_done', step: 0, helped: false })
        setSay({ text: `${n.a} and ${n.b}. Let's put them together.`, tone: 'good' })
        later(() => {
          join()
          setPhase('answer')
          setSay({ text: 'How many altogether?' })
        }, 900)
      }
    } else if (phase === 'remove') {
      takeAway(i)
      const left = n.b - takenRef.current.length
      if (left === 0) {
        setLabels({ b: n.b })
        onEventRef.current?.({ type: 'step_done', step: 0, helped: false })
        if (answer === 0) {
          setPhase('answer')
          setSay({ text: 'How many are left?' })
        } else {
          setPhase('count')
          setSay({ text: 'Good. Now tap each one that is left to count.', tone: 'good' })
        }
      } else {
        setSay({ text: `${left} more to take away.` })
      }
    } else if (phase === 'count') {
      const c = nums.filter((x, k) => x > 0 && !taken.includes(k)).length + 1
      badge(i, c)
      if (c === answer) {
        setPhase('answer')
        setSay({ text: 'How many are left?' })
      }
    }
  }

  const sum = adding ? `${n.a} + ${n.b}` : `${n.a} − ${n.b}`
  const onPick = (v: number) => {
    if (v === answer) {
      onEventRef.current?.({ type: 'step_done', step: 1, helped: wrong.length >= 2 })
      setSay({ text: `Well done! ${sum} = ${answer}.`, tone: 'good' })
      finish(modeRef.current)
      return
    }
    guide.miss()
    onEventRef.current?.({ type: 'mistake', step: 1, tapped: v, mistake: v > answer ? 'too_many' : 'too_few' })
    const next = [...wrong, v]
    setWrong(next)
    if (next.length >= 2) {
      setSay({ text: `There are ${answer}. ${sum} = ${answer}.` })
      onEventRef.current?.({ type: 'step_done', step: 1, helped: true })
      finish(modeRef.current)
    } else {
      setSay({ text: 'Not quite. Count them again.', tone: 'bad' })
      clearBadges()
      later(() => countThese(adding ? range(0, total) : range(0, total).filter((k) => !taken.includes(k)), () => {}), 200)
    }
  }

  // ---- Render -------------------------------------------------------------
  const title = m.title(n)
  const rawSay: ToolSay = mode === 'show' ? { text: walk.say, tone: walk.current?.tone } : say
  // On my own: no instructions until a miss. Feedback (good or bad) always shows.
  const sayNow: ToolSay = mode === 'alone' && !guide.missed && !rawSay.tone ? { text: ALONE_LINE } : rawSay
  // The next thing to move or count, and (when moving) where it goes.
  const untaken = Array.from({ length: total }, (_, i) => i).filter((i) => !taken.includes(i))
  const guideItem =
    !isChildTurn(mode) || solved
      ? null
      : phase === 'remove'
        ? (untaken[untaken.length - 1] ?? null)
        : phase === 'countA'
          ? (untaken.find((i) => i < n.a && nums[i] === 0) ?? null)
          : phase === 'countB'
            ? (untaken.find((i) => i >= n.a && nums[i] === 0) ?? null)
            : phase === 'count'
              ? (untaken.find((i) => nums[i] === 0) ?? null)
              : null
  const slot = phase === 'remove' && taken.length < n.b ? B.pos[taken.length] : null
  usePulse(() => (guideItem === null ? null : buttonRefs.current[guideItem]), guide.on && guideItem !== null, `${phase}-${guideItem}`)
  const showZones = view === 'split' && mode !== 'idle'
  const live = total - taken.length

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
        {showZones && (
          <>
            <div
              aria-hidden
              className="absolute rounded-2xl bg-brand-purple-soft/70"
              style={{ left: zoneA.x, top: 8, width: zoneA.w, height: height - 16 }}
            />
            {(adding ? showSign : true) && (
              <div
                aria-hidden
                className={`absolute rounded-2xl ${adding ? 'bg-brand-sun-soft' : 'border-2 border-dashed border-slate-300 bg-white/60'}`}
                style={{ left: zoneB.x, top: 8, width: zoneB.w, height: height - 16 }}
              />
            )}
            {showSign && (
              <div
                aria-hidden
                className="absolute flex items-center justify-center font-brand text-5xl font-extrabold text-brand-purple"
                style={{ left: zoneW, top: 0, width: SIGN_W, height }}
              >
                {adding ? '+' : '−'}
              </div>
            )}
            {labels.a !== undefined && (
              <span
                className="absolute rounded-full bg-brand-purple px-3 py-0.5 font-brand text-lg font-extrabold text-white"
                style={{ left: zoneA.x + zoneA.w / 2, bottom: 12, transform: 'translateX(-50%)' }}
              >
                {labels.a}
              </span>
            )}
            {labels.b !== undefined && (
              <span
                className={`absolute rounded-full px-3 py-0.5 font-brand text-lg font-extrabold ${adding ? 'bg-brand-sun text-brand-ink' : 'bg-slate-500 text-white'}`}
                style={{ left: zoneB.x + zoneB.w / 2, bottom: 12, transform: 'translateX(-50%)' }}
              >
                {adding ? labels.b : `${labels.b} taken away`}
              </span>
            )}
            {!adding && labels.b === undefined && (
              <span
                className="absolute font-brand-body text-sm font-bold text-slate-400"
                style={{ left: zoneB.x + zoneB.w / 2, bottom: 14, transform: 'translateX(-50%)' }}
              >
                Taken away
              </span>
            )}
          </>
        )}
        {guide.on && slot && <GuideOutline x={slot.x + zoneW + SIGN_W} y={slot.y} w={size} h={size} />}
        <GuideHand ref={handRef} />
        {Array.from({ length: total }, (_, i) => {
          const second = adding && i >= n.a
          const isTaken = taken.includes(i)
          return (
            <div
              key={`${numKey}-${i}`}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              className="absolute left-0 top-0"
              style={{ width: size, height: size, minWidth: 44, minHeight: 44, opacity: 0 }}
            >
              <button
                type="button"
                ref={(el) => {
                  buttonRefs.current[i] = el
                }}
                aria-disabled={!canTap(i)}
                onClick={() => onThing(i)}
                aria-label={`${name(1)} ${i + 1}`}
                className={`block h-full w-full rounded-xl p-0.5 ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60 ${
                  isTaken ? 'opacity-45 grayscale ring-transparent' : second ? 'bg-brand-sun-soft ring-brand-sun' : adding ? 'bg-white ring-brand-purple/50' : 'ring-transparent'
                }`}
              >
                <ThingArt id={thingId} decorative className="block h-full w-full" />
              </button>
              <span className="pointer-events-none absolute inset-x-0 -top-5 flex justify-center">
                <span
                  ref={(el) => {
                    badgeRefs.current[i] = el
                  }}
                  className={`rounded-full px-1.5 py-0.5 text-xs font-extrabold ${second && view === 'split' ? 'bg-brand-sun text-brand-ink' : 'bg-brand-purple text-white'}`}
                  style={{ opacity: nums[i] > 0 && !isTaken ? 1 : 0 }}
                >
                  {nums[i] || ''}
                </span>
              </span>
            </div>
          )
        })}
      </div>
      {phase === 'answer' && <AnswerChoices answer={answer} wrong={wrong} onPick={onPick} />}
      <p className="sr-only" aria-live="polite">{`${live} on the tray`}</p>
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
