import type { ReactNode } from 'react'
import { ArrowRight, CornerDownLeft } from 'lucide-react'
import { StatusIcon } from './FeedbackSheet'
import type { AnswerStatus } from './FeedbackSheet'
import { Keypad } from './Keypad'
import { Dock } from './Dock'
import type { KeyName } from '@/pages/learner/player/types'
import { isMoneyForm } from '@/pages/learner/player/marking'
import { prettyOps } from '@/pages/learner/player/prettyOps'
import { powerParts } from '@/pages/learner/player/mathRuns'
import { hasFraction } from '@/pages/learner/player/mathFraction'
import { fractionNodes } from './mathFraction'
import { SavingMark } from '@/components/learner/states/States'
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
  /** Passed to the keypad: only letters the answer needs get a key. */
  needs?: string[]
  /** The answer just marked: stays in the box beside a wrong or close verdict until the learner tries again. */
  wrote?: string
  feedback?: ReactNode
  collapse?: boolean
  onRetry?: () => void
  dockEl?: HTMLElement | null
  /** The right-answer sheet is up: the keypad steps out of the way. */
  hideKeys?: boolean
  /** The verdict on this answer: a coloured disc, a label tab and a tinted box (Correct / Close / Wrong). */
  status?: AnswerStatus | null
  /** Close only: where the slip is in the typed answer (start equal to end is a missing character). Unknown: the whole answer is circled. */
  slip?: { start: number; end: number }
  /** The answer is being saved: a green line runs once round the box, then a tick inside it. */
  saving?: boolean
  /** Unit chips: the unit the answer is in and the wrong chips to pick from. */
  unit?: { want: string; choices: string[] } | null
  /** The unit chip the learner picked (null: none yet). */
  unitPick?: string | null
  /** Tap a unit chip; tapping the picked one again clears it. */
  onUnitPick?: (u: string | null) => void
}

/** What is shown for a typed answer: ^ and a raised number as a raised number, x and spaced hyphen as times and minus. The typed string itself is never changed. */
function Shown({ text }: { text: string }) {
  return <>{powerParts(prettyOps(text)).map((p, i) => (p.sup ? <sup key={i}>{p.text}</sup> : <span key={i}>{fractionNodes(p.text)}</span>))}</>
}
const shownDiffers = (v: string) => !!v && (v.includes('^') || prettyOps(v) !== v || hasFraction(v))

const LABEL: Record<AnswerStatus, string> = { right: 'Correct', close: 'Close', wrong: 'Wrong' }

/** Close: the learner's own answer with a yellow pen circle drawn round the slip and a small ink caret under it. */
function SlipView({ value, slip, kept }: { value: string; slip?: { start: number; end: number }; kept?: boolean }) {
  const box = kept ? 'tl-slipv kept' : 'tl-slipv'
  const ring = (
    <svg className="tl-cir" viewBox="0 0 64 58" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M40 5C18 0 4 14 5 30c1 17 20 26 40 20 15-5 18-22 8-33-5-5-12-8-22-8" />
    </svg>
  )
  const caret = (
    <svg className="tl-car" viewBox="0 0 16 10" aria-hidden="true">
      <path d="M2 9l6-7 6 7" />
    </svg>
  )
  const valid = slip && slip.start >= 0 && slip.end >= slip.start && slip.end <= value.length
  if (!valid) {
    return (
      <span className={box} aria-hidden="true">
        <span className="tl-slp">
          {ring}
          <Shown text={value} />
        </span>
      </span>
    )
  }
  const gap = slip.start === slip.end
  return (
    <span className={box} aria-hidden="true">
      {value.slice(0, slip.start)}
      <span className={`tl-slp ${gap ? 'gap' : ''}`}>
        {ring}
        {caret}
        {value.slice(slip.start, slip.end)}
      </span>
      {value.slice(slip.end)}
    </span>
  )
}

export function AnswerInput({ value, onChange, onSubmit, keys, form, disabled, submitLabel = 'Check', prompt, feedback, collapse, onRetry, dockEl = null, hideKeys = false, status = null, slip, saving = false, needs, wrote, unit = null, unitPick = null, onUnitPick }: Props) {
  const money = isMoneyForm(form)
  // Some answers are cleared from the input once marked; keep showing them over the empty box.
  const pretty = status !== 'close' && shownDiffers(value)
  const kept = !value && (status === 'wrong' || status === 'close') ? wrote ?? '' : ''
  const hideKeysNow = collapse || status === 'close'
  return (
    <div>
      <Dock el={dockEl}>
      <div className="tl-ansrow flex items-center gap-3">
        {money && <span className="tl-ksh">KSh</span>}
        <div className={`tl-ansbox ${status ? `sc sc-${status}` : ''}${saving && !status ? ' st-saving' : ''}`}>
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
            className={`tl-answer${pretty ? ' pretty' : ''}`}
          />
          {pretty && (
            <span className="tl-pretty" aria-hidden="true">
              <Shown text={value} />
              {!disabled && <i className="tl-pcar" />}
            </span>
          )}
          {status && (
            <>
              <i className="tl-sdisc" aria-hidden="true">
                <StatusIcon status={status} size={22} />
              </i>
              <b className="tl-stab">{LABEL[status]}</b>
              {status === 'close' && <SlipView value={value || kept} slip={slip} kept={!!kept} />}
              {status === 'wrong' && kept && (
                <span className="tl-slipv kept" aria-hidden="true">
                  <Shown text={kept} />
                </span>
              )}
            </>
          )}
          {saving && !status && <SavingMark />}
        </div>
      </div>
      {unit && unit.choices.length >= 2 && (
        <div className="tl-units" role="group" aria-label="Choose the unit">
          <span className="tl-units-label">Unit</span>
          {unit.choices.map((u) => (
            <button
              key={u}
              type="button"
              className="tl-unit"
              aria-pressed={unitPick === u}
              disabled={disabled}
              onClick={() => onUnitPick?.(unitPick === u ? null : u)}
            >
              {u}
            </button>
          ))}
        </div>
      )}
      {feedback}
        {collapse && onRetry && !disabled && (
          <button type="button" onClick={onRetry} className="tl-enter green">
            Try again
            <ArrowRight size={22} strokeWidth={3} aria-hidden="true" />
          </button>
        )}
        {!hideKeys && (
          <div className={hideKeysNow ? 'hidden' : ''}>
            <Keypad keys={keys} value={value} onChange={onChange} disabled={disabled} prompt={prompt} needs={needs} />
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
