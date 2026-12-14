import type { CSSProperties, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { roundTier } from '@/components/learner/celebrations/Celebrations'
import '@/components/learner/celebrations/celebrations.css'
import { StatusIcon } from './FeedbackSheet'
import type { AnswerStatus } from './FeedbackSheet'

type Vars = CSSProperties & Record<`--${string}`, string | number>

interface Props {
  score: number
  total: number
  marks: AnswerStatus[]
  /** What the step-back says. */
  line: ReactNode
  /** Missing when there is no earlier lesson to open. */
  onOpenEarlier?: () => void
  /** Ask "How was this round?" before offering another round. */
  askCheckin: boolean
  onRate: (rating: 'too_easy' | 'just_right' | 'too_hard') => void
  onKeepPractising: () => void
  onShowAgain: () => void
  onBack: () => void
}

/**
 * One stop screen when the step-back falls on a round's last question: the score star of the round-done stage
 * (same celebration styles) with every choice from both screens.
 */
export function RoundStopStage({ score, total, marks, line, onOpenEarlier, askCheckin, onRate, onKeepPractising, onShowAgain, onBack }: Props) {
  const tough = roundTier(score, total) === 'tough'
  const head = tough ? "Let's look again" : 'Good round!'
  // The first button is the main one; the rest are outlined.
  const choices = [
    onOpenEarlier && { label: 'Open that lesson', onClick: onOpenEarlier },
    !askCheckin && { label: 'Keep practising here', onClick: onKeepPractising },
    !askCheckin && tough && { label: 'Show me again', onClick: onShowAgain },
  ].filter((c): c is { label: string; onClick: () => void } => !!c)
  return createPortal(
    <div className="cel" role="dialog" aria-modal="true" aria-label={head}>
      <div className="cel-wn a cel-rd cel-calm">
        <div className="cel-rays" />
        <div className="cel-in">
          {/* A smaller star than the plain round-done screen, to leave room for the extra choices. */}
          <div className="cel-rdst" style={{ '--star': 'clamp(110px, 18dvh, 180px)' } as Vars} role="img" aria-label={`${score} out of ${total}`}>
            <svg className="cel-dr" viewBox="0 0 120 120" aria-hidden="true">
              <path className="fy" d="M60 20l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" />
            </svg>
            <b className="cel-cnt" style={{ '--to': score } as Vars} aria-hidden="true" />
          </div>
          <div className="cel-rdm" aria-hidden="true">
            {marks.map((m, i) => (
              <span key={i} style={{ animationDelay: `${1.2 + i * 0.12}s` }}>
                <i className={`cel-dk ${m === 'right' ? '' : m === 'close' ? 'c' : 'w'}`} style={{ '--z': '40px' } as Vars}>
                  <StatusIcon status={m} size={25} />
                </i>
              </span>
            ))}
          </div>
          <h2>{head}</h2>
          <p className="cel-cvw">{line}</p>
          {askCheckin && (
            <div className="cel-ask">
              <h3>How was this round?</h3>
              <div className="cel-rate">
                {(['too_easy', 'just_right', 'too_hard'] as const).map((rating) => (
                  <button key={rating} type="button" onClick={() => onRate(rating)}>
                    {rating === 'too_easy' ? 'Too easy' : rating === 'just_right' ? 'Just right' : 'Too hard'}
                  </button>
                ))}
              </div>
            </div>
          )}
          {choices.map((c, i) => (
            <button key={c.label} type="button" className={i === 0 ? 'cel-gb' : 'cel-gb cel-gh'} onClick={c.onClick}>
              {c.label}
            </button>
          ))}
          <button type="button" className="cel-gb cel-gh" onClick={onBack}>
            Back to lessons
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
