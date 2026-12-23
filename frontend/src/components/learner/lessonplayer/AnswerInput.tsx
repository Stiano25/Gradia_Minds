import { Fragment, useEffect, useRef, useState } from 'react'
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
import { answerBoxes, joinValue, splitValue } from '@/pages/learner/player/answerBoxes'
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

  // One box per number, where the question allows it. `value` stays the one answer string.
  const boxes = answerBoxes(prompt, needs?.[0])
  const parts = boxes ? splitValue(value, boxes) : []
  const keptParts = boxes && kept ? splitValue(kept, boxes) : []
  const [active, setActive] = useState(0)
  const boxRefs = useRef<(HTMLInputElement | null)[]>([])
  // Back to the first box on a new question, or when the player empties the answer (try again).
  const sent = useRef(value)
  useEffect(() => setActive(0), [prompt])
  useEffect(() => {
    if (value === sent.current) return
    sent.current = value
    if (!value) setActive(0)
  }, [value])
  const setPart = (i: number, text: string) => {
    if (!boxes) return
    const next = [...parts]
    next[i] = text
    sent.current = joinValue(next, boxes)
    onChange(sent.current)
  }
  const goTo = (i: number) => {
    setActive(i)
    boxRefs.current[i]?.focus()
  }
  // While another box is empty the main button moves there instead of checking.
  const emptyAfter = parts.findIndex((v, i) => i > active && !v)
  const nextBox = emptyAfter >= 0 ? emptyAfter : parts.findIndex((v, i) => i !== active && !v)
  const hasText = boxes ? !!parts[active]?.trim() : !!value.trim()
  const advance = () => {
    if (!boxes) return onSubmit()
    if (!hasText) return
    if (nextBox >= 0) goTo(nextBox)
    else onSubmit()
  }
  return (
    <div>
      <Dock el={dockEl}>
      <div className="tl-ansrow flex items-center gap-3">
        {money && <span className="tl-ksh">KSh</span>}
        {boxes ? (
          <div className={`tl-ansbox tl-boxes n${boxes.count}${saving && !status ? ' st-saving' : ''}`}>
            {Array.from({ length: boxes.count / boxes.group }, (_, g) => (
              <div key={g} className="tl-boxgroup">
                {Array.from({ length: boxes.group }, (_, k) => {
                  const i = g * boxes.group + k
                  const label = boxes.labels[i]
                  const on = !disabled && i === active
                  return (
                    <Fragment key={i}>
                      {k > 0 && boxes.mark && <span className="tl-boxmark" aria-hidden="true">{boxes.mark}</span>}
                      <div className="tl-boxcell">
                        {label && <span className={`tl-boxlabel${on && !status ? ' on' : ''}`} aria-hidden="true">{label}</span>}
                        <div className={`tl-ansbox ${status ? `sc sc-${status}` : ''}`}>
                          <input
                            ref={(el) => {
                              boxRefs.current[i] = el
                            }}
                            type="text"
                            inputMode="none"
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="off"
                            spellCheck={false}
                            aria-label={label ?? `Number ${i + 1} of ${boxes.count}`}
                            disabled={disabled}
                            value={parts[i]}
                            onFocus={() => setActive(i)}
                            onClick={() => setActive(i)}
                            onChange={(e) => setPart(i, e.target.value.replace(/[^0-9./−-]/g, ''))}
                            onKeyDown={(e) => {
                              // "2:1", "2,1" or "2 1" typed on a laptop moves on to the next box.
                              if ([':', ',', ';', ' '].includes(e.key)) {
                                e.preventDefault()
                                if (parts[i] && i + 1 < boxes.count) goTo(i + 1)
                              } else if (e.key === 'Enter') {
                                e.preventDefault()
                                advance()
                              }
                            }}
                            className={`tl-answer${on ? ' on' : ''}`}
                          />
                          {keptParts[i] && (
                            <span className="tl-slipv kept" aria-hidden="true">
                              <Shown text={keptParts[i]} />
                            </span>
                          )}
                        </div>
                      </div>
                    </Fragment>
                  )
                })}
              </div>
            ))}
            {status && <span className="sr-only">{LABEL[status]}</span>}
            {saving && !status && <SavingMark />}
          </div>
        ) : (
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
        )}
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
            <Keypad keys={keys} value={boxes ? parts[active] ?? '' : value} onChange={boxes ? (v) => setPart(active, v) : onChange} disabled={disabled} prompt={prompt} needs={needs} noList={!!boxes} />
            <button type="button" disabled={disabled || !hasText} onClick={advance} className="tl-enter">
              {boxes && nextBox >= 0 ? (
                <>
                  Next
                  <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
                </>
              ) : (
                <>
                  {submitLabel}
                  <CornerDownLeft size={20} strokeWidth={2.5} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        )}
      </Dock>
    </div>
  )
}
