import { useEffect, useMemo, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, Lock, Play } from 'lucide-react'
import type { PathMap, PathMapSection } from '@/types'
import { useLearnerPathMap } from '@/hooks/useLearnerPathMap'
import { CARD, CARD_HEAD, CARD_TITLE } from './cards'
import { StopHint } from './StopHint'
import { Road } from './Road'
import { Scenery } from './Scenery'
import { JourneyError, JourneySkeleton } from './JourneyStates'
import { BadgeSpot, JourneyStop, LabelPill, TEXT_FONT, TITLE_FONT } from './Stop'
import {
  LEARN_PATH,
  focusSectionIndex,
  guidedView,
  isGuided,
  progressIndex,
  roadFraction,
  solveLabels,
  statusOf,
  stopBox,
  useElementWidth,
  useEvScale,
  type Box,
  type LabelRequest,
  type Pt,
} from './model'

const HEADER_BASE = 124
const STEP_GAP = 120
const BADGE_SIZE = 96
const TAIL = 150
const GROUND = 56

const sectionHeight = (n: number, firstY: number, gap: number, tail: number) => firstY + n * gap + tail

const SectionBlock = ({
  map,
  index,
  width,
  guided = false,
}: {
  map: PathMap
  index: number
  width: number
  guided?: boolean
}) => {
  const section = map.sections[index]
  const sc = useEvScale()
  const HEADER_H = Math.round(HEADER_BASE * sc)
  const FIRST_Y = HEADER_H + Math.round(130 * sc)
  const GAP_Y = Math.round(STEP_GAP * sc)
  const BADGE = Math.round(BADGE_SIZE * sc)
  const height = sectionHeight(section.steps.length, FIRST_Y, GAP_Y, Math.round(TAIL * sc))
  const earned = section.total > 0 && section.done === section.total
  const pct = section.total > 0 ? Math.round((section.done / section.total) * 100) : 0

  const layout = useMemo(() => {
    const steps = section.steps.map((s) => ({ step: s, status: statusOf(s, map.currentStepId) }))
    const pts: Pt[] = steps.map((_, i) => ({
      x: width * (i % 2 === 0 ? 0.12 : 0.88),
      y: FIRST_Y + i * GAP_Y,
    }))
    const badgePt: Pt = { x: width / 2, y: FIRST_Y + steps.length * GAP_Y }
    const boxes: Box[] = steps.map((s, i) => stopBox(pts[i].x, pts[i].y, s.status, sc))
    const badgeBox: Box = {
      x: badgePt.x - BADGE / 2,
      y: badgePt.y - BADGE / 2,
      w: BADGE,
      h: BADGE,
    }
    const reqs: LabelRequest[] = steps.map((s, i) => ({
      id: s.step.id,
      text: s.step.title,
      anchor: boxes[i],
      prefer: i % 2 === 0 ? ['right', 'left', 'below', 'above'] : ['left', 'right', 'below', 'above'],
    }))
    reqs.push({ id: `badge-${section.key}`, text: `${section.title} badge`, anchor: badgeBox, prefer: ['below', 'right', 'left', 'above'] })
    const narrow = width < 520
    const wanted = narrow ? reqs.filter((q) => steps.some((st) => st.step.id === q.id && st.status === 'current')) : reqs
    const labels = solveLabels(wanted, [...boxes, badgeBox], width, height, { maxW: narrow ? width - 24 : Math.min(Math.round(180 * sc), width - 24) })
    const roadPts: Pt[] = [{ x: width / 2, y: HEADER_H }, ...pts, badgePt]
    let frac = 0
    if (earned) frac = 1
    else {
      const idx = progressIndex(map, index)
      frac = idx >= 0 ? roadFraction(roadPts, idx + 1) : 0
    }
    return { steps, pts, boxes, badgeBox, badgePt, labels, roadPts, frac }
  }, [section, map, index, width, height, earned, HEADER_H, FIRST_Y, GAP_Y, BADGE, sc])

  return (
    <div data-section={index} className="relative overflow-hidden bg-[#E7F9EE]" style={{ height }}>
      <Scenery skyTop={HEADER_H + 8} groundHeight={GROUND} />
      <Road points={layout.roadPts} width={width} height={height} doneFraction={layout.frac} scale={sc} />
      <div
        className="absolute inset-x-0 top-0 flex flex-col justify-center gap-[calc(8_*_var(--ev-s))] bg-[var(--gradia-green)] px-[calc(24_*_var(--ev-s))] sm:flex-row sm:items-center sm:justify-between"
        style={{ height: HEADER_H }}
      >
        <div className="min-w-0">
          {!guided && (
            <p className="text-[max(15px,calc(15_*_var(--ev-s)))] text-[var(--gradia-ink)]" style={TEXT_FONT}>
              Part {index + 1} of {map.sections.length}
            </p>
          )}
          <h3 className="truncate text-[max(15px,calc(26_*_var(--ev-s)))] font-semibold leading-tight text-[var(--gradia-ink)]" style={TITLE_FONT}>
            {section.title}
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-[calc(12_*_var(--ev-s))]">
          <span className="text-[max(15px,calc(15_*_var(--ev-s)))] text-[var(--gradia-ink)]" style={TEXT_FONT}>
            {section.done} of {section.total} done
          </span>
          <span className="h-[calc(12_*_var(--ev-s))] w-[calc(112_*_var(--ev-s))] overflow-hidden rounded-full bg-[#038A43]" aria-hidden="true">
            <span className="block h-full rounded-full bg-[#FFC81E]" style={{ width: `${pct}%` }} />
          </span>
        </div>
      </div>
      {layout.steps.map((s, i) => (
        <StopHint
          key={s.step.id}
          info={{ title: s.step.title, status: s.status, unlockAfter: layout.steps[i - 1]?.step.title }}
          x={layout.pts[i].x}
          top={layout.boxes[i].y}
          bottom={layout.boxes[i].y + layout.boxes[i].h}
          boxW={layout.boxes[i].w}
        >
          <JourneyStop x={layout.pts[i].x} y={layout.pts[i].y} status={s.status} scale={sc} title={s.step.title} stars={s.step.stars} />
        </StopHint>
      ))}
      <StopHint
        info={{ title: `${section.title} badge`, status: 'badge', earned, sectionTitle: section.title }}
        x={layout.badgePt.x}
        top={layout.badgeBox.y}
        bottom={layout.badgeBox.y + layout.badgeBox.h}
        boxW={BADGE}
      >
        <BadgeSpot x={layout.badgePt.x} y={layout.badgePt.y} size={BADGE} earned={earned} />
      </StopHint>
      {layout.steps.map((s) => {
        const box = layout.labels[s.step.id]
        return box ? (
          <LabelPill key={`l-${s.step.id}`} box={box} text={s.step.title} status={s.status} interactive={s.status === 'current'} />
        ) : null
      })}
      {layout.labels[`badge-${section.key}`] && (
        <LabelPill box={layout.labels[`badge-${section.key}`]} text={`${section.title} badge`} status="badge" />
      )}
    </div>
  )
}

const ContinueButton = () => (
  <Link
    to={LEARN_PATH}
    className="flex min-h-[calc(60_*_var(--ev-s))] w-full items-center justify-center rounded-full bg-[#FFC81E] text-[max(15px,calc(18_*_var(--ev-s)))] font-semibold text-[#14111F] shadow-[0_5px_0_#D98A0E] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-green)]/40 active:translate-y-[3px] active:shadow-[0_2px_0_#D98A0E]"
    style={TEXT_FONT}
  >
    Continue
  </Link>
)

const SideList = ({ map, section, guided = false }: { map: PathMap; section: PathMapSection; guided?: boolean }) => (
  <aside className={`${CARD} xl:sticky xl:top-4 xl:self-start`}>
    <div className={CARD_HEAD}>
      <h2 className={CARD_TITLE} style={TITLE_FONT}>
        {guided ? section.title : `In ${section.title}`}
      </h2>
    </div>
    <ol className="max-h-[calc(420_*_var(--ev-s))] space-y-[calc(4_*_var(--ev-s))] overflow-y-auto p-[calc(12_*_var(--ev-s))]">
      {section.steps.map((s, i) => {
        const status = statusOf(s, map.currentStepId)
        return (
          <li
            key={s.id}
            className={`flex min-h-[calc(48_*_var(--ev-s))] items-center gap-[calc(12_*_var(--ev-s))] rounded-[calc(10_*_var(--ev-s))] px-[calc(12_*_var(--ev-s))] py-[calc(6_*_var(--ev-s))] ${status === 'current' ? 'bg-[#FEF6E9]' : ''}`}
          >
            <span
              className={`flex h-[calc(36_*_var(--ev-s))] w-[calc(36_*_var(--ev-s))] shrink-0 items-center justify-center rounded-full text-[max(15px,calc(15_*_var(--ev-s)))] font-semibold ${
                status === 'done'
                  ? 'bg-[var(--gradia-green)] text-[var(--gradia-ink)]'
                  : status === 'current'
                    ? 'bg-[#FFC81E] text-[#14111F]'
                    : 'border-2 border-[#D2F0DF] bg-white text-[#5F5C6E]'
              }`}
              style={TEXT_FONT}
              aria-hidden="true"
            >
              {status === 'done' ? <Check size={18} strokeWidth={3.2} /> : status === 'current' ? <Play size={16} fill="#14111F" /> : i + 1}
            </span>
            <span className={`text-[max(15px,calc(15_*_var(--ev-s)))] ${status === 'locked' ? 'text-[#5F5C6E]' : 'font-semibold text-[#14111F]'}`} style={TEXT_FONT}>
              {s.title}
              <span className="sr-only">{status === 'done' ? ', done' : status === 'current' ? ', you are here' : ', not open yet'}</span>
            </span>
          </li>
        )
      })}
    </ol>
    <div className="hidden px-[calc(16_*_var(--ev-s))] pb-[calc(16_*_var(--ev-s))] md:block">
      <ContinueButton />
    </div>
    <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-40 border-t border-[#DDDBDA] bg-white p-3 md:hidden">
      <ContinueButton />
    </div>
  </aside>
)

/** Grades 1 to 3: chips, the full sectioned map, and a side list. */
export const PathMapPage = () => {
  const { data, loading, error, outOfScope, refetch } = useLearnerPathMap()
  const scrollRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const width = useElementWidth(innerRef, 640)
  const scrolled = useRef(false)
  const [params] = useSearchParams()
  const focusParam = params.get('focus')
  const focusDone = useRef<string | null>(null)
  const sc = useEvScale()

  // ?focus=<stepId|sectionKey> (from the search): scroll the map to that topic or lesson
  useEffect(() => {
    if (!data || !focusParam || focusDone.current === focusParam) return
    const box = scrollRef.current
    if (!box) return
    const si = data.sections.findIndex((s) => s.key === focusParam || s.steps.some((st) => st.id === focusParam))
    const el = si >= 0 ? box.querySelector<HTMLElement>(`[data-section="${si}"]`) : null
    if (!el) return
    focusDone.current = focusParam
    scrolled.current = true
    const stepIdx = data.sections[si].steps.findIndex((st) => st.id === focusParam)
    const secTop = box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top
    const headerH = Math.round(HEADER_BASE * sc)
    const y = stepIdx >= 0 ? headerH + Math.round(130 * sc) + stepIdx * Math.round(STEP_GAP * sc) : 0
    box.scrollTop = Math.max(0, secTop + y - (stepIdx >= 0 ? box.clientHeight / 2 : 0))
    box.closest('main')?.scrollTo({ top: 0 })
  }, [data, width, focusParam, sc])

  useEffect(() => {
    if (!data || scrolled.current || focusParam) return
    const box = scrollRef.current
    const target = box?.querySelector<HTMLElement>('[data-current-stop]')
    if (!box || !target) return
    scrolled.current = true
    const delta = target.getBoundingClientRect().top - box.getBoundingClientRect().top
    box.scrollTop += delta - box.clientHeight / 2 + target.getBoundingClientRect().height / 2
  }, [data, width])

  if (outOfScope) return null
  if (loading && !data) return <JourneySkeleton variant="page" />
  if (error || !data) return <JourneyError onRetry={refetch} />
  if (data.sections.length === 0) return null

  const guided = isGuided(data)
  const view = guidedView(data)
  const focus = focusSectionIndex(view)
  const focusSection = view.sections[focus]

  const scrollToSection = (i: number) => {
    const box = scrollRef.current
    const el = box?.querySelector<HTMLElement>(`[data-section="${i}"]`)
    if (!box || !el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    box.scrollTo({
      top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top,
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="space-y-3 sm:space-y-[calc(16_*_var(--ev-s))]">
      {!guided && <nav aria-label="Topics" className="-mx-3 flex snap-x gap-[calc(8_*_var(--ev-s))] overflow-x-auto px-3 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
        {view.sections.map((s, i) => {
          const isCurrent = i === focus
          const isDone = !isCurrent && s.total > 0 && s.done === s.total
          const cls = isCurrent
            ? 'bg-[var(--gradia-green)] text-[var(--gradia-ink)]'
            : isDone
              ? 'bg-white text-[#14111F] border border-[#E7E5E4]'
              : 'bg-[#E7F9EE] text-[#5F5C6E] border border-[#E7E5E4]'
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => scrollToSection(i)}
              className={`inline-flex h-14 shrink-0 snap-start items-center gap-[calc(6_*_var(--ev-s))] md:h-[max(56px,calc(28_*_var(--ev-s)))] rounded-full px-[calc(12_*_var(--ev-s))] text-[max(14px,calc(14_*_var(--ev-s)))] font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-green)]/40 ${cls}`}
              style={TEXT_FONT}
            >
              {isDone && <Check size={18} strokeWidth={3.2} color="#05BE55" />}
              {!isCurrent && !isDone && <Lock size={16} strokeWidth={2.6} color="#6C727F" />}
              {s.title}
            </button>
          )
        })}
      </nav>}
      <div className="grid grid-cols-1 gap-[calc(16_*_var(--ev-s))] xl:grid-cols-[minmax(0,1fr)_340px]">
        <div
          ref={scrollRef}
          className={`${CARD} relative h-[calc(640_*_var(--ev-s))] min-h-[calc(480_*_var(--ev-s))] overflow-y-auto`}
        >
          <div ref={innerRef}>
            {view.sections.map((_, i) => (
              <SectionBlock key={view.sections[i].key} map={view} index={i} width={width} guided={guided} />
            ))}
          </div>
        </div>
        <SideList map={view} section={focusSection} guided={guided} />
      </div>
    </div>
  )
}
