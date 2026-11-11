import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { ThingArt } from '../components/ThingArt'
import { getMethod, type EngineNumbers } from '../methods'
import { getThing, thingName } from '../things/catalog'
import { land } from '../motion/motions'
import { AnswerChoices } from './AnswerChoices'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolMode, type ToolSay } from './events'
import { useStageWidth } from './useStageWidth'

/**
 * Block B — Tool: ten frame. Plays "make a ten" (e.g. 8 + 5): fill the first frame
 * with the bigger group, move some of the other group in to make ten, count the rest.
 * Show me = I do. Let me try = we do: the child taps things to fill the frame, then picks the answer.
 */

type Loc = { frame: 0 | 1; cell: number }
type Phase = 'none' | 'fill' | 'answer' | 'done'

type TenFrameProps = {
  thingId: string
  methodId?: string
  numbers?: EngineNumbers
  onNumbersChange?: (n: EngineNumbers) => void
  onEvent?: (e: ToolEvent) => void
  modes?: ('show' | 'try')[]
  allowNew?: boolean
  autoStart?: boolean
}

export const TenFrame = ({
  thingId,
  methodId = 'make_ten',
  numbers,
  onNumbersChange,
  onEvent,
  modes = ['show', 'try'],
  allowNew = true,
  autoStart = false,
}: TenFrameProps) => {
  const m = getMethod(methodId)
  const [own, setOwn] = useState<EngineNumbers>(numbers ?? m.random())
  const n = numbers ?? own
  const setNumbers = (next: EngineNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const total = n.a + n.b
  const need = 10 - n.a
  const rest = total - 10
  const answer = m.answer(n)
  const numKey = `${m.id}|${n.a}|${n.b}`

  const [stageRef, width] = useStageWidth()
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const locs = useRef<Loc[]>([])
  const moved = useRef(0)
  const feel = getThing(thingId).feel
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const [mode, setMode] = useState<ToolMode>('idle')
  const [showStep, setShowStep] = useState(0)
  const [phase, setPhase] = useState<Phase>('none')
  const [started, setStarted] = useState(false)
  const [filled, setFilled] = useState(0)
  const [hint, setHint] = useState(false)
  const [wrong, setWrong] = useState<number[]>([])
  const [say, setSay] = useState<ToolSay>({ text: '' })
  const [solved, setSolved] = useState(false)

  const s = Math.max(26, Math.min(52, ((width || 480) - 40) / 11.5))
  const gap = s * 0.8
  const fx = [((width || 480) - (10 * s + gap)) / 2, ((width || 480) - (10 * s + gap)) / 2 + 5 * s + gap]
  const Y0 = 34
  const posOf = (l: Loc) => ({ x: fx[l.frame] + (l.cell % 5) * s, y: Y0 + Math.floor(l.cell / 5) * s })
  const posRef = useRef(posOf)
  posRef.current = posOf

  const initLocs = () => {
    locs.current = Array.from({ length: total }, (_, i) => (i < n.a ? { frame: 0, cell: i } : { frame: 1, cell: i - n.a }))
    moved.current = 0
  }

  const reset = useCallback(() => {
    initLocs()
    itemRefs.current.slice(0, total).forEach((el, i) => {
      if (!el) return
      const p = posRef.current(locs.current[i])
      gsap.killTweensOf(el)
      gsap.set(el, { x: p.x, y: p.y, opacity: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
    })
    setMode('idle')
    setShowStep(0)
    setPhase('none')
    setStarted(false)
    setFilled(0)
    setHint(false)
    setWrong([])
    setSay({ text: '' })
    setSolved(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, n.a])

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
  }, [reset, numKey])

  const appear = () => {
    setStarted(true)
    setFilled(n.a)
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
    locs.current[i] = { frame: 0, cell: n.a + moved.current }
    moved.current += 1
    setFilled(n.a + moved.current)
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

  const finish = (m2: ToolMode) => {
    setSolved(true)
    setPhase('done')
    onEventRef.current?.({ type: 'finished', mode: m2 })
  }

  const onShowMe = () => {
    if (mode !== 'show' || showStep > 4) {
      reset()
      setMode('show')
      setShowStep(1)
      setSay({ text: `${n.a} + ${n.b}. Let's make a ten first.` })
      return
    }
    if (showStep === 1) {
      appear()
      setSay({ text: `${n.a} ${thingName(thingId, n.a)} here, ${n.b} here.` })
    } else if (showStep === 2) {
      setHint(true)
      setSay({ text: `The first frame needs ${need} more to make ten.` })
    } else if (showStep === 3) {
      setHint(false)
      for (let k = 0; k < need; k++) moveIn(n.a + k, k * 0.25, k === need - 1)
      setSay({ text: `Move ${need} over. Now we have a full ten.` })
    } else {
      setSay({ text: `10 and ${rest} more is ${answer}.`, tone: 'good' })
      finish('show')
    }
    setShowStep((x) => x + 1)
  }

  const onTry = () => {
    reset()
    setMode('try')
    appear()
    setPhase('fill')
    setHint(true)
    setSay({ text: 'Tap things to move them in. Fill the first frame to make ten.' })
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
    if (mode !== 'try' || phase !== 'fill' || locs.current[i]?.frame !== 1) return
    moveIn(i)
    if (moved.current === need) {
      setHint(false)
      onEventRef.current?.({ type: 'step_done', step: 0, helped: false })
      setPhase('answer')
      setSay({ text: `A full ten! ${rest} more. How many altogether?`, tone: 'good' })
    } else {
      setSay({ text: `${need - moved.current} more to make ten.` })
    }
  }

  const onPick = (v: number) => {
    if (v === answer) {
      onEventRef.current?.({ type: 'step_done', step: 1, helped: wrong.length >= 2 })
      setSay({ text: `Well done! ${n.a} + ${n.b} = ${answer}.`, tone: 'good' })
      finish('try')
      return
    }
    onEventRef.current?.({ type: 'mistake', step: 1, tapped: v, mistake: v > answer ? 'too_many' : 'too_few' })
    const next = [...wrong, v]
    setWrong(next)
    if (next.length >= 2) {
      setSay({ text: `10 and ${rest} more is ${answer}.` })
      onEventRef.current?.({ type: 'step_done', step: 1, helped: true })
      finish('try')
    } else {
      setSay({ text: `Not quite. A full ten and ${rest} more.`, tone: 'bad' })
    }
  }

  const title = m.title(n)
  const showLabel = mode === 'show' && showStep >= 1 && showStep <= 4 ? 'Next' : 'Show me'
  const height = Y0 + 2 * s + 44
  const cells = ([0, 1] as const).flatMap((f) =>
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
        className={`min-h-6 font-brand-body font-bold ${say.tone === 'good' ? 'text-emerald-600' : say.tone === 'bad' ? 'text-red-600' : 'text-brand-ink'}`}
        aria-live="polite"
      >
        {say.text}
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
              hint && f === 0 && c >= filled && c < 10 ? 'border-brand-sun bg-brand-sun-soft' : 'border-brand-purple/40 bg-white'
            }`}
            style={{ left: x + 1, top: y + 1, width: s - 2, height: s - 2 }}
          />
        ))}
        {started && (
          <>
            <span className="absolute text-sm font-bold text-brand-ink" style={{ left: fx[0], top: Y0 + 2 * s + 8 }}>
              {filled >= 10 ? 'A full ten' : hint ? `${10 - filled} more to make ten` : `${filled} in the frame`}
            </span>
            <span className="absolute text-sm font-bold text-brand-ink" style={{ left: fx[1], top: Y0 + 2 * s + 8 }}>
              Second frame
            </span>
          </>
        )}
        {Array.from({ length: total }, (_, i) => (
          <div
            key={`${numKey}-${i}`}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            className="absolute left-0 top-0"
            style={{ width: s, height: s, opacity: 0 }}
          >
            <button
              type="button"
              disabled={mode !== 'try' || phase !== 'fill' || i < n.a || locs.current[i]?.frame !== 1}
              onClick={() => onThing(i)}
              aria-label={`${thingName(thingId, 1)} ${i + 1}`}
              className="block h-full w-full rounded-md p-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
            >
              <ThingArt id={thingId} decorative className="block h-full w-full" />
            </button>
          </div>
        ))}
      </div>
      {phase === 'answer' && <AnswerChoices answer={answer} wrong={wrong} onPick={onPick} />}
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
