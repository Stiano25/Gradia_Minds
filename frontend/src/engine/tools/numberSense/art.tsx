import type { ReactNode } from 'react'
import { thingArtSvg, type ThingColour } from '../../things/catalog'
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
export const ThingAt = ({ id, x, y, size, opacity = 1, colour }: { id: string; x: number; y: number; size: number; opacity?: number; colour?: ThingColour }) => {
  const art = thingArtSvg(id, colour ? { colour } : undefined)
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
  piece.thing ? <ThingAt id={piece.thing} x={x} y={y} size={size * (piece.scale ?? 1)} opacity={opacity} colour={piece.colour} /> : <DiscAt colour={piece.colour ?? 'red'} size={piece.size ?? 'big'} x={x} y={y} opacity={opacity} />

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
export const Stage = ({ w, h, children, hits, label, bare = false }: { w: number; h: number; children: ReactNode; hits?: ReactNode; label: string; bare?: boolean }) => (
  <div className={`relative w-full overflow-hidden ${bare ? '' : 'rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100'}`} style={{ aspectRatio: `${w} / ${h}` }}>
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

/**
 * A basket for the ball game, in one colour, drawn in a 230 x 230 box with its origin at the top left (the rim is at y 62 to 90).
 * Containers must make sense for what goes in them: balls and toys go in baskets or boxes, never jars. No words on it.
 * Hooks for the game: data-bk="hov" (hover scale), "sq" (squash), "glow" (the hint).
 */
export const BasketArt = ({ fill, shade }: { fill: string; shade: string }) => (
  <g data-bk="hov">
    <g data-bk="sq">
      <ellipse cx={115} cy={210} rx={92} ry={10} fill={INK} fillOpacity={0.12} />
      <rect data-bk="glow" className="bs-glow" x={-20} y={44} width={270} height={180} rx={44} fill="rgba(245,165,36,.22)" stroke={SUN} strokeWidth={6} opacity={0} />
      <path d="M50 70 C 50 4, 180 4, 180 70" fill="none" stroke={shade} strokeWidth={12} strokeLinecap="round" />
      <ellipse cx={115} cy={74} rx={104} ry={16} fill={shade} />
      <ellipse cx={115} cy={76} rx={96} ry={11} fill={INK} fillOpacity={0.3} />
      <path d="M16 78 L214 78 L190 200 Q188 206 182 206 L48 206 Q42 206 40 200 Z" fill={fill} />
      <path d="M26 116 L204 116 M33 150 L197 150 M39 182 L191 182" stroke={shade} strokeOpacity={0.45} strokeWidth={5} strokeLinecap="round" />
      <path d="M72 82 L80 204 M115 82 L115 206 M158 82 L150 204" stroke={shade} strokeOpacity={0.3} strokeWidth={4} strokeLinecap="round" />
      <rect x={6} y={62} width={218} height={28} rx={14} fill={shade} />
      <path d="M22 70 L208 70" stroke="#fff" strokeOpacity={0.3} strokeWidth={4} strokeLinecap="round" />
      <rect x={-10} y={-40} width={250} height={260} fill="transparent" />
    </g>
  </g>
)
