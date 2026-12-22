import { useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { Fx } from './mathFraction'
import type { IDoScreen } from '@/pages/learner/player/types'
import type { NoteSpec } from './Notes'
import { Tile, flyIn, replay, wait } from './TileParts'

const rm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export interface StageApi {
  say: (t: string) => void
  toast: (t: string) => void
  addNote: (n: Omit<NoteSpec, 'key'>) => void
  stageRoot: () => HTMLElement | null
  done: () => void
}

/** Build: tap the big source tile and copies fly into the tray. Check mode has no slots and a Done button. */
export function Build({ cfg, idxPid, api, dockEl }: { cfg: NonNullable<IDoScreen['build']>; idxPid: string | null; api: StageApi; dockEl?: HTMLElement | null }) {
  const [n, setN] = useState(0)
  const [badges, setBadges] = useState(0)
  const [hint, setHint] = useState('')
  const [finished, setFinished] = useState(false)
  const srcRef = useRef<HTMLDivElement | null>(null)
  const trayRef = useRef<HTMLDivElement>(null)
  const prevN = useRef(0)
  const from = useRef<DOMRect | null>(null)
  const max = cfg.slots ? cfg.count : cfg.count + 3
  const color = cfg.color ?? 'green'

  useLayoutEffect(() => {
    if (n > prevN.current && from.current) {
      const el = trayRef.current?.querySelector<HTMLElement>(`[data-k="${n - 1}"]`)
      if (el) flyIn(el, from.current)
    }
    prevN.current = n
  }, [n])

  const add = () => {
    if (finished && !cfg.slots) return
    if (n >= max) {
      replay(trayRef.current, 'tl-shake')
      api.toast(cfg.full ?? `Full! That is all ${cfg.count}.`)
      return
    }
    from.current = srcRef.current?.getBoundingClientRect() ?? null
    const next = n + 1
    setN(next)
    if (cfg.slots && next === cfg.count) {
      setFinished(true)
      window.setTimeout(() => {
        if (idxPid) replay(api.stageRoot()?.querySelector(`[data-pid="${idxPid}"]`), 'tl-pulse')
        if (cfg.note) api.addNote(cfg.note)
        api.say(cfg.done)
        api.done()
      }, rm() ? 0 : 450)
    }
  }

  const check = async () => {
    if (n === cfg.count) {
      setFinished(true)
      for (let k = 0; k < n; k++) {
        await wait(150)
        setBadges(k + 1)
      }
      await wait(700)
      setHint('')
      api.say(cfg.done)
      api.done()
    } else {
      replay(trayRef.current, 'tl-shake')
      setHint(n < cfg.count ? `You have ${n}. What does the small ${cfg.count} say?` : `You have ${n}. The small number is ${cfg.count}.`)
      setN(0)
      prevN.current = 0
    }
  }

  return (
    <>
      <div ref={trayRef} className="tl-tray">
        {cfg.slots
          ? Array.from({ length: cfg.count }, (_, i) =>
              i < n ? <Tile key={`t${i}`} v={cfg.base} color={color} pid="tiles" data={{ k: i }} /> : <div key={`s${i}`} className="tl-slot" />
            )
          : Array.from({ length: n }, (_, i) => (
              <Tile key={i} v={cfg.base} color={color} pid="tiles" data={{ k: i }} badge={badges > i ? i + 1 : undefined} />
            ))}
      </div>
      {(() => {
        const row = (
          <div className={dockEl ? 'tl-row tl-sheet-src' : 'tl-row'}>
            <Tile v={cfg.base} color={color} src onClick={add} label={`Add a ${cfg.base} tile`} tileRef={(el) => { srcRef.current = el }} />
            {!cfg.slots && (
              <button type="button" className="tl-chip" disabled={finished} onClick={check}>
                Done
              </button>
            )}
          </div>
        )
        // The count sits under the instruction. Beside the base it read as a power.
        const all = (
          <>
            {cfg.counter && <p className="tl-tilecount">{n} of {cfg.count}</p>}
            {row}
          </>
        )
        return dockEl ? createPortal(all, dockEl) : all
      })()}
      <div className="tl-note" aria-live="polite">{hint}</div>
    </>
  )
}

/** Join: lock in a guess, then really drag the second group onto the first. A tap only shakes and hints. */
export function Join({ cfg, api, onBounced }: { cfg: NonNullable<IDoScreen['join']>; api: StageApi; onBounced: () => void }) {
  const [A, B] = cfg.groups
  const same = A.base === B.base
  const total = A.n + B.n
  const [guess, setGuess] = useState<number | null>(null)
  const [enabled, setEnabled] = useState(!cfg.predict?.length)
  const [joined, setJoined] = useState(false)
  const [busy, setBusy] = useState(false)
  const [badges, setBadges] = useState(0)
  const [chipsGone, setChipsGone] = useState(false)
  const [ghosts, setGhosts] = useState(0)
  const aRef = useRef<HTMLDivElement>(null)
  const bRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement | null>(null)
  const drag = useRef({ on: false, sx: 0, sy: 0, moved: false })
  const guessRef = useRef<number | null>(null)

  const lock = (v: number) => {
    if (guess !== null) return
    guessRef.current = v
    setGuess(v)
    setEnabled(true)
    api.say(cfg.locked ?? 'Locked in. Now drag the small group onto the big one.')
  }

  const overlaps = () => {
    const a = aRef.current?.getBoundingClientRect(), b = bRef.current?.getBoundingClientRect()
    if (!a || !b) return false
    const m = 8
    return b.left < a.right + m && b.right > a.left - m && b.top < a.bottom + m && b.bottom > a.top - m
  }

  const drop = async () => {
    if (busy) return
    setBusy(true)
    const bEl = bRef.current
    if (!bEl) return
    if (same) {
      bEl.style.transform = ''
      const first = [...bEl.querySelectorAll<HTMLElement>('.tl-tile')].map((t) => t.getBoundingClientRect())
      flushSync(() => setJoined(true))
      const moved = [...(aRef.current?.querySelectorAll<HTMLElement>('[data-from-b]') ?? [])]
      if (!rm()) {
        await Promise.all(
          moved.map((el, k) => {
            const l = el.getBoundingClientRect()
            return el.animate(
              [{ transform: `translate(${first[k].left - l.left}px,${first[k].top - l.top}px)` }, { transform: 'none' }],
              { duration: 520, delay: k * 60, easing: 'cubic-bezier(.2,1.3,.4,1)' }
            ).finished
          })
        )
      }
      for (let k = 0; k < total; k++) {
        await wait(220)
        setBadges(k + 1)
      }
      await wait(300)
      setChipsGone(true)
      const g = guessRef.current
      if (g === null || g === total) {
        if (cfg.right) api.say(cfg.right)
        if (cfg.note) api.addNote({ ...cfg.note, targets: ['tiles'] })
      } else {
        api.say((cfg.wrong ?? 'You guessed {g}. Count again: only {total}.').replace('{g}', String(g)).replace('{total}', String(total)))
        if (g > total) {
          setGhosts(Math.min(3, g - total))
          window.setTimeout(() => {
            ghostRef.current?.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.4)' }], { duration: 400, fill: 'forwards' })
            window.setTimeout(() => setGhosts(0), 420)
          }, rm() ? 0 : 900)
        }
      }
      api.done()
    } else {
      const cur = bEl.style.transform || 'translate(0px,-80px)'
      if (!rm()) {
        await bEl.animate(
          [
            { transform: cur },
            { transform: 'translate(0,-40px) rotate(-6deg)', offset: 0.25 },
            { transform: 'translate(0,26px) rotate(5deg)', offset: 0.6 },
            { transform: 'translate(0,-6px)', offset: 0.8 },
            { transform: 'none' },
          ],
          { duration: 700, easing: 'ease-out' }
        ).finished
      }
      bEl.style.transform = ''
      bEl.classList.remove('dragging')
      replay(aRef.current, 'tl-shake')
      if (cfg.bounce) api.say(cfg.bounce)
      if (cfg.note) api.addNote({ ...cfg.note, targets: ['tile-last'] })
      onBounced()
      api.done()
    }
  }

  const end = () => {
    const d = drag.current
    const el = bRef.current
    if (!d.on || !el) return
    d.on = false
    // Measure while still dragging: the resting nudge animation would otherwise move the group back.
    const over = d.moved && overlaps()
    el.classList.remove('dragging')
    if (!d.moved) {
      el.style.transform = ''
      replay(el, 'tl-shake')
      api.toast('Hold it and drag it up.')
      return
    }
    if (!over) {
      const t = el.style.transform
      el.style.transform = ''
      if (!rm() && t) el.animate([{ transform: t }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.2,1.6,.4,1)' })
      return
    }
    void drop()
  }

  const dragProps = enabled && !busy && !joined
    ? {
        tabIndex: 0,
        role: 'button' as const,
        'aria-label': 'Drag this group onto the other group. Press Enter to join them.',
        // No focus on press: focusing a half-hidden group would scroll the page under the finger mid-drag.
        onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => e.preventDefault(),
        onPointerDown: (e: RPointerEvent<HTMLDivElement>) => {
          const d = drag.current
          d.on = true; d.moved = false; d.sx = e.clientX; d.sy = e.clientY
          e.currentTarget.setPointerCapture(e.pointerId)
          e.currentTarget.classList.add('dragging')
        },
        onPointerMove: (e: RPointerEvent<HTMLDivElement>) => {
          const d = drag.current
          if (!d.on) return
          const dx = e.clientX - d.sx, dy = e.clientY - d.sy
          if (Math.hypot(dx, dy) > 6) d.moved = true
          e.currentTarget.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 30}deg)`
        },
        onPointerUp: end,
        onPointerCancel: end,
        onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            void drop()
          }
        },
      }
    : {}

  return (
    <>
      <div className="tl-groups">
        <div ref={aRef} className="tl-grp">
          {Array.from({ length: A.n }, (_, i) => (
            <Tile key={`a${i}`} v={A.base} color={A.color ?? 'green'} pid="tiles" badge={joined && badges > i ? i + 1 : undefined} />
          ))}
          {joined &&
            Array.from({ length: B.n }, (_, i) => (
              <Tile key={`b${i}`} v={B.base} color={B.color ?? 'green'} pid="tiles" data={{ 'from-b': 1 }} badge={badges > A.n + i ? A.n + i + 1 : undefined} />
            ))}
          {ghosts > 0 &&
            Array.from({ length: ghosts }, (_, i) => (
              <Tile key={`g${i}`} v="?" ghost tileRef={(el) => { if (i === 0) ghostRef.current = el }} />
            ))}
        </div>
        {!joined && (
          <div ref={bRef} className={`tl-grp ${enabled && !busy ? 'drag' : ''}`} {...dragProps}>
            {Array.from({ length: B.n }, (_, i) => (
              <Tile key={i} v={B.base} color={B.color ?? 'green'} pid={i === B.n - 1 ? 'tile-last' : undefined} />
            ))}
          </div>
        )}
      </div>
      {cfg.predict && !chipsGone && (
        <div className="tl-chips" role="group" aria-label="Your guess">
          {cfg.predict.map((v) => (
            <button
              key={v}
              type="button"
              className={`tl-chip ${guess === v ? 'picked' : guess !== null ? 'fadeout' : ''}`}
              onClick={() => lock(v)}
            >
              <Fx text={pp(String(v))} />
            </button>
          ))}
        </div>
      )}
    </>
  )
}
