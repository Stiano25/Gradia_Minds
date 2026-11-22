import { useRef } from 'react'
import { usePulse } from '../core/guide'

/**
 * A number as base-ten pieces: sticks (a stick is 10 small squares = one ten) and single cubes (one one).
 * Pieces are used up from the first one on (they fade and sink), so a tool can show where each hop comes from.
 * Reusable by any tool; it knows nothing about the line.
 */

const SQ = 13 // one small square (a cube is one square, a stick is ten in a row)
const STICK_H = 16
const STICK_STEP = 22
const CUBE = 16
const CUBE_STEP = 22
const COLS = 3
const STICK_X = 8
const PURPLE = '#038A43'
const SUN = '#FFC81E'

const plural = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`

/** "32 is 3 tens and 2 ones." Says what the pieces mean, so no place value is assumed. */
export const tensOnesSentence = (value: number) => {
  const t = Math.floor(value / 10)
  const o = value % 10
  return o === 0 ? `${value} is ${plural(t, 'ten', 'tens')}.` : `${value} is ${plural(t, 'ten', 'tens')} and ${plural(o, 'one', 'ones')}.`
}

export type BlockPiece = { kind: 'ten' | 'one'; index: number }

export const TensOnesBlocks = ({
  value,
  usedTens = 0,
  usedOnes = 0,
  pulse = null,
  className = '',
}: {
  value: number
  usedTens?: number
  usedOnes?: number
  /** The piece to point out (gentle pulse). */
  pulse?: BlockPiece | null
  className?: string
}) => {
  const tens = Math.floor(value / 10)
  const ones = value % 10
  const refs = useRef<Record<string, SVGGElement | null>>({})
  const key = pulse ? `${pulse.kind}${pulse.index}` : ''
  usePulse(() => refs.current[key], !!pulse, key)

  const cubeRows = Math.max(1, Math.ceil(ones / COLS))
  const sticksW = 10 * SQ
  const cubesX = STICK_X + sticksW + 40
  const bodyH = Math.max(tens * STICK_STEP, cubeRows * CUBE_STEP, 22)
  const W = cubesX + COLS * CUBE_STEP + 4
  const H = 8 + bodyH + 26

  const fade = (used: boolean): React.CSSProperties => ({
    opacity: used ? 0.2 : 1,
    transform: used ? 'translateY(12px) scale(0.9)' : 'none',
    transformBox: 'fill-box',
    transformOrigin: 'center',
    transition: 'opacity 0.5s, transform 0.5s',
  })

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`block w-full max-w-[320px] ${className}`} role="img" aria-label={tensOnesSentence(value)}>
      {Array.from({ length: tens }, (_, i) => {
        const y = 8 + i * STICK_STEP
        return (
          <g key={`t${i}`} ref={(el) => {
              refs.current[`ten${i}`] = el
            }}>
            <g style={fade(i < usedTens)} className="motion-reduce:transition-none">
              {Array.from({ length: 10 }, (_, q) => (
                <rect key={q} x={STICK_X + q * SQ} y={y} width={SQ} height={STICK_H} fill={PURPLE} stroke="#fff" strokeWidth={1.5} rx={2} />
              ))}
            </g>
          </g>
        )
      })}
      {Array.from({ length: ones }, (_, i) => {
        const x = cubesX + (i % COLS) * CUBE_STEP
        const y = 8 + Math.floor(i / COLS) * CUBE_STEP
        return (
          <g key={`o${i}`} ref={(el) => {
              refs.current[`one${i}`] = el
            }}>
            <g style={fade(i < usedOnes)} className="motion-reduce:transition-none">
              <rect x={x} y={y} width={CUBE} height={CUBE} fill={SUN} stroke="#fff" strokeWidth={1.5} rx={3} />
            </g>
          </g>
        )
      })}
      <text x={STICK_X} y={H - 6} fontSize={13} fontWeight={800} fill={PURPLE}>
        {plural(tens, 'ten', 'tens')}
      </text>
      {ones > 0 && (
        <text x={cubesX} y={H - 6} fontSize={13} fontWeight={800} fill="#B45309">
          {plural(ones, 'one', 'ones')}
        </text>
      )}
    </svg>
  )
}
