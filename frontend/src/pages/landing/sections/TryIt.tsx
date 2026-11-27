import { useEffect, useRef, useState } from 'react'
import { useInView } from './hooks'

const MIN = 1
const MAX = 40
const START = 7

const ANSWERS = [
  { id: 'fast', label: 'Quick and right', delta: 2 },
  { id: 'help', label: 'Right, with a hint', delta: 1 },
  { id: 'miss', label: 'Not yet', delta: -1 },
] as const
type AnswerId = (typeof ANSWERS)[number]['id']

type Round = { key: number; text: string }
const note = (id: AnswerId, from: number, to: number) => {
  if (id === 'fast') return `Quick and right on step ${from}. Gradia moved ahead to step ${to}.`
  if (id === 'help') return `Right, with a hint, on step ${from}. Gradia went on to step ${to}.`
  return to === from
    ? `Not yet on step ${from}. Gradia stayed here and tried another way.`
    : `Not yet on step ${from}. Gradia went back to step ${to} and tried another way.`
}

const STEPS = ['Your child does a short lesson.', 'Gradia picks the next step.', 'You see how they are doing.']

// The step number rolls like an odometer when Gradia picks the next one.
const Odometer = ({ value }: { value: number }) => {
  const [s, setS] = useState<{ cur: number; prev: number | null; dir: 1 | -1; tick: number }>({ cur: value, prev: null, dir: 1, tick: 0 })
  useEffect(() => {
    setS((p) => (p.cur === value ? p : { cur: value, prev: p.cur, dir: value > p.cur ? 1 : -1, tick: p.tick + 1 }))
  }, [value])
  return (
    <span className="h-od" role="img" aria-label={`Step ${s.cur}`}>
      {s.prev !== null && (
        <span key={`p${s.tick}`} className="h-od__n h-od__prev" data-dir={s.dir} aria-hidden="true">{s.prev}</span>
      )}
      <span key={`c${s.tick}`} className={`h-od__n ${s.tick ? 'h-od__cur' : ''}`} data-dir={s.dir} aria-hidden="true">{s.cur}</span>
    </span>
  )
}

export const TryIt = () => {
  const [step, setStep] = useState(START)
  const [phase, setPhase] = useState<0 | 1 | 2>(0)
  const [rounds, setRounds] = useState<Round[]>([])
  const [ref, inView] = useInView<HTMLDivElement>(0.15)
  const timers = useRef<number[]>([])
  const count = useRef(0)
  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  const answer = (id: AnswerId, delta: number) => {
    timers.current.forEach(window.clearTimeout)
    const from = step
    const to = Math.min(MAX, Math.max(MIN, from + delta))
    setPhase(1)
    timers.current = [
      window.setTimeout(() => {
        setStep(to)
        setRounds((r) => [{ key: ++count.current, text: note(id, from, to) }, ...r].slice(0, 3))
        setPhase(2)
      }, 450),
      window.setTimeout(() => setPhase(0), 2600),
    ]
  }

  return (
    <section className="h-try" id="how">
      <div className="h-try__bg" aria-hidden="true" />
      <div className="g-grain" aria-hidden="true" />
      <div ref={ref} className={`h-try__inner h-reveal ${inView ? 'is-in' : ''}`}>
        <div className="h-try__intro">
          <h2>See how Gradia picks the next step.</h2>
          <p className="h-try__lead">Answer as your child would. Each step is one small skill.</p>
          <ol className="h-try__steps">
            {STEPS.map((t, i) => (
              <li key={t} data-on={phase === i}>
                <span className="h-try__n">{i + 1}</span>
                <span className="h-try__t">{t}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="h-try__panel g-l2">
          <div className="h-try__now">
            <p className="h-try__label">Your child is on</p>
            <p className="h-try__big">
              <span className="h-try__word">Step</span>
              <Odometer value={step} />
            </p>
          </div>

          <div className="h-try__ask">
            <p className="h-try__label" id="ask">Tap what your child did</p>
            <div className="h-try__btns" role="group" aria-labelledby="ask">
              {ANSWERS.map((a) => (
                <button key={a.id} type="button" className="h-ans" onClick={() => answer(a.id, a.delta)}>
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-try__note" aria-live="polite">
            <p className="h-try__label">What you would read</p>
            {rounds.length === 0 ? (
              <p className="h-try__empty">Gradia writes a short note after every answer.</p>
            ) : (
              <ul>
                {rounds.map((r, i) => (
                  <li key={r.key} className={i === 0 ? 'is-new' : ''}>{r.text}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
