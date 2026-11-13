import type { ReactNode } from 'react'
import { thingArtSvg } from '../../things/catalog'
import { COLOUR_HEX, type NsPiece } from '../../packs/maths/numberSense/shared'

/**
 * Drawing helpers for the number sense tools. Pictures are SVG in a w by h box that scales to the width it is given;
 * tappable things are real buttons laid over the picture (so they can be reached with a keyboard and pulsed).
 * Everything is drawn in code (things from the thing catalog, discs, flags): no emoji, no icon packs.
 */
export const PURPLE = '#5B3FA8'
export const SUN = '#F5A524'
export const INK = '#1E1B2E'
export const GROUP_COLOURS = ['#5B3FA8', '#F5A524', '#16A34A']

/** A thing from the thing catalog, centred on x, y. */
export const ThingAt = ({ id, x, y, size, opacity = 1 }: { id: string; x: number; y: number; size: number; opacity?: number }) => {
  const art = thingArtSvg(id)
  return (
    <svg
      x={x - size / 2}
      y={y - size / 2}
      width={size}
      height={size}
      viewBox={art.viewBox}
      opacity={opacity}
      style={{ overflow: 'visible' }}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: art.inner }}
    />
  )
}

/** A coloured disc (big or small). */
export const DiscAt = ({ colour, size, x, y, opacity = 1 }: { colour: keyof typeof COLOUR_HEX; size: 'big' | 'small'; x: number; y: number; opacity?: number }) => (
  <circle cx={x} cy={y} r={size === 'big' ? 5.2 : 3.3} fill={COLOUR_HEX[colour]} stroke="#fff" strokeWidth={0.9} opacity={opacity} />
)

/** A piece of a pattern or a sorting set: a thing or a disc. */
export const PieceAt = ({ piece, x, y, size = 10, opacity = 1 }: { piece: NsPiece; x: number; y: number; size?: number; opacity?: number }) =>
  piece.thing ? <ThingAt id={piece.thing} x={x} y={y} size={size * (piece.scale ?? 1)} opacity={opacity} /> : <DiscAt colour={piece.colour ?? 'red'} size={piece.size ?? 'big'} x={x} y={y} opacity={opacity} />

/** A small piece drawn on its own (for answer buttons). */
export const PieceChip = ({ piece, className = 'h-8 w-8' }: { piece: NsPiece; className?: string }) => (
  <svg viewBox="0 0 12 12" className={className} aria-hidden>
    <PieceAt piece={piece} x={6} y={6} size={11} />
  </svg>
)

/** The number a touched thing gets (a small purple badge). */
export const Badge = ({ x, y, text, tone = 'purple' }: { x: number; y: number; text: string; tone?: 'purple' | 'sun' }) => (
  <g>
    <circle cx={x} cy={y} r={3.6} fill={tone === 'sun' ? SUN : PURPLE} stroke="#fff" strokeWidth={0.7} />
    <text x={x} y={y + 1.7} textAnchor="middle" fontSize={4.6} fontWeight={700} fill={tone === 'sun' ? INK : '#fff'} className="font-brand">
      {text}
    </text>
  </g>
)

/** The picture with a stage look. Tappable things (Hit) go in `hits`. */
export const Stage = ({ w, h, children, hits, label }: { w: number; h: number; children: ReactNode; hits?: ReactNode; label: string }) => (
  <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100" style={{ aspectRatio: `${w} / ${h}` }}>
    <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" role="img" aria-label={label}>
      {children}
    </svg>
    {hits}
  </div>
)

/** A tappable spot over the picture: centred on x, y, `size` across, in the picture's units. */
export const Hit = ({
  w,
  h,
  x,
  y,
  size,
  label,
  onClick,
  refCb,
  disabled,
}: {
  w: number
  h: number
  x: number
  y: number
  size: number
  label: string
  onClick: () => void
  refCb?: (el: HTMLElement | null) => void
  disabled?: boolean
}) => (
  <button
    type="button"
    ref={refCb}
    aria-label={label}
    aria-disabled={disabled}
    onClick={onClick}
    className="absolute min-h-11 min-w-11 rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
    style={{ left: `${((x - size / 2) / w) * 100}%`, top: `${((y - size / 2) / h) * 100}%`, width: `${(size / w) * 100}%`, height: `${(size / h) * 100}%` }}
  />
)

/** A flag at the front of a line. */
export const FlagAt = ({ x, y, facing }: { x: number; y: number; facing: 'left' | 'right' }) => {
  const dir = facing === 'left' ? -1 : 1
  return (
    <g aria-hidden>
      <line x1={x} y1={y} x2={x} y2={y - 11} stroke={INK} strokeWidth={0.9} />
      <path d={`M ${x} ${y - 11} L ${x + dir * -7} ${y - 8.5} L ${x} ${y - 6} Z`} fill={SUN} stroke={INK} strokeWidth={0.5} />
    </g>
  )
}
