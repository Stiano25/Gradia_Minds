import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from './hooks'

const TEXT = 'Every week you read what went well, what was hard and what helps next. In plain words.'
const WORDS = TEXT.split(' ')
const ACCENT = WORDS.indexOf('helps') - 1 // "what helps next."

// One statement. The words light up in ink as the parent scrolls through it.
export const Statement = () => {
  const ref = useRef<HTMLElement>(null)
  const [lit, setLit] = useState(reducedMotion() ? WORDS.length : 0)

  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const tick = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = (vh * 0.82 - r.top) / (vh * 0.55)
      setLit(Math.round(Math.min(1, Math.max(0, p)) * WORDS.length))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf) }
  }, [])

  return (
    <section ref={ref} className="h-state">
      <div className="h-state__bg" aria-hidden="true" />
      <div className="g-grain" aria-hidden="true" />
      <p className="h-state__p">
        {WORDS.map((w, i) => (
          <span key={i} className={`h-w ${i >= ACCENT && i <= ACCENT + 2 ? 'h-w--a' : ''}`} data-on={i < lit}>{w}{' '}</span>
        ))}
      </p>
    </section>
  )
}
