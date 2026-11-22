/**
 * Block E — Motions. One recipe per state, stored once and used on every thing.
 * Each recipe reads the thing's feel (mass, spring, soft), so the same "bounce"
 * looks heavy on a mango and springy on a ball.
 *
 * Recipes add tweens to a GSAP timeline. They work on HTML elements and on SVG
 * groups. Callers set transformOrigin to the bottom centre so squash looks right.
 */
import { gsap } from '@/lib/gsap'
import type { ThingFeel } from '../things/catalog'

export type MotionState =
  | 'rest'
  | 'bounce'
  | 'jump'
  | 'squash'
  | 'wobble'
  | 'pop'
  | 'drop'
  | 'spin'
  | 'happy'
  | 'oops'
  | 'nudge'

export const MOTION_STATES: { id: MotionState; label: string; use: string }[] = [
  { id: 'rest', label: 'Rest', use: 'Idle, waiting. Gentle breathing.' },
  { id: 'bounce', label: 'Bounce', use: 'Draw attention to a thing.' },
  { id: 'jump', label: 'Jump', use: 'A big single hop.' },
  { id: 'squash', label: 'Squash', use: 'Pressed, tapped or counted.' },
  { id: 'wobble', label: 'Wobble', use: 'Unsure, or "look here".' },
  { id: 'pop', label: 'Pop in', use: 'Appears on screen.' },
  { id: 'drop', label: 'Drop', use: 'Falls into place.' },
  { id: 'spin', label: 'Spin', use: 'Celebrate or change.' },
  { id: 'happy', label: 'Happy', use: 'Right answer.' },
  { id: 'oops', label: 'Oops', use: 'Wrong answer.' },
  { id: 'nudge', label: 'Nudge', use: 'A small hint to use this one, after about 6 seconds of no input.' },
]

type Target = gsap.TweenTarget
type Pos = gsap.Position | undefined

export type HopOptions = {
  /** Resting y of the element (for things placed with a y offset, e.g. on a number line). */
  baseY?: number
  /** Horizontal travel during the hop. */
  dx?: number
  /** Extra rotation during the hop, in degrees. */
  rot?: number
  /** Crouch depth multiplier before take-off (1 = normal). */
  crouch?: number
  noCrouch?: boolean
}

let labelId = 0

/** Squash on landing, then spring back. */
export const land = (tl: gsap.core.Timeline, el: Target, feel: ThingFeel, position?: Pos) => {
  tl.to(el, { scaleY: 1 - feel.soft * 0.9, scaleX: 1 + feel.soft * 0.8, duration: 0.07, ease: 'power1.out' }, position)
  tl.to(el, { scaleY: 1, scaleX: 1, duration: 0.38, ease: 'elastic.out(1,0.4)' })
  return tl
}

/** One hop of height h (px or SVG units): crouch, stretch up, fall, squash, settle. */
export const hop = (tl: gsap.core.Timeline, el: Target, feel: ThingFeel, h: number, o: HopOptions = {}) => {
  const base = o.baseY ?? 0
  const sq = feel.soft
  const up = 0.15 + Math.sqrt(Math.max(h, 1)) / 38
  const c = o.crouch ?? 1
  const L = `hop${labelId++}`
  if (!o.noCrouch) {
    tl.to(el, { scaleY: 1 - sq * c, scaleX: 1 + sq * c * 0.9, duration: 0.09 + (c > 1 ? 0.1 : 0), ease: 'power1.out' })
  }
  tl.addLabel(L)
  tl.to(el, { y: base - h, duration: up, ease: 'power2.out' }, L)
  if (o.dx) tl.to(el, { x: `+=${o.dx}`, duration: up * 2, ease: 'power1.inOut' }, L)
  if (o.rot) tl.to(el, { rotation: `+=${o.rot}`, duration: up * 2, ease: 'power1.inOut' }, L)
  tl.to(el, { scaleY: 1 + sq * 0.6, scaleX: 1 - sq * 0.45, duration: up * 0.45, ease: 'sine.out' }, L)
  tl.to(el, { scaleY: 1, scaleX: 1, duration: up * 0.55, ease: 'sine.inOut' }, `${L}+=${(up * 0.45).toFixed(3)}`)
  tl.to(el, { y: base, duration: up, ease: 'power2.in' }, `${L}+=${up.toFixed(3)}`)
  land(tl, el, feel, `${L}+=${(up * 2).toFixed(3)}`)
  return tl
}

type Recipe = (tl: gsap.core.Timeline, el: Target, feel: ThingFeel, o: { baseY?: number; reduced?: boolean }) => void

const RECIPES: Record<MotionState, Recipe> = {
  rest: (tl, el, f, o) => {
    if (o.reduced) return
    tl.to(el, {
      scaleY: 1 - f.soft * 0.14,
      scaleX: 1 + f.soft * 0.1,
      duration: 1.1 + f.mass * 0.3,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    })
    // a slow, small bob (y) and a quick blink (opacity) run on their own properties beside the breathing
    tl.to(el, { y: -3, duration: 1.6 + f.mass * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 0)
    tl.to(el, { opacity: 0.86, duration: 0.09, yoyo: true, repeat: -1, repeatDelay: 4.2 + f.mass }, 2)
  },
  nudge: (tl, el, f, o) => {
    if (o.reduced) {
      tl.to(el, { opacity: 0.8, duration: 0.2, yoyo: true, repeat: 1 })
      return
    }
    hop(tl, el, f, 14, { baseY: o.baseY })
    tl.to(el, { rotation: 6 / f.mass, duration: 0.1, yoyo: true, repeat: 3, ease: 'sine.inOut' })
    tl.to(el, { rotation: 0, duration: 0.1 })
  },
  bounce: (tl, el, f, o) => {
    const h = (70 * f.spring) / f.mass
    ;[1, 0.55, 0.28].forEach((k) => hop(tl, el, f, h * k, { baseY: o.baseY }))
  },
  jump: (tl, el, f, o) => {
    hop(tl, el, f, (140 * f.spring) / f.mass, { crouch: 1.7, baseY: o.baseY })
  },
  squash: (tl, el, f) => {
    tl.to(el, {
      scaleY: 1 - Math.min(0.6, f.soft * 1.8),
      scaleX: 1 + Math.min(0.55, f.soft * 1.5),
      duration: 0.2,
      ease: 'power2.in',
    }).to(el, { scaleY: 1, scaleX: 1, duration: 1, ease: 'elastic.out(1.1,0.28)' })
  },
  wobble: (tl, el, f) => {
    const a = 16 / f.mass
    tl.to(el, {
      keyframes: { rotation: [0, a, -a * 0.8, a * 0.55, -a * 0.35, a * 0.15, 0], easeEach: 'sine.inOut' },
      duration: 1.1 + f.mass * 0.2,
    })
  },
  pop: (tl, el) => {
    tl.fromTo(el, { scale: 0 }, { scale: 1, duration: 0.55, ease: 'back.out(2.6)' })
  },
  drop: (tl, el, f, o) => {
    const base = o.baseY ?? 0
    tl.set(el, { y: base - 230 })
    tl.to(el, { y: base, duration: 0.45 + f.mass * 0.08, ease: 'power2.in' })
    land(tl, el, f)
    hop(tl, el, f, (45 * f.spring) / f.mass, { noCrouch: true, baseY: base })
  },
  spin: (tl, el, f, o) => {
    hop(tl, el, f, (100 * f.spring) / f.mass, { rot: 360, crouch: 1.3, baseY: o.baseY })
  },
  happy: (tl, el, f, o) => {
    hop(tl, el, f, 38, { baseY: o.baseY })
    hop(tl, el, f, 60, { baseY: o.baseY })
    tl.to(el, { scale: 1.15, duration: 0.14, yoyo: true, repeat: 1, ease: 'power1.inOut' })
  },
  oops: (tl, el) => {
    const x0 = Number(gsap.getProperty(el as Element, 'x')) || 0
    tl.to(el, { keyframes: { x: [0, -13, 11, -8, 6, -3, 0].map((v) => x0 + v) }, duration: 0.55, ease: 'none' })
    tl.to(el, { rotation: -10, duration: 0.15 }, '<')
    tl.to(el, { rotation: 0, duration: 0.45, ease: 'elastic.out(1,0.4)' })
  },
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Add a motion to a timeline. */
export const addMotion = (
  tl: gsap.core.Timeline,
  state: MotionState,
  el: Target,
  feel: ThingFeel,
  o: { baseY?: number; reduced?: boolean } = {}
) => {
  RECIPES[state](tl, el, feel, { reduced: prefersReducedMotion(), ...o })
  return tl
}

/** Run a motion on its own timeline. */
export const playMotion = (
  state: MotionState,
  el: Target,
  feel: ThingFeel,
  o: { baseY?: number; onUpdate?: () => void; onComplete?: () => void } = {}
) => {
  const tl = gsap.timeline({ onUpdate: o.onUpdate, onComplete: o.onComplete })
  addMotion(tl, state, el, feel, { baseY: o.baseY })
  return tl
}
