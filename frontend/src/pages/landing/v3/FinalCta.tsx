import { useEffect, useRef, useState } from 'react'
import { GoLink } from '../ui/GoButton'
import { Kai, type KaiHandle } from '../ui/Kai'

// Full-bleed green, everything centred; Kai stands on the block's top edge, half inside the section above.
export const FinalCta = () => {
  const ref = useRef<HTMLElement>(null)
  const kai = useRef<KaiHandle>(null)
  const [paused, setPaused] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    let played = false
    const io = new IntersectionObserver((e) => {
      const vis = e[0].isIntersecting
      setPaused(!vis)
      if (vis && !played) { played = true; kai.current?.play('proud') }
    }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div className="relative bg-white pb-14 md:pb-16 pt-[120px] md:pt-[200px]">
      <section ref={ref} className={`relative overflow-visible ${paused ? 'g-paused' : ''}`}>
        <div className="absolute inset-0 overflow-hidden" style={{ background: 'radial-gradient(110% 120% at 18% 0%, #2BD06F 0%, #05BE55 48%, #04A84B 100%)' }}>
          <div aria-hidden="true" className="g-blobs"><i /><i /><i /></div>
          <div aria-hidden="true" className="g-grain" />
        </div>
        <div className="relative mx-auto max-w-[1200px] px-4 md:px-16 pb-16 md:pb-24 flex flex-col items-center text-center">
          <Kai ref={kai} title="Kai is proud" waitForPlay className="-mt-[120px] md:-mt-[200px] h-[200px] w-[136px] md:h-[330px] md:w-[224px] relative z-10" />
          <h2 className="mt-4 md:mt-6 max-w-[12em] text-[36px] leading-[42px] md:text-[64px] md:leading-[68px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.03em' }}>
            Every child climbs at their own pace.
          </h2>
          <div className="mt-8 md:mt-10 w-full md:w-auto">
            <GoLink to="/signup" variant="yellow" className="md:min-w-[240px]">Get started</GoLink>
          </div>
        </div>
      </section>
    </div>
  )
}
