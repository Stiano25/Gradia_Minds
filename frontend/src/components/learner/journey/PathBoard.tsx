import { useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Award, Lock } from 'lucide-react'
import type { PathMap } from '@/types'
import { CARD, CARD_BODY, CARD_HEAD, CARD_LINK, CARD_META, CARD_TITLE, CHIP } from './cards'
import { Road } from './Road'
import { Scenery } from './Scenery'
import { BadgeSpot, JourneyStop, LabelPill, TEXT_FONT, TITLE_FONT } from './Stop'
import { StopHint } from './StopHint'
import {
  focusSectionIndex,
  guidedView,
  isGuided,
  estimateLabelWidth,
  roadFraction,
  solveLabels,
  statusOf,
  stopBox,
  tagBox,
  useEvScale,
  useMeasuredWidth,
  type Box,
  type LabelRequest,
  type Pt,
  type StopStatus,
} from './model'

const BOARD_BASE = 440
const BADGE_BASE = 84

type Item =
  | { kind: 'step'; id: string; title: string; status: StopStatus; stars: number | null; prevTitle?: string }
  | { kind: 'badge'; id: string; title: string; earned: boolean; section: string }

/** Home board: a window of steps flowing across sections on one winding road, left to right. */
export const PathBoard = ({ map: rawMap, younger }: { map: PathMap; younger: boolean }) => {
  const guided = isGuided(rawMap)
  const map = useMemo(() => guidedView(rawMap), [rawMap])
  const bodyRef = useRef<HTMLDivElement>(null)
  const sc = useEvScale()
  const width = useMeasuredWidth(bodyRef)
  const narrow = width > 0 && width < 520
  const BOARD_H = Math.round((narrow ? 270 : BOARD_BASE) * (narrow ? 1 : sc))
  const scale = narrow ? 0.85 : (younger ? 1.15 : 1) * sc
  const BADGE_SIZE = Math.round(BADGE_BASE * sc)
  const target = narrow ? 3 : younger ? 4 : 5

  const fi = focusSectionIndex(map)
  const section = map.sections[fi]

  const layout = useMemo(() => {
    if (!section || width <= 0) return null
    const flat = map.sections.flatMap((sec, si) => sec.steps.map((st) => ({ st, si })))
    if (flat.length === 0) return null
    const cur = flat.findIndex((f) => f.st.id === map.currentStepId)
    const open = flat.findIndex((f) => f.st.state !== 'done')
    const anchor = cur >= 0 ? cur : open >= 0 ? open : flat.length - 1
    const badgeFor = (si: number): Item => {
      const sec = map.sections[si]
      return {
        kind: 'badge',
        id: `badge-${sec.key}`,
        title: `${sec.title} badge`,
        earned: sec.total > 0 && sec.done === sec.total,
        section: sec.title,
      }
    }
    // Previous stop, current stop, then onward across sections; a section's badge sits at its end.
    const items: Item[] = []
    let lastSi: number | null = null
    let k = Math.max(0, anchor - 1)
    for (; k < flat.length && items.length < target; k++) {
      if (lastSi !== null && flat[k].si !== lastSi) {
        items.push(badgeFor(lastSi))
        if (items.length >= target) break
      }
      const f = flat[k]
      items.push({ kind: 'step', id: f.st.id, title: f.st.title, status: statusOf(f.st, map.currentStepId), stars: f.st.stars, prevTitle: flat[k - 1]?.st.title })
      lastSi = f.si
    }
    if (k >= flat.length && lastSi !== null && items.length < target) items.push(badgeFor(lastSi))

    const n = items.length
    const padFor = (it: Item) => Math.max(narrow ? 72 : 72, Math.min(narrow ? 72 : 96, estimateLabelWidth(it.title) / 2 + 12))
    const x0 = Math.max(width * 0.1, padFor(items[0]))
    const x1 = Math.min(width * 0.9, width - padFor(items[n - 1]))
    const mid = narrow ? 135 : Math.round(205 * sc)
    const amp = narrow ? 30 : Math.round(58 * sc)
    const pts: Pt[] = items.map((_, i) => ({
      x: n === 1 ? width / 2 : x0 + ((x1 - x0) * i) / (n - 1),
      y: mid + (i % 2 === 0 ? -amp : amp),
    }))
    const boxes: Box[] = items.map((it, i) =>
      it.kind === 'step'
        ? stopBox(pts[i].x, pts[i].y, it.status, scale)
        : { x: pts[i].x - BADGE_SIZE / 2, y: pts[i].y - BADGE_SIZE / 2, w: BADGE_SIZE, h: BADGE_SIZE },
    )
    const obstacles: Box[] = [
      ...boxes,
      ...items.flatMap((it, i) => (it.kind === 'step' && it.status === 'current' ? [tagBox(boxes[i])] : [])),
    ]
    const reqs: LabelRequest[] = items.map((it, i) => ({
      id: it.id,
      text: it.title,
      anchor: boxes[i],
      prefer: ['below', 'above', 'right', 'left'],
    }))
    // Current stop first so its label gets the best side; its tag keeps "above" free.
    const order = [...reqs].sort((a, b) => {
      const ca = items.find((it) => it.id === a.id)
      const cb = items.find((it) => it.id === b.id)
      return Number(cb?.kind === 'step' && cb.status === 'current') - Number(ca?.kind === 'step' && ca.status === 'current')
    })
    for (const r of order) {
      const it = items.find((x) => x.id === r.id)
      if (it?.kind === 'step' && it.status === 'current') r.prefer = ['below', 'right', 'left', 'above']
    }
    // Phones: only the current stop is captioned; the rest show colour only.
    const wanted = narrow ? order.filter((q) => items.some((it) => it.id === q.id && it.kind === 'step' && it.status === 'current')) : order
    const labels = solveLabels(wanted, obstacles, width, BOARD_H, { maxW: narrow ? width - 24 : Math.min(Math.round(180 * sc), width - 24) })
    const progIdx = items.findIndex((it) => it.kind === 'step' && it.status === 'current')
    // badge spots count as stops: an earned badge is a finished stop
    const lastDone = items.reduce((acc, it, i) => ((it.kind === 'step' && it.status === 'done') || (it.kind === 'badge' && it.earned) ? i : acc), -1)
    const roadPts = [{ x: -30, y: pts[0].y }, ...pts]
    const upTo = (progIdx >= 0 ? progIdx : lastDone) + 1
    // done colour runs from the left edge to the current stop only (or the last finished stop when there is no current one)
    const frac = upTo > 0 ? roadFraction(roadPts, upTo) : 0
    const curIdx = items.findIndex((it) => it.kind === 'step' && it.status === 'current')
    const next = items.slice(curIdx + 1).find((it) => it.kind === 'step')
    return { items, pts, boxes, labels, roadPts, frac, next: curIdx >= 0 && next ? next.title : null }
  }, [map, section, width, scale, target, sc, BOARD_H, BADGE_SIZE, narrow])

  if (!section) return null

  return (
    <section className={`${CARD} min-w-0 overflow-hidden`} aria-label="My path">
      <header className={CARD_HEAD}>
        <h2 className={`${CARD_TITLE} shrink-0`} style={TITLE_FONT}>
          My path
        </h2>
        {guided ? (
          <span className={`${CARD_META} min-w-0 max-w-[45vw] truncate sm:max-w-none`} style={TEXT_FONT}>
            {section.title}
          </span>
        ) : (
          <span className={`${CHIP} min-w-0 max-w-[45vw] bg-[var(--gradia-green)] text-[var(--gradia-ink)] sm:max-w-none`} style={TEXT_FONT}>
            <span className="truncate">{section.title}</span>
          </span>
        )}
        <span className={`${CARD_META} hidden min-[400px]:inline`} style={TEXT_FONT}>
          {section.done} of {section.total} done
        </span>
        <Link to="/learner/lessons" className={`ml-auto shrink-0 ${CARD_LINK}`} style={TEXT_FONT}>
          <span className="sm:hidden">See all →</span>
          <span className="hidden sm:inline">See my whole path →</span>
        </Link>
      </header>
      <div ref={bodyRef} className="relative overflow-hidden bg-[#E7F9EE]" style={{ height: BOARD_H }}>
        {layout && !narrow && <Scenery skyTop={8} />}
        {layout && <Road points={layout.roadPts} width={width} height={BOARD_H} doneFraction={layout.frac} />}
        {layout && layout.items.map((it, i) => {
          const bx = layout.boxes[i]
          const info = it.kind === 'step'
            ? { title: it.title, status: it.status, unlockAfter: it.prevTitle }
            : { title: it.title, status: 'badge' as const, earned: it.earned, sectionTitle: it.section }
          return (
            <StopHint key={it.id} info={info} x={layout.pts[i].x} top={bx.y} bottom={bx.y + bx.h} boxW={bx.w}>
              {it.kind === 'step' ? (
                <JourneyStop x={layout.pts[i].x} y={layout.pts[i].y} status={it.status} scale={scale} title={it.title} stars={it.stars} />
              ) : (
                <BadgeSpot x={layout.pts[i].x} y={layout.pts[i].y} size={BADGE_SIZE} earned={it.earned} />
              )}
            </StopHint>
          )
        })}
        {layout && layout.items.map((it) => {
          const box = layout.labels[it.id]
          if (!box) return null
          return it.kind === 'step' ? (
            <LabelPill key={`l-${it.id}`} box={box} text={it.title} status={it.status} interactive={it.status === 'current'} />
          ) : (
            <LabelPill key={`l-${it.id}`} box={box} text={it.title} status="badge" />
          )
        })}
      </div>
      {narrow && layout?.next ? (
        <p className="border-t border-[#F0EEED] px-3 py-2 text-[14px] text-[#6C727F]" style={TEXT_FONT}>
          Next: {layout.next}
        </p>
      ) : null}
    </section>
  )
}

/** Right rail on Home: stars and one badge slot per section. */
export const PathRail = ({ map }: { map: PathMap }) => {
  const sc = useEvScale()
  return (
    <aside className="space-y-[calc(16_*_var(--ev-s))]">
      <section className={CARD} aria-label="Badges">
        <div className={CARD_HEAD}>
          <h2 className={CARD_TITLE} style={TITLE_FONT}>
            Badges
          </h2>
        </div>
        <ul className={`${CARD_BODY} grid grid-cols-4 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(64px,1fr))] sm:gap-[calc(12_*_var(--ev-s))]`}>
          {map.sections.map((s) => {
            const got = s.total > 0 && s.done === s.total
            return (
              <li key={s.key} className="flex flex-col items-center gap-[calc(6_*_var(--ev-s))] text-center" title={s.title}>
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full sm:h-[calc(52_*_var(--ev-s))] sm:w-[calc(52_*_var(--ev-s))]"
                  style={
                    got
                      ? { background: 'radial-gradient(circle at 40% 30%, #FFCD6B, #FFC81E)' }
                      : { border: '2px dashed #D2F0DF', background: '#E7F9EE' }
                  }
                >
                  {got ? <Award size={Math.round(26 * sc)} color="#14111F" strokeWidth={2.4} /> : <Lock size={Math.round(20 * sc)} color="#6C727F" strokeWidth={2.6} />}
                </span>
                <span className="line-clamp-2 text-[12px] leading-tight sm:text-[max(14px,calc(14_*_var(--ev-s)))] text-[#5F5C6E]" style={TEXT_FONT}>
                  {s.title}
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </aside>
  )
}
