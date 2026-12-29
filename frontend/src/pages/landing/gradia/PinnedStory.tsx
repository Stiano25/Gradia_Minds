import { useEffect, useRef, useState } from 'react'
import art1 from './art/p1.svg?raw'
import art2 from './art/p2.svg?raw'
import art3 from './art/p3.svg?raw'

const STEPS = [
  {
    art: art1,
    title: 'Starts where the learner is',
    body: 'Lessons follow the school topics in order. The learner begins at the first topic they have not learned yet.',
    cls: '',
  },
  {
    art: art2,
    title: 'Explains each idea from scratch',
    body: 'One idea at a time, with short checks along the way. The learner moves on once they have understood it.',
    cls: ' rev',
  },
  {
    art: art3,
    title: 'Shows the family how it is going',
    body: 'Each week the parent or guardian can open a report: the topics worked on, where it is going well, where more time is needed and one thing to do next.',
    cls: '',
  },
]

export function PinnedStory() {
  const stRef = useRef<HTMLElement>(null)
  const stepRefs = useRef<(HTMLElement | null)[]>([])
  const curRef = useRef(-1)
  // Reduced motion (and SSR): no pinned/live mode, plain stacked sections so crawlers see all steps.
  const [live] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )
  const [cur, setCur] = useState(0)

  const play = (i: number) => {
    const s = stepRefs.current[i]?.querySelector('svg.art')
    if (!s) return
    s.classList.remove('go')
    void s.getBoundingClientRect()
    s.classList.add('go')
  }
  const dist = () => (stRef.current ? stRef.current.offsetHeight - window.innerHeight : 0)

  useEffect(() => {
    if (!live) return
    const st = stRef.current
    if (!st) return
    let started = false
    const setStep = (i: number) => {
      if (i === curRef.current) return
      curRef.current = i
      setCur(i)
      play(i)
    }
    const f = () => {
      const r = st.getBoundingClientRect()
      if (r.top > window.innerHeight * 0.55 && !started) return
      started = true
      const p = Math.min(0.999, Math.max(0, -r.top / (st.offsetHeight - window.innerHeight)))
      setStep(Math.floor(p * 3))
    }
    window.addEventListener('scroll', f, { passive: true })
    window.addEventListener('resize', f)
    f()
    return () => {
      window.removeEventListener('scroll', f)
      window.removeEventListener('resize', f)
    }
  }, [live])

  const goTo = (i: number) => {
    const st = stRef.current
    if (!st) return
    window.scrollTo({ top: st.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / 3) * dist(), behavior: 'smooth' })
  }

  return (
    <section className={`story${live ? ' live' : ''}`} id="story" aria-label="How Gradia works" ref={stRef}>
      <div className="stage">
        {STEPS.map((s, i) => (
          <article
            key={s.title}
            className={`step${s.cls}${(live ? cur === i : i === 0) ? ' on' : ''}`}
            ref={(el) => {
              stepRefs.current[i] = el
            }}
          >
            <div className="pic" onClick={() => live && play(i)} dangerouslySetInnerHTML={{ __html: s.art }} />
            <div className="tx">
              <h2>{s.title}</h2>
              <p className="b">{s.body}</p>
            </div>
          </article>
        ))}
        <div className="dots" role="group" aria-label="Steps">
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Step ${i + 1}`}
              aria-current={cur === i ? 'true' : 'false'}
              onClick={() => goTo(i)}
            >
              <i></i>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
