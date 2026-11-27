import { useEffect } from 'react'

/**
 * A short (3 to 5 s) pause between lessons. The lesson player can show it on its own, or pass `brainBreak` to the
 * ExerciseShell. Calls `onDone` after `ms` (default 4 s, kept between 3 and 5 s).
 */
export const BrainBreak = ({ onDone, ms = 4000, text = 'Wiggle time!' }: { onDone: () => void; ms?: number; text?: string }) => {
  useEffect(() => {
    const end = window.setTimeout(onDone, Math.max(3000, Math.min(5000, ms)))
    return () => window.clearTimeout(end)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="pointer-events-auto absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-gradia-green" role="status">
      <p className="font-accent text-4xl text-gradia-ink">{text}</p>
    </div>
  )
}
