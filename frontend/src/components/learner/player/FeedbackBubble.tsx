export type FeedbackTone = 'ask' | 'hint' | 'soft' | 'praise'

/** Gradia tokens only: a miss is pale yellow (never red), praise is mint. */
const BUBBLE: Record<FeedbackTone, string> = {
  ask: 'border-gradia-grey-200 bg-white',
  hint: 'border-gradia-grey-200 bg-gradia-grey-100',
  soft: 'border-gradia-yellow/60 bg-gradia-warning-soft',
  praise: 'border-gradia-green/50 bg-gradia-mint',
}

/**
 * A plain text bubble where the lesson asks, hints and answers, in a few short words.
 * One bubble carries the question, the hint and the feedback, so the child only looks in one place.
 */
export const FeedbackBubble = ({ text, tone = 'ask', className = '' }: { text: string; tone?: FeedbackTone; className?: string }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <p
      className={`relative min-h-8 flex-1 rounded-[16px] border-2 px-4 py-2 font-body text-xl font-bold text-gradia-ink sm:text-2xl ${BUBBLE[tone]}`}
      aria-live="polite"
      data-feedback-bubble={tone}
    >
      {text}
    </p>
  </div>
)
