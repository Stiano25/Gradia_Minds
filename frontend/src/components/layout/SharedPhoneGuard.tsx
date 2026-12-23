import { useEffect, useRef, useState } from 'react'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import '@/styles/login-flow.css'
import '@/styles/stage.css'
import { GhostButton, MainButton } from '@/components/ui/MainButton'

const IDLE_MS = 5 * 60 * 1000
const WARN_SECONDS = 30

/**
 * Shared-phone safety for learners who signed in with a Gradia ID (no parent account on this phone).
 * Shows a "Done" button. After 5 minutes with no touch, key or scroll it shows "Still there?" with a
 * 30 second countdown, then signs out. Timing uses the clock, so a throttled background tab still signs out.
 */
export const SharedPhoneGuard = ({ name, onSignOut }: { name: string; onSignOut: () => void }) => {
  const user = useAuthStore((st) => st.user)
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
        <div className="gs-ov full" role="alertdialog" aria-modal="true" aria-labelledby="lg-idle-title">
          <div className="gs-ring">
            <svg className="r" viewBox="0 0 148 148" aria-hidden="true">
              <circle className="t" cx="74" cy="74" r="68" />
              <circle
                className="v"
                cx="74"
                cy="74"
                r="68"
                strokeDasharray={2 * Math.PI * 68}
                strokeDashoffset={2 * Math.PI * 68 * (1 - Math.max(0, Math.min(1, secondsLeft / WARN_SECONDS)))}
              />
            </svg>
            <div className="a">
              <Avatar id={user?.avatar} name={user?.name || name} size={112} />
            </div>
          </div>
          <h2 id="lg-idle-title" className="gs-h">
            Still there{name ? `, ${name}` : ''}?
          </h2>
          <p className="gs-p">
            We'll sign you out in {secondsLeft} {secondsLeft === 1 ? 'second' : 'seconds'} so nobody else uses your lessons.
          </p>
          <div className="gs-foot">
            <MainButton className="gs-btn" onClick={stay}>
              I'm here
            </MainButton>
            <GhostButton className="gs-ghost" onClick={() => signOut.current()}>
              Not me
            </GhostButton>
          </div>
        </div>
      )}
    </div>
  )
}

export default SharedPhoneGuard
