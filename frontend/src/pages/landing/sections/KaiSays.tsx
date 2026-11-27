import { useEffect, useRef, useState } from 'react'
import { Kai, type KaiHandle } from '../ui/Kai'
import { reducedMotion, useInView } from './hooks'

const QUOTE = ['Not', 'quite', 'yet.', "Let's", 'look', 'again.']

// What Kai says after a mistake. The words arrive one by one and Kai softens when the line ends.
export const KaiSays = () => {
  const [ref, inView] = useInView<HTMLElement>(0.35)
  const kai = useRef<KaiHandle>(null)
  const [shown, setShown] = useState(reducedMotion() ? QUOTE.length : 0)

  useEffect(() => {
    if (!inView) return
    if (reducedMotion()) { kai.current?.play('encouraging'); return }
    kai.current?.play('thinking')
    let n = 0
    const id = window.setInterval(() => {
      n += 1
      setShown(n)
      if (n >= QUOTE.length) {
        window.clearInterval(id)
        window.setTimeout(() => kai.current?.play('encouraging'), 350)
      }
    }, 260)
    return () => window.clearInterval(id)
  }, [inView])

  return (
    <section ref={ref} className="h-says">
      <div className="h-says__bg" aria-hidden="true" />
      <div className="g-grain" aria-hidden="true" />
      <div className="h-says__inner">
        <div className="h-says__quote">
          <h2 aria-label={QUOTE.join(' ')}>
            {QUOTE.map((w, i) => (
              <span key={i}><span className="h-q" data-on={i < shown} aria-hidden="true">{w}</span>{' '}</span>
            ))}
          </h2>
          <p className="h-says__cap">What Kai says after a mistake.</p>
        </div>
        <Kai ref={kai} title="Kai" waitForPlay className="h-says__kai" />
        <ul className="h-says__points">
          <li>
            <strong>Goes at your child&rsquo;s pace.</strong>
            <span>Harder steps come when they are ready.</span>
          </li>
          <li>
            <strong>Built for one child at a time.</strong>
            <span>Each child gets their own steps.</span>
          </li>
        </ul>
      </div>
    </section>
  )
}
