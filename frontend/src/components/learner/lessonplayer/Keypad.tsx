import type { KeyName } from '@/pages/learner/player/types'

interface Props {
  keys: KeyName[]
  value: string
  onChange: (v: string) => void
  disabled?: boolean
  prompt?: string
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

/** Single letters standing alone in the prompt (not part of a word), max 4. x between digits is a times sign. */
export function promptLetters(prompt?: string): string[] {
  if (!prompt) return []
  prompt = prompt
    .split('\n')
    .filter((l) => !/answer:/i.test(l))
    .join('\n')
    .replace(/\((?:[a-h]|[ivx]{1,4})\)/gi, ' ')
  const found: string[] = []
  const re = /(?<![A-Za-z])([a-z])(?![A-Za-z])/g
  let m: RegExpExecArray | null
  while ((m = re.exec(prompt)) !== null) {
    const ch = m[1]
    if (ch === 'x' && /\d\s*$/.test(prompt.slice(0, m.index)) && /^\s*\d/.test(prompt.slice(m.index + 1))) continue
    if (ch === 'a' && /^\s+[a-z]{2,}/i.test(prompt.slice(m.index + 1)) && !/[\^²³]|\d/.test(prompt.slice(m.index + 1, m.index + 3))) continue
    if (!found.includes(ch)) found.push(ch)
    if (found.length >= 4) break
  }
  return found
}

export function Keypad({ keys, value, onChange, disabled, prompt }: Props) {
  const letters = promptLetters(prompt)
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
    'h-11 min-h-[44px] min-w-[44px] md:h-12 rounded-xl border border-gray-200 bg-white text-lg font-semibold text-[#14111F] active:bg-[#E7F9EE] disabled:opacity-50'

  return (
    <div>
    {keys.includes('caret') && (
      <p className="mb-2 text-center text-sm text-[#14111F]" style={{ fontFamily: "'Lexend', system-ui, sans-serif" }}>
        ^ means 'to the power of'. 7^5 is 7 × 7 × 7 × 7 × 7.
      </p>
    )}
    <div className="grid grid-cols-5 gap-2" role="group" aria-label="Keypad">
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
            className={e.id === 'caret' ? `${btn} flex flex-col items-center justify-center !border-[#C99A06] !bg-[#FFC81E] font-extrabold leading-none` : `${btn} bg-[#E7F9EE]`}
            onClick={e.action}
          >
            {e.label}
            {e.id === 'caret' && <span className="mt-0.5 text-[10px] font-bold leading-none">power</span>}
          </button>
        ))}
      {letters.map((l) => (
        <button
          key={`letter-${l}`}
          type="button"
          disabled={disabled}
          aria-label={`letter ${l}`}
          className={`${btn} bg-[#FFF8E1]`}
          onClick={() => add(l)}
        >
          {l}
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
    </div>
  )
}
