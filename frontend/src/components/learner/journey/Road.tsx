import { roadPath, type Pt } from './model'

type RoadProps = { points: Pt[]; width: number; height: number; doneFraction: number; scale?: number }

/** The road: shadow, white edge, pale surface, done portion, flowing dashed centre line. */
export const Road = ({ points, width, height, doneFraction, scale = 1 }: RoadProps) => {
  const edge = 46 * scale
  const surface = 30 * scale
  const d = roadPath(points)
  const common = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg
      className="pointer-events-none absolute left-0 top-0"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <path d={d} {...common} stroke="#D2F0DF" strokeWidth={edge} transform="translate(0 6)" />
      <path d={d} {...common} stroke="#FFFFFF" strokeWidth={edge} />
      <path d={d} {...common} stroke="#E7F9EE" strokeWidth={surface} />
      {doneFraction > 0 && (
        <path
          d={d}
          {...common}
          stroke="#D2F0DF"
          strokeWidth={surface}
          pathLength={1000}
          strokeDasharray={`${Math.round(doneFraction * 1000)} 2000`}
        />
      )}
      <path d={d} {...common} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="butt" strokeDasharray="14 34" className="jm-flow" />
    </svg>
  )
}
