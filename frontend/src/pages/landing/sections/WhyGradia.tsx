import { useEffect, useRef, useState } from 'react'
import { Reveal } from './Reveal'
import { Kai, type KaiHandle } from '../ui/Kai'

const QUOTE = "Not quite yet. Let's look again.".split(' ')

const points = [
  { title: "Goes at your child's pace.", text: 'Harder steps come when they are ready.' },
  { title: 'Clear for parents.', text: 'You see what helps next.' },
]

export const WhyGradia = () => {
  const ref = useRef<HTMLDivElement>(null)
  const kai = useRef<KaiHandle>(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce || typeof IntersectionObserver === 'undefined') { setCount(QUOTE.length); return }
    let timer: number
    const io = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return
      io.disconnect()
      kai.current?.play('thinking')
      let n = 0
      const tick = () => {
        n += 1
        setCount(n)
        if (n < QUOTE.length) timer = window.setTimeout(tick, 70 + 120)
        else timer = window.setTimeout(() => kai.current?.play('encouraging'), 350)
      }
      timer = window.setTimeout(tick, 400)
    }, { threshold: 0.45 })
    io.observe(el)
    return () => { io.disconnect(); window.clearTimeout(timer) }
  }, [])

  return (
    <section
      className="relative z-10 pt-24 pb-28 md:pt-32 md:pb-36"
      style={{ background: 'radial-gradient(120% 100% at 15% 0%, #FFFFFF 0%, #FBFEFC 50%, #F1F9F4 100%)' }}
    >
      <div aria-hidden="true" className="g-grain g-grain--soft" />
      <div className="relative mx-auto max-w-[1200px] px-4 md:px-16 grid gap-10 md:gap-16 lg:grid-cols-12 items-center">
        <div
          ref={ref}
          className="g-l1 relative lg:col-span-5 overflow-hidden rounded-[32px] px-6 pt-8 pb-0 md:px-10 md:pt-10"
          style={{ background: 'radial-gradient(120% 90% at 20% 10%, #F3FCF6 0%, #E7F9EE 50%, #D6F3E2 100%)' }}
        >
          <div aria-hidden="true" className="g-grain" />
          <blockquote className="relative m-0">
            <p
              className="text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] text-[color:var(--g-ink)] [text-wrap:balance]"
              style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.025em' }}
              aria-label="Not quite yet. Let's look again."
            >
              {QUOTE.map((w, i) => (
                <span key={i} aria-hidden="true" style={{ opacity: i < count ? 1 : 0, transition: 'opacity .25s ease-out' }}>{w}{' '}</span>
              ))}
            </p>
            <p className="mt-3 text-[16px] leading-[24px] text-[color:var(--g-ink-70)]">What Kai says after a mistake.</p>
          </blockquote>
          <div className="relative flex justify-center">
            <Kai ref={kai} title="Kai thinking" waitForPlay className="mt-2 h-[220px] w-[150px] md:h-[280px] md:w-[190px] -mb-1" />
          </div>
        </div>

        <ul className="lg:col-span-7 m-0 list-none p-0 lg:pl-6">
          {points.map((p, i) => (
            <li key={p.title} className={i === 0 ? '' : 'border-t border-[color:var(--g-ink)]/10'}>
              <Reveal delay={i * 80}>
                <div className="py-8 md:py-10">
                  <h3 className="text-[26px] leading-[32px] md:text-[32px] md:leading-[38px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.02em' }}>{p.title}</h3>
                  <p className="mt-2 text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-[color:var(--g-ink)]/80">{p.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
