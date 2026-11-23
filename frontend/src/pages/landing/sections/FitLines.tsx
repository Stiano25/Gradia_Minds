import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

// Sets each line of a heading at the font size that makes every line the same width,
// so the headline fits its box like a poster. The biggest line never passes maxPx.
export const FitLines = ({ lines, maxPx, className = '', children }: { lines: string[]; maxPx: number; className?: string; children?: ReactNode }) => {
  const box = useRef<HTMLSpanElement>(null)
  const els = useRef<(HTMLSpanElement | null)[]>([])
  const sizes0 = useRef<number[]>(lines.map(() => 100))
  const [fit, setFit] = useState<{ sizes: number[]; w: number | null }>({ sizes: lines.map(() => 100), w: null })

  useLayoutEffect(() => {
    const measure = () => {
      const host = box.current?.parentElement
      if (!host) return
      const avail = host.clientWidth
      const nat = els.current.map((el, i) => (el ? (el.offsetWidth / sizes0.current[i]) * 100 : 0))
      if (nat.some((n) => !n)) return
      const raw = nat.map((n) => (avail / n) * 100)
      const scale = Math.min(1, maxPx / Math.max(...raw))
      const sizes = raw.map((r) => Math.floor(r * scale * 10) / 10)
      sizes0.current = sizes
      setFit({ sizes, w: Math.floor(avail * scale) })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (box.current?.parentElement) ro.observe(box.current.parentElement)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [maxPx, lines])

  let idx = 0
  return (
    <span ref={box} className={`h-fit ${className}`} style={{ width: fit.w ?? undefined }}>
      {lines.map((line, i) => (
        <span key={line} className="h-fit__line" style={{ fontSize: fit.sizes[i] }} ref={(el) => { els.current[i] = el }}>
          {line.split(' ').map((w, j, a) => (
            <span key={j}>
              <span className="g-word" style={{ ['--i' as string]: idx++ }}>{w}</span>
              {j < a.length - 1 ? ' ' : ''}
            </span>
          ))}
        </span>
      ))}
      {children}
    </span>
  )
}
