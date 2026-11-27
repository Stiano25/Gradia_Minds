import { useCallback, useEffect, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { guideShows, type ToolMode } from './modes'

/**
 * Subject-neutral "show the way" helpers.
 *   I do:   carryHand moves a hand to a thing, picks it up and carries it to its target.
 *   We do:  the next thing pulses gently (usePulse) and its target gets a dashed glowing outline (GuideOutline).
 *   You do: nothing until a miss (useGuide), then the same pulse and outline for that move only.
 */

export const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Where a hand's fingertip sits inside the hand drawing (see GuideMarks). */
export const HAND_TIP = { x: 14, y: 4 }

const RING_HTML = '0 0 0 3px rgba(245,165,36,0.95), 0 0 14px 4px rgba(245,165,36,0.55)'
const RING_SVG = 'drop-shadow(0 0 4px rgba(245,165,36,0.95))'

/** Gentle pulse on one element (reduced motion: a static highlight instead). Returns a function that stops it. */
export const startPulse = (el: Element | null | undefined) => {
  if (!el) return () => {}
  const svg = el instanceof SVGElement
  const glow = svg ? { filter: RING_SVG } : { boxShadow: RING_HTML }
  const clear = svg ? 'filter' : 'boxShadow'
  if (reducedMotion()) {
    gsap.set(el, glow)
    return () => {
      gsap.set(el, { clearProps: clear })
    }
  }
  gsap.set(el, { transformOrigin: '50% 50%', ...(svg ? { transformBox: 'fill-box' } : {}) })
  const tw = gsap.to(el, { scale: 1.1, ...glow, duration: 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut' })
  return () => {
    tw.kill()
    gsap.set(el, { scale: 1, clearProps: clear })
  }
}

/** Pulse the element `get()` returns while `active`; `key` says which thing is pulsing now. */
export const usePulse = (get: () => Element | null | undefined, active: boolean, key: string | number) => {
  useEffect(() => {
    if (!active) return
    return startPulse(get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, key])
}

/** Remembers a miss so "you do" can start helping. `on` says whether to point out the next move right now. */
export const useGuide = (mode: ToolMode) => {
  const [missed, setMissed] = useState(false)
  const miss = useCallback(() => setMissed(true), [])
  const clear = useCallback(() => setMissed(false), [])
  return { on: guideShows(mode, missed), missed, miss, clear }
}

type Pt = { x: number; y: number }

/**
 * A hand reaches the thing at `from`, picks it up, carries it to `to`, lets go. Points are fingertip
 * positions inside the stage the hand lives in. `onGrab` fires when the thing should start moving
 * (it travels with the hand for `carry` seconds), `onDrop` when the hand lets go.
 */
export const carryHand = (
  hand: HTMLElement,
  from: Pt,
  to: Pt,
  o: { first?: boolean; reach?: number; carry?: number; onGrab?: () => void; onDrop?: () => void; onDone?: () => void }
) => {
  const k = reducedMotion() ? 0.02 : 1
  const pos = (p: Pt) => ({ x: p.x - HAND_TIP.x, y: p.y - HAND_TIP.y })
  const tl = gsap.timeline({ onComplete: o.onDone })
  if (o.first) tl.set(hand, { ...pos({ x: from.x + 30, y: from.y + 36 }), opacity: 0, scale: 1 })
  tl.to(hand, { ...pos(from), opacity: 1, duration: (o.reach ?? 0.6) * k, ease: 'power2.out' })
  tl.to(hand, { scale: 0.86, duration: 0.12 * k, ease: 'power1.in' })
  tl.add(() => o.onGrab?.())
  tl.to(hand, { ...pos(to), duration: (o.carry ?? 0.7) * k, ease: 'power2.inOut' })
  tl.to(hand, { scale: 1, duration: 0.12 * k, ease: 'power1.out' })
  tl.add(() => o.onDrop?.())
  return tl
}

/** Fade the hand away. */
export const hideHand = (hand: HTMLElement | null) => {
  if (hand) gsap.to(hand, { opacity: 0, duration: 0.3, overwrite: 'auto' })
}
