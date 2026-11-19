import { useState } from 'react'
import { SUN, INK, PURPLE, ThingAt } from './art'
import type { NsRun } from './useNsRun'

/** A new seed for "New": the page may own it (onNew) or the tool makes its own. */
export const useSeed = (seed: number, onNew?: () => void) => {
  const [own, setOwn] = useState(seed)
  return { sd: onNew ? seed : own, next: () => (onNew ? onNew() : setOwn((v) => v + 1)) }
}

/**
 * The thing to point at now: Show me names it as it plays it; Let me try always outlines the next tap; On my own
 * only after a miss. (The pulse on the button is done by useNsRun; this gives the outline in the picture.)
 */
export const nextTarget = (run: NsRun): string | null => {
  if (run.mode === 'show') return run.showTarget
  if (!run.tapping || !run.cur?.target) return null
  return run.S.guide.on ? run.cur.target(run.hist) : null
}

/** An outline round the next thing to touch (or the thing a question is about). */
export const Ring = ({ x, y, r, dashed = true }: { x: number; y: number; r: number; dashed?: boolean }) => (
  <circle cx={x} cy={y} r={r} fill="none" stroke={SUN} strokeWidth={1.3} strokeDasharray={dashed ? '2.4 1.6' : undefined} aria-hidden />
)

/** A touched or chosen thing, lit. */
export const Glow = ({ x, y, r }: { x: number; y: number; r: number }) => <circle cx={x} cy={y} r={r} fill="#FFF3D6" stroke={SUN} strokeWidth={0.8} aria-hidden />

/** Small dots, one for each thing counted so far (groups of five). Only what is counted is drawn, so it never gives the total away. */
export const Tally = ({ filled, colour = PURPLE, label }: { filled: number; colour?: string; label?: string }) => (
  <div className="flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1" aria-label={label ?? `${filled} counted`}>
    {Array.from({ length: Math.ceil(filled / 5) }, (_, g) => (
      <span key={g} className="flex gap-1">
        {Array.from({ length: Math.min(5, filled - g * 5) }, (_, i) => (
          <span key={i} className="h-3.5 w-3.5 rounded-full border border-white" style={{ background: colour }} />
        ))}
      </span>
    ))}
  </div>
)

/** A set of things in rows (five to a row up to 10; after that ten to a row, split into two fives). Returns the picture size too. */
export const gridSize = (n: number) => {
  const perRow = n <= 10 ? 5 : 10
  const sp = perRow === 5 ? 16 : 9.4
  return { perRow, sp, size: perRow === 5 ? 13 : 8.8, gap: perRow === 10 ? 3 : 0, rows: Math.ceil(n / perRow), w: 100, h: Math.ceil(n / perRow) * sp + 6 }
}

/** Where thing i sits in the grid (centre, in picture units). */
export const gridPos = (n: number, i: number) => {
  const g = gridSize(n)
  const inRow = Math.min(g.perRow, n - Math.floor(i / g.perRow) * g.perRow)
  const col = i % g.perRow
  const rowW = inRow * g.sp + (inRow > 5 ? g.gap : 0)
  const x0 = (100 - rowW) / 2 + g.sp / 2
  return { x: x0 + col * g.sp + (col >= 5 ? g.gap : 0), y: g.sp / 2 + 3 + Math.floor(i / g.perRow) * g.sp }
}

export const ThingsGrid = ({ id, n }: { id: string; n: number }) => {
  const g = gridSize(n)
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const { x, y } = gridPos(n, i)
        return <ThingAt key={i} id={id} x={x} y={y} size={g.size} />
      })}
    </>
  )
}

/** A number as hundreds (flats), tens (sticks) and ones (dots), in a 100 by 44 picture. */
export const NumberBlocks = ({ n }: { n: number }) => {
  const h = Math.floor(n / 100)
  const t = Math.floor(n / 10) % 10
  const o = n % 10
  return (
    <>
      {Array.from({ length: h }, (_, i) => {
        const x = 3 + (i % 3) * 14
        const y = 3 + Math.floor(i / 3) * 14
        return (
          <g key={`h${i}`}>
            <rect x={x} y={y} width={12} height={12} rx={1} fill="#EEE9F8" stroke={PURPLE} strokeWidth={0.7} />
            <line x1={x + 4} y1={y} x2={x + 4} y2={y + 12} stroke={PURPLE} strokeWidth={0.3} />
            <line x1={x + 8} y1={y} x2={x + 8} y2={y + 12} stroke={PURPLE} strokeWidth={0.3} />
            <line x1={x} y1={y + 4} x2={x + 12} y2={y + 4} stroke={PURPLE} strokeWidth={0.3} />
            <line x1={x} y1={y + 8} x2={x + 12} y2={y + 8} stroke={PURPLE} strokeWidth={0.3} />
          </g>
        )
      })}
      {Array.from({ length: t }, (_, i) => (
        <g key={`t${i}`}>
          <rect x={50 + i * 5} y={3} width={3.6} height={24} rx={0.8} fill="#8B73D1" stroke={INK} strokeWidth={0.35} />
          {Array.from({ length: 9 }, (_, k) => (
            <line key={k} x1={50 + i * 5} y1={3 + (k + 1) * 2.4} x2={53.6 + i * 5} y2={3 + (k + 1) * 2.4} stroke="#fff" strokeWidth={0.25} />
          ))}
        </g>
      ))}
      {Array.from({ length: o }, (_, i) => (
        <circle key={`o${i}`} cx={53 + (i % 5) * 6} cy={33 + Math.floor(i / 5) * 6} r={2.3} fill={SUN} stroke={INK} strokeWidth={0.35} />
      ))}
    </>
  )
}
