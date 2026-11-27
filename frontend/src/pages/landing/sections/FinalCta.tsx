import { useEffect, useRef } from 'react'
import { Kai, type KaiHandle } from '../ui/Kai'
import { GoLink } from '../ui/GoButton'
import { useInView } from './hooks'

export const FinalCta = () => {
  const [ref, inView] = useInView<HTMLElement>(0.4, false)
  const kai = useRef<KaiHandle>(null)
  const played = useRef(false)
  useEffect(() => {
    if (inView && !played.current) { played.current = true; kai.current?.play('proud') }
  }, [inView])

  return (
    <>
      <section ref={ref} className={`h-cta ${inView ? '' : 'g-paused'}`}>
        <div className="h-cta__bg" aria-hidden="true" />
        <div className="g-blobs" aria-hidden="true"><i /><i /><i /></div>
        <div className="g-grain" aria-hidden="true" />
        <div className="h-cta__inner">
          <div className="h-cta__text">
            <h2>Every child climbs at their own pace.</h2>
            <GoLink to="/signup" variant="yellow">Get started</GoLink>
          </div>
          <Kai ref={kai} title="Kai" waitForPlay className="h-cta__kai" />
        </div>
      </section>
      <div className="h-band" aria-hidden="true" />
    </>
  )
}
