import { useId, type ReactNode } from 'react'

/**
 * The drawing on a learner card, one per lesson family (ported from the approved
 * app-concepts drawings: common.py and c1v2.py).
 *
 * Three looks:
 *  - earned: full colour, the lesson is learned
 *  - ink: started. Pencil drawing in dark lines, darker than the sketch
 *  - sketch: not started yet. Faint grey dashes
 *
 * Families without their own drawing yet (WHL, ALGEX, LINEQ, INEQ, GRAPH, MATRIX,
 * LENGTH, AREA ...) get the neutral dashed grid in the same three looks.
 */

export type CardState = 'earned' | 'ink' | 'sketch'
export type CardTint = 'mint' | 'yel' | 'warm' | 'neutral'

const INK = '#14111F'
const PENCIL = '#8f8c9c'
const DASH = '3 3'

/** Soft background colour behind the drawing when the card is coloured or started. */
export const tintFor = (familyId?: string | null): CardTint => {
  switch (familyId) {
    case 'RATIO':
    case 'DEC':
      return 'mint'
    case 'INT':
    case 'POW':
      return 'yel'
    case 'FRAC':
      return 'warm'
    default:
      return 'neutral'
  }
}

const clean = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '')

type Pt = [number, number]
const iso = (x: number, y: number, z: number, s: number, ox: number, oy: number): Pt => [ox + (x - y) * s * 0.866, oy + (x + y) * s * 0.5 - z * s]
const pts = (p: Pt[]) => p.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')

const Svg = ({ viewBox, className, children }: { viewBox: string; className?: string; children: ReactNode }) => (
  <svg className={`lc-art ${className ?? ''}`.trim()} viewBox={viewBox} width="100%" height="100%" aria-hidden focusable="false">
    {children}
  </svg>
)

/* ---------------- RATIO: 12 green counters over 18 yellow, grouped in sixes ---------------- */
const Counters = ({ state }: { state: CardState }) => {
  const u = clean(useId())
  const r = 8
  const step = 2 * r + 2.4
  const group = 6 * step
  const row = (n: number, y: number, fill: string, keyBase: string) => {
    const out: ReactNode[] = []
    let x = 14 + r
    for (let i = 0; i < n; i++) {
      if (i && i % 6 === 0) x += 12
      out.push(<ellipse key={`${keyBase}s${i}`} cx={x + 2} cy={y + r + 1} rx={r * 0.9} ry={2.6} fill="rgba(20,17,31,.18)" />)
      out.push(<circle key={`${keyBase}c${i}`} cx={x} cy={y} r={r} fill={`url(#${u}${fill})`} stroke={INK} strokeWidth={1.2} />)
      x += step
    }
    return { out, x }
  }
  const a = row(12, 44, 'cg', 'a')
  const b = row(18, 104, 'cy', 'b')
  return (
    <Svg viewBox="0 10 415 140" className={state === 'earned' ? '' : `lc-pencil-${state}`}>
      <defs>
        <radialGradient id={`${u}cg`} cx="35%" cy="30%">
          <stop offset="0" stopColor="#7CF0B0" />
          <stop offset=".6" stopColor="#05BE55" />
          <stop offset="1" stopColor="#027A3B" />
        </radialGradient>
        <radialGradient id={`${u}cy`} cx="35%" cy="30%">
          <stop offset="0" stopColor="#FFF0A8" />
          <stop offset=".6" stopColor="#FFC81E" />
          <stop offset="1" stopColor="#C79300" />
        </radialGradient>
      </defs>
      {a.out}
      {b.out}
      {[0, 1].map((g) => {
        const x0 = 14 + g * (group + 12) - 3
        return <path key={`ga${g}`} d={`M${x0} 62 q${group / 2} 10 ${group} 0`} stroke={INK} strokeWidth={1.3} fill="none" opacity={0.45} />
      })}
      {[0, 1, 2].map((g) => {
        const x0 = 14 + g * (group + 12) - 3
        return <path key={`gb${g}`} d={`M${x0} 122 q${group / 2} 10 ${group} 0`} stroke={INK} strokeWidth={1.3} fill="none" opacity={0.45} />
      })}
      <text x={a.x + 6} y={50} fontFamily="Encode Sans" fontWeight={600} fontSize={17} fill={INK}>12</text>
      <text x={b.x + 6} y={110} fontFamily="Encode Sans" fontWeight={600} fontSize={17} fill={INK}>18</text>
    </Svg>
  )
}

/* ---------------- INT and DEC: a number line with one hop ---------------- */
const NumberLine = ({ state, dec }: { state: CardState; dec?: boolean }) => {
  const u = clean(useId())
  const w = 200
  const lo = dec ? 0 : -4
  const hi = dec ? 10 : 4
  const hop: Pt = [-3, 2]
  const n = hi - lo
  const step = (w - 40) / n
  const ticks: ReactNode[] = []
  for (let i = 0; i <= n; i++) {
    const x = 20 + i * step
    const v = lo + i
    const lab = dec ? (3.4 + i * 0.01).toFixed(2) : String(v).replace('-', '−')
    const big = dec && (i === 0 || i === n)
    ticks.push(<line key={`t${i}`} x1={x} y1={!dec || big ? 78 : 80} x2={x} y2={90} stroke={INK} strokeWidth={big || !dec ? 1.6 : 1} />)
    if (!dec || big || i === 5) {
      ticks.push(
        <text key={`l${i}`} x={x} y={110} textAnchor="middle" fontFamily="Lexend" fontSize={dec ? 10 : 11} fill={INK}>
          {lab}
        </text>,
      )
    }
  }
  let hopArt: ReactNode
  if (dec) {
    const x = 20 + 7 * step
    hopArt = (
      <>
        <circle cx={x} cy={84} r={6} fill="#FFC81E" stroke={INK} strokeWidth={1.4} />
        <path d={`M${x} 70 Q${(x + 20 + n * step) / 2} 36 ${20 + n * step} 72`} stroke="#05BE55" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      </>
    )
  } else {
    const a = 20 + (hop[0] - lo) * step
    const b = a + hop[1] * step
    hopArt = (
      <>
        <circle cx={a} cy={84} r={5.5} fill="#fff" stroke={INK} strokeWidth={1.6} />
        <path d={`M${a} 74 Q${(a + b) / 2} 30 ${b} 74`} stroke="#05BE55" strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d={`M${b - 6} 66 L${b} 75 L${b + 5} 66`} stroke="#05BE55" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={b} cy={84} r={6} fill="#05BE55" stroke={INK} strokeWidth={1.4} />
      </>
    )
  }
  return (
    <Svg viewBox="0 20 200 130" className={state === 'earned' ? '' : `lc-pencil-${state}`}>
      <defs>
        <filter id={`${u}b`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={4} />
        </filter>
      </defs>
      <rect x={14} y={88} width={w - 28} height={10} rx={5} fill={INK} opacity={0.1} filter={`url(#${u}b)`} />
      <line x1={14} y1={84} x2={w - 14} y2={84} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      {ticks}
      {hopArt}
    </Svg>
  )
}

/* ---------------- POW: a square made of nine tiles ---------------- */
const Tiles = ({ state }: { state: CardState }) => {
  const n = 3
  const s = 26
  const ox = 100
  const oy = 75 - (n * s) / 2 + 6
  const tiles: ReactNode[] = []
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const t = [iso(x, y, 0, s, ox, oy), iso(x + 1, y, 0, s, ox, oy), iso(x + 1, y + 1, 0, s, ox, oy), iso(x, y + 1, 0, s, ox, oy)]
      const key = `${x}${y}`
      if (state === 'sketch') tiles.push(<polygon key={key} points={pts(t)} fill="none" stroke={PENCIL} strokeWidth={1.1} strokeDasharray={DASH} strokeLinejoin="round" />)
      else if (state === 'ink') tiles.push(<polygon key={key} points={pts(t)} fill="#fff" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />)
      else tiles.push(<polygon key={key} points={pts(t)} fill={(x + y) % 2 === 0 ? '#FFE07A' : '#FFD24A'} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />)
    }
  }
  const walls =
    state === 'sketch' ? null : (
      <>
        <polygon
          points={pts([iso(n, 0, 0, s, ox, oy), iso(n, n, 0, s, ox, oy), iso(n, n, -0.3, s, ox, oy), iso(n, 0, -0.3, s, ox, oy)])}
          fill={state === 'ink' ? '#D3D0DC' : '#B88900'}
          stroke={INK}
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
        <polygon
          points={pts([iso(0, n, 0, s, ox, oy), iso(n, n, 0, s, ox, oy), iso(n, n, -0.3, s, ox, oy), iso(0, n, -0.3, s, ox, oy)])}
          fill={state === 'ink' ? '#E6E4EC' : '#D9A200'}
          stroke={INK}
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
      </>
    )
  return (
    <Svg viewBox="0 0 200 150">
      {walls}
      {tiles}
    </Svg>
  )
}

/* ---------------- FRAC: a chapati cut in four, three parts shown ---------------- */
const Chapati = ({ state, parts = 4, filled = 3 }: { state: CardState; parts?: number; filled?: number }) => {
  const u = clean(useId())
  const w = 200
  const h = 150
  const cx = w / 2
  const cy = h / 2 - 4
  const r = Math.min(w, h) / 2 - 18
  const ry = r * 0.62
  const wedges: ReactNode[] = []
  for (let i = 0; i < parts; i++) {
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / parts
    const a1 = a0 + (2 * Math.PI) / parts
    const p0: Pt = [cx + r * Math.cos(a0), cy + ry * Math.sin(a0)]
    const p1: Pt = [cx + r * Math.cos(a1), cy + ry * Math.sin(a1)]
    const d = `M${cx},${cy} L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${r},${ry} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)} Z`
    if (state === 'sketch') wedges.push(<path key={i} d={d} fill="none" stroke={PENCIL} strokeWidth={1.3} strokeDasharray={DASH} strokeLinejoin="round" />)
    else if (state === 'ink') wedges.push(<path key={i} d={d} fill="#FBF8F2" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />)
    else wedges.push(<path key={i} d={d} fill={i < filled ? '#F2C37A' : '#FBEBD0'} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />)
  }
  return (
    <Svg viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <filter id={`${u}b`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={4} />
        </filter>
      </defs>
      {state === 'earned' ? <ellipse cx={cx + 10} cy={cy + r * 0.55 + 10} rx={r * 1.02} ry={r * 0.42} fill="rgba(20,17,31,.16)" filter={`url(#${u}b)`} /> : null}
      {state === 'sketch' ? (
        <ellipse cx={cx} cy={cy} rx={r} ry={ry} fill="none" stroke={PENCIL} strokeWidth={1.1} strokeDasharray={DASH} />
      ) : (
        <>
          <ellipse cx={cx} cy={cy + 7} rx={r} ry={ry} fill={state === 'ink' ? '#E6E4EC' : '#B9742E'} stroke={INK} strokeWidth={1.4} />
          <rect x={cx - r} y={cy} width={2 * r} height={7} fill={state === 'ink' ? '#E6E4EC' : '#B9742E'} />
          <path d={`M${cx - r},${cy} v7 M${cx + r},${cy} v7`} stroke={INK} strokeWidth={1.4} />
        </>
      )}
      {wedges}
      {state === 'earned' ? (
        <>
          {[
            [-30, -8],
            [18, -18],
            [26, 14],
            [-12, 18],
            [-44, 10],
            [40, -4],
          ].map(([dx, dy], i) => (
            <ellipse key={i} cx={cx + dx} cy={cy + dy} rx={5} ry={2.4} fill="#C98F45" opacity={0.55} />
          ))}
          <ellipse cx={cx - r * 0.35} cy={cy - ry * 0.45} rx={r * 0.35} ry={ry * 0.18} fill="#fff" opacity={0.25} />
        </>
      ) : null}
    </Svg>
  )
}

/* ---------------- everything else: a neutral dashed grid in the same style ---------------- */
const Grid = ({ state }: { state: CardState }) => {
  const cells: ReactNode[] = []
  const size = 36
  const gap = 8
  const x0 = (200 - (4 * size + 3 * gap)) / 2
  const y0 = (150 - (3 * size + 2 * gap)) / 2
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = x0 + col * (size + gap)
      const y = y0 + row * (size + gap)
      if (state === 'sketch') cells.push(<rect key={`${row}${col}`} x={x} y={y} width={size} height={size} rx={6} fill="none" stroke={PENCIL} strokeWidth={1.1} strokeDasharray={DASH} />)
      else if (state === 'ink') cells.push(<rect key={`${row}${col}`} x={x} y={y} width={size} height={size} rx={6} fill="#fff" stroke={INK} strokeWidth={1.4} />)
      else cells.push(<rect key={`${row}${col}`} x={x} y={y} width={size} height={size} rx={6} fill={(row + col) % 2 === 0 ? '#EDE9FB' : '#DDD5F7'} stroke={INK} strokeWidth={1.3} />)
    }
  }
  return <Svg viewBox="0 0 200 150">{cells}</Svg>
}

export const FamilyArt = ({ familyId, state }: { familyId?: string | null; state: CardState }) => {
  switch (familyId) {
    case 'RATIO':
      return <Counters state={state} />
    case 'INT':
      return <NumberLine state={state} />
    case 'DEC':
      return <NumberLine state={state} dec />
    case 'POW':
      return <Tiles state={state} />
    case 'FRAC':
      return <Chapati state={state} />
    default:
      return <Grid state={state} />
  }
}
