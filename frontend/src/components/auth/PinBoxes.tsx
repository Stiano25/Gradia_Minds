import React, { useRef } from 'react'
import '@/styles/login-flow.css'

interface PinBoxesProps {
  value: string
  /** Omit for display-only boxes (the keypad types for them). */
  onChange?: (v: string) => void
  id?: string
  label?: string
  length?: number
  autoFocus?: boolean
  shake?: boolean
  danger?: boolean
}

/** Four big green boxes for a PIN, drawn inline on white pages. Same box idea as the full-screen PinPad. */
export const PinBoxes: React.FC<PinBoxesProps> = ({ value, onChange, id, label = 'PIN', length = 4, autoFocus, shake, danger }) => {
  const ref = useRef<HTMLInputElement>(null)
  const cur = Math.min(value.length, length - 1)
  return (
    <div
      className={`pbx${shake ? ' shake' : ''}${danger ? ' danger' : ''}`}
      onClick={() => ref.current?.focus()}
      role={onChange ? undefined : 'img'}
      aria-label={onChange ? undefined : `${value.length} of ${length} digits typed`}
    >
      {Array.from({ length }, (_, i) => (
        <span key={i} className={`pbx-b${i < value.length ? ' on' : ''}${onChange && i === cur && value.length < length ? ' cur' : ''}`}>
          {i < value.length && <i />}
        </span>
      ))}
      {onChange && (
        <input
          ref={ref}
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={length}
          autoComplete="off"
          autoFocus={autoFocus}
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, length))}
          className="pbx-in"
        />
      )}
    </div>
  )
}
export default PinBoxes
