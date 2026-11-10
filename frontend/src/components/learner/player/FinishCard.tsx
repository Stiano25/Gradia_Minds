import { RotateCcw } from 'lucide-react'
import { StepButton } from './StepButton'

interface FinishCardProps {
  /** The child got through the lesson and the skill is secure enough to move on. */
  passed: boolean
  /** Every skill in this lesson is known. */
  mastered: boolean
  onAgain: () => void
}

/**
 * Closing screen of a lesson. It never shows a percentage or the word "failed".
 * Stars come with the rewards work; this card leaves a slot for them.
 */
export const FinishCard = ({ passed, mastered, onAgain }: FinishCardProps) => {
  const title = mastered ? 'You know this one!' : passed ? 'Well done!' : 'Good effort!'
  const message = mastered
    ? 'You have got this skill. Ready for something new?'
    : passed
      ? 'You finished the lesson. A little more practice will make it stick.'
      : 'This one is tricky. Let us look at it another way.'
  return (
    <div
      className="rounded-ev-lg border-2 border-brand-sun bg-brand-sun/10 p-6 text-center sm:p-8"
      data-lesson-finish="true"
    >
      <h2 className="font-brand text-3xl font-black text-brand-ink">{title}</h2>
      <p className="mt-2 text-lg text-brand-ink">{message}</p>
      <StepButton onClick={onAgain} className="mt-5 gap-2">
        <RotateCcw className="h-5 w-5" aria-hidden />
        {passed ? 'Play again' : 'Try again'}
      </StepButton>
    </div>
  )
}
