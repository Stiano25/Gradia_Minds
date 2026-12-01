import type { ReactNode } from 'react'
import { Keypad } from './Keypad'
import { Dock } from './Dock'
import type { KeyName } from '@/pages/learner/player/types'
import { isMoneyForm } from '@/pages/learner/player/marking'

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
}

export function AnswerInput({ value, onChange, onSubmit, keys, form, disabled, submitLabel = 'Check', prompt, feedback, collapse, onRetry, dockEl = null }: Props) {
  const money = isMoneyForm(form)
  return (
    <div>
      <div className="flex items-center gap-2">
        {money && <span className="text-lg font-semibold text-[#038A43]">KSh</span>}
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
          className="h-12 w-full rounded-xl border-2 border-gray-300 bg-white px-3 text-lg text-[#14111F] focus:border-[#05BE55] focus:outline-none disabled:bg-gray-50"
        />
      </div>
      {feedback}
      <Dock el={dockEl}>
        {collapse && onRetry && !disabled && (
          <button
            type="button"
            onClick={onRetry}
            className="h-12 w-full rounded-xl bg-[#05BE55] font-heading text-base font-bold text-white active:bg-[#038A43] md:hidden"
          >
            Retry
          </button>
        )}
        <div className={collapse ? 'hidden md:block' : ''}>
          <Keypad keys={keys} value={value} onChange={onChange} disabled={disabled} prompt={prompt} />
          <button
            type="button"
            disabled={disabled || !value.trim()}
            onClick={onSubmit}
            className="mt-2 h-12 min-h-[48px] w-full rounded-xl bg-[#05BE55] font-heading text-base font-bold text-white active:bg-[#038A43] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600 md:mt-3"
          >
            {submitLabel}
          </button>
        </div>
      </Dock>
    </div>
  )
}
