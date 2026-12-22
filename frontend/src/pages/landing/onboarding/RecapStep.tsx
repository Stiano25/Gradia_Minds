import { Check } from 'lucide-react'
import { MathText } from '@/components/learner/lessonplayer/MathText'
import { cleanTitle } from '@/components/learner/cards/cardData'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import type { PlayerIndexEntry, PlayerNode } from '@/pages/learner/player/types'
import { NoteArrow, OnbFrame } from './OnbFrame'

interface Props {
  progress: number
  onNext: () => void
  name: string
  node: Pick<PlayerNode, 'title' | 'steps' | 'prereqNodeId' | 'prereqTitle'>
  index: PlayerIndexEntry[]
}

export function RecapStep({ progress, onNext, name, node, index }: Props) {
  // The player only offers an earlier lesson when that lesson can be opened; otherwise it walks the steps.
  const canGoBack = !!node.prereqTitle && index.some((e) => e.nodeId === node.prereqNodeId)
  return (
    <OnbFrame
      progress={progress}
      onSubmit={onNext}
      picAfter
      button={`Set up ${name}'s account`}
      pic={
        <>
          <ol className="ob-recap">
            {node.steps.slice(0, 4).map((s, i) => (
              <li key={s.id}>
                <Check size={20} strokeWidth={3} aria-hidden />
                <div>
                  <small>Step {i + 1}</small>
                  <p>
                    <MathText text={pp(s.label)} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="ob-note">
            <NoteArrow />
            <p>
              {canGoBack
                ? `If ${name} gets stuck, the lesson can point back to ${cleanTitle(node.prereqTitle as string)}.`
                : `If ${name} misses a question twice, the lesson can go through it step by step.`}
            </p>
          </div>
        </>
      }
    >
      <h1 className="ob-h">That is how {name} would learn it</h1>
      <p className="ob-lead">The steps of “{cleanTitle(node.title)}”, the lesson you just played.</p>
    </OnbFrame>
  )
}
