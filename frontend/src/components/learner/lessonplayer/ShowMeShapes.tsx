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
  const w = 104 / side, h = w * 0.56, d = w * 1.08 // half width, half depth, height of one block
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
    <svg className="tl-bd-shape cube" viewBox={`-12 0 344 ${bottom + 50}`} role="img" aria-label={`A cube made of ${side} layers. Each layer is ${side} rows of ${side} blocks.`}>
      <ellipse className="floor" cx={cx} cy={bottom} rx={side * w * 0.5} ry="9" />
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
      <text x={(lx + mx) / 2 - 36} y={(ly + my) / 2 + 36}>{label}</text>
      <text x={(mx + rx) / 2 + 36} y={(my + ry) / 2 + 36}>{label}</text>
      {/* the height covers every layer, the lifted one too */}
      <path className="rule" d={`M${rx + 7} ${ry}h6V${ry - side * d - lift}h-6`} />
      <text x={rx + 34} y={ry - (side * d + lift) / 2}>{label}</text>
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
    <svg className="tl-bd-shape ladder" viewBox={`24 2 ${Math.max(footX + 40, (wallX + footX) / 2 + 112) - 24} 288`} role="img" aria-label={`A ladder ${long} ${unit} long leans on a wall. Its foot is ${out} ${unit} from the wall.`}>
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
      <clipPath id="tl-ld-c"><rect x={wallX} y="0" width="320" height={floorY} /></clipPath>
      <g clipPath="url(#tl-ld-c)"><g className="lean">
        <line className="rail back" {...rail(-7)} />
        {Array.from({ length: rungs }, (_, i) => {
          const f = (i + 0.7) / (rungs + 0.4), x = wallX + (footX - wallX) * f, y = headY + (floorY - headY) * f
          return <line key={i} className="rung" x1={x + uy * 7} y1={y - ux * 7} x2={x - uy * 7} y2={y + ux * 7} />
        })}
        <line className="rail" {...rail(7)} />
      </g></g>
      <path className="ask" d={`M${wallX - 9} ${headY}h-7v${floorY - headY}h7`} />
      <text className="end" x={wallX - 40} y={(headY + floorY) / 2}>{up}</text>
      <path className="rule" d={`M${wallX} ${floorY + 24}v6h${footX - wallX}v-6`} />
      <text x={(wallX + footX) / 2} y={floorY + 49}>{out} {unit}</text>
      <text x={(wallX + footX) / 2 + 16} y={(headY + floorY) / 2 - 24} textAnchor="start" style={{ textAnchor: 'start' }}>{long} {unit}</text>
    </svg>
  )
}

/** A power written out: one tile for each copy of the base with × between, a colour for each power.
 * `join` runs the groups together as one product, for counting. In a division the bottom copies sit
 * under a bar and `cut` of them, with as many on top, are struck off in pairs. */
export function CopyTiles({ draw }: { draw: Extract<Draw, { copies: unknown }> }) {
  const { top, bottom, cut = 0, join } = draw.copies
  const said = (groups: typeof top) => groups.map((g) => `${g.n} copies of ${g.t}`).join(' times ')
  const all = [...top, ...(bottom ?? [])]
  // Tiles shrink as they grow in number, so a long row still fits a small phone in two lines.
  const many = join || bottom ? [top, bottom ?? []].some((gs) => gs.reduce((s, g) => s + g.n, 0) > 5) : all.some((g) => g.n > 5)
  const row = (groups: typeof top, under: boolean, key?: number) => {
    const tiles = groups.flatMap((g) => Array.from({ length: g.n }, () => g))
    return (
      <div className="tl-bd-row" key={key}>
        {tiles.map((g, i) => (
          <span key={i} className="tl-bd-tile" style={at(under ? i + 2 : i)}>
            <b className={`${g.c}${i < cut ? ' cut' : ''}`}>{g.t}</b>
            {i < tiles.length - 1 && <em>×</em>}
          </span>
        ))}
      </div>
    )
  }
  // Groups on their own lines, with the × between them on the line it joins from.
  const split = (groups: typeof top) => groups.flatMap((g, k) => [
    ...(k ? [<em key={`x${k}`} className="tl-bd-times">×</em>] : []),
    row([g], false, k),
  ])
  return (
    <div className={`tl-bd-copies${many ? ' many' : ''}`} role="img"
      aria-label={bottom ? `${said(top)}, divided by ${said(bottom)}.${cut ? ` ${cut} pairs cancel.` : ''}` : `${said(top)}.`}>
      {bottom || join ? row(top, false) : split(top)}
      {bottom && <i className="tl-bd-over" />}
      {bottom && row(bottom, true)}
    </div>
  )
}

const sideText = (side: string) => (side === '?' ? 'an unknown length' : side)

// A label inside a shape, with a fraction stacked as the rest of the player shows it.
function Inside({ x, y, text }: { x: number; y: number; text: string }) {
  const f = /^(\d+)\/(\d+)(?: (.+))?$/.exec(text)
  if (!f) return <text className="in" x={x} y={y}>{text}</text>
  const [, top, bottom, unit] = f, w = Math.max(top.length, bottom.length) * 15 + 6, mid = unit ? x - 18 : x
  return (
    <g>
      <text className="in" x={mid} y={y - 17}>{top}</text>
      <path className="bar" d={`M${mid - w / 2} ${y}h${w}`} />
      <text className="in" x={mid} y={y + 19}>{bottom}</text>
      {unit && <text className="in" x={mid + w / 2 + 24} y={y}>{unit}</text>}
    </g>
  )
}

/** A square with its sides labelled, for numbers too big or too broken to count in tiles. */
export function PlainSquare({ draw }: { draw: Extract<Draw, { square: unknown }> }) {
  const { side, inside } = draw.square
  const x = 62, y = 40, S = 220
  return (
    <svg className="tl-bd-shape square" viewBox="0 0 320 278" role="img" aria-label={`A square. Each side is ${sideText(side)}.${inside ? ` Inside: ${inside}.` : ''}`}>
      <defs><linearGradient id="tl-ps-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8EF0B5" /><stop offset="1" stopColor="#17BC5B" /></linearGradient></defs>
      <ellipse className="floor" cx={x + S / 2} cy={y + S + 13} rx={S / 2 + 8} ry="9" />
      <g className="lid-in">
        <rect className="under g" x={x} y={y + 6} width={S} height={S} rx="14" />
        <rect x={x} y={y} width={S} height={S} rx="14" fill="url(#tl-ps-g)" />
        <rect className="shine" x={x + 16} y={y + 10} width={S - 32} height="9" rx="4.5" />
      </g>
      {inside && <Inside x={x + S / 2} y={y + S / 2} text={inside} />}
      <path className="rule" d={`M${x} ${y - 9}v-6h${S}v6`} />
      <text className={side === '?' ? 'end' : undefined} x={x + S / 2} y={y - 30}>{side}</text>
      <path className="rule" d={`M${x - 9} ${y}h-6v${S}h6`} />
      <text className={side === '?' ? 'end' : undefined} x={x - 34} y={y + S / 2} transform={side === '?' ? undefined : `rotate(-90 ${x - 34} ${y + S / 2})`}>{side}</text>
    </svg>
  )
}

/** A cube with its three edges labelled. */
export function PlainCube({ draw }: { draw: Extract<Draw, { box: unknown }> }) {
  const { side, inside } = draw.box
  const cx = 160, w = 100, h = 54, d = 112, top = 16
  const t = [cx, top], l = [cx - w, top + h], m = [cx, top + 2 * h], r = [cx + w, top + h]
  const down = ([x, y]: number[]) => [x, y + d]
  const q = side === '?' ? 'end' : undefined
  return (
    <svg className="tl-bd-shape box" viewBox="-12 0 344 290" role="img" aria-label={`A cube. Each edge is ${sideText(side)}.${inside ? ` Inside: ${inside}.` : ''}`}>
      <ellipse className="floor" cx={cx} cy={top + 2 * h + d} rx={w * 0.48} ry="9" />
      <g className="lid-in">
        <polygon points={pts([t, r, m, l])} fill="#A9F4C8" />
        <polygon points={pts([l, m, down(m), down(l)])} fill="#17BC5B" />
        <polygon points={pts([m, r, down(r), down(m)])} fill="#0C8A41" />
        <polyline className="seam" points={pts([l, m, r])} />
        <polyline className="seam" points={pts([m, down(m)])} />
      </g>
      {inside && <text className="in" x={cx} y={top + h}>{inside}</text>}
      <text className={q} x={cx - w / 2 - 34} y={top + h * 1.5 + d + 32}>{side}</text>
      <text className={q} x={cx + w / 2 + 34} y={top + h * 1.5 + d + 32}>{side}</text>
      <path className="rule" d={`M${cx + w + 7} ${top + h}h6v${d}h-6`} />
      <text className={q} x={cx + w + 36} y={top + h + d / 2}>{side}</text>
    </svg>
  )
}

/** A right triangle: two known sides, and the long side asked for. */
export function Triangle({ draw }: { draw: Extract<Draw, { tri: unknown }> }) {
  const { a, b, unit } = draw.tri
  const run = Math.max(a, b * 0.6), rise = Math.max(b, a * 0.45)
  const k = Math.min(230 / run, 170 / rise)
  const x0 = 64, y1 = 30 + rise * k, x1 = x0 + run * k, y0 = 30
  return (
    <svg className="tl-bd-shape tri" viewBox={`0 0 ${x1 + 26} ${y1 + 62}`} role="img" aria-label={`A right triangle with sides ${a} ${unit} and ${b} ${unit}. The long side is asked.`}>
      <defs><linearGradient id="tl-tr-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3C4" /><stop offset="1" stopColor="#FFDF6B" /></linearGradient></defs>
      <ellipse className="floor" cx={(x0 + x1) / 2} cy={y1 + 7} rx={(x1 - x0) / 2} ry="6" />
      <polygon className="lid-in" points={pts([[x0, y0], [x0, y1], [x1, y1]])} fill="url(#tl-tr-g)" />
      <path className="edge" d={`M${x0} ${y0}V${y1}H${x1}`} />
      <path className="square" d={`M${x0} ${y1 - 14}h14v14`} />
      <path className="long" d={`M${x0} ${y0}L${x1} ${y1}`} />
      <text className="end" x={(x0 + x1) / 2 + 22} y={(y0 + y1) / 2 - 18}>?</text>
      <path className="rule" d={`M${x0} ${y1 + 16}v6h${x1 - x0}v-6`} />
      <text x={(x0 + x1) / 2} y={y1 + 46}>{a} {unit}</text>
      <path className="rule" d={`M${x0 - 10} ${y0}h-6v${y1 - y0}h6`} />
      <text x={x0 - 32} y={(y0 + y1) / 2} transform={`rotate(-90 ${x0 - 32} ${(y0 + y1) / 2})`}>{b} {unit}</text>
    </svg>
  )
}
