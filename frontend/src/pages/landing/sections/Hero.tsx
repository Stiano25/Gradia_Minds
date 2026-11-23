import { useEffect, useState } from 'react'
import { Kai } from '../ui/Kai'
import { GoLink } from '../ui/GoButton'
import { FitLines } from './FitLines'

const LINES = ['Learning', 'that fits', 'your child.']

// The headline is the ground. Kai stands on top of it and waves.
export const Hero = () => {
  const [max, setMax] = useState(120)
  useEffect(() => {
    const on = () => setMax(window.innerWidth >= 1200 ? 168 : window.innerWidth >= 768 ? 132 : 100)
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  return (
    <section className="h-hero">
      <div className="h-hero__bg" aria-hidden="true" />
      <div className="g-grain" aria-hidden="true" />
      <div className="h-hero__inner">
        <div className="h-hero__stack">
          <h1 className="h-hero__h1" aria-label="Learning that fits your child.">
            <FitLines lines={LINES} maxPx={max}>
              <Kai title="Kai" initial="greeting" delay={900} className="h-hero__kai" />
            </FitLines>
          </h1>
        </div>
        <div className="h-hero__copy g-after" style={{ ['--d' as string]: '700ms' }}>
          <p className="h-hero__sub">
            Short, hands-on lessons. Gradia watches each answer and picks the next step. You see how your child grows.
          </p>
          <div className="h-hero__cta">
            <GoLink to="/signup">Get started</GoLink>
            <p className="h-hero__grades">Now for Grades 1 to 3.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
