import type { ReactNode } from 'react'
import { ThingAt } from '../numberSense/art'

/**
 * Drawing helpers for the groups tools (equal groups, arrays, skip counting line, times ten). Things, the stage, the
 * tappable spots, rings and badges all come from the number sense art; this file only adds what groups need: where
 * groups and their things sit, a tappable bar for a whole row, and a thing that glides to a new place.
 */

export type GroupLayout = {
  w: number
  h: number
  r: number
  centres: { x: number; y: number }[]
  /** The place of thing k in group g (the same places for every group, so a thing can move into a free place). */
  slot: (g: number, k: number) => { x: number; y: number }
  /** How big a thing is drawn. */
  size: number
}

/** n groups as rings in rows of up to three, each with room for `maxSize` things. The picture is w by h. */
export const groupLayout = (n: number, maxSize: number): GroupLayout => {
  const w = 120
  const perRow = n <= 3 ? n : n === 4 ? 2 : 3
  const rows = Math.ceil(n / perRow)
  const cellW = w / perRow
  const cellH = rows === 1 ? 54 : 44
  const r = Math.min(cellW / 2 - 3, (cellH - 12) / 2)
  const centres = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / perRow)
    const inRow = Math.min(perRow, n - row * perRow)
    const offset = ((perRow - inRow) * cellW) / 2
    return { x: offset + (i % perRow) * cellW + cellW / 2, y: row * cellH + r + 3 }
  })
  const cols = maxSize <= 3 ? Math.max(1, maxSize) : maxSize <= 6 ? Math.ceil(maxSize / 2) : 5
  const lines = Math.ceil(maxSize / cols)
  const pitch = Math.min((r * 1.6) / cols, (r * 1.6) / lines, 12)
  return {
    w,
    h: rows * cellH + 2,
    r,
    centres,
    size: pitch * 0.92,
    slot: (g, k) => ({
      x: centres[g].x + ((k % cols) - (cols - 1) / 2) * pitch,
      y: centres[g].y + (Math.floor(k / cols) - (lines - 1) / 2) * pitch,
    }),
  }
}

/** A thing that glides from where it started by (dx, dy) when `moved` turns on. */
export const Glide = ({ id, x, y, size, dx = 0, dy = 0, moved }: { id: string; x: number; y: number; size: number; dx?: number; dy?: number; moved: boolean }) => (
  <g className="motion-reduce:!transition-none" style={{ transform: moved ? `translate(${x + dx}px, ${y + dy}px)` : `translate(${x}px, ${y}px)`, transition: 'transform 0.9s ease-in-out' }}>
    <ThingAt id={id} x={0} y={0} size={size} />
  </g>
)

/** A tappable bar over the picture (a whole row): from x, y, `width` across and `height` down, in the picture's units. */
export const RectHit = ({
  w,
  h,
  x,
  y,
  width,
  height,
  label,
  onClick,
  refCb,
  disabled,
}: {
  w: number
  h: number
  x: number
  y: number
  width: number
  height: number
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
    className="absolute rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
    style={{ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%`, width: `${(width / w) * 100}%`, height: `${(height / h) * 100}%` }}
  />
)

/** A line of words under the picture (groups of, in each group, altogether). */
export const WordsLine = ({ children }: { children: ReactNode }) => <p className="font-brand-body text-lg font-bold text-brand-purple">{children}</p>

/** The sum line under the picture. */
export const SumLine = ({ children }: { children: ReactNode }) => <p className="font-brand text-2xl font-bold text-brand-ink">{children}</p>
