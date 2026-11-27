import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Delete, Lock, AlertCircle, Clock, X } from 'lucide-react'

interface PinPadProps {
  title?: string
  subtitle?: string
  profileName?: string
  isLocked?: boolean
  lockedUntil?: string | null
  onComplete: (pin: string) => Promise<{ success: boolean; message?: string; locked?: boolean; remainingAttempts?: number }>
  onCancel?: () => void
}

export const PinPad: React.FC<PinPadProps> = ({
  title = 'Enter 4-Digit PIN',
  subtitle,
  profileName,
  isLocked = false,
  lockedUntil: _lockedUntil,
  onComplete,
  onCancel,
}) => {
  const [pin, setPin] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shake, setShake] = useState(false)
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null)
  const [lockedState, setLockedState] = useState(isLocked)

  // Keyboard support for typing digits
  useEffect(() => {
    if (lockedState || submitting) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key)
      } else if (e.key === 'Backspace') {
        handleBackspace()
      } else if (e.key === 'Escape' && onCancel) {
        onCancel()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pin, lockedState, submitting])

  const handleDigit = (digit: string) => {
    if (pin.length >= 4 || submitting || lockedState) return
    const newPin = pin + digit
    setPin(newPin)
    setError(null)

    if (newPin.length === 4) {
      submitPin(newPin)
    }
  }

  const handleBackspace = () => {
    if (submitting || lockedState) return
    setPin((prev) => prev.slice(0, -1))
    setError(null)
  }

  const handleClear = () => {
    if (submitting || lockedState) return
    setPin('')
    setError(null)
  }

  const submitPin = async (completedPin: string) => {
    setSubmitting(true)
    setError(null)

    try {
      const res = await onComplete(completedPin)

      if (!res.success) {
        setShake(true)
        setTimeout(() => setShake(false), 500)
        setPin('')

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
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setPin('')
      setError(err.message || 'Verification failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto p-6 sm:p-8 bg-white rounded-3xl border-2 border-slate-200 shadow-xl relative text-center">
      {onCancel && (
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-full cursor-pointer transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Lock Icon */}
      <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 mx-auto flex items-center justify-center mb-4">
        {lockedState ? <Clock className="w-6 h-6 text-rose-600 animate-pulse" /> : <Lock className="w-6 h-6" />}
      </div>

      <h3 className="text-xl font-black text-slate-900" style={{ fontFamily: 'Fredoka, sans-serif' }}>
        {title}
      </h3>
      {profileName && <p className="text-xs font-bold text-indigo-600 mt-0.5">{profileName}</p>}
      <p className="text-xs text-slate-500 mt-1">
        {subtitle || (lockedState ? 'This profile is currently locked' : 'Enter your 4-digit security PIN')}
      </p>

      {/* Locked State Warning */}
      {lockedState ? (
        <div className="mt-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs text-left flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Profile Locked</p>
            <p className="text-[11px] text-rose-700 mt-0.5">
              5 consecutive wrong PINs were entered. For security, this profile is locked for 15 minutes.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* PIN Indicators (4 Dots) */}
          <motion.div
            animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="flex items-center justify-center gap-4 my-6"
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = pin.length > idx
              return (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full border-2 transition-all ${
                    filled
                      ? 'bg-indigo-600 border-indigo-600 scale-110 shadow-sm'
                      : 'bg-slate-100 border-slate-300'
                  }`}
                />
              )
            })}
          </motion.div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 text-xs font-bold text-rose-600 flex items-center justify-center gap-1.5"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {attemptsRemaining !== null && attemptsRemaining > 0 && (
            <p className="text-[11px] font-semibold text-amber-600 mb-3">
              ⚠️ {attemptsRemaining} attempt{attemptsRemaining === 1 ? '' : 's'} remaining before lockout
            </p>
          )}

          {/* Number Grid */}
          <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                disabled={submitting}
                className="h-14 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-xl font-bold text-slate-800 hover:text-indigo-600 active:scale-95 transition-all cursor-pointer shadow-xs disabled:opacity-50"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClear}
              disabled={submitting || pin.length === 0}
              className="h-14 rounded-2xl text-xs font-bold text-slate-500 hover:text-slate-800 active:scale-95 transition-all cursor-pointer flex items-center justify-center disabled:opacity-40"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => handleDigit('0')}
              disabled={submitting}
              className="h-14 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-xl font-bold text-slate-800 hover:text-indigo-600 active:scale-95 transition-all cursor-pointer shadow-xs disabled:opacity-50"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              disabled={submitting || pin.length === 0}
              className="h-14 rounded-2xl text-slate-500 hover:text-slate-800 active:scale-95 transition-all cursor-pointer flex items-center justify-center disabled:opacity-40"
              aria-label="Backspace"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default PinPad
