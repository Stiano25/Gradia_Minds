import type { ReactNode } from 'react'
import { CornerDownLeft } from 'lucide-react'
import { Keypad } from './Keypad'
import { Dock } from './Dock'
import type { KeyName } from '@/pages/learner/player/types'
import { isMoneyForm } from '@/pages/learner/player/marking'
import './player.css'

interface Props {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  keys: KeyName[]
  form?: string
  disabled?: boolean
  submitLabel?: string
  prompt?: string
  feedback?: ReactNode
  collapse?: boolean
  onRetry?: () => void
  dockEl?: HTMLElement | null
  /** The right-answer sheet is up: the keypad steps out of the way. */
  hideKeys?: boolean
}

export function AnswerInput({ value, onChange, onSubmit, keys, form, disabled, submitLabel = 'Check', prompt, feedback, collapse, onRetry, dockEl = null, hideKeys = false }: Props) {
  const money = isMoneyForm(form)
  return (
    <div>
      <div className="flex items-center gap-3">
        {money && <span className="tl-ksh">KSh</span>}
        <input
          type="text"
          inputMode="none"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Your answer"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onSubmit()
            }
          }}
          className="tl-answer"
        />
      </div>
      {feedback}
      <Dock el={dockEl}>
        {collapse && onRetry && !disabled && (
          <button type="button" onClick={onRetry} className="tl-enter green md:hidden">
            Retry
          </button>
        )}
        {!hideKeys && (
          <div className={collapse ? 'hidden md:block' : ''}>
            <Keypad keys={keys} value={value} onChange={onChange} disabled={disabled} prompt={prompt} />
            <button type="button" disabled={disabled || !value.trim()} onClick={onSubmit} className="tl-enter">
              {submitLabel}
              <CornerDownLeft size={20} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        )}
      </Dock>
    </div>
  )
}
