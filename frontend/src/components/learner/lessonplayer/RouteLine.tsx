interface Props {
  /** Number of stops on the route. */
  stops: number
  /** 0-based stop the matatu is at. */
  at: number
  /** Review-only: stops become buttons. Never pass this for learners. */
  onJump?: (stop: number) => void
  label: string
}

/** Route line with stops and a small yellow matatu that drives to the current stop. Replaces the plain progress bar. */
export function RouteLine({ stops, at, onJump, label }: Props) {
  const span = Math.max(1, stops - 1)
  const pct = (k: number) => `${(k / span) * 100}%`
  return (
    <div className={`tl-route ${stops > 14 ? 'dense' : ''}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={stops - 1} aria-valuenow={at}>
      <div className="track" />
      <div className="done" style={{ width: pct(at) }} />
      {Array.from({ length: stops }, (_, k) =>
        onJump ? (
          <button key={k} type="button" className={`stop ${k <= at ? 'on' : ''}`} style={{ left: pct(k) }} title={`Jump to step ${k + 1}`} aria-label={`Jump to step ${k + 1}`} onClick={() => onJump(k)} />
        ) : (
          <div key={k} className={`stop ${k <= at ? 'on' : ''}`} style={{ left: pct(k) }} />
        )
      )}
      <div className="bus" style={{ left: pct(at) }} aria-hidden="true" />
    </div>
  )
}
