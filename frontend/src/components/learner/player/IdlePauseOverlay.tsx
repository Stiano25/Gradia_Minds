import { StepButton } from './StepButton'

/** Covers the lesson when it has paused for inactivity. Nothing is lost; the child picks up where they were. */
export const IdlePauseOverlay = ({ onResume }: { onResume: () => void }) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Lesson paused"
    className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--gradia-ink)]/70 p-4"
  >
    <div className="w-full max-w-sm rounded-ev-lg bg-white p-8 text-center shadow-ev-card">
      <h2 className="font-encode text-3xl font-black text-[var(--gradia-ink)]">Still there?</h2>
      <p className="mt-2 text-lg text-ev-muted">Your lesson is waiting for you.</p>
      <StepButton onClick={onResume} className="mt-6">
        Carry on
      </StepButton>
    </div>
  </div>
)
