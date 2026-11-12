import { ArrowCounterClockwise as RotateCcw, Star } from '@phosphor-icons/react'
import { StepButton } from './StepButton'
import type { LessonRewards } from '../quiz/types'

interface FinishCardProps {
  /** The child got through the lesson and the skill is secure enough to move on. */
  passed: boolean
  /** Every skill in this lesson is known. */
  mastered: boolean
  /** Stars for this attempt. Missing when the lesson was only reopened. */
  rewards?: LessonRewards | null
  onAgain: () => void
}

const STAR_LABELS: Array<[keyof LessonRewards['flags'], string]> = [
  ['finished', 'You finished the lesson'],
  ['keptTrying', 'You kept trying'],
  ['beatOwnBest', 'You beat your best'],
]

/**
 * Closing screen of a lesson. It never shows a percentage or the word "failed".
 * Stars reward effort; mastery is shown elsewhere (the unit filling up, the badge).
 */
export const FinishCard = ({ passed, mastered, rewards, onAgain }: FinishCardProps) => {
  const rushed = rewards && !rewards.flags.finished
  const title = rushed
    ? 'Let us go a bit slower'
    : mastered
      ? 'You know this one!'
      : passed
        ? 'Well done!'
        : 'Good effort!'
  const message = rushed
    ? 'Take your time with each question. Stars come when you do your best.'
    : mastered
      ? 'You have got this skill. Ready for something new?'
      : passed
        ? 'You finished the lesson. A little more practice will make it stick.'
        : 'This one is tricky. Let us look at it another way.'
  return (
    <div
      className="rounded-ev-lg border-2 border-brand-sun bg-brand-sun/10 p-6 text-center sm:p-8"
      data-lesson-finish="true"
    >
      <h2 className="font-outfit text-3xl font-black text-brand-ink">{title}</h2>
      <p className="mt-2 text-lg text-brand-ink">{message}</p>

      {rewards ? (
        <div className="mt-5" data-lesson-stars={rewards.stars}>
          <div className="flex justify-center gap-2" aria-label={`${rewards.stars} of 3 stars`}>
            {STAR_LABELS.map(([flag], i) => (
              <Star
                key={flag}
                className={`h-10 w-10 ${
                  rewards.flags[flag] ? 'text-brand-sun' : 'text-brand-ink/25'
                }`}
                weight={rewards.flags[flag] ? 'fill' : 'regular'}
                aria-hidden
                data-star-index={i}
              />
            ))}
          </div>
          <ul className="mt-3 space-y-1 text-base font-semibold text-brand-ink">
            {STAR_LABELS.filter(([flag]) => rewards.flags[flag]).map(([flag, label]) => (
              <li key={flag}>{label}</li>
            ))}
          </ul>
          <p className="mt-4 text-base font-bold text-brand-ink">
            {Math.min(rewards.weekLessons, rewards.weeklyGoal)} of {rewards.weeklyGoal} lessons this
            week
          </p>
        </div>
      ) : null}

      <StepButton onClick={onAgain} className="mt-5 gap-2">
        <RotateCcw className="h-5 w-5" aria-hidden />
        {passed ? 'Play again' : 'Try again'}
      </StepButton>
    </div>
  )
}
