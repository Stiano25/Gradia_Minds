import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { Fx } from './mathFraction'
import type { ScreenPart, TileColor } from '@/pages/learner/player/types'

/** Every part has an id for notes to point at: the author's id, or its position. */
export const pidOf = (row: number, i: number, part: ScreenPart) => part.id ?? `r${row}p${i}`
const isIndex = (p: ScreenPart) => p.role === 'index' || p.t.startsWith('^')
const indexText = (p: ScreenPart) => p.t.replace(/^\^/, '').replace(/^\((.*)\)$/, '$1')
const isOp = (t: string) => /^\s*[×=+−\-÷]\s*$/.test(t)

/** Replay a CSS animation class on an element (shake, pulse). */
export function replay(el: Element | null | undefined, cls: string) {
  if (!el) return
  el.classList.remove(cls)
  void (el as HTMLElement).offsetWidth
  el.classList.add(cls)
}

/**
 * A hand-drawn circle round a number. The SVG sits behind the digits (z-index -1 inside the number's own stacking context)
 * and reaches well past the number on every side (see .tl-ring), so the stroke never crosses a digit.
 */
function Ring() {
  return (
    <svg className="tl-ring" aria-hidden="true">
      <ellipse cx="50%" cy="50%" rx="48%" ry="48%" pathLength={1} />
    </svg>
  )
}

/** The raised number. When its value changes it rolls up like an odometer. */
function Roll({ value }: { value: string }) {
  const [cur, setCur] = useState(value)
  const [old, setOld] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  if (value !== cur) {
    setOld(cur)
    setCur(value)
    setRunning(true)
  }
  return (
    <>
      {old !== null && <span className="tl-roll tl-roll-out"><Fx text={pp(old)} /></span>}
      <span
        className="tl-roll tl-roll-in"
        onAnimationEnd={() => { setOld(null); setRunning(false) }}
        style={running ? undefined : { animation: 'none' }}
      >
        <Fx text={pp(cur)} />
      </span>
    </>
  )
}

export interface EqProps {
  rows: ScreenPart[][]
  rowOffset?: number
  size: 'lg' | 'sm' | 'md' | 'xs'
  /** Raised-number overrides by part id (build counter, rolled result). */
  values?: Record<string, string>
  hl?: Record<string, 'y' | 'r'>
  rings?: Set<string>
  tapRole?: string
  onTap?: (pid: string, el: HTMLElement) => void
  onWrong?: (pid: string, el: HTMLElement) => void
  /** Rows that are not shown yet (recap). */
  hiddenRows?: Set<number>
  fadeRows?: Set<number>
  fresh?: boolean
  className?: string
}

const PARTS = /^\s*(\[[A-Z]\]\s*)+$/

/** One equation on one line: if it is wider than its box, the font shrinks (never wraps) until it fits. */
function EqRow({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      // Reduced motion gives everything a near-zero transition, which would leave the widths one step stale here.
      el.style.transition = 'none'
      // Drawn rings reach past their number; they must not count as width, or the whole sum shrinks to a speck.
      el.classList.add('tl-fitting')
      el.classList.remove('tl-eqwrap')
      el.style.fontSize = ''
      el.style.justifyContent = 'flex-start'
      const full = parseFloat(getComputedStyle(el).fontSize)
      let size = full
      const shrink = (floor: number) => {
        while (el.scrollWidth > el.clientWidth + 1 && size > floor) {
          size = Math.max(floor, size * 0.94)
          el.style.fontSize = `${size}px`
        }
      }
      // A row written in words wraps rather than shrink past a readable size; a sum stays on one line.
      const words = (el.textContent?.match(/[A-Za-z]{2,}/g)?.length ?? 0) >= 4
      shrink(words ? Math.min(full, 18) : full * 0.3)
      if (words && el.scrollWidth > el.clientWidth + 1) {
        el.classList.add('tl-eqwrap')
        el.style.fontSize = ''
        size = full
        shrink(Math.min(full, 18))
      }
      el.style.justifyContent = ''
      el.classList.remove('tl-fitting')
    }
    fit()
    window.addEventListener('resize', fit)
    void document.fonts?.ready?.then(fit)
    return () => window.removeEventListener('resize', fit)
  })
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

/** The maths: bases big, raised numbers small and rolling, operators muted. Baloo 2 via .tl-eq. */
export function Eq({ rows, rowOffset = 0, size, values, hl, rings, tapRole, onTap, onWrong, hiddenRows, fadeRows, fresh, className = '' }: EqProps) {
  return (
    <>
      {rows.map((row, ri) => {
        const gri = ri + rowOffset
        const nodes: ReactNode[] = []
        for (let i = 0; i < row.length; i++) {
          const part = row[i]
          const pid = pidOf(gri, i, part)
          const tone = part.tone ? `tone-${part.tone}` : ''
          const hlc = hl?.[pid] === 'y' ? 'tl-hl' : hl?.[pid] === 'r' ? 'tl-hlr' : ''
          const canTap = !!tapRole && part.role === tapRole
          const wrongTap = !!tapRole && !canTap && !!part.role
          const ring = rings?.has(pid) ? <Ring /> : null
          const interact = (el: HTMLElement) => (canTap ? onTap?.(pid, el) : wrongTap ? onWrong?.(pid, el) : undefined)
          const props = (extra: string) => ({
            'data-pid': pid,
            className: `${extra} ${tone} ${hlc} ${canTap || wrongTap ? 'tap' : ''} ${canTap ? 'want' : ''} ${rings?.has(pid) ? 'ring-on' : ''}`.replace(/\s+/g, ' ').trim(),
            ...(canTap || wrongTap
              ? {
                  role: 'button' as const,
                  tabIndex: 0,
                  'aria-label': `Tap ${pp(part.t.replace(/^\^/, ''))}`,
                  onClick: (e: React.MouseEvent<HTMLElement>) => interact(e.currentTarget),
                  onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); interact(e.currentTarget) }
                  },
                }
              : {}),
          })
          // A fraction written in pieces ("1" "/" "2", "2/" "3", "10" "/15 ...") is drawn stacked; each number stays its own part.
          const after = row[i + 1]?.t ?? ''
          const top = /^(.*?)(\d+)\/$/.exec(part.t) // may carry words before it: "4 × 3/"
          const split = top && /^\d+$/.test(after) ? 1 : /^\d+$/.test(part.t) && after === '/' && /^\d+$/.test(row[i + 2]?.t ?? '') ? 2 : 0
          const tail = !split && /^\d+$/.test(part.t) ? /^\/(\d+)/.exec(after) : null
          if (split || tail) {
            const half = (j: number, text: string, cls: string) => {
              const p = row[j]
              const id = pidOf(gri, j, p)
              const can = !!tapRole && p.role === tapRole
              const bad = !!tapRole && !can && !!p.role
              const act = (el: HTMLElement) => (can ? onTap?.(id, el) : onWrong?.(id, el))
              const look = `${p.tone ? `tone-${p.tone}` : ''} ${hl?.[id] === 'y' ? 'tl-hl' : hl?.[id] === 'r' ? 'tl-hlr' : ''}`
              return (
                <span
                  data-pid={id}
                  className={`${cls} ${can || bad ? 'tl-base tap' : ''} ${can ? 'want' : ''} ${look} ${rings?.has(id) ? 'ring-on' : ''}`.replace(/\s+/g, ' ').trim()}
                  {...(can || bad
                    ? {
                        role: 'button' as const,
                        tabIndex: 0,
                        'aria-label': `Tap ${text}`,
                        onClick: (e: React.MouseEvent<HTMLElement>) => act(e.currentTarget),
                        onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
                          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e.currentTarget) }
                        },
                      }
                    : {})}
                >
                  {text}
                  {rings?.has(id) ? <Ring /> : null}
                </span>
              )
            }
            const before = split === 1 ? top![1] : ''
            if (before.trim()) nodes.push(<span key={`b${i}`} className="tl-txt"><Fx text={pp(before.trim())} /></span>)
            nodes.push(
              <span key={i} className="tl-eqfr">
                {half(i, split === 1 ? top![2] : part.t, 'tl-fr-n')}
                {tail ? <span className="tl-fr-d">{tail[1]}</span> : half(i + split, row[i + split].t, 'tl-fr-d')}
              </span>
            )
            const rest = tail ? after.slice(tail[0].length) : ''
            if (rest.trim()) nodes.push(<span key={i + 1} data-pid={pidOf(gri, i + 1, row[i + 1])} className="tl-txt"><Fx text={pp(rest)} /></span>)
            i += split || 1
          } else if (PARTS.test(part.t)) {
            // "[A] [A] [B]" in a lesson file means drawn, equal parts: one box for each, never the brackets.
            const letters = part.t.match(/[A-Z]/g) ?? []
            nodes.push(
              <span key={i} className="tl-parts" role="img" aria-label={`${letters.length} equal parts: ${letters.join(', ')}`}>
                {letters.map((l, k) => <span key={k} className={`tl-part ${l === letters[0] ? 'first' : ''}`}>{l}</span>)}
              </span>
            )
          } else if (isIndex(part)) {
            // A power of a whole bracket, as in (p^2)^5: raised, so it does not read as "times 5".
            const afterBracket = !!row[i - 1]?.t.trimEnd().endsWith(')')
            nodes.push(
              <span key={i} {...props(afterBracket ? 'tl-idx tl-idx-up' : 'tl-idx')}>
                <Roll value={values?.[pid] ?? indexText(part)} />
                {ring}
              </span>
            )
          } else if (part.role === 'base' && i + 1 < row.length && isIndex(row[i + 1])) {
            const next = row[i + 1]
            const npid = pidOf(gri, i + 1, next)
            const ntone = next.tone ? `tone-${next.tone}` : ''
            const nhl = hl?.[npid] === 'y' ? 'tl-hl' : hl?.[npid] === 'r' ? 'tl-hlr' : ''
            const nTap = !!tapRole && next.role === tapRole
            const nWrong = !!tapRole && !nTap && !!next.role
            const nInteract = (el: HTMLElement) => (nTap ? onTap?.(npid, el) : nWrong ? onWrong?.(npid, el) : undefined)
            const nRing = rings?.has(npid) ? <Ring /> : null
            nodes.push(
              <span key={i} className="tl-pw">
                <span {...props('tl-base')}>
                  <Fx text={pp(part.t)} />
                  {ring}
                </span>
                <span
                  data-pid={npid}
                  className={`tl-idx ${ntone} ${nhl} ${nTap || nWrong ? 'tap' : ''} ${rings?.has(npid) ? 'ring-on' : ''}`.replace(/\s+/g, ' ').trim()}
                  {...(nTap || nWrong
                    ? {
                        role: 'button' as const,
                        tabIndex: 0,
                        'aria-label': `Tap ${pp(next.t.replace(/^\^/, ''))}`,
                        onClick: (e: React.MouseEvent<HTMLElement>) => nInteract(e.currentTarget),
                        onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
                          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nInteract(e.currentTarget) }
                        },
                      }
                    : {})}
                >
                  <Roll value={values?.[npid] ?? indexText(next)} />
                  {nRing}
                </span>
              </span>
            )
            i++
          } else if (isOp(part.t) && (canTap || wrongTap)) {
            nodes.push(
              <span key={i} {...props('tl-op')}>
                {part.t.trim().replace(/^-$/, '−')}
                {ring}
              </span>
            )
          } else if (isOp(part.t)) {
            nodes.push(
              <span key={i} data-pid={pid} className={`tl-op ${tone}`}>
                {part.t.trim().replace(/^-$/, '−')}
              </span>
            )
          } else if (part.role === 'base' || canTap || wrongTap) {
            nodes.push(
              <span key={i} {...props('tl-base')}>
                <Fx text={pp(part.t)} />
                {ring}
              </span>
            )
          } else {
            const isFr = (t?: string) => /^\d+\/\d+$/.test(t ?? '')
            const opens = part.t.endsWith('(') && isFr(row[i + 1]?.t) && !!row[i + 2]?.t.startsWith(')')
            const closes = part.t.startsWith(')') && isFr(row[i - 1]?.t) && !!row[i - 2]?.t.endsWith('(')
            const plainPart = part.t.slice(closes ? 1 : 0, opens ? -1 : undefined)
            if (closes) nodes.push(<span key={`c${i}`} className="tl-paren">)</span>)
            if (opens) {
              if (plainPart) nodes.push(<span key={i} data-pid={pid} className={`tl-txt ${tone} ${hlc}`.trim()}><Fx text={pp(plainPart)} /></span>)
              nodes.push(<span key={`o${i}`} className="tl-paren">(</span>)
            } else if (plainPart) nodes.push(
              <span key={i} data-pid={pid} className={`tl-txt ${tone} ${hlc} ${/^[,.;:)!?]/.test(part.t) ? 'glue' : ''} ${part.t.startsWith(')') && row[i - 1] && isIndex(row[i - 1]) ? 'tl-br-after' : ''}`.replace(/\s+/g, ' ').trim()}>
                <Fx text={pp(plainPart)} />
              </span>
            )
          }
        }
        const len = row.reduce((n, x) => n + x.t.length, 0)
        const sz = size === 'lg' ? (len > 44 ? 'xs' : len > 22 ? 'md' : 'lg') : size === 'sm' && len > 44 ? 'xs' : size === 'sm' && len > 22 ? 'md' : size
        return (
          <EqRow
            key={ri}
            className={`tl-eq ${sz === 'lg' ? '' : sz} ${hiddenRows?.has(gri) ? 'hide' : ''} ${fadeRows?.has(gri) ? 'show' : ''} ${fresh ? 'show' : ''} ${className}`.replace(/\s+/g, ' ').trim()}
          >
            {nodes}
          </EqRow>
        )
      })}
    </>
  )
}

const TILE_COLOR: Record<TileColor, string> = { green: '', yellow: 'c-yellow', plum: 'c-plum' }

export function Tile({ v, color = 'green', badge, ghost, src, pid, onClick, label, tileRef, data }: {
  v: string
  color?: TileColor
  badge?: number
  ghost?: boolean
  src?: boolean
  pid?: string
  onClick?: () => void
  label?: string
  tileRef?: (el: HTMLDivElement | null) => void
  data?: Record<string, string | number>
}) {
  return (
    <div
      ref={tileRef}
      data-pid={pid}
      data-tile
      {...Object.fromEntries(Object.entries(data ?? {}).map(([k, v2]) => [`data-${k}`, v2]))}
      className={`tl-tile ${TILE_COLOR[color]} ${src ? 'src' : ''} ${ghost ? 'ghost' : ''}`.replace(/\s+/g, ' ').trim()}
      {...(onClick
        ? {
            role: 'button',
            tabIndex: 0,
            'aria-label': label,
            onClick,
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() }
            },
          }
        : {})}
    >
      {v}
      {badge !== undefined && <span className="n">{badge}</span>}
    </div>
  )
}

/** Fly a tile from one rect to where it landed, squashing on landing. */
export function flyIn(el: HTMLElement, from: DOMRect) {
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const to = el.getBoundingClientRect()
  const dx = from.left - to.left, dy = from.top - to.top
  el.animate(
    [
      { transform: `translate(${dx}px,${dy}px) scale(1.25) rotate(-12deg)` },
      { transform: 'translate(0,-14px) scale(1.05) rotate(4deg)', offset: 0.7 },
      { transform: 'translate(0,0) scale(1.18,.82)', offset: 0.85 },
      { transform: 'none' },
    ],
    { duration: 480, easing: 'cubic-bezier(.3,.7,.4,1)' }
  )
}

export function useTimeouts() {
  const ids = useRef<number[]>([])
  useEffect(() => () => ids.current.forEach((i) => window.clearTimeout(i)), [])
  return (fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms))
  }
}

export const wait = (ms: number) =>
  new Promise<void>((r) => setTimeout(r, typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms))
