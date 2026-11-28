import type { KeyName } from '@/pages/learner/player/types'

interface Props {
  keys: KeyName[]
  value: string
  onChange: (v: string) => void
  disabled?: boolean
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

export function Keypad({ keys, value, onChange, disabled }: Props) {
  const add = (t: string) => onChange(value + t)
  const back = () => onChange(value.endsWith('×10^') ? value.slice(0, -4) : value.slice(0, -1))
  const open = (value.match(/\(/g) ?? []).length > (value.match(/\)/g) ?? []).length

  const extras: { id: KeyName; label: string; action: () => void; aria: string }[] = [
    { id: 'minus', label: '-', action: () => add('-'), aria: 'minus' },
    { id: 'plus', label: '+', action: () => add('+'), aria: 'plus' },
    { id: 'dot', label: '.', action: () => add('.'), aria: 'decimal point' },
    { id: 'fraction', label: '/', action: () => add('/'), aria: 'fraction bar' },
    { id: 'caret', label: '^', action: () => add('^'), aria: 'power' },
    { id: 'times10', label: '×10^', action: () => add('×10^'), aria: 'times ten to the power' },
    { id: 'recurring', label: open ? ')' : '(', action: () => add(open ? ')' : '('), aria: 'bracket' },
  ]
  const btn =
    'h-12 min-w-[44px] rounded-xl border border-gray-200 bg-white text-lg font-semibold text-[#14111F] active:bg-[#E7F9EE] disabled:opacity-50'

  return (
    <div className="mt-3 grid grid-cols-5 gap-2" role="group" aria-label="Keypad">
      {DIGITS.map((d) => (
        <button key={d} type="button" disabled={disabled} className={btn} onClick={() => add(d)}>
          {d}
        </button>
      ))}
      {extras
        .filter((e) => keys.includes(e.id))
        .map((e) => (
          <button
            key={e.id}
            type="button"
            disabled={disabled}
            aria-label={e.aria}
            className={`${btn} bg-[#E7F9EE]`}
            onClick={e.action}
          >
            {e.label}
          </button>
        ))}
      <button
        type="button"
        disabled={disabled}
        aria-label="backspace"
        className={`${btn} bg-gray-100`}
        onClick={back}
      >
        ⌫
      </button>
    </div>
  )
}
