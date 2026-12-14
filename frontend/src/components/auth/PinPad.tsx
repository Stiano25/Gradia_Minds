import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Keyboard } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { ProfilesStage } from '@/components/profiles/ProfilesStage'

interface PinPadProps {
  title?: string
  subtitle?: string
  profileName?: string
  /** Avatar id of the profile being opened (shown beside the boxes). */
  avatarId?: string | null
  /** Name of the profile being opened ("Hi {name},"). */
  name?: string
  /** Parent profile: heading reads "Parent area,". Learners also get the "Ask a parent" line. */
  isParent?: boolean
  isLocked?: boolean
  lockedUntil?: string | null
  onComplete: (pin: string) => Promise<{ success: boolean; message?: string; locked?: boolean; remainingAttempts?: number }>
  onCancel?: () => void
  /** If given, runs after the success animation (about 1.7s; at once with reduced motion). Use it for navigation. */
  onSuccess?: () => void
}

/** Where the avatar sits in the learner frame: laptop 40,34 at 76px; phone 20,18 at 56px (laptop layout starts at 900px). */
const homeSlot = () =>
  typeof window !== 'undefined' && window.innerWidth < 900 ? { x: 20, y: 18, s: 56 } : { x: 40, y: 34, s: 76 }

const LOCKED_TEXT ='5 consecutive wrong PINs were entered. For security, this profile is locked for 15 minutes.'

export const PinPad: React.FC<PinPadProps> = ({
  title = 'Enter 4-Digit PIN',
  subtitle,
  avatarId,
  name,
  isParent = false,
  isLocked = false,
  lockedUntil: _lockedUntil,
  onComplete,
  onCancel,
  onSuccess,
}) => {
  const [pin, setPin] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bad, setBad] = useState(false)
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null)
  const [lockedState, setLockedState] = useState(isLocked)
  const [success, setSuccess] = useState(false)
  const [fly, setFly] = useState<{ left: number; top: number; size: number; go: boolean } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const avatarRef = useRef<HTMLDivElement>(null)

  const inputDisabled = lockedState || submitting || bad || success

  // Focus the hidden input on open and again whenever it becomes usable
  useEffect(() => {
    if (!inputDisabled) inputRef.current?.focus()
  }, [inputDisabled])

  // Escape closes (digits are handled only by the input, so nothing is counted twice)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onCancel && !success) onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCancel, success])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (inputDisabled) return
    const next = e.target.value.replace(/\D/g, '').slice(0, 4)
    setPin(next)
    setError(null)
    if (next.length === 4) {
      submitPin(next)
    }
  }

  const failVisual = () => {
    setBad(true)
    setTimeout(() => {
      setPin('')
      setBad(false)
    }, 1400)
  }

  // Success: boxes go yellow, text fades, avatar flies to the top-left, white layer fades in, then onSuccess runs
  const runSuccess = () => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce || !onSuccess) {
      onSuccess?.()
      return
    }
    setSuccess(true)
    const r = avatarRef.current?.getBoundingClientRect()
    if (r) {
      setFly({ left: r.left, top: r.top, size: r.width, go: false })
      requestAnimationFrame(() => requestAnimationFrame(() => setFly((f) => (f ? { ...f, go: true } : f))))
    }
    setTimeout(() => onSuccess(), 1700)
  }

  const submitPin = async (completedPin: string) => {
    setSubmitting(true)
    setError(null)

    try {
      const res = await onComplete(completedPin)

      if (res.success && onSuccess) {
        runSuccess()
      } else if (!res.success) {
        failVisual()

        if (res.locked) {
          setLockedState(true)
          setError(res.message || 'Profile locked for 15 minutes due to too many failed attempts.')
        } else {
          setError(res.message || 'Incorrect PIN')
          if (res.remainingAttempts !== undefined) {
            setAttemptsRemaining(res.remainingAttempts)
          }
        }
      }
    } catch (err: any) {
      failVisual()
      setError(err.message || 'Verification failed')
    } finally {
      setSubmitting(false)
    }
  }

  const heading = name ? (
    <>
      {isParent ? 'Parent area,' : `Hi ${name},`}
      <br />
      type your PIN
    </>
  ) : (
    <>{title}</>
  )

  const pillText = lockedState
    ? error || LOCKED_TEXT
    : bad
      ? `That's not it. Try again.${
          attemptsRemaining !== null && attemptsRemaining > 0
            ? ` ${attemptsRemaining} attempt${attemptsRemaining === 1 ? '' : 's'} left.`
            : ''
        }`
      : null

  const focusInput = () => inputRef.current?.focus()
  // Phones and tablets have no keyboard to point at: tapping the boxes opens the on-screen one.
  const touch = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches
  const cur = Math.min(pin.length, 3)

  return (
    <ProfilesStage className="fixed inset-0 z-50 overflow-y-auto">
      <style>{`
        @keyframes pin-shake{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
        @keyframes pin-blink{0%,49%{opacity:1}50%,100%{opacity:0}}
        .pin-shake{animation:pin-shake .4s}
        .pin-caret{animation:pin-blink 1s steps(1) infinite}
        @keyframes pin-yb{to{background:#FFC81E;transform:translateY(-6px)}}
        @keyframes pin-fo{to{opacity:0}}
        @keyframes pin-fi{from{opacity:0}to{opacity:1}}
        .pin-yb{animation:pin-yb .25s ease forwards}
        .pin-fo{animation:pin-fo .4s .8s both}
        .pin-white{animation:pin-fi .5s 1.1s both}
        @media (prefers-reduced-motion: reduce){.pin-shake,.pin-caret,.pin-yb,.pin-fo,.pin-white{animation:none}}
      `}</style>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="absolute z-10 top-4 left-3 md:top-7 md:left-7 inline-flex items-center gap-2.5 text-[18px] md:text-[22px] font-semibold px-4 py-2.5 rounded-[14px] hover:bg-white/14 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-[1.3em] h-[1.3em]" />
          Back
        </button>
      )}

      <div className="min-h-full flex flex-col items-center pt-[84px] pb-8 px-5 gap-5 md:pt-0 md:flex-row md:justify-center md:gap-16">
        {avatarId ? (
          <div ref={avatarRef} style={fly ? { visibility: 'hidden' } : undefined} className="shrink-0 rounded-[26%] overflow-hidden drop-shadow-[0_10px_14px_rgba(0,0,0,0.2)] w-24 h-24 md:w-[180px] md:h-[180px]">
            <Avatar id={avatarId} name={name} size={180} className="w-full! h-full!" />
          </div>
        ) : null}

        <div className={`flex flex-col items-center md:items-start gap-5 md:gap-7 ${success ? 'pin-fo' : ''}`}>
          <h2 className="font-brand font-semibold tracking-[-0.02em] leading-[1.1] text-[28px] md:text-[48px] text-center md:text-left">
            {heading}
          </h2>
          {!name && subtitle && <p className="text-base opacity-90 -mt-2 text-center md:text-left max-w-sm">{subtitle}</p>}

          <div
            className={`flex gap-[10px] md:gap-4 cursor-text ${bad ? 'pin-shake' : ''}`}
            onClick={focusInput}
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = pin.length > idx
              const current = !lockedState && !bad && idx === cur && pin.length < 4
              return (
                <div
                  key={idx}
                  style={success ? { animationDelay: `${idx * 0.15}s` } : undefined}
                  className={`relative grid place-items-center w-16 h-[76px] md:w-24 md:h-28 rounded-[22px] transition-[background,box-shadow] duration-150 ${
                    success
                      ? 'bg-white pin-yb'
                      : bad
                      ? 'bg-[rgba(217,59,74,.85)]'
                      : filled
                        ? 'bg-white'
                        : 'bg-white/12 shadow-[inset_0_0_0_2px_rgba(255,255,255,0.35)]'
                  } ${current ? 'shadow-[inset_0_0_0_3px_#fff,0_0_0_6px_rgba(255,255,255,0.18)]!' : ''}`}
                >
                  {filled && (
                    <span
                      className={`block w-[22%] aspect-square rounded-full ${bad ? 'bg-white' : 'bg-[#14111F]'}`}
                    />
                  )}
                  {current && <span className="pin-caret absolute w-[3px] h-[40%] bg-white rounded-sm" />}
                </div>
              )
            })}
          </div>

          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            autoComplete="off"
            autoFocus
            value={pin}
            onChange={handleChange}
            disabled={inputDisabled && lockedState}
            aria-label="PIN"
            className="absolute w-px h-px opacity-0 overflow-hidden pointer-events-none"
            style={{ clip: 'rect(0 0 0 0)' }}
          />

          <div className="min-h-[44px] flex items-center">
            {pillText ? (
              <div
                role="alert"
                className="px-5 py-2.5 rounded-full bg-[rgba(217,59,74,.85)] text-white text-base md:text-lg font-semibold text-center"
              >
                {pillText}
              </div>
            ) : (
              <div className="inline-flex items-center gap-2.5 text-base md:text-lg opacity-90">
                <Keyboard className="w-[1.3em] h-[1.3em]" />
                {touch ? 'Tap the boxes to type' : 'Use your keyboard'}
              </div>
            )}
          </div>

          {name && !isParent && <p className="text-base opacity-75 text-center md:text-left">Forgot your PIN? Ask a parent</p>}
        </div>
      </div>

      {success && <div className="pin-white fixed inset-0 z-[5] bg-white" aria-hidden="true" />}
      {fly && avatarId && (
        <div
          aria-hidden="true"
          className="fixed z-[6] rounded-[26%] overflow-hidden"
          style={{
            left: fly.left,
            top: fly.top,
            width: fly.size,
            height: fly.size,
            transformOrigin: 'top left',
            transform: fly.go ? `translate(${homeSlot().x - fly.left}px, ${homeSlot().y - fly.top}px) scale(${homeSlot().s / fly.size})` : 'none',
            transition: 'transform .9s cubic-bezier(.6,0,.3,1) .8s',
          }}
        >
          <Avatar id={avatarId} name={name} size={Math.round(fly.size)} className="w-full! h-full!" />
        </div>
      )}
    </ProfilesStage>
  )
}

export default PinPad
