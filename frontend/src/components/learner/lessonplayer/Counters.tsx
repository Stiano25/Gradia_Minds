import { useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { Fx } from './mathFraction'
import type { CounterSign, IDoScreen } from '@/pages/learner/player/types'
import type { StageApi } from './BuildJoin'
import { flyIn, replay, wait } from './TileParts'

/** How far a finger has to travel sideways before a group turns over. */
const SWIPE_PX = 36

const signed = (n: number) => (n < 0 ? `−${-n}` : `${n}`)
const word = (s: CounterSign) => (s === 'neg' ? 'minus' : 'plus')
const other = (s: CounterSign): CounterSign => (s === 'neg' ? 'pos' : 'neg')

function Dots({ size, sign }: { size: number; sign: CounterSign }) {
  return (
    <>
      {Array.from({ length: size }, (_, i) => (
        <span key={i} className={`tl-counter ${sign}`} aria-hidden="true">
          {sign === 'neg' ? '−1' : '+1'}
        </span>
      ))}
    </>
  )
}

/**
 * Plus and minus counters.
 * build: tap the group button and groups fly into empty boxes.
 * check: the learner picks plus or minus groups, then presses Done.
 * flip: swipe each group over (Enter or Space from the keyboard). With `make`, the learner lays the groups first.
 */
export function Counters({ cfg, api, dockEl }: { cfg: NonNullable<IDoScreen['counters']>; api: StageApi; dockEl?: HTMLElement | null }) {
  const wrapSrc = (node: ReactNode) => (dockEl ? createPortal(node, dockEl) : node)
  const { mode, groups, size, sign } = cfg
  const flipMode = mode === 'flip'
  const mustMake = !flipMode || !!cfg.make
  const total = groups * size * (sign === 'neg' ? -1 : 1) * (flipMode ? -1 : 1)

  const [guess, setGuess] = useState<string | null>(null)
  const [placed, setPlaced] = useState<CounterSign[]>(() => (mustMake ? [] : Array<CounterSign>(groups).fill(sign)))
  const [flipped, setFlipped] = useState<boolean[]>(() => Array(groups).fill(false))
  const [counted, setCounted] = useState(0)
  const [hint, setHint] = useState('')
  const [finished, setFinished] = useState(false)
  const trayRef = useRef<HTMLDivElement>(null)
  const from = useRef<DOMRect | null>(null)
  const prevN = useRef(placed.length)
  const drag = useRef({ i: -1, sx: 0 })

  const locked = !cfg.predict?.length || guess !== null
  const made = placed.length === groups
  const canFlip = flipMode && locked && made && !finished

  useLayoutEffect(() => {
    if (placed.length > prevN.current && from.current) {
      const el = trayRef.current?.querySelector<HTMLElement>(`[data-g="${placed.length - 1}"]`)
      if (el) flyIn(el, from.current)
    }
    prevN.current = placed.length
  }, [placed])

  /** Count the groups one by one, then compare with the guess. */
  const finish = async (signs: CounterSign[]) => {
    setFinished(true)
    setHint('')
    await wait(500)
    for (let k = 1; k <= signs.length; k++) {
      await wait(350)
      setCounted(k)
    }
    await wait(400)
    if (guess === null || guess === signed(total)) api.say(cfg.done)
    else api.say((cfg.wrong ?? 'You guessed {g}. Count them: {total}.').replace('{g}', guess).replace('{total}', signed(total)))
    if (cfg.note) api.addNote({ ...cfg.note, targets: ['tiles'] })
    api.done()
  }

  const lock = (v: string) => {
    if (guess !== null) return
    setGuess(v)
    if (cfg.locked) api.say(cfg.locked)
  }

  const add = (s: CounterSign, el: HTMLElement) => {
    if (finished) return
    if (!locked) {
      api.toast('Guess first.')
      return
    }
    const max = mode === 'check' ? groups + 2 : groups
    if (placed.length >= max) {
      replay(trayRef.current, 'tl-shake')
      // Check mode has spare room past the target, so a full tray is not the target number.
      api.toast(cfg.full ?? (mode === 'check' ? 'Full! Press Done.' : `Full! That is all ${groups}.`))
      return
    }
    from.current = el.getBoundingClientRect()
    const next = [...placed, s]
    setPlaced(next)
    setHint('')
    if (next.length === groups) {
      if (mode === 'build') void finish(next)
      else if (flipMode && cfg.flip) api.say(cfg.flip)
    }
  }

  const check = () => {
    const rightSign = placed.every((s) => s === sign)
    if (placed.length === groups && rightSign) {
      void finish(placed)
      return
    }
    replay(trayRef.current, 'tl-shake')
    // A "group" of one is just a counter.
    const unit = size === 1 ? 'counter' : 'group'
    setHint(
      !rightSign
        ? `Each ${unit} is ${signed(sign === 'neg' ? -size : size)}. Use ${word(sign)} counters.`
        : `You have ${placed.length} ${placed.length === 1 ? unit : `${unit}s`}. You need ${groups}.`
    )
    setPlaced([])
  }

  const flip = (i: number) => {
    if (!canFlip || flipped[i]) return
    const next = flipped.map((f, k) => f || k === i)
    setFlipped(next)
    if (next.every(Boolean)) void finish(placed.map(other))
  }

  const flipProps = (i: number) =>
    canFlip && !flipped[i]
      ? {
          role: 'button' as const,
          tabIndex: 0,
          'aria-label': `Group ${i + 1}: swipe sideways to flip it, or press Enter.`,
          onPointerDown: (e: RPointerEvent<HTMLDivElement>) => {
            drag.current = { i, sx: e.clientX }
            e.currentTarget.setPointerCapture(e.pointerId)
          },
          onPointerMove: (e: RPointerEvent<HTMLDivElement>) => {
            if (drag.current.i !== i) return
            const dx = e.clientX - drag.current.sx
            e.currentTarget.style.transform = `perspective(500px) rotateY(${Math.max(-70, Math.min(70, dx))}deg)`
          },
          onPointerUp: (e: RPointerEvent<HTMLDivElement>) => {
            if (drag.current.i !== i) return
            const dx = e.clientX - drag.current.sx
            drag.current.i = -1
            e.currentTarget.style.transform = ''
            if (Math.abs(dx) >= SWIPE_PX) flip(i)
            else {
              replay(e.currentTarget, 'tl-shake')
              api.toast('Swipe it sideways to flip.')
            }
          },
          onPointerCancel: (e: RPointerEvent<HTMLDivElement>) => {
            drag.current.i = -1
            e.currentTarget.style.transform = ''
          },
          onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              flip(i)
            }
          },
        }
      : { onClick: () => { if (!locked) api.toast('Guess first.') } }

  const slots = mode === 'check' ? placed.length : groups
  const sources: CounterSign[] = mode === 'check' ? ['pos', 'neg'] : [sign]
  let running = 0

  return (
    <>
      {cfg.predict && !finished && (
        <div className="tl-chips" role="group" aria-label="Your guess">
          {cfg.predict.map((v) => (
            <button key={v} type="button" className={`tl-chip ${guess === v ? 'picked' : guess !== null ? 'fadeout' : ''}`} onClick={() => lock(v)}>
              <Fx text={pp(v)} />
            </button>
          ))}
        </div>
      )}

      <div ref={trayRef} className="tl-tray tl-ctray" data-pid="tiles" aria-live="polite">
        {Array.from({ length: slots }, (_, i) => {
          if (i >= placed.length) return <div key={`s${i}`} className="tl-cslot" style={{ width: `${Math.min(size, 3) * 34 + 14}px` }} />
          const now = flipped[i] ? other(placed[i]) : placed[i]
          running += size * (now === 'neg' ? -1 : 1)
          return (
            <div key={`g${i}`} data-g={i} className="tl-cwrap">
              <div
                className={`tl-cg ${canFlip && !flipped[i] ? 'can' : ''} ${flipped[i] ? 'flipped' : ''}`}
                {...flipProps(i)}
              >
                <Dots size={size} sign={now} />
                <span className="tl-sr">{`a group of ${size} ${word(now)}`}</span>
              </div>
              <span className="tl-ctotal">{counted > i ? signed(running) : ''}</span>
            </div>
          )
        })}
        {mode === 'check' && placed.length === 0 && <span className="tl-cempty">your groups go here</span>}
      </div>

      {mustMake && !finished && !(flipMode && made) && wrapSrc(
        <div className={dockEl ? 'tl-row tl-sheet-src' : 'tl-row'}>
          {sources.map((s) => (
            <button
              key={s}
              type="button"
              className="tl-csrc"
              aria-label={size === 1 ? `Add a ${word(s)} counter` : `Add a group of ${size} ${word(s)} counters`}
              onClick={(e) => add(s, e.currentTarget)}
            >
              <Dots size={size} sign={s} />
            </button>
          ))}
          {mode === 'check' && (
            <button type="button" className="tl-chip" disabled={!placed.length} onClick={check}>
              Done
            </button>
          )}
        </div>
      )}
      <div className="tl-note" aria-live="polite">{hint}</div>
    </>
  )
}
