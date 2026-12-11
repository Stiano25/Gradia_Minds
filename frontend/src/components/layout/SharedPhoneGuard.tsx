import { useEffect, useRef, useState } from 'react'
import '@/styles/login-flow.css'

const IDLE_MS = 5 * 60 * 1000
const WARN_SECONDS = 30

/**
 * Shared-phone safety for learners who signed in with a Gradia ID (no parent account on this phone).
 * Shows a "Done" button. After 5 minutes with no touch, key or scroll it shows "Still there?" with a
 * 30 second countdown, then signs out. Timing uses the clock, so a throttled background tab still signs out.
 */
export const SharedPhoneGuard = ({ name, onSignOut }: { name: string; onSignOut: () => void }) => {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  const lastActive = useRef(Date.now())
  const deadline = useRef<number | null>(null)
  const signOut = useRef(onSignOut)
  signOut.current = onSignOut

  useEffect(() => {
    const touch = () => {
      // While the warning is up only the button counts, so a stray scroll does not hide it
      if (deadline.current === null) lastActive.current = Date.now()
    }
    const events = ['pointerdown', 'touchstart', 'keydown', 'scroll', 'wheel'] as const
    events.forEach((e) => window.addEventListener(e, touch, { passive: true, capture: true }))

    const id = window.setInterval(() => {
      const t = Date.now()
      if (deadline.current === null) {
        if (t - lastActive.current >= IDLE_MS) {
          deadline.current = t + WARN_SECONDS * 1000
          setSecondsLeft(WARN_SECONDS)
        }
        return
      }
      const left = Math.ceil((deadline.current - t) / 1000)
      if (left <= 0) {
        window.clearInterval(id)
        signOut.current()
      } else {
        setSecondsLeft(left)
      }
    }, 1000)

    return () => {
      events.forEach((e) => window.removeEventListener(e, touch, { capture: true }))
      window.clearInterval(id)
    }
  }, [])

  const stay = () => {
    deadline.current = null
    lastActive.current = Date.now()
    setSecondsLeft(null)
  }

  return (
    <div className="lg-root" style={{ display: 'contents' }}>
      <button type="button" className="lg-done" onClick={() => signOut.current()}>
        Done
      </button>
      {secondsLeft !== null && (
        <>
          <div className="lg-scrim" />
          <div className="lg-sheet" role="alertdialog" aria-labelledby="lg-idle-title">
            <div className="lg-warn" style={{ marginTop: 0 }}>
              <span aria-hidden="true">&#9201;</span>
              <div>
                <b id="lg-idle-title">Still there{name ? `, ${name}` : ''}?</b>
                We'll sign you out in {secondsLeft} {secondsLeft === 1 ? 'second' : 'seconds'} so nobody else uses your lessons.
              </div>
            </div>
            <button type="button" className="lg-btn" onClick={stay}>
              I'm still here
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default SharedPhoneGuard
