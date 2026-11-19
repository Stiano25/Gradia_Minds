import { useLayoutEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from '../motion/motions'
import { Vibe, VibeDefs } from './Vibe'

const COLOURS = ['#F5A524', '#5B3FA8', '#8E78CF', '#F9C97C', '#FFFFFF']

/**
 * A burst of confetti and stars drawn in SVG and moved by GSAP, centred on (150, 150) of a 300 x 300 box. Put it inside an <svg>.
 * `big` (the finish) has more pieces, a second wave and lasts longer than the short one after question 4 and 8.
 * Under reduced motion nothing moves: a few stars are shown still.
 */
export const CelebrationBurst = ({ big = false }: { big?: boolean }) => {
  const root = useRef<SVGGElement>(null)
  const count = big ? 36 : 16
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const pieces = Array.from(el.querySelectorAll<SVGElement>('[data-p]'))
    if (prefersReducedMotion()) {
      gsap.set(pieces, { opacity: (i: number) => (i < 6 ? 0.9 : 0), x: (i: number) => Math.cos(i) * 110, y: (i: number) => Math.sin(i) * 110 })
      return
    }
    const ctx = gsap.context(() => {
      pieces.forEach((p, i) => {
        const a = (Math.PI * 2 * i) / pieces.length + (i % 3) * 0.2
        const r = (big ? 120 : 95) + (i % 4) * 22
        const wave = big && i % 2 ? 0.45 : 0
        gsap.fromTo(
          p,
          { x: 0, y: 0, scale: 0.3, opacity: 1, rotation: 0 },
          { x: Math.cos(a) * r, y: Math.sin(a) * r - 25, rotation: (i % 2 ? 1 : -1) * 240, scale: 1, duration: 0.7, delay: wave, ease: 'power2.out' }
        )
        gsap.to(p, { y: `+=${70 + (i % 5) * 12}`, opacity: 0, duration: big ? 1.4 : 0.9, delay: 0.55 + wave, ease: 'power1.in' })
      })
    }, el)
    return () => ctx.revert()
  }, [big])

  return (
    <g ref={root} transform="translate(150 150)" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const fill = COLOURS[i % COLOURS.length]
        return (
          <g key={i} data-p opacity={0}>
            {i % 3 === 0 ? (
              <path d="M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6 Z" fill={fill} stroke="#3F2A7A" strokeWidth={0.8} />
            ) : i % 3 === 1 ? (
              <rect x={-4} y={-6} width={8} height={12} rx={2} fill={fill} />
            ) : (
              <circle r={5} fill={fill} />
            )}
          </g>
        )
      })}
    </g>
  )
}

/** Vibe in the centre celebrating (joy), with a confetti burst. Use inside a box that gives it a size; it fills the box. */
export const VibeCelebration = ({ big = false }: { big?: boolean }) => (
  <svg viewBox="0 0 300 300" className="h-full w-full overflow-visible" aria-hidden="true">
    <defs>
      <VibeDefs />
    </defs>
    <Vibe state="joy" x={0} y={0} scale={1} />
    <CelebrationBurst big={big} />
  </svg>
)
