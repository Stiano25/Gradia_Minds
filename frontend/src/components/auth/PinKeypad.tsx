import type { KeyboardEvent } from 'react'
import '@/styles/login-flow.css'

/** The one PIN look: four dots that fill as digits are typed. */
export const PinDots = ({ value, length = 4, shake = false, bad = false }: { value: string; length?: number; shake?: boolean; bad?: boolean }) => (
  <div
    className={`lg-dots${shake ? ' shake' : ''}${bad ? ' bad' : ''}`}
    role="img"
    aria-label={`${value.length} of ${length} digits typed`}
  >
    {Array.from({ length }, (_, i) => (
      <i key={i} className={i < value.length ? 'on' : undefined} />
    ))}
  </div>
)

interface PinKeypadProps {
  value: string
  onChange: (next: string) => void
  length?: number
  disabled?: boolean
  /** Accessible name for the group, for example "New 4-digit PIN". */
  label?: string
  bad?: boolean
}

/**
 * Dots plus the big number keypad as a controlled field, for forms (Parent settings).
 * It does not listen to the whole window, so it never steals digits typed in a password box;
 * a laptop keyboard works while the keypad has focus.
 */
export const PinKeypad = ({ value, onChange, length = 4, disabled = false, label = 'PIN', bad = false }: PinKeypadProps) => {
  const press = (d: string) => {
    if (disabled || value.length >= length) return
    onChange(value + d)
  }
  const back = () => {
    if (!disabled) onChange(value.slice(0, -1))
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (/^\d$/.test(e.key)) press(e.key)
    else if (e.key === 'Backspace') back()
  }
  return (
    <div className="lg-pin lg-pin-field" role="group" aria-label={label} tabIndex={0} onKeyDown={onKey}>
      <PinDots value={value} length={length} bad={bad} />
      <div className="lg-pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" className="lg-k" disabled={disabled} onClick={() => press(d)} aria-label={d}>
            {d}
          </button>
        ))}
        <span />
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

export default PinKeypad
