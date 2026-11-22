import type { ReactNode } from 'react'
import { FR_WHOLE, type FrWholeKind } from '../../packs/maths/fractions/shared'
import { INK, PURPLE, SUN } from '../numberSense/art'
import { GroundShadow } from '../../things/style'

/**
 * Drawing helpers for the fractions tools. Everything is drawn in code (no emoji, no icon packs): a chapati, an orange and a chocolate
 * bar cut into parts, strips of equal parts, and fractions written stacked (the top number over a bar over the bottom number).
 * A whole is cut by weights that add up to 24 (see packs/maths/fractions/shared.ts), so a part's size is its weight.
 */

export const SHADE = PURPLE

const BASE: Record<FrWholeKind, { fill: string; edge: string }> = {
  chapati: { fill: '#F4DCAB', edge: '#B98A45' },
  orange: { fill: '#FFC984', edge: '#E07B00' },
  bar: { fill: '#C79B7B', edge: '#7A4B2A' },
}

/** Spots on a chapati (fixed places, as fractions of the radius). */
const SPOTS: [number, number][] = [
  [-0.45, -0.35],
  [0.3, -0.55],
  [0.55, 0.1],
  [-0.1, 0.05],
  [-0.55, 0.4],
  [0.2, 0.55],
  [0.62, -0.25],
]

export type PartShape = { d: string; x: number; y: number; size: number }

/** The shape of every part of a cut whole, and where its middle is (for a tap). A circle is r across from the middle; a bar is 2.2 r wide. */
export const partShapes = (kind: FrWholeKind, cut: number[], cx: number, cy: number, r: number): PartShape[] => {
  let acc = 0
  return cut.map((wt) => {
    const start = acc
    acc += wt
    if (kind === 'bar') {
      const w = r * 2.2
      const h = r * 1.1
      const x0 = cx - w / 2 + (start / FR_WHOLE) * w
      const pw = (wt / FR_WHOLE) * w
      return { d: `M ${x0} ${cy - h / 2} h ${pw} v ${h} h ${-pw} Z`, x: x0 + pw / 2, y: cy, size: Math.min(pw, h) }
    }
    if (wt >= FR_WHOLE) return { d: `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`, x: cx, y: cy, size: r }
    const t0 = -Math.PI / 2 + (start / FR_WHOLE) * 2 * Math.PI
    const t1 = t0 + (wt / FR_WHOLE) * 2 * Math.PI
    const tm = (t0 + t1) / 2
    const large = wt > FR_WHOLE / 2 ? 1 : 0
    const dist = wt >= FR_WHOLE / 2 ? r * 0.32 : r * 0.62
    return {
      d: `M ${cx} ${cy} L ${cx + r * Math.cos(t0)} ${cy + r * Math.sin(t0)} A ${r} ${r} 0 ${large} 1 ${cx + r * Math.cos(t1)} ${cy + r * Math.sin(t1)} Z`,
      x: cx + dist * Math.cos(tm),
      y: cy + dist * Math.sin(tm),
      size: Math.max(7, Math.min(r * 0.9, ((wt / FR_WHOLE) * 2 * Math.PI * r * 0.62))),
    }
  })
}

/** How big the whole is drawn: the width and the height of its box, from r. */
export const wholeBox = (kind: FrWholeKind, r: number) => (kind === 'bar' ? { w: r * 2.2, h: r * 1.1 } : { w: r * 2, h: r * 2 })

/**
 * A whole (chapati, orange or chocolate bar), cut by `cut` and drawn centred on cx, cy. Shaded parts are purple. `ring` outlines a part
 * (the next one to touch); `lit` outlines parts that are the same length or amount (strips and equal parts).
 */
export const WholeArt = ({
  kind,
  cut,
  shaded = [],
  ring = null,
  cx,
  cy,
  r,
}: {
  kind: FrWholeKind
  cut: number[]
  shaded?: number[]
  ring?: number | null
  cx: number
  cy: number
  r: number
}) => {
  const { fill, edge } = BASE[kind]
  const parts = partShapes(kind, cut, cx, cy, r)
  const cutUp = cut.length > 1
  return (
    <g aria-hidden>
      {kind === 'bar' ? <GroundShadow cx={cx} cy={cy + r * 0.55 + 1.2} rx={r * 1.05} ry={r * 0.1} /> : <GroundShadow cx={cx} cy={cy + r + 1} rx={r * 0.85} ry={r * 0.1} />}
      {parts.map((p, i) => (
        <path key={`base-${i}`} d={p.d} fill={fill} stroke={cutUp ? '#fff' : edge} strokeWidth={cutUp ? 0.9 : 1.1} strokeLinejoin="round" />
      ))}
      {kind === 'chapati' && SPOTS.map(([sx, sy], i) => <circle key={`spot-${i}`} cx={cx + sx * r} cy={cy + sy * r} r={r * 0.045} fill="#C98F3E" opacity={0.55} />)}
      {kind === 'orange' && <circle cx={cx} cy={cy} r={r * 0.9} fill="none" stroke={edge} strokeWidth={0.5} opacity={0.5} />}
      {kind === 'bar' && <line x1={cx - r * 1.05} y1={cy - r * 0.38} x2={cx + r * 1.05} y2={cy - r * 0.38} stroke="#fff" strokeWidth={0.6} opacity={0.3} />}
      {parts.map((p, i) => (shaded.includes(i) ? <path key={`shade-${i}`} d={p.d} fill={SHADE} opacity={0.86} stroke="#fff" strokeWidth={0.9} strokeLinejoin="round" /> : null))}
      {kind !== 'bar' && <ellipse cx={cx - r * 0.38} cy={cy - r * 0.5} rx={r * 0.26} ry={r * 0.13} fill="#fff" fillOpacity={0.5} transform={`rotate(-25 ${cx - r * 0.38} ${cy - r * 0.5})`} pointerEvents="none" />}
      {kind === 'bar' ? (
        <rect x={cx - r * 1.1} y={cy - r * 0.55} width={r * 2.2} height={r * 1.1} fill="none" stroke={edge} strokeWidth={1.1} />
      ) : (
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={edge} strokeWidth={1.1} />
      )}
      {ring !== null && parts[ring] && <path d={parts[ring].d} fill="none" stroke={SUN} strokeWidth={1.4} strokeDasharray="2.4 1.6" strokeLinejoin="round" />}
    </g>
  )
}

/** A fraction written in the picture: the top number, a bar, the bottom number. `x`, `y` is the middle of the bar. */
export const SvgFrac = ({ x, y, num, den, size = 6, colour = INK }: { x: number; y: number; num: string | number; den: string | number; size?: number; colour?: string }) => (
  <g aria-hidden>
    <text x={x} y={y - size * 0.18} textAnchor="middle" fontSize={size} fontWeight={700} fill={colour} className="font-brand">
      {num}
    </text>
    <line x1={x - size * 0.42} y1={y} x2={x + size * 0.42} y2={y} stroke={colour} strokeWidth={size * 0.1} strokeLinecap="round" />
    <text x={x} y={y + size * 0.92} textAnchor="middle" fontSize={size} fontWeight={700} fill={colour} className="font-brand">
      {den}
    </text>
  </g>
)

/** A fraction written stacked, in the page (for answer buttons and the big fraction beside a picture). */
export const FracStack = ({ num, den, className = 'text-2xl', tone = 'ink' }: { num: ReactNode; den: ReactNode; className?: string; tone?: 'ink' | 'purple' }) => (
  <span
    role="img"
    aria-label={`${num} over ${den}`}
    className={`inline-flex flex-col items-center font-brand font-bold leading-none ${tone === 'purple' ? 'text-brand-purple' : 'text-brand-ink'} ${className}`}
  >
    <span className="px-1">{num}</span>
    <span className="my-0.5 h-0.5 w-full rounded-full bg-current" />
    <span className="px-1">{den}</span>
  </span>
)

/** A strip of equal parts for the fraction strips: `n` parts across a width, parts in `shaded` filled, `ring` outlined, `lit` outlined solid. */
export const StripRow = ({
  n,
  x,
  y,
  w,
  h,
  shaded = [],
  lit = [],
  ring = null,
  label,
  fill = '#EEE9F8',
}: {
  n: number
  x: number
  y: number
  w: number
  h: number
  shaded?: number[]
  lit?: number[]
  ring?: number | null
  label?: boolean
  fill?: string
}) => {
  const pw = w / n
  return (
    <g aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={x + i * pw} y={y} width={pw} height={h} fill={shaded.includes(i) ? SHADE : lit.includes(i) ? '#FFE3A8' : fill} stroke={PURPLE} strokeWidth={0.6} opacity={shaded.includes(i) ? 0.9 : 1} />
          {label && <SvgFrac x={x + i * pw + pw / 2} y={y + h / 2 - 0.4} num={1} den={n} size={Math.min(5, h * 0.42)} colour={shaded.includes(i) ? '#fff' : INK} />}
        </g>
      ))}
      {lit.map((i) => (
        <rect key={`lit-${i}`} x={x + i * pw + 0.5} y={y + 0.5} width={pw - 1} height={h - 1} fill="none" stroke={SUN} strokeWidth={1} />
      ))}
      {ring !== null && <rect x={x + ring * pw + 0.4} y={y + 0.4} width={pw - 0.8} height={h - 0.8} fill="none" stroke={SUN} strokeWidth={1.4} strokeDasharray="2.4 1.6" />}
    </g>
  )
}
