import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import '@/styles/login-flow.css'

export interface LoginPinResult {
  success: boolean
  message?: string
  /** 423 or lock: seconds the child must wait before another try. */
  retryAfterSeconds?: number
  locked?: boolean
}

interface LoginPinPadProps {
  onSubmit: (pin: string) => Promise<LoginPinResult>
  /** Runs after a successful PIN. */
  onSuccess?: () => void
  /** Show the "Forgot?" key (screen 3). Tapping it explains who can reset the PIN. */
  showForgot?: boolean
  /** Extra line shown above the pad, for example an error from the page. */
  children?: ReactNode
}

const PIN_LENGTH = 4

/** Dots plus a big custom number pad. Auto-submits on the 4th digit. Used by the learner login and the profile picker. */
export const LoginPinPad = ({ onSubmit, onSuccess, showForgot = false, children }: LoginPinPadProps) => {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [shake, setShake] = useState(false)
  const [message, setMessage] = useState('')
  const [bad, setBad] = useState(false)
  const [until, setUntil] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [forgotShown, setForgotShown] = useState(false)
  const alive = useRef(true)
  const pinRef = useRef('')

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const waitLeft = until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0
  const cooling = waitLeft > 0

  // Tick once a second while cooling down
  useEffect(() => {
    if (!until) return
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= until) {
        setUntil(null)
        setMessage('')
        setBad(false)
      }
    }, 500)
    return () => clearInterval(id)
  }, [until])

  const disabled = busy || cooling

  const submit = useCallback(
    async (value: string) => {
      setBusy(true)
      setMessage('')
      setBad(false)
      setForgotShown(false)
      let res: LoginPinResult
      try {
        res = await onSubmit(value)
      } catch (err: any) {
        res = { success: false, message: err?.message }
      }
      if (!alive.current) return
      setBusy(false)
      if (res.success) {
        onSuccess?.()
        return
      }
      setShake(true)
      window.setTimeout(() => alive.current && setShake(false), 480)
      pinRef.current = ''
      setPin('')
      setBad(true)
      if (res.retryAfterSeconds && res.retryAfterSeconds > 0) {
        setNow(Date.now())
        setUntil(Date.now() + res.retryAfterSeconds * 1000)
        setMessage('Wait a moment, then try again')
      } else if (res.locked) {
        setMessage(res.message || 'Too many tries. Ask your parent for help.')
      } else {
        setMessage(res.message || "That's not it. Try again.")
      }
    },
    [onSubmit, onSuccess],
  )

  const press = useCallback(
    (digit: string) => {
      if (disabled || pinRef.current.length >= PIN_LENGTH) return
      setBad(false)
      setMessage('')
      const next = pinRef.current + digit
      pinRef.current = next
      setPin(next)
      if (next.length === PIN_LENGTH) void submit(next)
    },
    [disabled, submit],
  )

  const back = useCallback(() => {
    if (disabled) return
    pinRef.current = pinRef.current.slice(0, -1)
    setPin(pinRef.current)
  }, [disabled])

  // Physical keyboard on laptops
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press, back])

  const status = cooling ? `${message} (${waitLeft}s)` : forgotShown ? 'Ask your parent to reset your PIN.' : message

  return (
    <div className="lg-pin">
      <div className={`lg-dots${shake ? ' shake' : ''}`} role="img" aria-label={`${pin.length} of ${PIN_LENGTH} digits typed`}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <i key={i} className={i < pin.length ? 'on' : ''} />
        ))}
      </div>
      <p className={`lg-pin-msg${bad && !forgotShown ? ' bad' : ''}`} role="status" aria-live="polite">
        {status}
      </p>
      {children}
      <div className="lg-pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" className="lg-k" disabled={disabled} onClick={() => press(d)} aria-label={d}>
            {d}
          </button>
        ))}
        {showForgot ? (
          <button type="button" className="lg-k s" onClick={() => setForgotShown(true)}>
            Forgot?
          </button>
        ) : (
          <span />
        )}
        <button type="button" className="lg-k" disabled={disabled} onClick={() => press('0')} aria-label="0">
          0
        </button>
        <button type="button" className="lg-k s" disabled={disabled} onClick={back} aria-label="Delete last digit">
          &#9003;
        </button>
      </div>
    </div>
  )
}

export default LoginPinPad
