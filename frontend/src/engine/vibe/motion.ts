/** Small tween helpers for the Vibe rig and the colour-sorting moments. Ported from the prototype. */

export const ease = {
  lin: (t: number) => t,
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t: number) => {
    const c1 = 1.70158
    const c3 = c1 + 1
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
  },
  outElastic: (t: number) => {
    if (t === 0 || t === 1) return t
    return Math.pow(2, -10 * t) * Math.sin(((t * 10 - 0.75) * (2 * Math.PI)) / 3) + 1
  },
}
export type Ease = (t: number) => number

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const smooth = (u: number) => {
  u = clamp(u, 0, 1)
  return u * u * (3 - 2 * u)
}

export const prefersReducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Tweens that obey a speed factor (slow motion) and stop together: stop() makes every running tween and wait resolve false,
 * so a sequence written with `await` ends quietly when the child leaves or restarts.
 */
export class Timeline {
  gen = 0
  speed = 1
  reduced = prefersReducedMotion()
  stop() {
    this.gen += 1
  }
  tween(dur: number, step: (e: number, t: number) => void, fn: Ease = ease.lin): Promise<boolean> {
    const g = this.gen
    return new Promise((resolve) => {
      const d = this.reduced ? Math.min(dur, 120) : dur
      let elapsed = 0
      let last = performance.now()
      const frame = (now: number) => {
        if (g !== this.gen) {
          resolve(false)
          return
        }
        elapsed += (now - last) * this.speed
        last = now
        const t = Math.min(1, elapsed / Math.max(1, d))
        step(fn(t), t)
        if (t < 1) requestAnimationFrame(frame)
        else resolve(true)
      }
      requestAnimationFrame(frame)
    })
  }
  wait(d: number) {
    return this.tween(d, () => {})
  }
}
