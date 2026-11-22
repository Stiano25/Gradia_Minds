import { TEXT_FONT, TITLE_FONT } from './Stop'

export const JourneySkeleton = ({ variant }: { variant: 'board' | 'page' }) => (
  <div aria-busy="true" aria-label="Loading your path" className="space-y-[calc(16_*_var(--ev-s))]">
    {variant === 'page' && (
      <div className="flex gap-[calc(12_*_var(--ev-s))]">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="h-[calc(48_*_var(--ev-s))] w-[calc(144_*_var(--ev-s))] animate-pulse rounded-full bg-[#E7F9EE]" />
        ))}
      </div>
    )}
    <div className="overflow-hidden rounded-[calc(14_*_var(--ev-s))] border border-[#E7E5E4] bg-white">
      <div className="flex h-[calc(64_*_var(--ev-s))] items-center gap-[calc(16_*_var(--ev-s))] px-[calc(24_*_var(--ev-s))]">
        <div className="h-[calc(24_*_var(--ev-s))] w-[calc(112_*_var(--ev-s))] animate-pulse rounded-lg bg-[#E7F9EE]" />
        <div className="h-[calc(32_*_var(--ev-s))] w-[calc(160_*_var(--ev-s))] animate-pulse rounded-full bg-[#E7F9EE]" />
      </div>
      <div className="relative animate-pulse bg-[#E7F9EE]" style={{ height: variant === 'board' ? 440 : 520 }}>
        <div className="absolute left-[10%] top-[40%] h-[calc(64_*_var(--ev-s))] w-[calc(96_*_var(--ev-s))] rounded-[50%] bg-white" />
        <div className="absolute left-[40%] top-[55%] h-[calc(80_*_var(--ev-s))] w-[calc(112_*_var(--ev-s))] rounded-[50%] bg-white" />
        <div className="absolute left-[70%] top-[35%] h-[calc(64_*_var(--ev-s))] w-[calc(96_*_var(--ev-s))] rounded-[50%] bg-white" />
      </div>
    </div>
  </div>
)

export const JourneyError = ({ onRetry }: { onRetry: () => void }) => (
  <div
    className="rounded-[calc(14_*_var(--ev-s))] border border-[#E7E5E4] bg-white p-[calc(32_*_var(--ev-s))] text-center shadow-[0_1px_2px_rgba(0,0,0,.04)]"
    role="alert"
  >
    <p className="text-[max(15px,calc(22_*_var(--ev-s)))] font-semibold text-[#14111F]" style={TITLE_FONT}>
      We couldn't load your path.
    </p>
    <p className="mt-[calc(4_*_var(--ev-s))] text-[max(15px,calc(15_*_var(--ev-s)))] text-[#5F5C6E]" style={TEXT_FONT}>
      Check your internet and try again.
    </p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-[calc(20_*_var(--ev-s))] min-h-[calc(48_*_var(--ev-s))] rounded-full bg-[var(--gradia-green)] px-[calc(28_*_var(--ev-s))] text-[max(15px,calc(15_*_var(--ev-s)))] font-semibold text-[var(--gradia-ink)] shadow-[0_4px_0_#038A43] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-green)]/40"
      style={TEXT_FONT}
    >
      Try again
    </button>
  </div>
)
