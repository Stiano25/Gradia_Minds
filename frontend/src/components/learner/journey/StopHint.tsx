import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Award, Check, Lock, Play } from 'lucide-react'
import { TEXT_FONT } from './Stop'

export type HintInfo = {
  title: string
  status: 'done' | 'current' | 'locked' | 'badge'
  earned?: boolean
  unlockAfter?: string
  sectionTitle?: string
}

const COLOR = { done: '#038A43', current: '#FFC81E', locked: '#6C727F', badge: '#A8800A' } as const

const bodyText = (i: HintInfo) => {
  if (i.status === 'done') return 'Done ✓'
  if (i.status === 'current') return 'Up next — tap Continue'
  if (i.status === 'badge') return i.earned ? 'You won this badge' : `Finish ${i.sectionTitle ?? 'this part'} to win this badge`
  return i.unlockAfter ? `Unlocks after ${i.unlockAfter}` : 'Not open yet'
}

type Anchor = { cx: number; top: number; bottom: number }

/**
 * Wraps one stop. Hover (mouse, 150ms delay), tap, or keyboard focus shows a small card with an arrow pointing at it.
 * The card is portalled to document.body (fixed, from the stop's screen position) so no board or header can clip it.
 * The wrapper has no hit area of its own; the stop inside stays clickable (current stop still goes to Learn).
 * Done, locked and badge stops get a real button over them so they can be reached and opened with the keyboard.
 */
export const StopHint = ({
  info,
  x,
  top,
  bottom,
  boxW,
  children,
}: {
  info: HintInfo
  x: number
  top: number
  bottom: number
  /** Width of the stop, so the keyboard button sits exactly over it. */
  boxW: number
  children: ReactNode
}) => {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(0)
  const downState = useRef<{ type: string; wasOpen: boolean }>({ type: 'mouse', wasOpen: false })
  const tipId = useId()
  const color = COLOR[info.status]
  const isCurrent = info.status === 'current'

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setAnchor({ cx: r.left + x, top: r.top + top, bottom: r.top + bottom })
  }, [x, top, bottom])

  useLayoutEffect(() => {
    if (!open) return
    measure()
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', measure, true)
      window.removeEventListener('resize', measure)
    }
  }, [open, measure])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const W = 220
  const Icon = info.status === 'done' ? Check : info.status === 'current' ? Play : info.status === 'badge' ? Award : Lock

  let card: ReactNode = null
  if (open && anchor) {
    const left = Math.max(8, Math.min(anchor.cx - W / 2, window.innerWidth - W - 8))
    const below = anchor.top < 120
    const pos = below ? { top: anchor.bottom + 10 } : { bottom: window.innerHeight - anchor.top + 10 }
    card = createPortal(
      <div
        id={tipId}
        role="tooltip"
        className="pointer-events-none fixed z-[90] rounded-lg border border-[#E7E5E4] bg-white shadow-xl shadow-black/15"
        style={{ left, width: W, ...pos, ...TEXT_FONT }}
      >
        <div className="flex items-center gap-2 rounded-t-lg border-b border-[#E7E5E4] bg-[#FAFAF9] px-3 py-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded" style={{ background: `${color}26` }}>
            <Icon size={12} color={color} strokeWidth={2.6} aria-hidden />
          </span>
          <span className="text-[14px] font-semibold leading-tight text-[#14111F]"><Fx text={info.title} /></span>
        </div>
        <p className="px-3 py-2 text-[13px] text-[#6C727F]">{bodyText(info)}</p>
        <span
          aria-hidden
          className="absolute h-[10px] w-[10px] rotate-45 border-[#E7E5E4] bg-white"
          style={{
            left: Math.max(10, Math.min(anchor.cx - left - 5, W - 20)),
            ...(below ? { top: -6, borderTopWidth: 1, borderLeftWidth: 1 } : { bottom: -6, borderBottomWidth: 1, borderRightWidth: 1 }),
          }}
        />
      </div>,
      document.body,
    )
  }

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setOpen(true), 150)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        window.clearTimeout(timer.current)
        setOpen(false)
      }}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {isCurrent ? (
        children
      ) : (
        <>
          <div aria-hidden="true" className="contents">
            {children}
          </div>
          <button
            type="button"
            aria-label={`${info.title}. ${bodyText(info)}`}
            aria-describedby={open ? tipId : undefined}
            className="pointer-events-auto absolute rounded-[50%] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#038A43]/50"
            style={{ left: x - boxW / 2, top, width: boxW, height: bottom - top }}
            onPointerDown={(e) => {
              downState.current = { type: e.pointerType, wasOpen: open }
            }}
            onClick={(e) => {
              // keyboard (Enter/Space, detail 0) and mouse always show the card; a touch tap toggles it
              if (e.detail === 0 || downState.current.type === 'mouse') setOpen(true)
              else setOpen(!downState.current.wasOpen)
            }}
          />
        </>
      )}
      {card}
    </div>
  )
}
