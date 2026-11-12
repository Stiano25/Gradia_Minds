import { useEffect, useState } from 'react'

interface AiProgressOverlayProps {
  isOpen: boolean
  title: string
  subtitle?: string
  steps?: string[]
  /** Real 0 to 100 progress when the backend reports it */
  percent?: number | null
  /** Live status line (overrides rotating steps when set) */
  statusMessage?: string | null
}

/** Blocking progress dialog for long AI operations (PDF reading, lesson generation). */
export const AiProgressOverlay = ({
  isOpen,
  title,
  subtitle,
  steps = [],
  percent = null,
  statusMessage = null,
}: AiProgressOverlayProps) => {
  const [stepIndex, setStepIndex] = useState(0)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [estimatedPercent, setEstimatedPercent] = useState(5)

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0)
      setElapsedSec(0)
      setEstimatedPercent(5)
      return
    }
    document.body.style.overflow = 'hidden'
    const stepTimer =
      steps.length > 0 ? window.setInterval(() => setStepIndex((i) => (i + 1) % steps.length), 3500) : undefined
    const clockTimer = window.setInterval(() => {
      setElapsedSec((s) => s + 1)
      setEstimatedPercent((p) => Math.min(90, p + 1.2))
    }, 1000)
    return () => {
      document.body.style.overflow = 'unset'
      if (stepTimer) window.clearInterval(stepTimer)
      window.clearInterval(clockTimer)
    }
  }, [isOpen, steps.length])

  if (!isOpen) return null

  const hasRealPercent = typeof percent === 'number' && !Number.isNaN(percent)
  const displayPercent = hasRealPercent
    ? Math.max(0, Math.min(100, Math.round(percent)))
    : Math.round(estimatedPercent)
  const minutes = Math.floor(elapsedSec / 60)
  const timeLabel = `${minutes}:${(elapsedSec % 60).toString().padStart(2, '0')}`
  const message = statusMessage || (steps.length > 0 ? steps[stepIndex] : null) || 'Working'

  return (
    <div className="adm fixed inset-0 z-[200] flex items-center justify-center p-4" role="alertdialog" aria-busy="true" aria-live="polite">
      <div className="adm-fade absolute inset-0 bg-brand-ink/55" />
      <div className="adm-pop relative w-full max-w-md rounded-2xl bg-white p-8 shadow-[0_24px_64px_rgba(30,27,46,0.25)]">
        <h2 className="text-[20px] font-semibold">{title}</h2>
        {subtitle && <p className="mt-1 text-[14px] text-adm-muted">{subtitle}</p>}

        <div className="mt-6 flex items-baseline justify-between">
          <p className="text-[14px]">{message}</p>
          <p className="tnum font-display text-[20px] font-semibold text-brand-purple">{displayPercent}%</p>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-brand-purple-10">
          <div
            className="h-full rounded-full bg-brand-purple transition-[width] duration-500 ease-out"
            style={{ width: `${displayPercent}%` }}
          />
        </div>
        <p className="tnum mt-4 text-[12px] text-adm-muted">
          Elapsed {timeLabel}. Keep this tab open until it finishes.
        </p>
      </div>
    </div>
  )
}
