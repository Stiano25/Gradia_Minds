import { VibeCelebration } from '../vibe/Celebration'

/** Vibe in the centre, celebrating with a short confetti burst, between two sections of an activity (after question 4 and 8). The caller removes it after a moment. */
export const SectionCelebration = () => (
  <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-[#F3F0FA]" role="status">
    <div className="aspect-square" style={{ width: 'min(260px, 40vh)' }}>
      <VibeCelebration />
    </div>
    <p className="font-brand text-3xl font-extrabold text-[#1E1B2E]">Well done!</p>
  </div>
)
