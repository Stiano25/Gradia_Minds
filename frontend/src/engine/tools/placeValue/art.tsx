/**
 * Drawings for the place value tools, all in code (no emoji, no icon packs): sticks, a bundle, a big bundle,
 * and the base-ten pieces (cube, rod, flat, thousand cube). Each is a small SVG that fills the width it is given.
 */
import { GroundShadow } from '../../things/style'

const WOOD = '#C58A3C'
const WOOD_DARK = '#8A5A1E'
const BAND = '#DC2626'
const PURPLE = '#5B3FA8'
const PURPLE_DEEP = '#46308A'
const SUN = '#F5A524'

/** One loose stick. */
export const StickArt = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 12 56" className={className} style={{ overflow: 'visible' }} aria-hidden>
    <GroundShadow cx={6} cy={55.5} rx={5} ry={1} />
    <rect x="2" y="2" width="8" height="52" rx="3" fill={WOOD} stroke={WOOD_DARK} strokeWidth="1.5" />
    <rect x="4" y="6" width="2" height="44" rx="1" fill="#E7B66E" />
  </svg>
)

/** Ten sticks held by a rubber band. */
export const BundleArt = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} style={{ overflow: 'visible' }} aria-hidden>
    <GroundShadow cx={32} cy={62.5} rx={28} ry={2} />
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x={2 + i * 6} y="3" width="5" height="58" rx="2" fill={WOOD} stroke={WOOD_DARK} strokeWidth="1" />
    ))}
    <rect x="0" y="22" width="64" height="7" rx="3" fill={BAND} />
    <rect x="0" y="36" width="64" height="7" rx="3" fill={BAND} />
  </svg>
)

/** Ten bundles held by a big rubber band (a hundred sticks). */
export const BigBundleArt = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 100 84" className={className} aria-hidden>
    {Array.from({ length: 10 }, (_, i) => {
      const x = 4 + (i % 5) * 19
      const y = 5 + Math.floor(i / 5) * 38
      return (
        <g key={i}>
          <rect x={x} y={y} width="17" height="34" rx="2" fill="#E7B66E" stroke={WOOD_DARK} strokeWidth="1.2" />
          {[0, 1, 2, 3].map((k) => (
            <line key={k} x1={x + 3.5 + k * 3.4} y1={y + 3} x2={x + 3.5 + k * 3.4} y2={y + 31} stroke={WOOD_DARK} strokeWidth="0.8" />
          ))}
          <rect x={x} y={y + 13} width="17" height="3.5" fill={BAND} />
        </g>
      )
    })}
    <rect x="0" y="30" width="100" height="9" rx="4" fill={BAND} stroke="#fff" strokeWidth="1" />
    <rect x="0" y="45" width="100" height="9" rx="4" fill={BAND} stroke="#fff" strokeWidth="1" />
  </svg>
)

/** One cube: a one. */
export const CubeArt = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} style={{ overflow: 'visible' }} aria-hidden>
    <GroundShadow cx={12} cy={23.5} rx={9} ry={1.2} />
    <rect x="2" y="2" width="20" height="20" rx="3" fill={SUN} stroke="#fff" strokeWidth="2" />
    <rect x="2" y="2" width="20" height="20" rx="3" fill="none" stroke="#B45309" strokeWidth="1" />
    <ellipse cx="8" cy="7" rx="3" ry="1.5" fill="#fff" fillOpacity="0.6" transform="rotate(-25 8 7)" />
  </svg>
)

/** A rod: ten small squares in a column, a ten. */
export const RodArt = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 100" className={className} style={{ overflow: 'visible' }} aria-hidden>
    <GroundShadow cx={12} cy={99.5} rx={9} ry={1.5} />
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x="2" y={2 + i * 9.6} width="20" height="9" rx="1.5" fill={PURPLE} stroke="#fff" strokeWidth="1.2" />
    ))}
  </svg>
)

/** A flat: ten rods side by side (a 10 by 10 square), a hundred. */
export const FlatArt = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} style={{ overflow: 'visible' }} aria-hidden>
    <GroundShadow cx={50} cy={99.5} rx={42} ry={2.5} />
    <rect x="1" y="1" width="98" height="98" rx="4" fill={PURPLE_DEEP} />
    {Array.from({ length: 10 }, (_, r) =>
      Array.from({ length: 10 }, (_, c) => <rect key={`${r}-${c}`} x={3 + c * 9.5} y={3 + r * 9.5} width="8.3" height="8.3" rx="1" fill="#8E73D6" />)
    )}
  </svg>
)

/**
 * A thousand cube: ten flats stacked, a big 10 by 10 by 10 block (a thousand). Same purple and squares as the flat, drawn as a
 * cube so it looks bigger than a hundred: you can see the front, the top and the side.
 */
export const ThousandArt = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 120 120" className={className} style={{ overflow: 'visible' }} aria-hidden>
    <GroundShadow cx={60} cy={113} rx={50} ry={3} />
    {/* top */}
    <polygon points="22,6 112,6 98,22 8,22" fill="#B6A2EA" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={`t${i}`} x1={22 + (i + 1) * 9} y1="6" x2={8 + (i + 1) * 9} y2="22" stroke="#fff" strokeWidth="0.7" opacity="0.7" />
    ))}
    {/* side */}
    <polygon points="98,22 112,6 112,96 98,112" fill="#3A2872" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={`s${i}`} x1="98" y1={22 + (i + 1) * 9} x2="112" y2={6 + (i + 1) * 9} stroke="#8E73D6" strokeWidth="0.7" opacity="0.8" />
    ))}
    {/* front */}
    <rect x="8" y="22" width="90" height="90" rx="2" fill={PURPLE_DEEP} />
    {Array.from({ length: 10 }, (_, r) =>
      Array.from({ length: 10 }, (_, c) => <rect key={`${r}-${c}`} x={9 + c * 9} y={23 + r * 9} width="7.6" height="7.6" rx="1" fill="#8E73D6" />)
    )}
  </svg>
)

/** Small drawing of a number's pieces (thousand cubes, flats, rods, cubes), for pictures that sit next to words. */
export const MiniBlocks = ({ thousands = 0, hundreds, tens, ones, className = '' }: { thousands?: number; hundreds: number; tens: number; ones: number; className?: string }) => (
  <div
    className={`flex flex-wrap items-end gap-2 ${className}`}
    role="img"
    aria-label={`${thousands > 0 ? `${thousands} thousands, ` : ''}${hundreds} hundreds, ${tens} tens, ${ones} ones`}
  >
    {thousands > 0 && (
      <div className="flex items-end gap-1">
        {Array.from({ length: thousands }, (_, i) => (
          <ThousandArt key={i} className="h-12 w-12" />
        ))}
      </div>
    )}
    {hundreds > 0 && (
      <div className="flex items-end gap-1">
        {Array.from({ length: hundreds }, (_, i) => (
          <FlatArt key={i} className="h-9 w-9" />
        ))}
      </div>
    )}
    {tens > 0 && (
      <div className="flex items-end gap-0.5">
        {Array.from({ length: tens }, (_, i) => (
          <RodArt key={i} className="h-9 w-2.5" />
        ))}
      </div>
    )}
    {ones > 0 && (
      <div className="flex flex-wrap items-end gap-0.5">
        {Array.from({ length: ones }, (_, i) => (
          <CubeArt key={i} className="h-3 w-3" />
        ))}
      </div>
    )}
  </div>
)
