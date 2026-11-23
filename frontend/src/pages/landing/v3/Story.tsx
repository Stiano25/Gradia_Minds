import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { GoLink } from '../ui/GoButton'
import { Kai, type KaiHandle, type KaiState } from '../ui/Kai'
import { Reveal } from '../sections/Reveal'

gsap.registerPlugin(ScrollTrigger)

const H1 = 'Learning that fits your child.'.split(' ')
const STEPS = ['Your child does a short lesson.', 'Gradia picks the next step.', 'You see how they are doing.']
const STEP_KAI: KaiState[] = ['happy', 'thinking', 'proud']
const QUOTE = "Not quite yet. Let's look again.".split(' ')
const POINTS = [
  { title: "Goes at your child's pace.", text: 'Harder steps come when they are ready.' },
  { title: 'Clear for parents.', text: 'You see what helps next.' },
]
const D = 96 // step circle size

// One continuous story. Kai stays in view (left on desktop, top on phone) and reacts to each beat.
export const Story = () => {
  const root = useRef<HTMLElement>(null)
  const kai = useRef<KaiHandle>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const [tone, setTone] = useState<'mint' | 'cream'>('mint')
  const [count, setCount] = useState(0)

  // ---- liquid drop along the rail (scroll-linked) ----
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const q = <T extends Element>(s: string) => Array.from(el.querySelectorAll<T>(s))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fills = q<HTMLElement>('[data-fill]')
    const items = q<HTMLElement>('[data-item]')
    const bar = el.querySelector<HTMLElement>('[data-bar]')!
    const drop = el.querySelector<HTMLElement>('[data-drop]')!
    const layer = el.querySelector<HTMLElement>('[data-layer]')!
    let lit = -1
    let armed = false // nothing reacts until the reader first scrolls the rail
    const activate = (i: number) => {
      if (i === lit) return
      lit = i
      items.forEach((it, k) => it.classList.toggle('is-on', k === i))
      if (!armed) return
      setTone('cream')
      kai.current?.play(STEP_KAI[i])
    }

    if (reduce) {
      gsap.set(drop, { autoAlpha: 0 }); gsap.set(bar, { scaleX: 1 }); gsap.set(fills, { scale: 1 })
      const ios = items.map((it) => { const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { it.classList.add('is-on'); setTone('cream') } }, { threshold: 0.6 }); io.observe(it); return io })
      return () => ios.forEach((io) => io.disconnect())
    }

    let pts: { x: number; y: number }[] = []
    let L = 1, fr = [0, 0.5, 1]
    const measure = () => {
      const lr = layer.getBoundingClientRect()
      pts = q<HTMLElement>('[data-circle]').map((c) => { const r = c.getBoundingClientRect(); return { x: r.left - lr.left + r.width / 2, y: r.top - lr.top + r.height / 2 } })
      L = pts[2].y - pts[0].y
      fr = pts.map((p) => (p.y - pts[0].y) / L)
      fills.forEach((f, i) => gsap.set(f, { x: pts[i].x - D / 2, y: pts[i].y - D / 2 }))
      gsap.set(bar, { x: pts[0].x - 6, y: pts[0].y, height: L, rotation: 0, transformOrigin: '50% 0' })
    }
    let settle: gsap.core.Tween | undefined
    const set = (p: number, v = 0) => {
      const y = pts[0].y + L * p
      const st = 1 + Math.min(Math.abs(v) / 1400, 1.2)
      gsap.to(drop, { x: pts[0].x - 20, y: y - 20, scaleY: st, scaleX: 1 / Math.sqrt(st), duration: 0.25, overwrite: 'auto' })
      gsap.set(bar, { scaleY: p })
      fills.forEach((f, i) => gsap.set(f, { scale: i === 0 ? 1 : Math.min(Math.max((p - (fr[i] - 0.1)) / 0.12, 0), 1) }))
      let cur = 0
      fr.forEach((f, i) => { if (p >= f - 0.04) cur = i })
      activate(cur)
    }
    measure(); set(0)
    const st = ScrollTrigger.create({
      trigger: layer,
      start: () => `top+=${pts[0].y} 58%`,
      end: () => `top+=${pts[2].y} 58%`,
      scrub: 0.6, invalidateOnRefresh: true,
      onRefresh: (self) => { measure(); lit = -1; set(self.progress) },
      onUpdate: (self) => {
        if (self.progress > 0.005) armed = true
        set(self.progress, self.getVelocity())
        settle?.kill()
        settle = gsap.delayedCall(0.18, () => { gsap.to(drop, { scaleX: 1, scaleY: 1, duration: 0.4, overwrite: 'auto' }) })
      },
    })
    // tone back to mint above the first step
    const top = ScrollTrigger.create({ trigger: layer, start: 'top 45%', onLeaveBack: () => setTone('mint') })
    return () => { st.kill(); top.kill(); gsap.killTweensOf([drop, bar, ...fills]) }
  }, [])

  // ---- quote types in; Kai thinks, then encourages ----
  useEffect(() => {
    const el = quoteRef.current
    if (!el) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') { setCount(QUOTE.length); return }
    let timer: number
    const io = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return
      io.disconnect()
      setTone('mint')
      kai.current?.play('thinking')
      let n = 0
      const tick = () => {
        n += 1; setCount(n)
        timer = n < QUOTE.length ? window.setTimeout(tick, 190) : window.setTimeout(() => kai.current?.play('encouraging'), 350)
      }
      timer = window.setTimeout(tick, 450)
    }, { threshold: 0.7 })
    io.observe(el)
    return () => { io.disconnect(); window.clearTimeout(timer) }
  }, [])

  return (
    <section ref={root} data-tone={tone} className="g-story relative z-10">
      {/* two light fields cross-fade as the story moves from Mint to cream and back */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'var(--mint-light)' }} />
        <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: tone === 'cream' ? 1 : 0, background: 'radial-gradient(120% 90% at 20% 10%, #FFFDF4 0%, #FFF8E3 45%, #FFF0C4 100%)' }} />
        <div className="g-grain" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-4 md:px-16 lg:grid lg:grid-cols-[5fr_7fr] lg:gap-12">
        {/* Kai: sticky companion */}
        <div className="g-story__kai sticky top-16 lg:top-0 z-30 lg:h-svh flex items-end justify-center -mx-4 px-4 lg:mx-0 lg:px-0">
          <Kai ref={kai} title="Kai" initial="greeting" delay={600} className="h-[150px] w-[102px] lg:h-[min(560px,78svh)] lg:w-[min(380px,53svh)] lg:mb-[7svh]" />
        </div>

        <div className="relative lg:pt-[72px]">
          {/* 1. promise */}
          <div className="min-h-[calc(100svh-64px-150px)] lg:min-h-svh flex flex-col justify-center py-8 lg:py-0">
            <h1 className="text-[color:var(--g-ink)] [font-size:var(--h1-size)] [line-height:var(--h1-lh)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }} aria-label="Learning that fits your child.">
              {H1.map((w, i) => (<span key={i} aria-hidden="true"><span className="g-word" style={{ ['--i' as string]: i }}>{w}</span>{' '}</span>))}
            </h1>
            <p className="g-after mt-5 md:mt-6 max-w-[30em] text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-[color:var(--g-ink)]/85" style={{ ['--d' as string]: '420ms' }}>
              Short, hands-on lessons. Gradia watches each answer and picks the next step. You see how your child grows.
            </p>
            <div className="g-after mt-7 md:mt-9 flex flex-col items-stretch lg:items-start" style={{ ['--d' as string]: '560ms' }}>
              <GoLink to="/signup" className="lg:min-w-[240px] lg:self-start">Get started</GoLink>
              <p className="mt-3 text-[16px] leading-[24px] text-[color:var(--g-ink-70)] text-center lg:text-left">Now for Grades 1 to 3.</p>
            </div>
          </div>

          {/* 2. how it works: a rail with a liquid drop */}
          <div className="relative pt-6">
            <p className="text-[16px] leading-[24px] font-semibold uppercase tracking-[0.12em] text-[color:var(--g-deep)]">How it works</p>
            <div className="relative">
              <div data-layer aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ filter: 'url(#g-goo)' }}>
                <div data-bar className="absolute left-0 top-0 h-0 w-3 rounded-full bg-[color:var(--g-green)]" />
                {STEPS.map((_, i) => (<div key={i} data-fill className="absolute left-0 top-0 rounded-full bg-[color:var(--g-green)]" style={{ width: D, height: D, transform: i === 0 ? undefined : 'scale(0)' }} />))}
                <div data-drop className="absolute left-0 top-0 h-10 w-10 rounded-full bg-[color:var(--g-green)]" />
              </div>
              <ol className="relative list-none p-0 m-0">
                {STEPS.map((text, i) => (
                  <li key={i} data-item className="g-step min-h-[56svh] lg:min-h-[78svh] grid grid-cols-[96px_1fr] items-center gap-x-5 lg:gap-x-8">
                    <div data-circle className="g-step__c relative z-10 flex items-center justify-center rounded-full border-[3px] border-[color:var(--g-deep)]/30" style={{ width: D, height: D }}>
                      <span className="text-[48px] leading-none text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>{i + 1}</span>
                    </div>
                    <h2 className="g-step__t text-[28px] leading-[34px] md:text-[44px] md:leading-[48px] text-[color:var(--g-ink)] max-w-[10em]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>{text}</h2>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* 3. how Gradia speaks after a mistake */}
          <div ref={quoteRef} className="min-h-[60svh] lg:min-h-[80svh] flex flex-col justify-center">
            <blockquote className="m-0">
              <p className="text-[36px] leading-[42px] md:text-[56px] md:leading-[60px] text-[color:var(--g-ink)] max-w-[9em]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.03em' }} aria-label="Not quite yet. Let's look again.">
                {QUOTE.map((w, i) => (<span key={i} aria-hidden="true" style={{ opacity: i < count ? 1 : 0, transition: 'opacity .25s ease-out' }}>{w}{' '}</span>))}
              </p>
              <p className="mt-4 text-[16px] leading-[24px] text-[color:var(--g-ink-70)]">What Kai says after a mistake.</p>
            </blockquote>
          </div>

          {/* 4. two promises */}
          <div className="pb-28 lg:pb-40">
            {POINTS.map((p, i) => (
              <Reveal key={p.title} delay={i * 80}>
                <div className="border-t-2 border-[color:var(--g-ink)]/15 py-8 md:py-10">
                  <h3 className="text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.02em' }}>{p.title}</h3>
                  <p className="mt-3 text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-[color:var(--g-ink)]/80">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
