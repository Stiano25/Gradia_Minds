import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Dock } from './Dock'
import { IDoScreens } from './IDoScreens'
import { MathText } from './MathText'
import type { IDoScreen } from '@/pages/learner/player/types'

interface Props {
  /** The lesson's question first, then the screens that teach the step. */
  screens: IDoScreen[]
  stepNo: number
  stepLabel: string
  nextRound: number
  dockEl: HTMLElement | null
  onStartNext: () => void
  onBack: () => void
}

/** "Show me step N": a replay of part of the lesson. Nothing in it is recorded or counts as an answer. */
export function ShowMeReplay({ screens, stepNo, stepLabel, nextRound, dockEl, onStartNext, onBack }: Props) {
  const [at, setAt] = useState(0)
  const done = at >= screens.length
  return (
    <>
      <div className="tl-replay-head">
      <div className="tl-replay-bar" role="progressbar" aria-label="Replay progress" aria-valuemin={0} aria-valuemax={screens.length} aria-valuenow={at}>
        {screens.map((_, i) => (
          <span key={i} className={i < at ? 'done' : i === at ? 'cur' : ''} />
        ))}
      </div>
      <p className="tl-replay-tag">
        <b>
          Step {stepNo}, the step to practise
        </b>
        <span>
          <MathText text={stepLabel.replace(/[.\s]+$/, '')} />
        </span>
      </p>
      </div>
      {done ? (
        <section className="tl-replay-end">
          <h2>That was step {stepNo}.</h2>
          <Dock el={dockEl}>
            <button type="button" className="tl-btn" onClick={onStartNext}>
              Start round {nextRound}
              <ArrowRight size={22} strokeWidth={3} aria-hidden="true" />
            </button>
            <button type="button" className="tl-replay-ghost" onClick={onBack}>
              Back to lessons
            </button>
          </Dock>
        </section>
      ) : (
        <IDoScreens
          key={at}
          replay
          screen={screens[at]}
          pos={at + 1}
          total={screens.length}
          dockEl={dockEl}
          onNext={() => setAt(at + 1)}
          onBack={() => setAt(at - 1)}
        />
      )}
    </>
  )
}
