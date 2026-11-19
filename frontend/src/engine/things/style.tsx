// The shared object style, taken from the ball (things/art.ts) and the basket (tools/numberSense/art.tsx):
// a darker rim, one white highlight, a curved shine line, a soft ground shadow that shrinks when the object lifts,
// and a squash on landing. Helpers return SVG strings (for art.ts) or JSX (for art.tsx). Nothing here restyles an object by itself.
import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from '../motion/motions'

const INK = '#1E1B2E'

/** Ground shadow values for a lift of 0 (resting) to 1 (fully lifted): smaller and paler as the object rises. */
export const shadowFor = (rx: number, ry: number, lift = 0) => {
  const k = Math.max(0, Math.min(1, lift))
  return { rx: rx * (1 - 0.4 * k), ry: ry * (1 - 0.4 * k), opacity: 0.16 * (1 - 0.55 * k) }
}

export const groundShadowSvg = (cx: number, cy: number, rx: number, ry: number, lift = 0) => {
  const s = shadowFor(rx, ry, lift)
  return `<ellipse data-ground-shadow cx="${cx}" cy="${cy}" rx="${s.rx}" ry="${s.ry}" fill="${INK}" fill-opacity="${s.opacity}"/>`
}

/** White highlight blob (the ball's top-left glint). */
export const highlightSvg = (cx: number, cy: number, rx = 12, ry = 6, rot = -25) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" fill-opacity=".6" transform="rotate(${rot} ${cx} ${cy})"/>`

/** Curved shine line across a round or boxy shape: from (x1, y) to (x2, y), bowed by `bow`. */
export const shineLineSvg = (x1: number, x2: number, y: number, bow = -14, opacity = 0.7, width = 7) =>
  `<path d="M${x1} ${y} C ${x1 + (x2 - x1) * 0.3} ${y + bow}, ${x1 + (x2 - x1) * 0.7} ${y + bow}, ${x2} ${y}" fill="none" stroke="#fff" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`

/** Darker rim drawn over a shape's edge. `shape` is the inner markup of the outline, e.g. a path's `d` via rimPathSvg. */
export const rimCircleSvg = (cx: number, cy: number, r: number, shade: string, width = 4) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${shade}" stroke-width="${width}"/>`
export const rimPathSvg = (d: string, shade: string, width = 4) =>
  `<path d="${d}" fill="none" stroke="${shade}" stroke-width="${width}" stroke-linejoin="round"/>`

/** A round object in the standard style: fill, shine line, highlight, rim, in a 100 x 100 box. */
export const roundObjectSvg = (fill: string, shade: string) =>
  `<circle cx="50" cy="50" r="46" fill="${fill}"/>` + shineLineSvg(12, 88, 42) + highlightSvg(32, 24) + rimCircleSvg(50, 50, 46, shade)

/** JSX version of the ground shadow. */
export const GroundShadow = ({ cx, cy, rx, ry, lift = 0 }: { cx: number; cy: number; rx: number; ry: number; lift?: number }) => {
  const s = shadowFor(rx, ry, lift)
  return <ellipse data-ground-shadow cx={cx} cy={cy} rx={s.rx} ry={s.ry} fill={INK} fillOpacity={s.opacity} aria-hidden />
}

/** The basket's landing squash as plain numbers: wide and low, then it springs back. */
export const LANDING_SQUASH = { sx: 1.07, sy: 0.88 }

/** Squash an element on landing and spring it back (the basket's squash). Does nothing under reduced motion. Returns the tween. */
export const landingSquash = (el: gsap.TweenTarget, strength = 1) => {
  if (prefersReducedMotion()) return null
  const sx = 1 + (LANDING_SQUASH.sx - 1) * strength
  const sy = 1 - (1 - LANDING_SQUASH.sy) * strength
  return gsap
    .timeline()
    .set(el, { transformOrigin: '50% 100%' })
    .to(el, { scaleX: sx, scaleY: sy, duration: 0.16, ease: 'power2.out' })
    .to(el, { scaleX: 1, scaleY: 1, duration: 0.29, ease: 'elastic.out(1,0.4)' })
}
