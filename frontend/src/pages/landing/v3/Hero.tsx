import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ChevronDown } from 'lucide-react'
import { GoLink } from '../ui/GoButton'
import { Kai, type KaiHandle } from '../ui/Kai'

type Feel = 'hard' | 'ok' | 'easy'
const GRADES = [{ v: '1', label: 'Grade 1' }, { v: '2', label: 'Grade 2' }, { v: '3', label: 'Grade 3' }]
const FEELS: { v: Feel; label: string }[] = [{ v: 'hard', label: 'hard' }, { v: 'ok', label: 'just right' }, { v: 'easy', label: 'easy' }]
const REPLY: Record<Feel, string> = {
  hard: 'Gradia starts with small steps. It waits until your child is ready for more.',
  ok: 'Gradia keeps a steady pace. It checks each answer before the next step.',
  easy: 'Gradia skips what your child knows. It moves up fast.',
}
const N = 6 // markers on the pace line
const D = 44

// Inline choice that sits inside the sentence.
const Pick = ({ id, value, options, onChange }: { id: string; value: string; options: { v: string; label: string }[]; onChange: (v: string) => void }) => {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const off = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc) }
  }, [open])
  const cur = options.find((o) => o.v === value)!
  return (
    <span ref={box} className="relative inline-block align-baseline">
      <button type="button" id={id} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="g-pick">
        {cur.label}<ChevronDown size={28} strokeWidth={2.5} aria-hidden="true" className={`g-pick__c ${open ? 'is-open' : ''}`} />
      </button>
      {open && (
        <ul role="listbox" aria-labelledby={id} className="g-pick__menu g-l2">
          {options.map((o) => (
            <li key={o.v} role="option" aria-selected={o.v === value}>
              <button type="button" onClick={() => { onChange(o.v); setOpen(false) }} className={o.v === value ? 'is-on' : ''}>{o.label}</button>
            </li>
          ))}
        </ul>
      )}
    </span>
  )
}

export const Hero = () => {
  const [grade, setGrade] = useState('2')
  const [feel, setFeel] = useState<Feel>('ok')
  const kai = useRef<KaiHandle>(null)
  const line = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | undefined>(undefined)
  const first = useRef(true)

  // The pace line: the drop moves the way Gradia would move for this child.
  useLayoutEffect(() => {
    const el = line.current
    if (!el) return
    const q = <T extends Element>(s: string) => Array.from(el.querySelectorAll<T>(s))
    const marks = q<HTMLElement>('[data-m]'), fills = q<HTMLElement>('[data-f]'), skips = q<HTMLElement>('[data-s]')
    const drop = el.querySelector<HTMLElement>('[data-drop]')!, bar = el.querySelector<HTMLElement>('[data-bar]')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const c = () => { const lr = el.getBoundingClientRect(); return marks.map((m) => { const r = m.getBoundingClientRect(); return { x: r.left - lr.left + r.width / 2, y: r.top - lr.top + r.height / 2 } }) }
    const route: Record<Feel, { to: number; dur: number; pause: number; skip: number[] }> = {
      hard: { to: 2, dur: 1.1, pause: 0.9, skip: [] },
      ok: { to: 3, dur: 0.8, pause: 0.45, skip: [] },
      easy: { to: 5, dur: 0.5, pause: 0.12, skip: [1, 3] },
    }
    const run = () => {
      tl.current?.kill()
      const P = c(), r = route[feel]
      gsap.set(fills, { scale: 0 }); gsap.set(skips, { scale: 0 })
      gsap.set(fills[0], { scale: 1 })
      gsap.set(drop, { x: P[0].x - 18, y: P[0].y - 18, scaleX: 1, scaleY: 1 })
      gsap.set(bar, { x: P[0].x, y: P[0].y - 4, width: 0 })
      const path: number[] = []
      for (let i = 1; i <= r.to; i++) if (!r.skip.includes(i)) path.push(i)
      if (reduce) { path.forEach((i) => gsap.set(fills[i], { scale: 1 })); r.skip.forEach((i) => gsap.set(skips[i], { scale: 1 })); gsap.set(bar, { width: P[path[path.length - 1]].x - P[0].x }); gsap.set(drop, { x: P[path[path.length - 1]].x - 18 }); return }
      const t = gsap.timeline({ delay: 0.25 }); tl.current = t
      let prev = 0
      path.forEach((i) => {
        const x = P[i].x, stretch = 1 + (i - prev) * 0.35
        t.to(drop, { x: x - 18, duration: r.dur * (i - prev > 1 ? 1.15 : 1), ease: 'power2.inOut' })
        t.to(drop, { scaleX: stretch, duration: r.dur * 0.4, ease: 'power1.out' }, '<').to(drop, { scaleX: 1, duration: r.dur * 0.5, ease: 'power1.in' }, '>-0.05')
        t.to(bar, { width: x - P[0].x, duration: r.dur, ease: 'power2.inOut' }, '<')
        for (let k = prev + 1; k < i; k++) t.to(skips[k], { scale: 1, duration: 0.3, ease: 'back.out(2)' }, '>-0.4')
        t.to(fills[i], { scale: 1, duration: 0.35, ease: 'back.out(1.8)' }, '>-0.25')
        t.to({}, { duration: r.pause })
        prev = i
      })
    }
    run()
    const on = () => run()
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('resize', on); tl.current?.kill() }
  }, [feel])

  // Kai reacts to the parent's answer.
  useEffect(() => {
    if (first.current) { first.current = false; return }
    kai.current?.play('thinking')
    const id = window.setTimeout(() => kai.current?.play(feel === 'hard' ? 'encouraging' : 'happy'), 1100)
    return () => window.clearTimeout(id)
  }, [feel, grade])

  return (
    <section className="relative z-20 pt-16 md:pt-[72px] pb-24 md:pb-32">
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: 'var(--mint-light)' }}>
        <div className="absolute inset-x-0 top-[25%] h-[60%]" style={{ background: 'radial-gradient(50% 60% at 50% 60%, rgba(255,255,255,.7), rgba(255,255,255,0) 75%)' }} />
        <div className="g-grain" />
      </div>
      <div className="relative mx-auto max-w-[1040px] px-4 md:px-16 flex flex-col items-center text-center">
        <h1 className="pt-6 md:pt-14 text-[color:var(--g-ink)] [font-size:var(--h1-size)] [line-height:var(--h1-lh)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>
          {'Learning that fits your child.'.split(' ').map((w, i) => (<span key={i}><span className="g-word" style={{ ['--i' as string]: i }}>{w}</span>{' '}</span>))}
        </h1>
        <p className="g-after mt-4 md:mt-5 max-w-[34em] text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-[color:var(--g-ink)]/85" style={{ ['--d' as string]: '420ms' }}>
          Short, hands-on lessons. Gradia watches each answer and picks the next step. You see how your child grows.
        </p>

        {/* Try it: the parent finishes the sentence, Gradia answers */}
        <div className="g-after w-full mt-10 md:mt-14" style={{ ['--d' as string]: '600ms' }}>
          <div className="flex justify-end pr-4 md:pr-10">
            <Kai ref={kai} title="Kai" initial="greeting" delay={900} className="h-[120px] w-[82px] md:h-[170px] md:w-[116px] -mb-[6px] relative z-10" />
          </div>
          <div className="g-l2 relative rounded-[28px] bg-white px-5 py-8 md:px-12 md:py-12 text-left">
            <p className="text-[28px] leading-[44px] md:text-[44px] md:leading-[64px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.02em' }}>
              My child is in{' '}<Pick id="pick-grade" value={grade} options={GRADES} onChange={setGrade} />{' '}and learning feels{' '}<Pick id="pick-feel" value={feel} options={FEELS} onChange={(v) => setFeel(v as Feel)} />.
            </p>

            <div ref={line} className="relative mt-8 md:mt-10" aria-hidden="true">
              <div className="absolute inset-0 pointer-events-none" style={{ filter: 'url(#g-goo)' }}>
                <div data-bar className="hidden" />
                {Array.from({ length: N }, (_, i) => (<div key={i} data-f className="absolute rounded-full bg-[color:var(--g-green)]" style={{ width: D, height: D, left: `calc(${(i / (N - 1)) * 100}% - ${(i / (N - 1)) * D}px)`, top: 0, transform: 'scale(0)' }} />))}
                <div data-drop className="absolute left-0 top-0 h-9 w-9 rounded-full bg-[color:var(--g-green)]" style={{ marginTop: 4 }} />
              </div>
              <div className="relative flex justify-between">
                {Array.from({ length: N }, (_, i) => (
                  <div key={i} data-m className="relative flex items-center justify-center rounded-full border-[3px] border-[color:var(--g-deep)]/30" style={{ width: D, height: D }}>
                    <span data-s className="absolute inset-[3px] rounded-full bg-[#CFF1DC]" style={{ transform: 'scale(0)' }} />
                    <span className="relative text-[18px] leading-none text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 md:mt-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <p key={feel} className="g-swap min-h-[56px] max-w-[26em] text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-[color:var(--g-ink)]/85" aria-live="polite">{REPLY[feel]}</p>
              <div className="flex flex-col items-stretch md:items-center">
                <GoLink to={`/signup?grade=${grade}`} className="md:min-w-[240px]">Get started</GoLink>
                <p className="mt-3 text-[16px] leading-[24px] text-[color:var(--g-ink-70)] text-center">Now for Grades 1 to 3.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
