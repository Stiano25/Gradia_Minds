import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, X } from 'lucide-react'

/** Presentational pieces of the Grades 1-3 lesson "focus mode" (no sidebar, full width). */

export const FOCUS_PAD = 'px-3 md:px-[calc(24_*_var(--ev-s))] lg:px-[calc(40_*_var(--ev-s))]'

/** Grades 1-2 get bigger text and a bigger button than Grade 3. */
export const focusText = (young: boolean) =>
  young
    ? 'text-[max(15px,calc(28_*_var(--ev-s)))] max-md:!text-[22px] leading-[1.3]'
    : 'text-[max(15px,calc(24_*_var(--ev-s)))] max-md:!text-[20px] leading-[1.3]'

export const ProgressDots = ({ index, total }: { index: number; total: number }) => (
  <div className="flex items-center gap-[calc(8_*_var(--ev-s))]" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-label={`Step ${index + 1} of ${total}`}>
    {Array.from({ length: total }).map((_, i) =>
      i === index ? (
        <span key={i} aria-hidden="true" className="h-[calc(16_*_var(--ev-s))] w-[calc(46_*_var(--ev-s))] rounded-full bg-[#038A43] ring-[5px] ring-[#F2F1F6]" />
      ) : (
        <span key={i} aria-hidden="true" className={`h-[calc(16_*_var(--ev-s))] w-[calc(16_*_var(--ev-s))] rounded-full ${i < index ? 'bg-[#038A43]' : 'bg-[#E2E0EC]'}`} />
      )
    )}
  </div>
)

export const ModePill = ({ label, tone }: { label: string; tone: 'green' | 'sun' }) => (
  <span
    className={`inline-flex h-[calc(44_*_var(--ev-s))] items-center rounded-full px-3 font-lexend text-[max(15px,calc(16_*_var(--ev-s)))] font-semibold md:px-[calc(20_*_var(--ev-s))] ${
      tone === 'sun' ? 'bg-[#FFF4CF] text-[#14111F]' : 'bg-[#F2F1F6] text-[#038A43]'
    }`}
  >
    {label}
  </span>
)

export const SunButton = ({
  children,
  onClick,
  disabled,
  young,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  young: boolean
  className?: string
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex w-full items-center justify-center gap-[calc(12_*_var(--ev-s))] rounded-[calc(20_*_var(--ev-s))] px-[calc(32_*_var(--ev-s))] font-lexend text-[max(15px,calc(20_*_var(--ev-s)))] font-semibold transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#038A43]/40 sm:w-auto sm:min-w-[calc(240_*_var(--ev-s))] ${
      young ? 'h-12 md:h-[calc(72_*_var(--ev-s))]' : 'h-12 md:h-[calc(64_*_var(--ev-s))]'
    } ${
      disabled
        ? 'bg-[#FFF4CF] text-[#9a8c7a]'
        : 'bg-[#FFC81E] text-[#14111F] shadow-[0_5px_0_#A8800A] hover:brightness-105 active:translate-y-[3px] active:shadow-[0_2px_0_#A8800A] motion-reduce:transition-none motion-reduce:active:translate-y-0'
    } ${className}`}
  >
    {children}
    <ArrowRight className="h-[calc(24_*_var(--ev-s))] w-[calc(24_*_var(--ev-s))]" aria-hidden />
  </button>
)

export const GreenButton = ({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="inline-flex h-[calc(64_*_var(--ev-s))] min-w-[calc(200_*_var(--ev-s))] items-center justify-center rounded-[calc(20_*_var(--ev-s))] bg-[#05BE55] px-[calc(32_*_var(--ev-s))] font-lexend text-[max(15px,calc(20_*_var(--ev-s)))] font-semibold text-[#14111F] shadow-[0_4px_0_#026B34] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC81E]/60 disabled:opacity-60"
  >
    {children}
  </button>
)

/**
 * Full-screen play mode for the Grade 1 games: no app chrome (no top bar, pill, dots or Next button), only a big close button.
 * The game fills the screen, shows its own progress stars and moves on by itself when it ends.
 */
export const PlayShell = ({ children }: { children: ReactNode }) => (
  <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F3F0FA] font-lexend text-[#14111F]">
    <Link
      to="/learner"
      aria-label="Close lesson"
      className="absolute left-3 top-3 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#14111F] shadow-[0_3px_0_#E1DBF1] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC81E]/60 md:left-6 md:top-6"
    >
      <X className="h-6 w-6" aria-hidden />
    </Link>
    {children}
  </div>
)

/** Full-height column: top bar, scrolling content, optional bottom action bar. */
export const FocusShell = ({
  title,
  center,
  right,
  footer,
  children,
}: {
  title?: string
  center?: ReactNode
  right?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) => (
  <div className="flex h-full w-full flex-col overflow-hidden bg-white font-lexend text-[#14111F]">
    <header className={`flex shrink-0 flex-wrap items-center justify-between gap-x-[10px] gap-y-0 py-1 md:min-h-[calc(64_*_var(--ev-s))] md:gap-x-[calc(16_*_var(--ev-s))] md:gap-y-[calc(8_*_var(--ev-s))] md:py-[calc(8_*_var(--ev-s))] md:[@media(min-height:800px)]:min-h-[calc(96_*_var(--ev-s))] md:[@media(min-height:800px)]:py-[calc(12_*_var(--ev-s))] ${FOCUS_PAD}`}>
      <div className="flex min-w-0 flex-1 items-center gap-[10px] md:gap-[calc(16_*_var(--ev-s))]">
        <Link
          to="/learner"
          aria-label="Close lesson"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 md:h-[calc(52_*_var(--ev-s))] md:w-[calc(52_*_var(--ev-s))] border-[#F2F1F6] text-[#4A465C] hover:bg-[#F2F1F6] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#038A43]/40"
        >
          <X className="h-[calc(24_*_var(--ev-s))] w-[calc(24_*_var(--ev-s))]" aria-hidden />
        </Link>
        {title ? <h1 className="min-w-0 break-words font-lexend text-[max(15px,calc(18_*_var(--ev-s)))] font-semibold text-[#4A465C]">{title}</h1> : null}
      </div>
      <div className="order-last flex h-6 w-full items-center justify-center md:order-none md:h-auto md:w-auto">{center}</div>
      <div className="flex flex-1 justify-end">{right}</div>
    </header>
    <div className={`flex min-h-0 w-full flex-1 flex-col overflow-y-auto py-3 md:overflow-visible md:py-[calc(12_*_var(--ev-s))] md:[@media(min-height:800px)]:py-[calc(24_*_var(--ev-s))] ${FOCUS_PAD}`}>{children}</div>
    {footer ? (
      <footer className={`z-10 flex min-h-[56px] shrink-0 items-center justify-between gap-[calc(16_*_var(--ev-s))] border-t-2 border-[#F2F1F6] bg-white py-1 max-md:pb-[max(4px,env(safe-area-inset-bottom))] md:min-h-[calc(80_*_var(--ev-s))] md:py-[calc(12_*_var(--ev-s))] md:[@media(min-height:800px)]:min-h-[calc(112_*_var(--ev-s))] md:[@media(min-height:800px)]:py-[calc(16_*_var(--ev-s))] ${FOCUS_PAD}`}>
        {footer}
      </footer>
    ) : null}
  </div>
)

/**
 * Zooms its content (laid out at its own natural size) to fit the box, in both directions.
 * On phones it fits the width first, then the height down to a floor, then the stage scrolls. Presentational: a CSS transform keeps clicks working.
 * The scale is set ONCE per item (Stage is keyed by the item id, so this effect runs again for each
 * new item) and again only when the stage box itself is resized by more than 2px (debounced).
 * Content changing inside the item (a prompt row appearing, text growing) never changes the scale
 * or the top position; it only decides whether the stage may scroll.
 */
const ScaleToFit = ({ children, minScale = 0.85, minScalePhone = 0.75 }: { children: ReactNode; minScale?: number; minScalePhone?: number }) => {
  const outer = useRef<HTMLDivElement>(null)
  const mid = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const o = outer.current
    const m = mid.current
    const c = inner.current
    if (!o || !m || !c) return
    const mq = window.matchMedia('(min-width: 768px)')
    let timer = 0
    let scale = 1
    let lastW = 0
    let lastH = 0
    let lastNh = 0
    let growTimer = 0
    const updateScroll = () => {
      o.style.overflowY = c.offsetHeight * scale > o.clientHeight + 1 ? 'auto' : ''
    }
    // phones: the stage and the page always start at the top (never left scrolled to the picture or buttons)
    const resetScroll = () => {
      o.scrollTop = 0
      let p: HTMLElement | null = o.parentElement
      while (p) {
        if (p.scrollTop > 0) p.scrollTop = 0
        p = p.parentElement
      }
    }
    const fit = () => {
      const w = o.clientWidth
      const h = o.clientHeight
      if (!w || !h) return
      lastW = w
      lastH = h
      m.style.position = 'absolute'
      m.style.left = '0'
      m.style.width = `${w}px`
      m.style.willChange = 'transform'
      let nw = 1
      for (const k of Array.from(c.children)) nw = Math.max(nw, (k as HTMLElement).offsetWidth)
      const nh = Math.max(1, c.offsetHeight)
      const raw = Math.min(w / nw, h / nh)
      // buttons must stay tappable: never below minScale (0.85 when the child taps, lower for watch-only items);
      // if that does not fit, the stage scrolls (last resort)
      if (mq.matches) {
        // never enlarged past natural size, so the picture follows browser zoom with everything else
        scale = Math.min(1, Math.max(minScale, raw))
      } else {
        // phones: fit the width first (never wider than the stage), then the height down to a floor, then the stage scrolls
        scale = Math.min(w / nw, Math.max(minScalePhone, Math.min(h / nh, 1.2)))
      }
      // fixed top offset from the first measurement: later growth extends downward instead of re-centring
      // phones anchor the picture at the top so the question is always the first thing seen
      m.style.top = mq.matches ? `${Math.max(0, (h - nh * scale) / 2)}px` : '0px'
      m.style.transformOrigin = 'top center'
      m.style.transform = `scale(${scale})`
      lastNh = nh
      updateScroll()
      if (!mq.matches) resetScroll()
      else o.scrollTop = 0
      m.style.opacity = '1'
    }
    const ro = new ResizeObserver(() => {
      const w = o.clientWidth
      const h = o.clientHeight
      if (Math.abs(w - lastW) <= 2 && Math.abs(h - lastH) <= 2) return
      window.clearTimeout(timer)
      timer = window.setTimeout(fit, 150)
    })
    ro.observe(o)
    // desktop: content that grows (a new row of objects appearing) triggers one debounced refit, scrolled to the top
    const mo = new MutationObserver(() => {
      if (!mq.matches) return
      window.clearTimeout(growTimer)
      growTimer = window.setTimeout(() => {
        if (Math.abs(c.offsetHeight - lastNh) > 2) fit()
      }, 150)
    })
    mo.observe(c, { childList: true, subtree: true })
    const co = new ResizeObserver(() => {
      if (mq.matches) {
        updateScroll()
        return
      }
      // phones: the picture must always fit the visible area, so growing content is re-fitted (debounced)
      window.clearTimeout(timer)
      timer = window.setTimeout(fit, 100)
    })
    co.observe(c)
    const onMq = () => fit()
    mq.addEventListener('change', onMq)
    fit()
    if (!mq.matches) {
      resetScroll()
      const t = window.setTimeout(resetScroll, 300)
      const prevCleanup = () => window.clearTimeout(t)
      return () => {
        prevCleanup()
        ro.disconnect()
        co.disconnect()
        mo.disconnect()
        mq.removeEventListener('change', onMq)
        window.clearTimeout(timer)
        window.clearTimeout(growTimer)
      }
    }
    return () => {
      ro.disconnect()
      co.disconnect()
      mo.disconnect()
      mq.removeEventListener('change', onMq)
      window.clearTimeout(timer)
      window.clearTimeout(growTimer)
    }
  }, [minScale, minScalePhone])
  return (
    <div ref={outer} className="relative min-h-0 w-full flex-1 overflow-hidden">
      <div ref={mid} className="flex w-full justify-center opacity-0 transition-opacity duration-150 motion-reduce:transition-none">
        <div ref={inner} className="flex w-full flex-col items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  )
}

/** The big lilac card the engine picture sits on; the picture scales to fit it. */
export const Stage = ({ children, watchOnly = false }: { children: ReactNode; watchOnly?: boolean }) => (
  <div className="ev-stage flex w-full flex-1 flex-col rounded-[calc(16_*_var(--ev-s))] border border-[#E7E5E4] bg-white shadow-[0_1px_2px_rgba(0,0,0,.04)] p-3 md:p-[calc(16_*_var(--ev-s))] min-h-0 overflow-hidden lg:p-[calc(24_*_var(--ev-s))]">
    <ScaleToFit minScale={watchOnly ? 0.55 : 0.85} minScalePhone={watchOnly ? 0.45 : 0.75}>{children}</ScaleToFit>
  </div>
)
