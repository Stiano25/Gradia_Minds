import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { gsap } from '@/lib/gsap'
import { ALL_MODES, isChildTurn } from '../../core/modes'
import { reducedMotion, usePulse } from '../../core/guide'
import { DecisionCard } from '../../core/DecisionCard'
import type { DecisionPick, DecisionPoint } from '../../core/decision'
import type { WalkStep } from '../../core/useWalkthrough'
import { ShowSteps } from '../ShowSteps'
import { PLACE_VALUE, PLACE_WORD, type PlaceId } from '../../packs/maths/placeValue/numbers'
import { columnChipList, columnPlan, type ColumnCell, type ColumnFrame, type ColumnOp, type ColumnStep } from '../../packs/maths/placeValue/column'
import { TOOL_TASKS, columnPairAtLevel, placeValueNumbersFit, type PlaceValueNumbers, type PlaceValueTask } from '../../packs/maths/placeValue/items'
import { BigBundleArt, BundleArt, StickArt } from './art'
import { ModeButtons, ToolTitle, answerButtonClass, type PlaceValueToolProps } from './Shell'
import { popIn, usePvSession } from './session'
import { useIsNonReader } from '../../core/childText'
import { toolButtonSide } from '../events'

/**
 * Column board (concrete and abstract together): addition and subtraction in columns, built on bundles. Each column shows its
 * pieces (loose sticks, bundles, big bundles) and the written digits under them, and both change together.
 *   Add: ones first. 10 or more? Tie a bundle and move it to the tens; the little carried 1 shows above the tens.
 *   Take away: ones first. Not enough? Untie a ten: now we have 10 more ones. A zero in the middle (304 - 128): untie a
 *   hundred into ten tens first, then untie a ten into ten ones.
 * Show me (I do): every step is said with its reason (decisions: which column first, do we carry, do we untie) and the pieces move.
 * Let me try (we do): the decisions are asked as cards with reasons; the total is picked from buttons; the next thing pulses.
 * On my own (you do): tap the ones column, pick the total, then press "tie a bundle" or "write it". Nothing is asked until a
 * miss; then the question comes up with the rule.
 * Ladder: 0 no carrying or untying, 1 once, 2 more than once or a zero in the middle. Grades 2 (2-digit) and 3 (3-digit).
 */

type Phase = 'none' | 'work' | 'done'

const UNIT_ART: Record<PlaceId, ReactElement> = {
  thousands: <BigBundleArt className="h-9 w-11" />, // never shown: the column board stops at 999
  ones: <StickArt className="h-8 w-2" />,
  tens: <BundleArt className="h-9 w-9" />,
  hundreds: <BigBundleArt className="h-9 w-11" />,
}
const UNIT_WORD: Record<PlaceId, { one: string; many: string }> = {
  thousands: { one: 'big bundle', many: 'big bundles' },
  ones: { one: 'stick', many: 'sticks' },
  tens: { one: 'bundle', many: 'bundles' },
  hundreds: { one: 'big bundle', many: 'big bundles' },
}

export const ColumnBoard = (props: PlaceValueToolProps) => {
  const { task: taskProp } = props
  const task: PlaceValueTask = taskProp && TOOL_TASKS.column_board.includes(taskProp) ? taskProp : 'column_add'
  return <Board {...props} task={task} />
}

const Board = ({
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
  // Grade 1 only adds, and only without carrying
  const g = grade >= 3 ? 3 : grade <= 1 ? 1 : 2
  const op: ColumnOp = task === 'column_subtract' && g !== 1 ? 'subtract' : 'add'
  const nonReader = useIsNonReader()
  const [variant, setVariant] = useState(seed)
  const [own, setOwn] = useState<PlaceValueNumbers>(() => columnPairAtLevel(op, g, seed, toolLevel))
  const given = numbers ?? own
  const fits = placeValueNumbersFit(task, given, g)
  const nums = fits ? given : columnPairAtLevel(op, g, variant, toolLevel)
  const a = nums.a
  const b = nums.b ?? 0
  const setNumbers = (next: PlaceValueNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const plan = useMemo(() => columnPlan(op, a, b), [op, a, b])
  const places = plan.places
  const sign = op === 'add' ? '+' : '−'
  const key = `column_board|${task}|${a}|${b}|${variant}`

  const S = usePvSession({ itemKey: key, seed: variant, representation: 'concrete', toolLevel, methodId: `column_board_${task}`, onEvent })
  const { mode, guide, decision, walk, later } = S
  const childTurn = isChildTurn(mode)

  const [phase, setPhase] = useState<Phase>('none')
  const [done, setDone] = useState(0)
  const doneRef = useRef(0)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<number[]>([])
  const wrongRef = useRef<number[]>([])
  const refs = useRef<Record<string, HTMLElement | null>>({})
  const boardRef = useRef<HTMLDivElement>(null)
  const flyRefs = useRef<Partial<Record<PlaceId, HTMLDivElement | null>>>({})
  const popFor = useRef<{ place: PlaceId; from: number; to: number; carried?: boolean } | null>(null)

  const frame: ColumnFrame = done === 0 ? plan.start : plan.steps[done - 1].frame
  const cur: ColumnStep | null = done < plan.steps.length ? plan.steps[done] : null
  const cellOf = (f: ColumnFrame, p: PlaceId) => f.cells[p] as ColumnCell

  const reset = useCallback(() => {
    S.clear()
    setPhase('none')
    setDone(0)
    doneRef.current = 0
    setBusy(false)
    setWrong([])
    wrongRef.current = []
    popFor.current = null
    for (const el of Object.values(flyRefs.current)) if (el) gsap.set(el, { opacity: 0 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    reset()
  }, [reset])

  // New pieces pop in (a carried bundle, ten sticks from an untied ten).
  useEffect(() => {
    const p = popFor.current
    if (!p) return
    popFor.current = null
    if (p.carried) popIn(refs.current[`carried-${p.place}`])
    else for (let i = p.from; i < p.to; i++) popIn(refs.current[`u-${p.place}-${i}`])
  }, [done])

  const sayOf = (s: ColumnStep) => s.say

  /** A piece flies from one column to another (a tied bundle going up, an untied bundle coming down), then the board updates. */
  const fly = (from: PlaceId, to: PlaceId, bigger: PlaceId, then: () => void) => {
    const el = flyRefs.current[bigger]
    const board = boardRef.current
    const src = refs.current[`pile-${from}`]
    const dst = refs.current[`pile-${to}`]
    if (!el || !board || !src || !dst || reducedMotion()) {
      then()
      return
    }
    const br = board.getBoundingClientRect()
    const s = src.getBoundingClientRect()
    const d = dst.getBoundingClientRect()
    const sx = s.left - br.left + s.width / 2 - 20
    const sy = s.top - br.top + s.height / 2 - 20
    const dx = d.left - br.left + d.width / 2 - 20
    const dy = d.top - br.top + d.height / 2 - 20
    gsap.set(el, { x: sx, y: sy, opacity: 1, scale: 1.1 })
    gsap.to(el, {
      x: dx,
      y: dy,
      scale: 1,
      duration: 0.95,
      ease: 'power2.inOut',
      onComplete: () => {
        gsap.set(el, { opacity: 0 })
        then()
      },
    })
  }

  /** Put step `idx` on the board (with the piece moving, when there is one), then carry on. */
  const applyStep = (idx: number, then?: () => void) => {
    const s = plan.steps[idx]
    const finish = () => {
      const before = idx === 0 ? plan.start : plan.steps[idx - 1].frame
      if (s.kind === 'untie') popFor.current = { place: s.place, from: cellOf(before, s.place).top, to: cellOf(s.frame, s.place).top }
      if (s.kind === 'carry' && s.yes) {
        const next = places[places.indexOf(s.place) - 1]
        popFor.current = { place: next, from: 0, to: 0, carried: true }
      }
      doneRef.current = idx + 1
      setDone(idx + 1)
      setBusy(false)
      then?.()
    }
    if (s.kind === 'carry' && s.yes) {
      const next = places[places.indexOf(s.place) - 1]
      setBusy(true)
      fly(s.place, next, next, finish)
    } else if (s.kind === 'untie' && s.from) {
      setBusy(true)
      fly(s.from, s.place, s.from, finish)
    } else finish()
  }

  const complete = (m: typeof mode, helped = false) => {
    setPhase('done')
    S.setSolved(true)
    const say = `${a} ${sign} ${b} = ${plan.answer}.`
    if (m === 'show') walk.sayLive(say)
    S.setSay({ text: say, tone: 'good' })
    onEvent?.({ type: 'step_done', step: 0, helped })
    S.finish(m)
  }

  const ask = (point: DecisionPoint, after: () => void, wrongId?: string) => {
    S.setSay({ text: '' })
    decision.open(point, {
      onPick: (pick: DecisionPick, _id: string, ms: number) => {
        S.emitDecision(point, pick.outcome, pick.state.wrong.length, ms)
        S.setSay({ text: pick.say, tone: pick.outcome === 'wrong' ? 'bad' : 'good' })
        if (pick.outcome !== 'correct') guide.miss()
      },
      onSettled: () => {
        decision.close()
        after()
      },
    })
    if (wrongId) decision.pick(wrongId)
  }

  /** What the child has to do for step `idx` (we do and you do). */
  const runStep = (idx: number) => {
    if (idx >= plan.steps.length) {
      complete(S.modeRef.current, wrongRef.current.length >= 2)
      return
    }
    const s = plan.steps[idx]
    const m = S.modeRef.current
    wrongRef.current = []
    setWrong([])
    guide.clear()
    const next = () => runStep(idx + 1)
    const settle = () => applyStep(idx, () => { S.setSay({ text: sayOf(s), tone: 'good' }); later(next, 1200) })
    switch (s.kind) {
      case 'start':
        if (m === 'try' && s.decision) ask(s.decision, settle)
        else S.setSay({ text: '' })
        break
      case 'sum':
      case 'take':
        S.setSay({ text: m === 'try' ? s.say.replace(/= \d+\..*$/, '= ?') : '' })
        break
      case 'carry':
        if (m === 'try' && s.decision) ask(s.decision, settle)
        else S.setSay({ text: '' })
        break
      case 'need':
        if (m === 'try' && s.decision) ask(s.decision, () => applyStep(idx, () => { S.setSay({ text: sayOf(s) }); later(next, 900) }))
        else S.setSay({ text: '' })
        break
      case 'untie_zero':
        if (s.decision) {
          if (m === 'alone') {
            S.emitDecision(s.decision, 'wrong', 0, 0)
            guide.miss()
          }
          ask(s.decision, () => applyStep(idx, next))
        }
        break
      case 'untie':
        S.setSay({ text: sayOf(s) })
        applyStep(idx, () => later(next, 1500))
        break
    }
  }

  const start = (as: 'try' | 'alone') => {
    reset()
    S.setModeNow(as)
    setPhase('work')
    S.setSay({ text: as === 'try' ? `${a} ${sign} ${b}.` : '' })
    later(() => runStep(0), as === 'try' ? 1300 : 0)
  }

  // ---- what the child does -----------------------------------------------------------------------------------------

  const onHeader = (p: PlaceId) => {
    if (!childTurn || phase !== 'work' || decision.active || busy || !cur || cur.kind !== 'start') return
    const point = cur.decision as DecisionPoint
    if (p === 'ones') {
      guide.clear()
      S.emitDecision(point, 'correct', 0, 0)
      applyStep(0, () => { S.setSay({ text: sayOf(cur), tone: 'good' }); later(() => runStep(1), 1200) })
      return
    }
    guide.miss()
    ask(point, () => applyStep(0, () => { S.setSay({ text: sayOf(cur) }); later(() => runStep(1), 1200) }), p)
  }

  const onChip = (c: number, mistake?: string) => {
    if (!childTurn || phase !== 'work' || decision.active || busy || !cur || (cur.kind !== 'sum' && cur.kind !== 'take')) return
    const idx = done
    if (c === cur.total) {
      guide.clear()
      S.emitStep({ step: 'check', outcome: wrongRef.current.length >= 2 ? 'helped' : 'correct', errorKind: null })
      applyStep(idx, () => { S.setSay({ text: sayOf(cur), tone: 'good' }); later(() => runStep(idx + 1), 1100) })
      return
    }
    guide.miss()
    S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'calculation', mistake })
    wrongRef.current = [...wrongRef.current, c]
    setWrong(wrongRef.current)
    if (wrongRef.current.length >= 2) {
      applyStep(idx, () => { S.setSay({ text: sayOf(cur), tone: 'bad' }); later(() => runStep(idx + 1), 1500) })
      return
    }
    S.setSay({ text: 'Count it again.', tone: 'bad' })
  }

  /** You do: carry (tie a bundle) or write it, untie or take away. A wrong action brings up the question, with its reason. */
  const onAction = (yes: boolean) => {
    if (!childTurn || phase !== 'work' || decision.active || busy || !cur || (cur.kind !== 'carry' && cur.kind !== 'need')) return
    const idx = done
    const point = cur.decision as DecisionPoint
    const step = cur
    const after = () =>
      applyStep(idx, () => {
        S.setSay({ text: sayOf(step), tone: 'good' })
        later(() => runStep(idx + 1), 1200)
      })
    if (yes === cur.yes) {
      guide.clear()
      S.emitDecision(point, 'correct', 0, 0)
      after()
      return
    }
    guide.miss()
    ask(point, after, yes ? 'yes' : 'no')
  }

  // ---- Show me -----------------------------------------------------------------------------------------------------------

  const narrate = (point: DecisionPoint): WalkStep => ({
    say: 'Look at this column.',
    run: (d) => {
      decision.present(point)
      later(() => {
        decision.close()
        d()
      }, 3000)
    },
  })

  const showSteps = (): WalkStep[] => {
    const list: WalkStep[] = [
      {
        say: `${a} ${sign} ${b}.`,
        run: (d) => {
          setPhase('work')
          later(d, 2600)
        },
      },
    ]
    plan.steps.forEach((s, idx) => {
      if (s.kind === 'start' && s.decision) list.push(narrate(s.decision))
      if ((s.kind === 'carry' || s.kind === 'need') && s.decision && s.yes) list.push(narrate(s.decision))
      if (s.kind === 'untie_zero' && s.decision) {
        list.push(narrate(s.decision))
        return
      }
      list.push({
        say: s.say,
        pause: s.kind === 'need' && !s.yes ? 900 : 1300,
        run: (d) => applyStep(idx, () => later(d, s.kind === 'untie' || (s.kind === 'carry' && s.yes) ? 1100 : 1700)),
      })
    })
    list.push({
      say: `${a} ${sign} ${b} = ${plan.answer}.`,
      tone: 'good',
      run: (d) => {
        S.setSolved(true)
        setPhase('done')
        later(d, 600)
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
    let next = columnPairAtLevel(op, g, variant + 1, toolLevel)
    for (let k = 2; k < 12 && next.a === a && next.b === b; k++) next = columnPairAtLevel(op, g, variant + k, toolLevel)
    setVariant((v) => v + 1)
    setNumbers(next)
  }

  // ---- guide: in we do the next control pulses; in you do only after a miss ---------------------------------------------------

  const controlsOn = phase === 'work' && childTurn && !S.solved && !decision.active && !busy && cur !== null
  const chipList = controlsOn && cur && (cur.kind === 'sum' || cur.kind === 'take') ? columnChipList(cur.total ?? 0, cellOf(frame, cur.place).top, cellOf(frame, cur.place).bottom, { op, top: cellOf(frame, cur.place).top, bottom: cellOf(frame, cur.place).bottom, carryIn: cellOf(frame, cur.place).carryIn, was: cellOf(frame, cur.place).was }) : []
  const chips = chipList.map((c) => c.value)
  const rightKey = !controlsOn || !cur ? null : cur.kind === 'start' ? 'head-ones' : cur.kind === 'sum' || cur.kind === 'take' ? `chip-${cur.total}` : cur.kind === 'carry' || cur.kind === 'need' ? `act-${cur.yes ? 'yes' : 'no'}` : null
  usePulse(() => (rightKey ? refs.current[rightKey] : null), guide.on && rightKey !== null, `${rightKey}-${done}`)

  // ---- drawing ---------------------------------------------------------------------------------------------------------------

  const units = (place: PlaceId, n: number, faded = 0, keyBase = 'u') => (
    <>
      {Array.from({ length: n }, (_, i) => {
        const gone = i >= n - faded
        return (
          <span
            key={i}
            ref={(el) => {
              refs.current[`${keyBase}-${place}-${i}`] = el
            }}
            className={`relative inline-flex ${gone ? 'opacity-30' : ''}`}
          >
            {UNIT_ART[place]}
            {gone && <span className="absolute inset-0 flex items-center justify-center font-encode text-lg font-bold text-[#B45309]">×</span>}
          </span>
        )
      })}
    </>
  )

  const pile = (p: PlaceId, c: ColumnCell) => {
    const word = UNIT_WORD[p]
    if (op === 'add') {
      if (!c.merged) {
        return (
          <div className="flex flex-wrap items-end justify-center gap-x-3 gap-y-1">
            {c.top > 0 && (
              <span className="flex flex-wrap items-end justify-center gap-0.5">
                {units(p, c.top, 0, 'u')}
              </span>
            )}
            {c.bottom > 0 && (
              <span className="flex flex-wrap items-end justify-center gap-0.5">
                {units(p, c.bottom, 0, 'b')}
              </span>
            )}
            {c.carryIn > 0 && (
              <span
                ref={(el) => {
                  refs.current[`carried-${p}`] = el
                }}
                className="inline-flex rounded-lg border-2 border-dashed border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 p-0.5"
                title={`A carried ${word.one}`}
              >
                {UNIT_ART[p]}
              </span>
            )}
          </div>
        )
      }
      const n = c.top + c.bottom + c.carryIn - 10 * c.sent
      return (
        <div className="flex flex-wrap items-end justify-center gap-0.5">
          {units(p, n)}
        </div>
      )
    }
    return (
      <div className="flex flex-wrap items-end justify-center gap-0.5">
        {units(p, c.top, c.taken ? c.bottom : 0)}
      </div>
    )
  }

  const digitCell = (text: string | number, extra = '') => <span className={`font-encode text-3xl font-bold text-[var(--gradia-ink)] sm:text-4xl ${extra}`}>{text}</span>
  const cols = places.length
  const title = `${a} ${sign} ${b} = ${S.solved ? plan.answer : '?'}`
  const headerClickable = controlsOn && cur?.kind === 'start' && mode === 'alone'

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={S.sayNow} />
      <div ref={boardRef} className="relative space-y-2 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-2 sm:p-3">
        {phase === 'none' && mode !== 'show' ? null : (
          <div className={`grid gap-2 ${cols === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {places.map((p) => {
              const c = cellOf(frame, p)
              const focus = frame.focus === p && done > 0
              const hideTop = a < PLACE_VALUE[p]
              const hideBottom = b < PLACE_VALUE[p]
              const hideAnswer = c.answer === 0 && plan.answer < PLACE_VALUE[p]
              return (
                <div key={p} className={`flex min-w-0 flex-col gap-1 rounded-xl border-2 p-1 text-center ${focus ? 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20/50' : 'border-transparent'}`}>
                  <button
                    type="button"
                    ref={(el) => {
                      refs.current[`head-${p}`] = el
                    }}
                    aria-disabled={!headerClickable}
                    onClick={() => onHeader(p)}
                    aria-label={`${PLACE_WORD[p].label} column`}
                    className="min-h-14 w-full rounded-t-xl bg-[var(--gradia-green)] px-1 py-1 font-encode text-sm font-bold text-[var(--gradia-ink)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60 sm:text-base"
                  >
                    {nonReader ? '\u00A0' : <>{PLACE_WORD[p].label} <span className="opacity-70">({PLACE_WORD[p].letter})</span></>}
                  </button>
                  <div
                    ref={(el) => {
                      refs.current[`pile-${p}`] = el
                    }}
                    className="flex min-h-24 flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white p-1"
                    aria-label={`${PLACE_WORD[p].label} pieces`}
                  >
                    {pile(p, c)}
                  </div>
                  <div className="flex h-7 items-center justify-center" aria-label="Carried">
                    {op === 'add' && c.carryIn > 0 && <span className="rounded-full bg-[var(--gradia-yellow)] px-2 font-encode text-base font-bold text-[var(--gradia-ink)]">1</span>}
                  </div>
                  <div className="flex h-10 items-center justify-center gap-1">
                    {c.was !== null && <span className="font-encode text-xl font-bold text-slate-400 line-through">{c.was}</span>}
                    {hideTop ? <span className="w-5" /> : digitCell(c.top, c.was !== null ? 'text-[var(--gradia-ink)]' : '')}
                  </div>
                  <div className="relative flex h-10 items-center justify-center">
                    {p === places[0] && <span className="absolute left-1 font-encode text-2xl font-bold text-[var(--gradia-ink)]">{sign}</span>}
                    {hideBottom ? <span className="w-5" /> : digitCell(c.bottom)}
                  </div>
                  <div className="h-0.5 w-full bg-[var(--gradia-ink)]" />
                  <div className="flex h-11 items-center justify-center">{c.answer !== null && !hideAnswer && digitCell(c.answer, 'text-[var(--gradia-ink)]')}</div>
                </div>
              )
            })}
          </div>
        )}
        {/* flying pieces: a bundle or a big bundle moves between columns */}
        {(['tens', 'hundreds'] as PlaceId[]).map((p) => (
          <div
            key={p}
            ref={(el) => {
              flyRefs.current[p] = el
            }}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-20 h-10 w-10 opacity-0"
          >
            {UNIT_ART[p]}
          </div>
        ))}
      </div>
      {decision.active && <DecisionCard active={decision.active} onPick={decision.pick} showRule={mode !== 'alone' || guide.missed} />}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick the answer for this column">
          {chipList.map(({ value: c, kind }) => (
            <button
              key={c}
              type="button"
              ref={(el) => {
                refs.current[`chip-${c}`] = el
              }}
              disabled={wrong.includes(c)}
              onClick={() => onChip(c, kind)}
              className={answerButtonClass}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {controlsOn && mode === 'alone' && cur && cur.kind === 'carry' && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="What do we do with this column?">
          <button type="button" ref={(el) => { refs.current['act-yes'] = el }} onClick={() => onAction(true)} aria-label="Tie a bundle and carry it" className={toolButtonSide}>
            {nonReader ? <span className="inline-flex items-center justify-center gap-1"><BundleArt className="h-8 w-8" />&rarr;</span> : 'Tie a bundle. Carry.'}
          </button>
          <button type="button" ref={(el) => { refs.current['act-no'] = el }} onClick={() => onAction(false)} aria-label="Write the digit" className={toolButtonSide}>
            {nonReader ? (
              <svg viewBox="0 0 24 24" className="mx-auto h-7 w-7" aria-hidden="true">
                <path d="M4 20 L5 15 L16 4 L20 8 L9 19 Z" fill="none" stroke="#05BE55" strokeWidth={2} strokeLinejoin="round" />
              </svg>
            ) : (
              'Write the digit'
            )}
          </button>
        </div>
      )}
      {controlsOn && mode === 'alone' && cur && cur.kind === 'need' && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="What do we do with this column?">
          <button type="button" ref={(el) => { refs.current['act-yes'] = el }} onClick={() => onAction(true)} aria-label={`Untie ${cur.place === 'ones' ? 'a ten' : 'a hundred'}`} className={toolButtonSide}>
            {nonReader ? <span className="inline-flex items-center justify-center gap-1">{UNIT_ART[cur.place === 'ones' ? 'tens' : 'hundreds']}&rarr;</span> : `Untie ${cur.place === 'ones' ? 'a ten' : 'a hundred'}`}
          </button>
          <button type="button" ref={(el) => { refs.current['act-no'] = el }} onClick={() => onAction(false)} aria-label="Take away" className={toolButtonSide}>
            {nonReader ? <span className="text-2xl">&minus;</span> : 'Take away'}
          </button>
        </div>
      )}
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}
      <ModeButtons modes={modes} mode={mode} onShow={onShowMe} onTry={() => start('try')} onAlone={() => start('alone')} onNew={onNew} allowNew={allowNew} />
    </div>
  )
}

