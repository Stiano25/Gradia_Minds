import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { ThingArt } from '../components/ThingArt'
import { gridLayout } from '../components/ThingCopies'
import { getMethod, type EngineNumbers } from '../methods'
import { getThing, thingName } from '../things/catalog'
import { land } from '../motion/motions'
import { AnswerChoices } from './AnswerChoices'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolMode, type ToolSay } from './events'
import { useStageWidth } from './useStageWidth'

/**
 * Block B — Tool: counting tray. Plays "count all" (add) and "take away" (subtract).
 * Show me = I do: things drop in, move away, then get counted.
 * Let me try = we do: the child taps to remove and to count, then picks the answer.
 */

type Phase = 'none' | 'remove' | 'count' | 'answer' | 'done'

type CountingTrayProps = {
  thingId: string
  /** count_all or take_away (default count_all). */
  methodId?: string
  numbers?: EngineNumbers
  onNumbersChange?: (n: EngineNumbers) => void
  onEvent?: (e: ToolEvent) => void
  modes?: ('show' | 'try')[]
  allowNew?: boolean
  autoStart?: boolean
}

export const CountingTray = ({
  thingId,
  methodId = 'count_all',
  numbers,
  onNumbersChange,
  onEvent,
  modes = ['show', 'try'],
  allowNew = true,
  autoStart = false,
}: CountingTrayProps) => {
  const m = getMethod(methodId)
  const adding = m.op === 'add'
  const [own, setOwn] = useState<EngineNumbers>(numbers ?? m.random())
  const n = numbers ?? own
  const setNumbers = (next: EngineNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const total = adding ? n.a + n.b : n.a
  const answer = m.answer(n)
  const numKey = `${m.id}|${n.a}|${n.b}`

  const [stageRef, width] = useStageWidth()
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const badgeRefs = useRef<(HTMLSpanElement | null)[]>([])
  const timers = useRef<number[]>([])
  const feel = getThing(thingId).feel
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const [mode, setMode] = useState<ToolMode>('idle')
  const [showStep, setShowStep] = useState(0)
  const [phase, setPhase] = useState<Phase>('none')
  const [gone, setGone] = useState<boolean[]>([])
  const [nums, setNums] = useState<number[]>([])
  const [wrong, setWrong] = useState<number[]>([])
  const [say, setSay] = useState<ToolSay>({ text: '' })
  const [solved, setSolved] = useState(false)

  const size = Math.max(30, Math.min(46, (width || 480) / 12))
  const L = width ? gridLayout(width, total, size) : null
  const posRef = useRef(L?.pos ?? [])
  posRef.current = L?.pos ?? []

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const hideAll = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    itemRefs.current.slice(0, total).forEach((el, i) => {
      const p = posRef.current[i]
      if (!el || !p) return
      gsap.killTweensOf(el)
      gsap.set(el, { x: p.x, y: p.y, opacity: 0, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
    })
  }, [total])

  const reset = useCallback(() => {
    hideAll()
    setMode('idle')
    setShowStep(0)
    setPhase('none')
    setGone(Array(total).fill(false))
    setNums(Array(total).fill(0))
    setWrong([])
    setSay({ text: '' })
    setSolved(false)
  }, [hideAll, total])

  // Put things where the layout says; hidden ones stay hidden.
  useLayoutEffect(() => {
    if (!L) return
    itemRefs.current.slice(0, total).forEach((el, i) => el && gsap.set(el, { x: L.pos[i].x, y: L.pos[i].y, transformOrigin: '50% 100%' }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, total])

  useEffect(() => {
    reset()
    return () => timers.current.forEach((t) => window.clearTimeout(t))
  }, [reset, numKey])

  const appear = (from: number, to: number) => {
    for (let k = from; k < to; k++) {
      const el = itemRefs.current[k]
      const p = posRef.current[k]
      if (!el || !p) continue
      gsap.killTweensOf(el)
      const tl = gsap.timeline({ delay: (k - from) * 0.08 })
      tl.fromTo(el, { y: p.y - 150, opacity: 0 }, { y: p.y, opacity: 1, duration: 0.42 + feel.mass * 0.06, ease: 'power2.in' })
      land(tl, el, feel)
    }
  }

  const vanish = (idx: number, delay = 0) => {
    const el = itemRefs.current[idx]
    const p = posRef.current[idx]
    if (!el || !p) return
    gsap.to(el, { x: p.x + 110, y: p.y - 50, rotation: 22, opacity: 0, duration: 0.55, delay, ease: 'power2.in' })
    setGone((g) => g.map((v, i) => (i === idx ? true : v)))
  }

  const badge = (idx: number, num: number) => {
    setNums((v) => v.map((x, i) => (i === idx ? num : x)))
    const el = itemRefs.current[idx]
    const p = posRef.current[idx]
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

  const finish = (m2: ToolMode) => {
    setSolved(true)
    setPhase('done')
    onEventRef.current?.({ type: 'finished', mode: m2 })
  }

  /** Count the things still on the tray, one by one, then call done. */
  const countAll = (done: () => void) => {
    let c = 0
    // Take away removes the last b things, so the first (a − b) are what is left.
    const live = Array.from({ length: adding ? total : n.a - n.b }, (_, i) => i)
    live.forEach((idx) => {
      later(() => badge(idx, ++c), 250 + c * 330)
    })
    later(done, 450 + live.length * 330)
  }

  const onShowMe = () => {
    if (mode === 'show' && showStep >= 1 && showStep <= 3 && timers.current.length > 0) return
    if (mode !== 'show' || showStep > 3) {
      reset()
      setMode('show')
      setShowStep(1)
      setSay({ text: adding ? `Let's add ${n.a} and ${n.b}.` : `Let's take ${n.b} away from ${n.a}.` })
      return
    }
    if (showStep === 1) {
      appear(0, n.a)
      setSay({ text: `${n.a} ${thingName(thingId, n.a)}.` })
    } else if (showStep === 2) {
      if (adding) {
        appear(n.a, total)
        setSay({ text: `${n.b} more ${thingName(thingId, n.b)}.` })
      } else {
        for (let k = 0; k < n.b; k++) vanish(n.a - 1 - k, k * 0.18)
        setSay({ text: `Take away ${n.b}.` })
      }
    } else {
      setSay({ text: 'Now count them.' })
      countAll(() => {
        setSay({ text: adding ? `${n.a} + ${n.b} = ${answer}.` : `${n.a} − ${n.b} = ${answer}.`, tone: 'good' })
        finish('show')
      })
    }
    setShowStep((s) => s + 1)
  }

  const onTry = () => {
    reset()
    setMode('try')
    appear(0, adding ? total : n.a)
    if (adding) {
      setPhase('count')
      setSay({ text: `Tap each ${thingName(thingId, 1)} to count.` })
    } else {
      setPhase('remove')
      setSay({ text: `Tap ${n.b} to take them away.` })
    }
  }

  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') onTry()
    else if (modes.length === 1 && modes[0] === 'show') onShowMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, numKey])

  const onNew = () => {
    let next = m.random()
    for (let k = 0; k < 20 && next.a === n.a && next.b === n.b; k++) next = m.random()
    setNumbers(next)
  }

  const onThing = (i: number) => {
    if (mode !== 'try' || gone[i]) return
    if (phase === 'remove') {
      const removed = gone.filter(Boolean).length
      vanish(i)
      if (removed + 1 === n.b) {
        onEventRef.current?.({ type: 'step_done', step: 0, helped: false })
        if (answer === 0) {
          setPhase('answer')
          setSay({ text: 'How many are left?' })
        } else {
          setPhase('count')
          setSay({ text: 'Good. Now tap each one left to count.', tone: 'good' })
        }
      } else {
        setSay({ text: `${n.b - removed - 1} more to take away.` })
      }
    } else if (phase === 'count' && nums[i] === 0) {
      const c = nums.filter((x) => x > 0).length + 1
      badge(i, c)
      if (c === answer) {
        setPhase('answer')
        setSay({ text: 'How many are there?' })
      }
    }
  }

  const onPick = (v: number) => {
    if (v === answer) {
      onEventRef.current?.({ type: 'step_done', step: adding ? 0 : 1, helped: wrong.length >= 2 })
      setSay({ text: adding ? `Well done! ${n.a} + ${n.b} = ${answer}.` : `Well done! ${n.a} − ${n.b} = ${answer}.`, tone: 'good' })
      finish('try')
      return
    }
    onEventRef.current?.({ type: 'mistake', step: adding ? 0 : 1, tapped: v, mistake: v > answer ? 'too_many' : 'too_few' })
    const next = [...wrong, v]
    setWrong(next)
    if (next.length >= 2) {
      setSay({ text: `There are ${answer}. ${adding ? `${n.a} + ${n.b}` : `${n.a} − ${n.b}`} = ${answer}.` })
      onEventRef.current?.({ type: 'step_done', step: adding ? 0 : 1, helped: true })
      finish('try')
    } else {
      setSay({ text: 'Not quite. Count again.', tone: 'bad' })
      setNums(Array(total).fill(0))
      setPhase('count')
    }
  }

  const title = m.title(n)
  const showLabel = mode === 'show' && showStep >= 1 && showStep <= 3 ? 'Next' : 'Show me'
  const live = gone.filter((g) => !g).length

  return (
    <div className="space-y-3">
      <div className="font-brand text-3xl sm:text-4xl font-bold text-brand-ink" aria-live="polite">
        {title.before}
        <span className="text-brand-purple">{solved ? answer : '?'}</span>
        {title.after}
      </div>
      <p
        className={`min-h-6 font-brand-body font-bold ${say.tone === 'good' ? 'text-emerald-600' : say.tone === 'bad' ? 'text-red-600' : 'text-brand-ink'}`}
        aria-live="polite"
      >
        {say.text}
      </p>
      <div
        ref={stageRef}
        className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100"
        style={{ height: L?.h ?? 200 }}
      >
        {Array.from({ length: total }, (_, i) => (
          <div
            key={`${numKey}-${i}`}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            className="absolute left-0 top-0"
            style={{ width: size, height: size, opacity: 0 }}
          >
            <button
              type="button"
              disabled={mode !== 'try' || gone[i] || !(phase === 'remove' || (phase === 'count' && nums[i] === 0))}
              onClick={() => onThing(i)}
              aria-label={`${thingName(thingId, 1)} ${i + 1}`}
              className={`block h-full w-full rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60 ${
                adding && i >= n.a ? 'bg-brand-sun-soft' : ''
              }`}
            >
              <ThingArt id={thingId} decorative className="block h-full w-full" />
            </button>
            <span className="pointer-events-none absolute inset-x-0 -top-5 flex justify-center">
              <span
                ref={(el) => {
                  badgeRefs.current[i] = el
                }}
                className="rounded-full bg-brand-sun px-1.5 py-0.5 text-xs font-extrabold text-brand-ink"
                style={{ opacity: nums[i] > 0 && !gone[i] ? 1 : 0 }}
              >
                {nums[i] || ''}
              </span>
            </span>
          </div>
        ))}
      </div>
      {phase === 'answer' && <AnswerChoices answer={answer} wrong={wrong} onPick={onPick} />}
      <p className="sr-only" aria-live="polite">{`${live} on the tray`}</p>
      <div className="flex flex-wrap gap-2">
        {modes.includes('show') && (
          <button type="button" onClick={onShowMe} className={toolButtonMain}>
            {showLabel}
          </button>
        )}
        {modes.includes('try') && (
          <button type="button" onClick={onTry} className={toolButtonSide}>
            {mode === 'try' ? 'Start again' : 'Let me try'}
          </button>
        )}
        {allowNew && (
          <button type="button" onClick={onNew} className={toolButtonQuiet}>
            New numbers
          </button>
        )}
      </div>
    </div>
  )
}
