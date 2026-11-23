import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Reveal } from './Reveal'

gsap.registerPlugin(ScrollTrigger)

const steps = ['Your child does a short lesson.', 'Gradia picks the next step.', 'You see how they are doing.']

export const HowItWorks = () => {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const q = <T extends Element>(s: string) => Array.from(el.querySelectorAll<T>(s))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fills = q<HTMLElement>('[data-fill]')
    const panels = q<HTMLElement>('[data-panel]')
    const bar = el.querySelector<HTMLElement>('[data-bar]')!
    const drop = el.querySelector<HTMLElement>('[data-drop]')!
    const layer = el.querySelector<HTMLElement>('[data-layer]')!

    if (reduce) {
      // no scroll motion: circles fill in turn once the section is on screen
      gsap.set(drop, { autoAlpha: 0 })
      gsap.set(bar, { scaleX: 1 })
      const io = new IntersectionObserver((e) => {
        if (e[0].isIntersecting) { fills.forEach((f, i) => gsap.to(f, { scale: 1, duration: 0.01, delay: i * 0.4 })); io.disconnect() }
      })
      io.observe(el)
      return () => io.disconnect()
    }

    let pts: { x: number; y: number }[] = []
    let L = 1, angle = 0, fr = [0, 0.5, 1]
    const R = 32 // circle radius
    const measure = () => {
      const lr = layer.getBoundingClientRect()
      pts = q<HTMLElement>('[data-circle]').map((c) => {
        const r = c.getBoundingClientRect()
        return { x: r.left - lr.left + r.width / 2, y: r.top - lr.top + r.height / 2 }
      })
      const dx = pts[2].x - pts[0].x, dy = pts[2].y - pts[0].y
      L = Math.hypot(dx, dy); angle = (Math.atan2(dy, dx) * 180) / Math.PI
      fr = pts.map((p) => Math.hypot(p.x - pts[0].x, p.y - pts[0].y) / L)
      fills.forEach((f, i) => gsap.set(f, { x: pts[i].x - R, y: pts[i].y - R }))
      gsap.set(bar, { x: pts[0].x, y: pts[0].y - 3, width: L, rotation: angle, transformOrigin: '0 50%' })
    }

    let lit = -1
    const set = (p: number, v = 0) => {
      const x = pts[0].x + (pts[2].x - pts[0].x) * p
      const y = pts[0].y + (pts[2].y - pts[0].y) * p
      const st = 1 + Math.min(Math.abs(v) / 1800, 0.9)
      gsap.to(drop, { x: x - 15, y: y - 15, rotation: angle, scaleX: st, scaleY: 1 / Math.sqrt(st), duration: 0.25, overwrite: 'auto' })
      gsap.set(bar, { scaleX: p })
      fills.forEach((f, i) => {
        const s = i === 0 ? 1 : Math.min(Math.max((p - (fr[i] - 0.08)) / 0.1, 0), 1)
        gsap.set(f, { scale: s })
      })
      let cur = 0
      fr.forEach((f, i) => { if (p >= f - 0.04) cur = i })
      if (cur !== lit) { lit = cur; panels.forEach((pn, i) => pn.classList.toggle('g-lit', i === cur)) }
    }

    let settle: gsap.core.Tween | undefined
    measure()
    set(0)
    const st = ScrollTrigger.create({
      trigger: layer, start: 'top 72%', end: 'bottom 58%', scrub: 0.6, invalidateOnRefresh: true,
      onRefresh: (self) => { measure(); set(self.progress) },
      onUpdate: (self) => {
        set(self.progress, self.getVelocity())
        settle?.kill()
        settle = gsap.delayedCall(0.18, () => { gsap.to(drop, { scaleX: 1, scaleY: 1, duration: 0.4, overwrite: 'auto' }) })
      },
    })
    return () => { st.kill(); gsap.killTweensOf([drop, bar, ...fills]) }
  }, [])

  return (
    <section
      ref={root}
      className="relative pt-28 md:pt-40 pb-20 md:pb-28"
      style={{ background: 'radial-gradient(120% 90% at 20% 0%, #FFFDF4 0%, #FFF8E3 45%, #FFF1CC 100%)' }}
    >
      <div aria-hidden="true" className="g-grain" />
      <div className="relative mx-auto max-w-[1200px] px-4 md:px-16">
        <Reveal>
          <h2 className="text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>
            How it works
          </h2>
        </Reveal>

        <div className="relative mt-10 md:mt-16">
          {/* liquid layer: line, drop and number fills share one goo filter so they melt together */}
          <div data-layer aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ filter: 'url(#g-goo)' }}>
            <div className="absolute left-0 top-0 h-[6px] w-0 rounded-full bg-[color:var(--g-green)]" data-bar style={{ transformOrigin: '0 50%' }} />
            {steps.map((_, i) => (
              <div key={i} data-fill className="absolute left-0 top-0 h-16 w-16 rounded-full bg-[color:var(--g-green)]" style={{ transform: i === 0 ? undefined : 'scale(0)' }} />
            ))}
            <div data-drop className="absolute left-0 top-0 h-[30px] w-[30px] rounded-full bg-[color:var(--g-green)]" />
          </div>
          {/* guide track under the liquid */}
          <ol className="relative grid gap-6 md:grid-cols-3 md:gap-10 list-none p-0 m-0">
            {steps.map((text, i) => (
              <li key={i} className="grid grid-cols-[64px_1fr] gap-x-5 md:block">
                <div data-circle className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[color:var(--g-deep)]/35">
                  <span className="text-[32px] leading-none text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>{i + 1}</span>
                </div>
                <Reveal delay={i * 80} className="md:mt-6">
                  <div data-panel className="g-lift rounded-3xl bg-white/85 px-6 py-6 md:py-8 md:min-h-[132px] flex items-center">
                    <h3 className="text-[22px] leading-[28px] md:text-[26px] md:leading-[32px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>{text}</h3>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
