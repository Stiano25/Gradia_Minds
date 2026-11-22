import { Vibe, type VibeState } from '@/engine/vibe/Vibe'
import { useChildLine } from '@/engine/core/childText'

export type VibeBubbleTone = 'ask' | 'hint' | 'soft' | 'praise'

/** Vibe's pose for each tone. Never the "no" (oops) pose: a miss is met with encouragement. */
const POSE: Record<VibeBubbleTone, VibeState> = { ask: 'idle', hint: 'point', soft: 'encourage', praise: 'joy' }

/** Brand colours only: a miss is pale sun, praise is mint. No red, no crosses. */
const BUBBLE: Record<VibeBubbleTone, string> = {
  ask: 'border-[#D2F0DF] bg-white',
  hint: 'border-[#D2F0DF] bg-[#E7F9EE]',
  soft: 'border-[#FFC81E]/40 bg-[#FEF3DC]',
  praise: 'border-[#7CCBA5]/60 bg-[#E3F6EC]',
}

/**
 * Vibe beside a speech bubble: where the lesson asks, hints and answers, in a few short words.
 * One bubble carries the question, the hint and the feedback, so the child only looks in one place.
 */
export const VibeBubble = ({ text, tone = 'ask', className = '' }: { text: string; tone?: VibeBubbleTone; className?: string }) => {
  // The bubble never carries more than the grade's word cap (Grade 1: 5 words, Grades 2-3: 8). Empty text means no bubble.
  const line = useChildLine(text)
  if (!line) return null
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 300 300" className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" aria-hidden="true">
        <Vibe state={POSE[tone]} x={0} y={0} scale={1} />
      </svg>
      <p
        className={`relative min-h-8 flex-1 rounded-2xl border-2 px-4 py-2 font-lexend text-xl font-bold text-[var(--gradia-ink)] sm:text-2xl ${BUBBLE[tone]}`}
        aria-live="polite"
        data-vibe-bubble={tone}
      >
        {line}
      </p>
    </div>
  )
}
