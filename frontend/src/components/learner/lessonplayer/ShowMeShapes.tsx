// The three powers drawings: a square of tiles, a cube of blocks, a ladder against a wall.
import type { CSSProperties } from 'react'
import type { Draw } from './breakdowns'

const at = (i: number) => ({ '--i': i }) as CSSProperties
const pts = (p: number[][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

/** side × side as tiles: rows land one by one, the first row stays yellow (that many in a row). */
export function SquareGrid({ draw }: { draw: Extract<Draw, { grid: unknown }> }) {
  const { side, unit } = draw.grid
  const S = 240, gap = side > 8 ? 2.5 : 4, t = (S - gap * (side - 1)) / side
  const x0 = 46, y0 = 34, label = `${side}${unit ? ` ${unit}` : ''}`
  return (
    <svg className="tl-bd-shape grid" viewBox="0 -4 320 304" role="img" aria-label={`A square of ${side} rows with ${side} tiles in each row.`}>
      <defs>
        <linearGradient id="tl-sq-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5BE08F" /><stop offset="1" stopColor="#12B457" /></linearGradient>
        <linearGradient id="tl-sq-y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFDF6B" /><stop offset="1" stopColor="#F7BA12" /></linearGradient>
      </defs>
      <ellipse className="floor" cx={x0 + S / 2} cy={y0 + S + 14} rx={S / 2 + 8} ry="9" />
      {Array.from({ length: side }, (_, r) => (
        <g key={r} className="row" style={at(r)}>
          {Array.from({ length: side }, (_, c) => {
            const x = x0 + c * (t + gap), y = y0 + r * (t + gap)
            return (
              <g key={c}>
                <rect className={r ? 'under g' : 'under y'} x={x} y={y + 3.5} width={t} height={t} rx={t * 0.2} />
                <rect x={x} y={y} width={t} height={t} rx={t * 0.2} fill={`url(#tl-sq-${r ? 'g' : 'y'})`} />
                <rect className="shine" x={x + t * 0.14} y={y + t * 0.1} width={t * 0.72} height={t * 0.16} rx={t * 0.08} />
              </g>
            )
          })}
        </g>
      ))}
      <path className="rule" d={`M${x0} ${y0 - 10}v-6h${S}v6`} />
      <text x={x0 + S / 2} y={y0 - 28}>{label}</text>
      <path className="rule" d={`M${x0 - 10} ${y0}h-6v${S}h6`} />
      <text x={x0 - 32} y={y0 + S / 2} transform={`rotate(-90 ${x0 - 32} ${y0 + S / 2})`}>{label}</text>
    </svg>
  )
}

/** side × side × side as blocks, built layer by layer; the top layer lifts off in yellow: one layer. */
export function BlockCube({ draw }: { draw: Extract<Draw, { cube: unknown }> }) {
  const { side, unit } = draw.cube
  const w = 112 / side, h = w * 0.56, d = w * 1.08 // half width, half depth, height of one block
  const lift = d * 0.9, cx = 160, top = 24 + lift
  const p = (i: number, j: number, k: number) => [cx + (i - j) * w, top + (i + j) * h + (side - k) * d]
  const face = (q: number[][], fill: string) => <polygon points={pts(q)} fill={fill} />
  const layer = (k: number, lit: boolean) => {
    const c = lit ? ['#FFE58A', '#F9BE17', '#D99A05'] : ['#8EF0B5', '#17BC5B', '#0C8A41']
    const blocks = []
    for (let s = 0; s <= 2 * (side - 1); s++) for (let i = 0; i < side; i++) {
      const j = s - i
      if (j < 0 || j >= side || (i < side - 1 && j < side - 1 && !lit && k < side - 1) || (lit === false && i < side - 1 && j < side - 1)) continue
      const up = lit ? -lift : 0
      const v = (a: number, b: number, z: number) => { const [x, y] = p(a, b, z); return [x, y + up] }
      blocks.push(
        <g key={`${i}-${j}`} className="block">
          {face([v(i, j, k + 1), v(i + 1, j, k + 1), v(i + 1, j + 1, k + 1), v(i, j + 1, k + 1)], c[0])}
          {face([v(i, j + 1, k + 1), v(i + 1, j + 1, k + 1), v(i + 1, j + 1, k), v(i, j + 1, k)], c[1])}
          {face([v(i + 1, j + 1, k + 1), v(i + 1, j, k + 1), v(i + 1, j, k), v(i + 1, j + 1, k)], c[2])}
        </g>,
      )
    }
    return blocks
  }
  const bottom = p(side, side, 0)[1]
  const [lx, ly] = p(0, side, 0), [mx, my] = p(side, side, 0), [rx, ry] = p(side, 0, 0)
  const label = `${side}${unit ? ` ${unit}` : ''}`
  return (
    <svg className="tl-bd-shape cube" viewBox={`0 0 320 ${bottom + 34}`} role="img" aria-label={`A cube made of ${side} layers. Each layer is ${side} rows of ${side} blocks.`}>
      <ellipse className="floor" cx={cx} cy={bottom - h * 0.6} rx={side * w * 1.08} ry={side * h * 0.55} />
      {Array.from({ length: side - 1 }, (_, k) => <g key={k} className="layer" style={at(k)}>{layer(k, false)}</g>)}
      {/* what the lifted layer uncovers */}
      <polygon points={pts([p(0, 0, side - 1), p(side, 0, side - 1), p(side, side, side - 1), p(0, side, side - 1)])} fill="#5FD892" stroke="#fff" />
      {Array.from({ length: side - 1 }, (_, n) => (
        <g key={n} className="joint">
          <polyline points={pts([p(n + 1, 0, side - 1), p(n + 1, side, side - 1)])} />
          <polyline points={pts([p(0, n + 1, side - 1), p(side, n + 1, side - 1)])} />
        </g>
      ))}
      <g className="lid">{layer(side - 1, true)}</g>
      <text x={(lx + mx) / 2 - 20} y={(ly + my) / 2 + 22}>{label}</text>
      <text x={(mx + rx) / 2 + 20} y={(my + ry) / 2 + 22}>{label}</text>
      <text x={rx + 30} y={ry - ((side - 1) * d) / 2}>{label}</text>
    </svg>
  )
}

/** A ladder, the wall and the ground, drawn to the question's own lengths. The asked side is green. */
export function Ladder({ draw }: { draw: Extract<Draw, { ladder: unknown }> }) {
  const { long, out, up, unit } = draw.ladder
  const height = Math.sqrt(long * long - out * out)
  // A sketch, not a scale drawing: a steep ladder is opened out so the triangle can be read on a phone.
  const run = Math.max(out, height * 0.55)
  const k = Math.min(214 / height, 160 / run)
  const wallX = 82, floorY = 226, footX = wallX + run * k, headY = floorY - height * k
  const len = Math.hypot(footX - wallX, floorY - headY), ux = (footX - wallX) / len, uy = (floorY - headY) / len
  const rail = (o: number) => ({ x1: wallX - uy * o, y1: headY + ux * o, x2: footX - uy * o, y2: floorY + ux * o })
  const rungs = 11
  return (
    <svg className="tl-bd-shape ladder" viewBox={`24 2 ${Math.max(footX + 40, (wallX + footX) / 2 + 112) - 24} 270`} role="img" aria-label={`A ladder ${long} ${unit} long leans on a wall. Its foot is ${out} ${unit} from the wall.`}>
      <defs>
        <linearGradient id="tl-ld-w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#D9D4C8" /><stop offset="1" stopColor="#F1EDE3" /></linearGradient>
        <linearGradient id="tl-ld-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E4DFD3" /><stop offset="1" stopColor="#FBFAF6" /></linearGradient>
      </defs>
      <rect x="54" y="6" width={wallX - 54} height={floorY - 6} fill="url(#tl-ld-w)" />
      {Array.from({ length: 11 }, (_, r) => (
        <path key={r} className="brick" d={`M54 ${26 + r * 20}H${wallX}M${r % 2 ? 64 : 74} ${6 + r * 20}v20`} />
      ))}
      <rect x="54" y={floorY} width={footX - 26} height="20" rx="3" fill="url(#tl-ld-f)" />
      <path className="edge" d={`M${wallX} 6V${floorY}H${footX + 28}`} />
      <path className="square" d={`M${wallX} ${floorY - 14}h14v14`} />
      <ellipse className="floor" cx={footX + 6} cy={floorY + 3} rx="18" ry="3.5" />
      <g className="lean">
        <line className="rail back" {...rail(-7)} />
        {Array.from({ length: rungs }, (_, i) => {
          const f = (i + 0.7) / (rungs + 0.4), x = wallX + (footX - wallX) * f, y = headY + (floorY - headY) * f
          return <line key={i} className="rung" x1={x + uy * 7} y1={y - ux * 7} x2={x - uy * 7} y2={y + ux * 7} />
        })}
        <line className="rail" {...rail(7)} />
      </g>
      <path className="ask" d={`M${wallX - 9} ${headY}h-7v${floorY - headY}h7`} />
      <text className="end" x={wallX - 40} y={(headY + floorY) / 2}>{up}</text>
      <path className="rule" d={`M${wallX} ${floorY + 24}v6h${footX - wallX}v-6`} />
      <text x={(wallX + footX) / 2} y={floorY + 41}>{out} {unit}</text>
      <text x={(wallX + footX) / 2 + 16} y={(headY + floorY) / 2 - 24} textAnchor="start" style={{ textAnchor: 'start' }}>{long} {unit}</text>
    </svg>
  )
}
