import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { countPhrase, getThing, thingName, type EngineLang } from '../things/catalog'
import { land } from '../motion/motions'
import { ThingArt } from './ThingArt'

export type CopiesLayout = 'all' | 'groups'

type Pos = { x: number; y: number }
type Box = { x: number; y: number; w: number; h: number; leftover: boolean }
type Layout = { pos: Pos[]; boxes: Box[]; h: number; size: number }

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/** All copies in rows. */
export const gridLayout = (width: number, n: number, s: number): Layout => {
  const gap = s * 0.2
  const cols = Math.min(n, Math.max(1, Math.floor((width - 24 + gap) / (s + gap))))
  const rows = Math.ceil(n / cols)
  const x0 = (width - (cols * s + (cols - 1) * gap)) / 2
  const pos = Array.from({ length: n }, (_, i) => ({
    x: x0 + (i % cols) * (s + gap),
    y: 34 + Math.floor(i / cols) * (s + gap),
  }))
  return { pos, boxes: [], h: 34 + rows * (s + gap) + 26, size: s }
}

/** Copies gathered into groups of g; the last group may be a left-over. */
export const groupLayout = (width: number, n: number, g: number, s: number): Layout => {
  const gap = s * 0.12
  const gc = Math.ceil(Math.sqrt(g))
  const gr = Math.ceil(g / gc)
  const pad = s * 0.3
  const between = s * 0.5
  const bw = gc * s + (gc - 1) * gap + pad * 2
  const bh = gr * s + (gr - 1) * gap + pad * 2
  const nG = Math.ceil(n / g)
  const perRow = Math.max(1, Math.floor((width - 16 + between) / (bw + between)))
  const rows = Math.ceil(nG / perRow)
  const used = Math.min(perRow, nG)
  const x0 = (width - (used * bw + (used - 1) * between)) / 2
  const boxes: Box[] = Array.from({ length: nG }, (_, k) => ({
    x: x0 + (k % perRow) * (bw + between),
    y: 30 + Math.floor(k / perRow) * (bh + between * 0.8),
    w: bw,
    h: bh,
    leftover: k === nG - 1 && n % g !== 0,
  }))
  const pos = Array.from({ length: n }, (_, i) => {
    const b = boxes[Math.floor(i / g)]
    const j = i % g
    return { x: b.x + pad + (j % gc) * (s + gap), y: b.y + pad + Math.floor(j / gc) * (s + gap) }
  })
  return { pos, boxes, h: 30 + rows * bh + (rows - 1) * between * 0.8 + 28, size: s }
}

export const copiesSummary = (id: string, n: number, layout: CopiesLayout, g: number, lang: EngineLang = 'en') => {
  if (layout !== 'groups') return countPhrase(id, n, lang)
  const full = Math.floor(n / g)
  const rest = n % g
  if (lang === 'sw') {
    return `${countPhrase(id, n, lang)} = makundi ${full} ya ${g}${rest ? `, ${rest} yamebaki` : ''}`
  }
  return `${countPhrase(id, n, lang)} = ${full} group${full === 1 ? '' : 's'} of ${g}${rest ? `, ${rest} left over` : ''}`
}

type ThingCopiesProps = {
  id: string
  count: number
  groupSize: number
  layout: CopiesLayout
  /** Change to replay the drop-in. */
  dropKey?: number
  /** Change to count the copies one by one. */
  countKey?: number
  lang?: EngineLang
}

/** One stored drawing shown `count` times, able to gather into groups and count itself. */
export const ThingCopies = ({ id, count, groupSize, layout, dropKey = 0, countKey = 0, lang = 'en' }: ThingCopiesProps) => {
  const stageRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const badgeRefs = useRef<(HTMLSpanElement | null)[]>([])
  const boxRefs = useRef<(HTMLDivElement | null)[]>([])
  const posRef = useRef<Pos[]>([])
  const prevRef = useRef<{ sig: string; layout: CopiesLayout } | null>(null)
  const [width, setWidth] = useState(0)
  const [summary, setSummary] = useState('')

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Group size only matters while grouped; changing it in "all" view must not move anything.
  const g = layout === 'groups' ? groupSize : 0
  const L = useMemo<Layout | null>(() => {
    if (!width) return null
    const s = clamp(width / 12, 30, 46)
    return g ? groupLayout(width, count, g, s) : gridLayout(width, count, s)
  }, [width, count, g])

  useLayoutEffect(() => {
    if (!L) return
    const feel = getThing(id).feel
    const items = itemRefs.current.slice(0, count).filter(Boolean) as HTMLDivElement[]
    const sig = `${id}|${count}|${dropKey}`
    const prev = prevRef.current
    gsap.killTweensOf(items)
    badgeRefs.current.forEach((b) => b && gsap.set(b, { opacity: 0 }))
    gsap.to(stageRef.current, { height: L.h, duration: 0.4, ease: 'power2.inOut' })

    if (!prev || prev.sig !== sig) {
      // New set of copies: they drop in one after another.
      items.forEach((el, i) => {
        const p = L.pos[i]
        gsap.set(el, { x: p.x, transformOrigin: '50% 100%' })
        const tl = gsap.timeline({ delay: i * 0.06 })
        tl.fromTo(el, { y: p.y - 160, opacity: 0 }, { y: p.y, opacity: 1, duration: 0.42 + feel.mass * 0.06, ease: 'power2.in' })
        land(tl, el, feel)
      })
    } else {
      // Same copies, new arrangement: each one travels in a small arc.
      items.forEach((el, i) => {
        const from = posRef.current[i] ?? L.pos[i]
        const to = L.pos[i]
        const d = i * 0.045
        gsap.to(el, { x: to.x, opacity: 1, duration: 0.7, delay: d, ease: 'power2.inOut' })
        const tl = gsap.timeline({ delay: d })
        tl.to(el, { y: Math.min(from.y, to.y) - 40, duration: 0.35, ease: 'power2.out' }).to(el, {
          y: to.y,
          duration: 0.35,
          ease: 'power2.in',
        })
        land(tl, el, feel)
      })
    }
    boxRefs.current.slice(0, L.boxes.length).forEach((b, k) => {
      if (!b) return
      gsap.fromTo(
        b,
        { opacity: 0, scale: 0.85 },
        { opacity: 1, scale: 1, duration: 0.4, delay: 0.55 + count * 0.045 + k * 0.05, ease: 'back.out(2)' }
      )
    })
    posRef.current = L.pos
    prevRef.current = { sig, layout }
    setSummary(copiesSummary(id, count, layout, groupSize, lang))
  }, [L, id, count, dropKey, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!countKey) return
    const feel = getThing(id).feel
    const tl = gsap.timeline()
    for (let i = 0; i < count; i++) {
      const el = itemRefs.current[i]
      const badge = badgeRefs.current[i]
      const p = posRef.current[i]
      if (!el || !badge || !p) continue
      badge.textContent = String(i + 1)
      tl.set(badge, { opacity: 0 }, 0)
    }
    for (let i = 0; i < count; i++) {
      const el = itemRefs.current[i]
      const badge = badgeRefs.current[i]
      const p = posRef.current[i]
      if (!el || !badge || !p) continue
      // One count every 0.35s; each little hop overlaps the next so counting keeps a steady beat.
      const at = 0.15 + i * 0.35
      tl.to(badge, { opacity: 1, duration: 0.1 }, at)
      tl.fromTo(badge, { scale: 0.4 }, { scale: 1, duration: 0.3, ease: 'back.out(3)' }, at)
      tl.to(el, { y: p.y - 14, duration: 0.13, ease: 'power2.out' }, at)
      tl.to(el, { y: p.y, duration: 0.13, ease: 'power2.in' }, at + 0.13)
      tl.to(el, { scaleY: 1 - feel.soft * 0.7, scaleX: 1 + feel.soft * 0.6, duration: 0.06 }, at + 0.26)
      tl.to(el, { scaleY: 1, scaleX: 1, duration: 0.3, ease: 'elastic.out(1,0.45)' }, at + 0.32)
    }
    tl.call(() =>
      setSummary(lang === 'sw' ? `Kuna ${countPhrase(id, count, lang)}.` : `There are ${count} ${thingName(id, count, lang)}.`)
    )
    return () => {
      tl.kill()
    }
  }, [countKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const size = L?.size ?? 40

  return (
    <div className="space-y-3">
      <div
        ref={stageRef}
        className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100"
        style={{ height: 220 }}
      >
        {L?.boxes.map((b, k) => (
          <div
            key={`box-${k}-${layout}-${groupSize}-${count}`}
            ref={(el) => {
              boxRefs.current[k] = el
            }}
            className={`absolute rounded-2xl border-2 border-dashed ${b.leftover ? 'border-amber-400' : 'border-violet-500'}`}
            style={{ left: b.x, top: b.y, width: b.w, height: b.h, opacity: 0 }}
          />
        ))}
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            className="absolute left-0 top-0"
            style={{ width: size, height: size, opacity: 0 }}
          >
            <ThingArt id={id} decorative className="block w-full h-full" />
            <span className="pointer-events-none absolute inset-x-0 -top-5 flex justify-center">
              <span
                ref={(el) => {
                  badgeRefs.current[i] = el
                }}
                className="rounded-full bg-amber-400 px-1.5 py-0.5 text-xs font-extrabold text-slate-900"
                style={{ opacity: 0 }}
              />
            </span>
          </div>
        ))}
      </div>
      <p className="text-lg font-bold text-slate-800" aria-live="polite">
        {summary}
      </p>
    </div>
  )
}
