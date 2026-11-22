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
    className="rounded-ev-lg bg-[var(--gradia-mint)] p-5 sm:p-6 shadow-ev-card font-lexend text-[var(--gradia-ink)]"
  >
    <div className="flex items-center gap-3">
      <span className="grid place-items-center w-11 h-11 rounded-full bg-[var(--gradia-yellow)] text-[var(--gradia-ink)] shrink-0">
        <Lightbulb className="w-6 h-6" aria-hidden />
      </span>
      <div>
        <h2 className="font-encode text-xl sm:text-2xl font-bold text-[var(--gradia-ink)]">
          Let&apos;s look at this one together
        </h2>
        <p className="text-sm text-[var(--gradia-ink)]/70">
          This one is tricky{example.skill ? ` (${example.skill})` : ''}. We&apos;ll come back to it another day.
        </p>
      </div>
    </div>

    <div className="mt-5 rounded-ev-md bg-white p-4 shadow-ev-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--gradia-ink)]">The question</p>
      <p className="mt-1 text-lg font-semibold">{example.question}</p>
      {example.answer ? (
        <>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[var(--gradia-ink)]">The answer</p>
          <p className="mt-1 inline-block rounded-ev-sm bg-[var(--gradia-yellow)]/10 px-3 py-1 text-lg font-bold">
            {example.answer}
          </p>
        </>
      ) : null}
      {example.explanation ? (
        <>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[var(--gradia-ink)]">How it works</p>
          <p className="mt-1 text-base leading-relaxed">{example.explanation}</p>
        </>
      ) : null}
    </div>

    <button
      type="button"
      onClick={onContinue}
      autoFocus
      className="mt-5 w-full sm:w-auto min-h-14 rounded-full bg-[var(--gradia-green)] px-6 font-encode text-lg font-bold text-[var(--gradia-ink)] shadow-ev-sm hover:bg-[#038A43] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60"
    >
      Got it, keep going
    </button>
  </div>
)
