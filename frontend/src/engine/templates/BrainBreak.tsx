import { useEffect, useState } from 'react'
import { Vibe, VibeDefs, type VibeState } from '../vibe/Vibe'
import { useIsNonReader } from '../core/childText'

/**
 * A short (3 to 5 s) Vibe wiggle between lessons. The lesson player can show it on its own, or pass `brainBreak` to the
 * ExerciseShell. Calls `onDone` after `ms` (default 4 s, kept between 3 and 5 s).
 */
export const BrainBreak = ({ onDone, ms = 4000, text = 'Wiggle time!' }: { onDone: () => void; ms?: number; text?: string }) => {
  const nonReader = useIsNonReader()
  const [state, setState] = useState<VibeState>('joy')
  useEffect(() => {
    const flip = window.setInterval(() => setState((s) => (s === 'joy' ? 'armsUp' : 'joy')), 1300)
    const end = window.setTimeout(onDone, Math.max(3000, Math.min(5000, ms)))
    return () => {
      window.clearInterval(flip)
      window.clearTimeout(end)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="pointer-events-auto absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[var(--gradia-green)]" role="status">
      <svg viewBox="0 0 300 300" className="h-[min(260px,45vh)] w-[min(260px,45vh)]" aria-hidden="true">
        <defs>
          <VibeDefs />
        </defs>
        <Vibe state={state} x={0} y={0} scale={1} />
      </svg>
      <p className={nonReader ? 'sr-only' : 'font-encode text-3xl font-bold text-[var(--gradia-ink)]'}>{text}</p>
    </div>
  )
}
