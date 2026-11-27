/** A short "well done" screen between two sections of an activity (after question 4 and 8). The caller removes it after a moment. */
export const SectionCelebration = () => (
  <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-gradia-mint" role="status">
    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradia-green" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-14 w-14" fill="none" stroke="#14111F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </div>
    <p className="font-accent text-3xl text-gradia-ink">Well done!</p>
  </div>
)
