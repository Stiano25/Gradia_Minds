import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { ALL_MODES, isChildTurn } from '../../core/modes'
import { reducedMotion, usePulse } from '../../core/guide'
import { DecisionCard } from '../../core/DecisionCard'
import type { DecisionPick, DecisionPoint } from '../../core/decision'
import { mulberry32 } from '../../core/random'
import type { WalkStep } from '../../core/useWalkthrough'
import { ShowSteps } from '../ShowSteps'
import { PLACES, PLACES_K, PLACE_WORD, columnValueText, digitsOf, expandedChoices, expandedForm, numberToWords, zeroNote, type PlaceId } from '../../packs/maths/placeValue/numbers'
import { columnDecision } from '../../packs/maths/placeValue/decisions'
import {
  TOOL_TASKS,
  placeValueNumber,
  placeValueNumberK,
  placeValueNumbersFit,
  readChoices,
  taskForLevel,
  type PlaceValueNumbers,
  type PlaceValueTask,
} from '../../packs/maths/placeValue/items'
import { MiniBlocks } from './art'
import { CompareTool } from './CompareTool'
import { ModeButtons, ToolTitle, answerButtonClass, type PlaceValueToolProps } from './Shell'
import { usePvSession } from './session'
import { useIsNonReader } from '../../core/childText'

/**
 * Place value chart (abstract, with words): columns H | T | O (Grade 3; Grades 1 and 2 use T | O; from 1000 up, Th | H | T | O). Digits slide into
 * columns and each column says what it is worth ("7 hundreds = 700"). Expanded form: 752 = 700 + 50 + 2, with the
 * number in words. A zero is taught as a placeholder: 705 has no tens, so we write 0.
 *
 * Tasks: build (place the digits; the pieces and the words are shown), read (say the number from the chart),
 * expanded (write it as 700 + 50 + 2), compare.
 * Show me (I do): each digit goes in its column, with the decision "Which column does the 7 go in?" and its reason.
 * Let me try (we do): tap a digit and the question is asked as a card; a right pick slides the digit in.
 * On my own (you do): tap a digit, then tap its column. Nothing is asked until a miss; then the card comes up.
 * Ladder: 0 values shown, 1 values hidden (the child works them out), 2 expanded form.
 */

type Phase = 'none' | 'work' | 'answer' | 'done'

const shuffled = <T,>(list: T[], seed: number): T[] => {
  const rand = mulberry32(seed >>> 0)
  const out = list.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export const PlaceValueChart = (props: PlaceValueToolProps) => {
  const { task: taskProp, grade = 2, toolLevel = 0 } = props
  const task: PlaceValueTask = taskProp && TOOL_TASKS.place_value_chart.includes(taskProp) ? taskProp : taskForLevel('place_value_chart', toolLevel)
  if (task === 'compare') return <CompareTool {...props} tool="place_value_chart" view="chart" grade={grade} />
  return <ChartBoard {...props} task={task} />
}

const ChartBoard = ({
  task,
  numbers,
  grade = 2,
  seed = 1,
  toolLevel = 0,
  modes = ALL_MODES,
  allowNew = true,
  autoStart = false,
  onNumbersChange,
  onEvent,
}: PlaceValueToolProps & { task: PlaceValueTask }) => {
  const nonReader = useIsNonReader()
  const [variant, setVariant] = useState(seed)
  const [own, setOwn] = useState<PlaceValueNumbers>(() => ({ a: placeValueNumber(task, grade, seed) }))
  const fits = placeValueNumbersFit(task, numbers ?? own, grade, 'place_value_chart')
  const n = fits ? (numbers ?? own).a : placeValueNumber(task, grade, variant)
  /** 1000 and up: the chart has a thousands column. */
  const k = n >= 1000
  const setNumbers = (next: PlaceValueNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const key = `place_value_chart|${task}|${n}|${variant}`
  const isBuild = task === 'build'
  const isExpanded = task === 'expanded'

  const columns: PlaceId[] = k ? PLACES_K : grade >= 3 || n >= 100 ? PLACES : ['tens', 'ones']
  // every column on the chart has a digit (the thousands digit is there when the chart has a thousands column)
  const digits = digitsOf(n, k) as Record<PlaceId, number>
  const words = numberToWords(n, k)
  const zero = zeroNote(n, k)
  const tiles = useMemo(() => shuffled(columns, variant * 7 + n), [columns.length, variant, n]) // eslint-disable-line react-hooks/exhaustive-deps

  const S = usePvSession({ itemKey: key, seed: variant, representation: 'abstract', toolLevel, methodId: `place_value_chart_${task}`, onEvent })
  const { mode, guide, decision, walk, later } = S

  const [phase, setPhase] = useState<Phase>('none')
  const [placed, setPlaced] = useState<Partial<Record<PlaceId, number>>>({})
  const placedRef = useRef<Partial<Record<PlaceId, number>>>({})
  const [active, setActive] = useState<PlaceId | null>(null)
  const [wrong, setWrong] = useState<(number | string)[]>([])
  const refs = useRef<Record<string, HTMLElement | null>>({})
  const from = useRef<{ place: PlaceId; rect: DOMRect } | null>(null)
  const childTurn = isChildTurn(mode)

  const reset = useCallback(() => {
    S.clear()
    setPhase('none')
    placedRef.current = {}
    setPlaced({})
    setActive(null)
    setWrong([])
    from.current = null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    reset()
  }, [reset])

  // A digit slides from its tile into the column.
  useLayoutEffect(() => {
    const f = from.current
    if (!f) return
    from.current = null
    const el = refs.current[`digit-${f.place}`]
    if (!el || reducedMotion()) return
    const to = el.getBoundingClientRect()
    gsap.fromTo(el, { x: f.rect.left - to.left, y: f.rect.top - to.top, scale: 1.3 }, { x: 0, y: 0, scale: 1, duration: 0.7, ease: 'power2.inOut', clearProps: 'transform' })
  }, [placed])

  const shown = (pl: PlaceId) => (isBuild ? placed[pl] !== undefined : phase !== 'none' || mode === 'show')
  const valuesOn = toolLevel === 0 || S.solved || phase === 'done' || guide.missed || mode === 'show'
  const decisionFor = (pl: PlaceId) => columnDecision(digits[pl], pl, columns, n)

  const complete = (m: typeof mode, helped = false) => {
    setPhase('done')
    setActive(null)
    S.setSay({ text: `${expandedForm(n, k)} = ${n}.`, tone: 'good' })
    onEvent?.({ type: 'step_done', step: 0, helped })
    S.finish(m)
  }

  /** Five words at most: "4 tens = 40", or "Write 0 for no tens". */
  const colSay = (digit: number, pl: PlaceId) => (digit === 0 ? `Write 0 for no ${PLACE_WORD[pl].many}.` : `${columnValueText(digit, pl)}.`)

  const instruct = () => {
    const left = columns.find((pl) => placedRef.current[pl] === undefined)
    return left ? 'Tap a digit.' : ''
  }

  const placeDigit = (pl: PlaceId) => {
    const el = refs.current[`tile-${pl}`]
    if (el) from.current = { place: pl, rect: el.getBoundingClientRect() }
    const next = { ...placedRef.current, [pl]: digits[pl] }
    placedRef.current = next
    setPlaced(next)
    setActive(null)
    return columns.every((c) => next[c] !== undefined)
  }

  const ask = (point: DecisionPoint, pl: PlaceId, miss?: string) => {
    S.setSay({ text: '' })
    decision.open(point, {
      onPick: (pick: DecisionPick, _id: string, ms: number) => {
        S.emitDecision(point, pick.outcome, pick.state.wrong.length, ms)
        S.setSay({ text: pick.say, tone: pick.outcome === 'wrong' ? 'bad' : 'good' })
        if (pick.outcome !== 'correct') guide.miss()
        // A right pick (or the tool picking) slides the digit in at once; the card stays lit for a moment.
        if (pick.state.resolved) {
          S.setSay({ text: colSay(digits[pl], pl), tone: 'good' })
          const all = placeDigit(pl)
          if (all) later(() => complete(S.modeRef.current), 1300)
        }
      },
      onSettled: () => {
        decision.close()
        if (!columns.every((c) => placedRef.current[c] !== undefined)) S.setSay({ text: instruct() })
      },
    })
    if (miss) decision.pick(miss)
  }

  const start = (as: 'try' | 'alone') => {
    reset()
    S.setModeNow(as)
    if (isBuild) {
      setPhase('work')
      S.setSay({ text: as === 'try' ? instruct() : '' })
      return
    }
    setPhase('answer')
    if (isExpanded) S.setSay({ text: as === 'try' ? 'Pick the expanded form.' : '' })
    else S.setSay({ text: as === 'try' ? 'What number is it?' : '' })
  }

  const onTile = (pl: PlaceId) => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved || placed[pl] !== undefined) return
    if (S.modeRef.current === 'try') {
      guide.clear()
      setActive(pl)
      ask(decisionFor(pl), pl)
      return
    }
    setActive(pl)
    S.setSay({ text: '' })
  }

  const onSlot = (pl: PlaceId) => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved || S.modeRef.current !== 'alone') return
    if (active === null) {
      S.setSay({ text: 'Tap a digit first.' })
      return
    }
    if (placed[pl] !== undefined) return
    if (pl === active) {
      guide.clear()
      S.emitDecision(decisionFor(active), 'correct', 0, 0)
      S.setSay({ text: colSay(digits[active], active), tone: 'good' })
      if (placeDigit(active)) later(() => complete('alone'), 600)
      return
    }
    guide.miss()
    ask(decisionFor(active), active, pl)
  }

  const onPickNumber = (v: number) => {
    if (v === n) {
      S.emitStep({ step: 'check', outcome: wrong.length >= 2 ? 'helped' : 'correct', errorKind: null })
      complete(S.modeRef.current, wrong.length >= 2)
      return
    }
    guide.miss()
    S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'numbers' })
    const next = [...wrong, v]
    setWrong(next)
    if (next.length >= 2) complete(S.modeRef.current, true)
    else S.setSay({ text: 'Look at each column.', tone: 'bad' })
  }

  const expChoices = useMemo(() => {
    const list = expandedChoices(n, k)
    const shift = variant % list.length
    return [...list.slice(shift), ...list.slice(0, shift)]
  }, [n, k, variant])

  const onPickForm = (form: string) => {
    const right = expandedForm(n, k)
    if (form === right) {
      S.emitStep({ step: 'check', outcome: wrong.length >= 2 ? 'helped' : 'correct', errorKind: null })
      complete(S.modeRef.current, wrong.length >= 2)
      return
    }
    guide.miss()
    S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'calculation' })
    const next = [...wrong, form]
    setWrong(next)
    if (next.length >= 2) complete(S.modeRef.current, true)
    else S.setSay({ text: 'Look at each column.', tone: 'bad' })
  }

  // ---- Show me -----------------------------------------------------------------------------------------------

  const presentStep = (point: DecisionPoint): WalkStep => ({
    say: 'Which column is it?',
    run: (done) => {
      decision.present(point)
      later(() => {
        decision.close()
        done()
      }, 3000)
    },
  })

  const showSteps = (): WalkStep[] => {
    const list: WalkStep[] = []
    list.push({
      say: `${isBuild ? 'Build' : 'Look at'} ${n}.`,
      run: (done) => {
        setPhase('work')
        if (!isBuild) {
          const all: Partial<Record<PlaceId, number>> = {}
          for (const c of columns) all[c] = digits[c]
          placedRef.current = all
          setPlaced(all)
        }
        later(done, 2400)
      },
    })
    for (const pl of columns) {
      if (isBuild) {
        list.push(presentStep(decisionFor(pl)))
        list.push({
          say: colSay(digits[pl], pl),
          run: (done) => {
            placeDigit(pl)
            later(done, 1700)
          },
        })
      } else {
        list.push({ say: colSay(digits[pl], pl), run: (done) => later(done, 1900) })
      }
    }
    list.push({
      say: `${expandedForm(n, k)} = ${n}.`,
      tone: 'good',
      run: (done) => {
        S.setSolved(true)
        setPhase('done')
        later(done, 500)
      },
    })
    return list
  }

  const onShowMe = () => {
    reset()
    S.setModeNow('show')
    walk.start(showSteps())
  }

  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') start('try')
    else if (modes.length === 1 && modes[0] === 'alone') start('alone')
    else if (modes.length === 1 && modes[0] === 'show') onShowMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, key])

  const onNew = () => {
    // a number from the thousands steps (above 1000) is followed by another one from them
    const pick = (v: number) => (n > 1000 ? placeValueNumberK(task, v) : placeValueNumber(task, grade, v))
    let next = pick(variant + 1)
    for (let j = 2; j < 12 && next === n; j++) next = pick(variant + j)
    setVariant((v) => v + 1)
    setNumbers({ a: next })
  }

  // ---- guide: in we do the next digit pulses; in you do only after a miss -------------------------------------------

  const nextTile = isBuild && phase === 'work' && childTurn && !S.solved && !decision.active ? columns.find((c) => placed[c] === undefined) : undefined
  const targetRef = nextTile ? (active !== null && active !== undefined ? `slot-${active}` : `tile-${nextTile}`) : null
  usePulse(() => (targetRef ? refs.current[targetRef] : null), guide.on && !!targetRef, `${targetRef}-${Object.keys(placed).length}`)

  // ---- drawing ------------------------------------------------------------------------------------------------

  const title = S.solved ? `${expandedForm(n, k)} = ${n}` : isBuild ? `Build ${n}` : isExpanded ? `Write ${n} in expanded form` : 'What number is this?'
  const slots = columns.map((pl) => {
    const d = placed[pl]
    const has = isBuild ? d !== undefined : shown(pl)
    const value = has ? columnValueText(digits[pl], pl) : ''
    return (
      <div key={pl} className="min-w-0 space-y-1 text-center">
        <p className="rounded-t-xl bg-[var(--gradia-green)] px-1 py-1 font-encode text-xs font-bold text-[var(--gradia-ink)] sm:text-base">
          {nonReader ? '\u00A0' : <>{PLACE_WORD[pl].label} <span className="hidden opacity-70 sm:inline">({PLACE_WORD[pl].letter})</span></>}
        </p>
        <button
          type="button"
          ref={(el) => {
            refs.current[`slot-${pl}`] = el
          }}
          aria-disabled={!(childTurn && phase === 'work' && mode === 'alone')}
          aria-label={`${PLACE_WORD[pl].label} column${has ? `: ${digits[pl]}` : ''}`}
          onClick={() => onSlot(pl)}
          className={`flex min-h-20 w-full items-center justify-center rounded-xl border-2 ${has ? 'border-[var(--gradia-green)] bg-white' : 'border-dashed border-slate-300 bg-white/60'} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60`}
        >
          {has && (
            <span
              ref={(el) => {
                refs.current[`digit-${pl}`] = el
              }}
              className="font-encode text-5xl font-bold text-[var(--gradia-ink)]"
            >
              {digits[pl]}
            </span>
          )}
        </button>
        <p className="min-h-10 font-lexend text-xs font-bold text-[var(--gradia-ink)] sm:text-sm">{has && valuesOn && !nonReader ? value : ''}</p>
      </div>
    )
  })

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={S.sayNow} />
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-2 sm:p-3">
        {isBuild && (
          <div className="flex flex-wrap items-center gap-3">
            <MiniBlocks thousands={k ? digits.thousands : 0} hundreds={digits.hundreds} tens={digits.tens} ones={digits.ones} />
            {nonReader ? null : <p className="font-lexend text-base font-bold text-[var(--gradia-ink)]">In words: {words}</p>}
          </div>
        )}
        {!isBuild && phase !== 'none' && !nonReader && <p className="font-lexend text-base font-bold text-[var(--gradia-ink)]">In words: {S.solved || phase === 'done' || mode !== 'alone' ? words : '?'}</p>}
        {phase === 'none' && mode !== 'show' ? null : (
          <div className={`grid gap-2 ${columns.length === 4 ? 'grid-cols-4' : columns.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>{slots}</div>
        )}
        {isBuild && phase === 'work' && childTurn && !S.solved && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Digits to place">
            {nonReader ? null : <span className="text-sm font-bold text-slate-600">Digits:</span>}
            {tiles.map((pl) =>
              placed[pl] !== undefined ? null : (
                <button
                  key={pl}
                  type="button"
                  ref={(el) => {
                    refs.current[`tile-${pl}`] = el
                  }}
                  aria-pressed={active === pl}
                  aria-label={`Digit ${digits[pl]}`}
                  onClick={() => onTile(pl)}
                  className={`min-h-14 min-w-14 rounded-xl border-2 font-encode text-3xl font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60 ${active === pl ? 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 text-[var(--gradia-ink)] ring-4 ring-[var(--gradia-yellow)]/60' : 'border-[var(--gradia-green)] bg-white text-[var(--gradia-ink)] hover:bg-[var(--gradia-mint)]'}`}
                >
                  {digits[pl]}
                </button>
              )
            )}
          </div>
        )}
        {(S.solved || phase === 'done') && zero && !nonReader && <p className="rounded-xl bg-[var(--gradia-yellow)]/20 px-3 py-2 font-lexend text-base font-bold text-[var(--gradia-ink)]">The 0 holds the place.</p>}
      </div>
      {decision.active && <DecisionCard active={decision.active} onPick={decision.pick} showRule={mode !== 'alone' || guide.missed} />}
      {phase === 'answer' && !isExpanded && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick the number">
          {readChoices(n, grade).map((v) => (
            <button key={v} type="button" disabled={wrong.includes(v)} onClick={() => onPickNumber(v)} className={answerButtonClass}>
              {v}
            </button>
          ))}
        </div>
      )}
      {phase === 'answer' && isExpanded && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick the expanded form">
          {expChoices.map((f) => (
            <button key={f} type="button" disabled={wrong.includes(f)} onClick={() => onPickForm(f)} className={answerButtonClass}>
              {n} = {f}
            </button>
          ))}
        </div>
      )}
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}
      <ModeButtons modes={modes} mode={mode} onShow={onShowMe} onTry={() => start('try')} onAlone={() => start('alone')} onNew={onNew} allowNew={allowNew} />
    </div>
  )
}
