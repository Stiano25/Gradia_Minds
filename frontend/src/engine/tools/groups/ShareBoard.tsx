import { useMemo } from 'react'
import type { NsThing } from '../../packs/maths/numberSense/shared'
import { plateId } from '../../packs/maths/groups/sharePlates'
import { Badge, GROUP_COLOURS, Hit, Stage, SUN, ThingAt } from '../numberSense/art'
import { Ring } from '../numberSense/parts'
import type { NsRun } from '../numberSense/useNsRun'
import { BagArt, PlateArt, RectHit, groupLayout, pileLayout } from './art'

/**
 * The picture for sharing and grouping: a pile of things across the top, and below it either plates (sharing: the plates
 * are there, things are dealt onto them) or bags (grouping: each touch on the pile fills the next bag).
 * `placed` is how many things each plate has now; `bags` is how many bags are filled. The pile shrinks as things go out.
 */
export const ShareBoard = ({
  kind,
  n,
  b,
  total,
  thing,
  placed,
  bags,
  run,
  target,
  showGroups = true,
}: {
  kind: 'plates' | 'bags'
  n: number
  b: number
  total: number
  thing: NsThing
  placed: number[]
  bags: number
  run: NsRun
  target: string | null
  /** Plates are drawn from the start (sharing). Bags only when they are filled. */
  showGroups?: boolean
}) => {
  const pile = pileLayout(total)
  const L = useMemo(() => groupLayout(n, b), [n, b])
  const off = pile.h + 3
  const H = off + L.h
  const out = kind === 'plates' ? placed.reduce((a, c) => a + c, 0) : bags * b
  const remaining = Math.max(0, total - out)
  const plates = kind === 'plates'

  return (
    <Stage
      w={L.w}
      h={H}
      label={plates ? `${total} ${thing.many} to share onto ${n} plates` : `${total} ${thing.many} to put in bags of ${b}`}
      hits={
        <>
          {plates &&
            L.centres.map((c, i) => <Hit key={plateId(i)} w={L.w} h={H} x={c.x} y={c.y + off} size={L.r * 2} label={`Plate ${i + 1}`} onClick={() => run.onTap(plateId(i))} refCb={run.refFor(plateId(i))} disabled={!run.tapping} />)}
          {!plates && <RectHit w={L.w} h={H} x={0} y={0} width={pile.w} height={pile.h} label={`The pile of ${thing.many}`} onClick={() => run.onTap('pile')} refCb={run.refFor('pile')} disabled={!run.tapping} />}
        </>
      }
    >
      {target === 'pile' && <rect x={1} y={0.6} width={pile.w - 2} height={pile.h - 1.2} rx={3} fill="none" stroke={SUN} strokeWidth={1.3} strokeDasharray="2.4 1.6" aria-hidden />}
      {Array.from({ length: remaining }, (_, i) => {
        const p = pile.slot(i)
        return <ThingAt key={`pile-${i}`} id={thing.id} x={p.x} y={p.y} size={pile.size} />
      })}
      {showGroups &&
        plates &&
        L.centres.map((c, i) => {
          const colour = GROUP_COLOURS[i % GROUP_COLOURS.length]
          const label = run.labels[plateId(i)]
          return (
            <g key={plateId(i)}>
              <PlateArt x={c.x} y={c.y + off} r={L.r} colour={colour} lit={placed[i] > 0} />
              {target === plateId(i) && <Ring x={c.x} y={c.y + off} r={L.r + 1.6} />}
              {Array.from({ length: placed[i] ?? 0 }, (_, k) => {
                const p = L.slot(i, k)
                return <ThingAt key={k} id={thing.id} x={p.x} y={p.y + off} size={L.size} />
              })}
              {label !== undefined && <Badge x={c.x + L.r * 0.78} y={c.y - L.r * 0.78 + off} text={label} tone="purple" />}
            </g>
          )
        })}
      {!plates &&
        Array.from({ length: bags }, (_, i) => {
          const c = L.centres[i]
          const colour = GROUP_COLOURS[i % GROUP_COLOURS.length]
          return (
            <g key={`bag-${i}`}>
              <BagArt x={c.x} y={c.y + off} w={L.r * 1.9} h={L.r * 2} colour={colour} />
              {Array.from({ length: b }, (_, k) => {
                const p = L.slot(i, k)
                return <ThingAt key={k} id={thing.id} x={p.x} y={p.y + off + L.r * 0.1} size={L.size * 0.9} />
              })}
              <Badge x={c.x + L.r * 0.78} y={c.y - L.r * 0.78 + off} text={String(i + 1)} tone={i === bags - 1 ? 'sun' : 'purple'} />
            </g>
          )
        })}
    </Stage>
  )
}

/** How many things each plate has, from the plates the child touched (hist) and how many go on in each round. */
export const placedOnPlates = (hist: string[], n: number, chunks: number[]) => {
  const placed = Array.from({ length: n }, () => 0)
  hist.forEach((id, k) => {
    const g = Number(id.slice(1))
    if (id.startsWith('p') && g >= 0 && g < n) placed[g] += chunks[Math.floor(k / n)] ?? 0
  })
  return placed
}
