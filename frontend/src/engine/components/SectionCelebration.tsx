import { Vibe, VibeDefs } from '../vibe/Vibe'

/** Vibe in the centre, celebrating, between two sections of an activity (after question 4 and 8). The caller removes it after a moment. */
export const SectionCelebration = () => (
  <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-[#F3F0FA]" role="status">
    <div className="aspect-square" style={{ width: 'min(260px, 40vh)' }}>
      <svg viewBox="0 0 300 300" className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <VibeDefs />
        </defs>
        <Vibe state="joy" x={0} y={0} scale={1} />
      </svg>
    </div>
    <p className="font-brand text-3xl font-extrabold text-[#1E1B2E]">Well done!</p>
  </div>
)
