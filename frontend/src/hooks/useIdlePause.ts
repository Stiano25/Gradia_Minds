import { useCallback, useEffect, useState } from 'react'

/** Minutes without a tap before a lesson pauses. A setting, not a rule: tune it per age later. */
export const DEFAULT_IDLE_MINUTES = 3

const EVENTS = ['pointerdown', 'keydown', 'touchstart', 'scroll'] as const

/**
 * Pauses a lesson when nobody has touched the screen for a while.
 * `paused` turns true after the idle time; `resume` clears it. Inactive when `enabled` is false.
 */
export const useIdlePause = (enabled: boolean, idleMinutes = DEFAULT_IDLE_MINUTES) => {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!enabled) {
      setPaused(false)
      return
    }
    let timer: ReturnType<typeof setTimeout>
    const arm = () => {
      clearTimeout(timer)
      timer = setTimeout(() => setPaused(true), idleMinutes * 60_000)
    }
    // While paused the overlay's own button resumes; other taps must not clear it.
    const onActivity = () => {
      if (!paused) arm()
    }
    arm()
    EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    return () => {
      clearTimeout(timer)
      EVENTS.forEach((e) => window.removeEventListener(e, onActivity))
    }
  }, [enabled, idleMinutes, paused])

  const resume = useCallback(() => setPaused(false), [])
  return { paused, resume }
}
