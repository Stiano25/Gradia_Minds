import { Lightbulb } from '@phosphor-icons/react'

export type WorkedExample = {
  skill?: string | null
  question: string
  answer?: string | null
  explanation?: string | null
}

interface WorkedExampleCardProps {
  example: WorkedExample
  onContinue: () => void
}

/**
 * Shown after three misses in a row on one skill. The session stops asking
 * about that skill and walks through the last question instead.
 */
export const WorkedExampleCard = ({ example, onContinue }: WorkedExampleCardProps) => (
  <div
    role="status"
    aria-live="polite"
    className="rounded-ev-lg bg-gradia-mint p-5 sm:p-6 shadow-ev-card font-body text-gradia-ink"
  >
    <div className="flex items-center gap-3">
      <span className="grid place-items-center w-11 h-11 rounded-full bg-gradia-yellow text-gradia-ink shrink-0">
        <Lightbulb className="w-6 h-6" aria-hidden />
      </span>
      <div>
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-gradia-deep">
          Let&apos;s look at this one together
        </h2>
        <p className="text-sm text-gradia-ink/70">
          This one is tricky{example.skill ? ` (${example.skill})` : ''}. We&apos;ll come back to it another day.
        </p>
      </div>
    </div>

    <div className="mt-5 rounded-ev-md bg-white p-4 shadow-ev-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-gradia-deep">The question</p>
      <p className="mt-1 text-lg font-semibold">{example.question}</p>
      {example.answer ? (
        <>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gradia-deep">The answer</p>
          <p className="mt-1 inline-block rounded-ev-sm bg-gradia-warning-soft px-3 py-1 text-lg font-bold">
            {example.answer}
          </p>
        </>
      ) : null}
      {example.explanation ? (
        <>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gradia-deep">How it works</p>
          <p className="mt-1 text-base leading-relaxed">{example.explanation}</p>
        </>
      ) : null}
    </div>

    <button
      type="button"
      onClick={onContinue}
      autoFocus
      className="mt-5 w-full sm:w-auto min-h-12 rounded-full bg-gradia-deep px-6 font-heading text-lg font-bold text-white shadow-ev-sm hover:bg-[#4E3593] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gradia-yellow/60"
    >
      Got it, keep going
    </button>
  </div>
)
