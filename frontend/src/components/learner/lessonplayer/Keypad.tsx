import { Delete } from 'lucide-react'
import type { KeyName } from '@/pages/learner/player/types'
import { answerKeys, keypadLetters } from '@/pages/learner/player/keypadLetters'
import './player.css'

interface Props {
  keys: KeyName[]
  value: string
  onChange: (v: string) => void
  disabled?: boolean
  prompt?: string
  /** The answer first, then accepted forms and listed wrong answers: only letters found in these get a key. */
  needs?: string[]
  /** The list is typed in separate boxes: no comma, "and" or space key. */
  noList?: boolean
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

export function Keypad({ keys, value, onChange, disabled, prompt, needs, noList }: Props) {
  const letters = keypadLetters(prompt, needs)
  const { words, comma, space, times } = answerKeys(needs, keys)
  const add = (t: string) => onChange(value + t)
  const useAnd = comma && /\sand\s/.test(needs?.[0] ?? '')
  const back = () => onChange(value.endsWith('×10^') ? value.slice(0, -4) : value.endsWith(' and ') ? value.slice(0, -5) : value.slice(0, -1))
  const open = (value.match(/\(/g) ?? []).length > (value.match(/\)/g) ?? []).length

  const extras: { id: KeyName; label: string; action: () => void; aria: string }[] = [
    { id: 'minus', label: '-', action: () => add('-'), aria: 'minus' },
    { id: 'plus', label: '+', action: () => add('+'), aria: 'plus' },
    { id: 'dot', label: '.', action: () => add('.'), aria: 'decimal point' },
    { id: 'fraction', label: 'a/b', action: () => add('/'), aria: 'fraction bar' },
    { id: 'caret', label: '^', action: () => add('^'), aria: 'power' },
    { id: 'times10', label: '×10^', action: () => add('×10^'), aria: 'times ten to the power' },
    { id: 'recurring', label: open ? ')' : '(', action: () => add(open ? ')' : '('), aria: 'bracket' },
  ]
  const btn = 'tl-pad-btn'

  // A word answer: tapping a word fills the box; there is nothing else to type.
  if (words) {
    return (
      <div className="tl-pad" role="group" aria-label="Choose a word" style={{ gridTemplateColumns: `repeat(${words.length}, minmax(0, 1fr))` }}>
        {words.map((w) => (
          <button key={w} type="button" disabled={disabled} aria-pressed={value === w} className={`${btn} let`} onClick={() => onChange(w)}>
            {w}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div>
    <div className="tl-pad" role="group" aria-label="Keypad">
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
            className={e.id === 'caret' ? `${btn} pow` : `${btn} op`}
            onClick={e.action}
          >
            {e.label}
            {e.id === 'caret' && <small>power</small>}
          </button>
        ))}
      {times && (
        <button type="button" disabled={disabled} aria-label="times" className={`${btn} op`} onClick={() => add('×')}>
          ×
        </button>
      )}
      {comma && !noList && (
        <button type="button" disabled={disabled} aria-label={useAnd ? 'and' : 'comma'} className={`${btn} op`} onClick={() => add(useAnd ? ' and ' : ',')}>
          {useAnd ? 'and' : ','}
        </button>
      )}
      {space && !noList && (
        <button type="button" disabled={disabled} aria-label="space" className={`${btn} op`} onClick={() => add(' ')}>
          space
        </button>
      )}
      {letters.map((l) => (
        <button
          key={`letter-${l}`}
          type="button"
          disabled={disabled}
          aria-label={`letter ${l}`}
          className={`${btn} let`}
          onClick={() => add(l)}
        >
          {l}
        </button>
      ))}
      <button
        type="button"
        disabled={disabled}
        aria-label="backspace"
        className={`${btn} del`}
        onClick={back}
      >
        <Delete size={22} strokeWidth={2.4} aria-hidden="true" />
      </button>
    </div>
    </div>
  )
}
