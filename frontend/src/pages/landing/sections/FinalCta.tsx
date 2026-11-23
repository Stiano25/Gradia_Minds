import { useEffect, useRef, useState } from 'react'
import { GoLink } from '../ui/GoButton'
import { Kai, type KaiHandle } from '../ui/Kai'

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
    <div className="relative bg-white pb-14 md:pb-16">
      <section
        ref={ref}
        className={`relative z-20 -mt-12 overflow-hidden ${paused ? 'g-paused' : ''}`}
        style={{ background: 'radial-gradient(110% 120% at 18% 0%, #2BD06F 0%, #05BE55 48%, #04A84B 100%)' }}
      >
        <div aria-hidden="true" className="g-blobs"><i /><i /><i /></div>
        <div aria-hidden="true" className="g-grain" />
        <div className="relative mx-auto max-w-[1200px] px-4 md:px-16 pt-20 md:pt-24 pb-14 md:pb-0 grid items-center gap-6 lg:grid-cols-2">
          <div className="order-2 lg:order-1 lg:pb-24">
            <h2 className="max-w-[12em] text-[32px] leading-[38px] md:text-[48px] md:leading-[54px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>
              Every child climbs at their own pace.
            </h2>
            <div className="mt-8">
              <GoLink to="/signup" variant="yellow" className="w-full lg:w-auto lg:min-w-[220px]">Get started</GoLink>
            </div>
          </div>
          <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
            <Kai ref={kai} title="Kai is proud" waitForPlay className="h-[180px] w-[122px] lg:h-[440px] lg:w-[300px] lg:-mb-px" />
          </div>
        </div>
      </section>
    </div>
  )
}
