import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ALL_MODES, isChildTurn } from '../../core/modes'
import { usePulse } from '../../core/guide'
import { DecisionCard } from '../../core/DecisionCard'
import type { DecisionPick, DecisionPoint } from '../../core/decision'
import type { WalkStep } from '../../core/useWalkthrough'
import { ShowSteps } from '../ShowSteps'
import { toolButtonMain, toolButtonSide } from '../events'
import { applyTrade, nextTrade, piecesOf, piecesValue, samePieces, tradePlan, tradeProgress, TRADES, type Pieces, type TradeId } from '../../packs/maths/placeValue/logic'
import { tradeDecision, tradeDownDecision, type TradeUnit } from '../../packs/maths/placeValue/decisions'
import {
  TOOL_TASKS,
  pieceSetup,
  placeValueNumber,
  placeValueNumbersFit,
  readChoices,
  taskForLevel,
  type PlaceValueNumbers,
  type PlaceValueTask,
} from '../../packs/maths/placeValue/items'
import { BigBundleArt, BundleArt, StickArt } from './art'
import { ModeButtons, ToolTitle, answerButtonClass, type PlaceValueToolProps } from './Shell'
import { popIn, usePvSession } from './session'
import { useIsNonReader } from '../../core/childText'

/**
 * Bundles of sticks (concrete). Loose sticks lie on a mat. The child taps sticks to gather ten, then ties them
 * with a rubber band into a bundle (one ten). A bundle can be untied into ten loose sticks. In Grade 3, ten
 * bundles tie into a big bundle (one hundred).
 *
 * Tasks: build (tie loose sticks until fewer than ten are loose), trade_up (the same), trade_down (untie one
 * bundle to get more loose sticks), read (say the number the sticks make).
 * Show me (I do): the decision "Do we have 10 loose sticks?" is shown with its reason, ten sticks are gathered one
 * by one and tied. Let me try (we do): the decision is asked each time, the next stick pulses and the bundle zone is
 * outlined. On my own (you do): nothing until a miss; the decision then comes up with the rule.
 * Ladder: 0 guided build (the gather count is shown), 1 build alone, 2 trade both ways.
 */

type Kind = 'loose' | 'bundles' | 'big'
type Sel = { kind: Kind; ids: number[] }
type Phase = 'none' | 'work' | 'answer' | 'done'

const plural = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`

/** "3 bundles and 4 loose sticks". */
/** "345 = 3 hundreds 4 tens 5 ones": eight words at most. */
const tidy = (n: number) => {
  const q = piecesOf(n)
  const parts = [q.hundreds > 0 && plural(q.hundreds, 'hundred', 'hundreds'), q.tens > 0 && plural(q.tens, 'ten', 'tens'), q.ones > 0 && plural(q.ones, 'one', 'ones')].filter(Boolean)
  return parts.length > 1 ? `${n} = ${parts.join(' ')}` : String(n)
}

export const bundleText = (p: Pieces) => {
  const parts: string[] = []
  if (p.hundreds > 0) parts.push(plural(p.hundreds, 'big bundle', 'big bundles'))
  if (p.tens > 0) parts.push(plural(p.tens, 'bundle', 'bundles'))
  parts.push(p.ones === 0 ? 'no loose sticks' : plural(p.ones, 'loose stick', 'loose sticks'))
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
}

// the thousand trades are never offered here: bundles show 1000 as 10 big bundles
const KIND_OF: Record<TradeId, Kind> = { ones_to_ten: 'loose', tens_to_hundred: 'bundles', ten_to_ones: 'bundles', hundred_to_tens: 'big', hundreds_to_thousand: 'big', thousand_to_hundreds: 'big' }

export const Bundles = ({
  task: taskProp,
  numbers,
  grade = 2,
  seed = 1,
  toolLevel = 0,
  modes = ALL_MODES,
  allowNew = true,
  autoStart = false,
  onNumbersChange,
  onEvent,
}: PlaceValueToolProps) => {
  const level = toolLevel
  const task: PlaceValueTask = taskProp && TOOL_TASKS.bundles.includes(taskProp) ? taskProp : taskForLevel('bundles', level)
  const [variant, setVariant] = useState(seed)
  const [own, setOwn] = useState<PlaceValueNumbers>(() => ({ a: placeValueNumber(task, grade, seed) }))
  const fits = placeValueNumbersFit(task, numbers ?? own, grade)
  const n = fits ? (numbers ?? own).a : placeValueNumber(task, grade, variant)
  const setNumbers = (next: PlaceValueNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const setup = useMemo(() => pieceSetup('bundles', task, n, grade, variant), [task, n, grade, variant])
  const want = setup.want
  const key = `bundles|${task}|${n}|${variant}`

  const S = usePvSession({ itemKey: key, seed: variant, representation: 'concrete', toolLevel: level, methodId: `bundles_${task}`, onEvent })
  const { mode, guide, decision, walk, later } = S

  const nonReader = useIsNonReader()
  const [p, setP] = useState<Pieces>(setup.start)
  const pRef = useRef<Pieces>(setup.start)
  const [sel, setSel] = useState<Sel | null>(null)
  const [phase, setPhase] = useState<Phase>('none')
  const [wrong, setWrong] = useState<number[]>([])
  const made = useRef<{ kind: Kind; from: number } | null>(null)
  const refs = useRef<Record<string, HTMLElement | null>>({})

  const setPieces = (next: Pieces) => {
    pRef.current = next
    setP(next)
  }

  const reset = useCallback(() => {
    S.clear()
    pRef.current = setup.start
    setP(setup.start)
    setSel(null)
    setPhase('none')
    setWrong([])
    made.current = null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, setup])

  useEffect(() => {
    reset()
  }, [reset])

  // A piece that was just made pops in.
  useEffect(() => {
    const m = made.current
    if (!m) return
    made.current = null
    const count = m.kind === 'loose' ? p.ones : m.kind === 'bundles' ? p.tens : p.hundreds
    for (let i = m.from; i < count; i++) popIn(refs.current[`${m.kind}-${i}`])
  }, [p])

  const tidyTitle = tidy(n)
  const isRead = task === 'read'
  const isDown = task === 'trade_down'
  const childTurn = isChildTurn(mode)

  // ---- decisions ---------------------------------------------------------------------------------------------

  /** The decision for the next trade (null when there is nothing left to trade). */
  const pointFor = (cur: Pieces): DecisionPoint | null => {
    const t = nextTrade(cur, want)
    if (!t) return null
    if (t === 'ones_to_ten') return tradeDecision(cur.ones, 'sticks')
    if (t === 'tens_to_hundred') return tradeDecision(cur.tens, 'bundles')
    if (t === 'ten_to_ones') return tradeDownDecision(want.ones, cur.ones, 'sticks')
    return tradeDownDecision(want.tens, cur.tens, 'bundles')
  }

  const instruct = (cur: Pieces) => {
    const t = nextTrade(cur, want)
    if (t === 'ones_to_ten') return 'Gather 10 loose sticks.'
    if (t === 'tens_to_hundred') return 'Gather 10 bundles.'
    if (t === 'ten_to_ones') return 'Untie one bundle.'
    if (t === 'hundred_to_tens') return 'Untie the big bundle.'
    return ''
  }

  const complete = (m: typeof mode) => {
    setPhase('done')
    S.setSay({ text: isDown ? 'Same number, new pieces.' : `That is ${n}.`, tone: 'good' })
    onEvent?.({ type: 'step_done', step: 0, helped: false })
    S.finish(m)
  }

  /** Ask a decision as a card. `miss` reports a wrong action that brought the card up. */
  const ask = (point: DecisionPoint, after: () => void, miss?: boolean) => {
    S.setSay({ text: '' })
    if (miss) S.emitDecision(point, 'wrong', 0, 0)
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
  }

  /** After a trade: done, or ask about the next one (we do). */
  const afterMove = (cur: Pieces) => {
    const m = S.modeRef.current
    if (samePieces(cur, want)) {
      if (m === 'try' && !isDown) {
        // Last question: do we have 10 loose sticks? No, so they stay as ones.
        ask(tradeDecision(cur.ones, 'sticks'), () => complete(m))
      } else complete(m)
      return
    }
    guide.clear()
    if (m === 'try') {
      const point = pointFor(cur)
      if (point) ask(point, () => S.setSay({ text: instruct(cur) }))
    } else S.setSay({ text: instruct(cur), tone: 'good' })
  }

  // ---- moves -------------------------------------------------------------------------------------------------

  const start = (as: 'try' | 'alone') => {
    reset()
    S.setModeNow(as)
    if (isRead) {
      setPhase('answer')
      S.setSay({ text: as === 'try' ? 'Count the sticks.' : '' })
      return
    }
    setPhase('work')
    const first = pointFor(setup.start)
    if (as === 'try' && first) ask(first, () => S.setSay({ text: instruct(pRef.current) }))
    else S.setSay({ text: '' })
  }

  const onTap = (kind: Kind, idx: number) => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved) return
    if (isDown) {
      if (kind === 'loose') {
        guide.miss()
        S.setSay({ text: 'Tap a bundle.', tone: 'bad' })
        return
      }
      setSel({ kind, ids: [idx] })
      return
    }
    if (kind === 'big') {
      S.setSay({ text: 'That one is tied.' })
      guide.miss()
      return
    }
    if (sel && sel.kind !== kind) {
      guide.miss()
      S.setSay({ text: 'Gather one kind.', tone: 'bad' })
      return
    }
    const ids = sel?.ids.includes(idx) ? sel.ids.filter((i) => i !== idx) : [...(sel?.ids ?? []), idx]
    setSel(ids.length ? { kind, ids } : null)
    guide.clear()
    S.setSay({ text: ids.length === 10 ? 'Now tie them.' : '' })
  }

  const trade = (t: TradeId) => {
    const cur = pRef.current
    const next = applyTrade(cur, t)
    made.current = { kind: t === 'ones_to_ten' ? 'bundles' : t === 'tens_to_hundred' ? 'big' : t === 'ten_to_ones' ? 'loose' : 'bundles', from: t === 'ones_to_ten' ? cur.tens : t === 'tens_to_hundred' ? cur.hundreds : t === 'ten_to_ones' ? cur.ones : cur.tens }
    setPieces(next)
    setSel(null)
    return next
  }

  const onTie = () => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved || isDown) return
    const count = sel?.ids.length ?? 0
    if (!sel || count === 0) {
      S.setSay({ text: 'Tap sticks first.' })
      return
    }
    const t: TradeId = sel.kind === 'loose' ? 'ones_to_ten' : 'tens_to_hundred'
    if (count !== 10) {
      guide.miss()
      onEvent?.({ type: 'mistake', step: 0, tapped: count, mistake: count < 10 ? 'too_few' : 'too_many' })
      S.emitStep({ step: 'build', outcome: 'wrong', errorKind: 'decision' })
      S.setSay({ text: 'We need 10.', tone: 'bad' })
      if (S.modeRef.current === 'alone') ask(tradeDecision(count, sel.kind === 'loose' ? 'sticks' : 'bundles', true), () => S.setSay({ text: instruct(pRef.current) }), true)
      return
    }
    // Only a tie that is still needed counts as right.
    if (!tradeProgress(pRef.current, want, t)) {
      guide.miss()
      S.setSay({ text: instruct(pRef.current), tone: 'bad' })
      return
    }
    guide.clear()
    S.emitStep({ step: 'build', outcome: 'correct', errorKind: null })
    const next = trade(t)
    S.setSay({ text: TRADES[t].say, tone: 'good' })
    afterMove(next)
  }

  const onUntie = () => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved || !isDown) return
    if (!sel || sel.ids.length !== 1) {
      S.setSay({ text: 'Tap one bundle first.' })
      return
    }
    const t: TradeId = sel.kind === 'big' ? 'hundred_to_tens' : 'ten_to_ones'
    if (!tradeProgress(pRef.current, want, t)) {
      guide.miss()
      const point = pointFor(pRef.current)
      S.emitStep({ step: 'build', outcome: 'wrong', errorKind: 'decision' })
      S.setSay({ text: 'Try another bundle.', tone: 'bad' })
      if (S.modeRef.current === 'alone' && point) ask(point, () => S.setSay({ text: instruct(pRef.current) }), true)
      return
    }
    guide.clear()
    S.emitStep({ step: 'build', outcome: 'correct', errorKind: null })
    const next = trade(t)
    S.setSay({ text: TRADES[t].say, tone: 'good' })
    afterMove(next)
  }

  const onPickNumber = (v: number) => {
    if (v === n) {
      S.emitStep({ step: 'check', outcome: wrong.length >= 2 ? 'helped' : 'correct', errorKind: null })
      onEvent?.({ type: 'step_done', step: 0, helped: wrong.length >= 2 })
      setPhase('done')
      S.setSay({ text: 'You did it!', tone: 'good' })
      S.finish(S.modeRef.current)
      return
    }
    guide.miss()
    S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'numbers' })
    const next = [...wrong, v]
    setWrong(next)
    if (next.length >= 2) {
      onEvent?.({ type: 'step_done', step: 0, helped: true })
      setPhase('done')
      S.setSay({ text: `That is ${n}.` })
      S.finish(S.modeRef.current)
    } else {
      S.setSay({ text: 'Count the bundles and sticks.', tone: 'bad' })
    }
  }

  // ---- Show me -----------------------------------------------------------------------------------------------

  const gather = (kind: Kind, count: number, done: () => void) => {
    for (let k = 1; k <= count; k++) {
      later(() => {
        setSel({ kind, ids: Array.from({ length: k }, (_, i) => i) })
        walk.sayLive(String(k))
      }, 150 + (k - 1) * 380)
    }
    later(done, 150 + count * 380 + 250)
  }

  const showSteps = (): WalkStep[] => {
    const steps: WalkStep[] = []
    let cur = setup.start
    if (isRead) {
      const h = want.hundreds
      return [
        { say: 'Look at the sticks.', run: (done) => { setPieces(want); setPhase('work'); later(done, 1600) } },
        ...(h > 0 ? [{ say: 'Each big bundle is 100.', run: (done: () => void) => later(done, 1800) }] : []),
        { say: 'Each bundle is a ten.', run: (done) => later(done, 1800) },
        { say: 'Each stick is a one.', run: (done) => later(done, 1800) },
        { say: tidyTitle, tone: 'good', run: (done) => { S.setSolved(true); later(done, 400) } },
      ]
    }
    steps.push({
      say: `Make ${n}.`,
      run: (done) => {
        setPieces(cur)
        setPhase('work')
        later(done, 1800)
      },
    })
    for (const t of tradePlan(setup.start, want)) {
      const point = (() => {
        if (t === 'ones_to_ten') return tradeDecision(cur.ones, 'sticks')
        if (t === 'tens_to_hundred') return tradeDecision(cur.tens, 'bundles')
        if (t === 'ten_to_ones') return tradeDownDecision(want.ones, cur.ones, 'sticks')
        return tradeDownDecision(want.tens, cur.tens, 'bundles')
      })()
      steps.push({
        say: TRADES[t].say,
        run: (done) => {
          decision.present(point)
          later(() => {
            decision.close()
            done()
          }, 3000)
        },
      })
      const kind = KIND_OF[t]
      const unit: TradeUnit = t === 'ones_to_ten' ? 'sticks' : t === 'tens_to_hundred' ? 'bundles' : t === 'ten_to_ones' ? 'sticks' : 'bundles'
      const before = cur
      if (t === 'ones_to_ten' || t === 'tens_to_hundred') {
        const head = `Gather ten ${unit === 'sticks' ? 'loose sticks' : 'bundles'}.`
        steps.push({ say: head, run: (done) => gather(kind, 10, done) })
        steps.push({
          say: TRADES[t].say,
          run: (done) => {
            const next = trade(t)
            setPieces(next)
            later(done, 900)
          },
        })
      } else {
        const head = `Tap ${t === 'ten_to_ones' ? 'a bundle' : 'the big bundle'}.`
        steps.push({
          say: head,
          run: (done) => {
            setSel({ kind, ids: [before[t === 'ten_to_ones' ? 'tens' : 'hundreds'] - 1] })
            later(done, 1200)
          },
        })
        steps.push({
          say: TRADES[t].say,
          run: (done) => {
            trade(t)
            later(done, 900)
          },
        })
      }
      cur = applyTrade(cur, t)
    }
    if (!isDown) {
      const last = tradeDecision(cur.ones, 'sticks')
      steps.push({
        say: 'Fewer than ten stay loose.',
        run: (done) => {
          decision.present(last)
          later(() => {
            decision.close()
            done()
          }, 3000)
        },
      })
    }
    steps.push({
      say: isDown ? `Still ${n}.` : `That is ${n}.`,
      tone: 'good',
      run: (done) => {
        S.setSolved(true)
        later(done, 400)
      },
    })
    return steps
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
    let next = placeValueNumber(task, grade, variant + 1)
    for (let k = 2; k < 12 && next === n; k++) next = placeValueNumber(task, grade, variant + k)
    setVariant((v) => v + 1)
    setNumbers({ a: next })
  }

  // ---- guide: what to point at next ----------------------------------------------------------------------------

  const needed = phase === 'work' && childTurn && !S.solved && !decision.active ? nextTrade(p, want) : null
  const target: { kind: Kind; idx: number } | 'tie' | 'untie' | null = (() => {
    if (!needed) return null
    const kind = KIND_OF[needed]
    if (needed === 'ten_to_ones' || needed === 'hundred_to_tens') {
      if (sel && sel.kind === kind) return 'untie'
      return { kind, idx: (kind === 'big' ? p.hundreds : p.tens) - 1 }
    }
    const have = sel && sel.kind === kind ? sel.ids.length : 0
    if (have >= 10) return 'tie'
    const total = kind === 'loose' ? p.ones : p.tens
    const picked = new Set(sel && sel.kind === kind ? sel.ids : [])
    for (let i = 0; i < total; i++) if (!picked.has(i)) return { kind, idx: i }
    return null
  })()
  const targetKey = target === null ? '' : typeof target === 'string' ? target : `${target.kind}-${target.idx}`
  usePulse(() => (target === null ? null : refs.current[typeof target === 'string' ? target : `${target.kind}-${target.idx}`]), guide.on && target !== null, `${targetKey}-${sel?.ids.length ?? 0}`)
  // The zone the pieces are heading to is outlined while we help.
  const heading: Kind | null = guide.on && needed ? (needed === 'ones_to_ten' ? 'bundles' : needed === 'tens_to_hundred' ? 'big' : needed === 'ten_to_ones' ? 'loose' : 'bundles') : null

  // ---- drawing -------------------------------------------------------------------------------------------------

  const zone = (kind: Kind, label: string, count: number, art: React.ReactNode, size: string) => {
    const lit = heading === kind
    return (
      <div
        className={`rounded-2xl border-2 p-2 transition-colors ${lit ? 'border-dashed border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 shadow-[0_0_14px_3px_rgba(255,200,30,0.45)]' : 'border-slate-200 bg-white/70'}`}
        aria-label={`${label}: ${count}`}
      >
        <p className="mb-1 text-sm font-bold text-slate-700">
          {nonReader ? null : `${label}: `}
          <span className="font-encode text-lg text-[var(--gradia-ink)]">{count}</span>
        </p>
        <div className="flex min-h-10 flex-wrap items-end gap-1.5">
          {Array.from({ length: count }, (_, i) => {
            const picked = sel?.kind === kind && sel.ids.includes(i)
            return (
              <button
                key={`${kind}-${i}`}
                type="button"
                ref={(el) => {
                  refs.current[`${kind}-${i}`] = el
                }}
                aria-pressed={picked}
                aria-disabled={!childTurn || phase !== 'work'}
                onClick={() => onTap(kind, i)}
                aria-label={`${kind === 'loose' ? 'Loose stick' : kind === 'bundles' ? 'Bundle of ten' : 'Big bundle'} ${i + 1}`}
                className={`${size} min-h-14 min-w-14 rounded-lg p-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60 ${picked ? 'bg-[var(--gradia-yellow)]/20 ring-4 ring-[var(--gradia-yellow)]' : 'ring-0'}`}
              >
                {art}
              </button>
            )
          })}
          {count === 0 && !nonReader && <span className="px-2 text-sm text-slate-400">none</span>}
        </div>
      </div>
    )
  }

  const title = isRead ? (S.solved ? tidyTitle : 'What number is this?') : isDown ? `Untie to show ${n}` : S.solved ? tidyTitle : `Make ${n} with bundles`
  const gatherText = level === 0 && sel && !isDown && phase === 'work' ? `${sel.ids.length} of 10 gathered` : ''
  const showBig = grade >= 3 || p.hundreds > 0
  const canTie = childTurn && phase === 'work' && !isDown && !S.solved && !decision.active
  const canUntie = childTurn && phase === 'work' && isDown && !S.solved && !decision.active

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={S.sayNow} />
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-2 sm:p-3">
        {(phase !== 'none' || mode === 'show') && (
          <>
            {showBig && zone('big', 'Big bundles (ten bundles each)', p.hundreds, <BigBundleArt className="h-full w-full" />, 'h-20 w-28')}
            {zone('bundles', 'Bundles of ten', p.tens, <BundleArt className="h-full w-full" />, 'h-16 w-16')}
            {zone('loose', 'Loose sticks', p.ones, <StickArt className="h-full w-full" />, 'h-14 w-8')}
            {nonReader ? null : (
              <p className="font-lexend text-sm font-bold text-[var(--gradia-ink)]">
                {piecesValue(p) === n ? `${n} sticks in all.` : `${piecesValue(p)} sticks in all.`} {gatherText}
              </p>
            )}
          </>
        )}
      </div>
      {(canTie || canUntie) && (
        <div className="flex flex-wrap gap-2">
          {canTie && (
            <button
              type="button"
              ref={(el) => {
                refs.current.tie = el
              }}
              onClick={onTie}
              aria-label="Tie with a rubber band"
              className={toolButtonMain}
            >
              {nonReader ? (
                <svg viewBox="0 0 24 24" className="mx-auto h-8 w-8" aria-hidden="true">
                  <path d="M7 3 V21 M12 3 V21 M17 3 V21" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
                  <rect x="3" y="10" width="18" height="5" rx="2.5" fill="none" stroke="#FFC81E" strokeWidth={2.6} />
                </svg>
              ) : (
                'Tie with a rubber band'
              )}
            </button>
          )}
          {canUntie && (
            <button
              type="button"
              ref={(el) => {
                refs.current.untie = el
              }}
              onClick={onUntie}
              aria-label="Untie"
              className={toolButtonSide}
            >
              {nonReader ? (
                <svg viewBox="0 0 24 24" className="mx-auto h-8 w-8" aria-hidden="true">
                  <path d="M6 3 L3 21 M12 3 V21 M18 3 L21 21" stroke="#05BE55" strokeWidth={2.4} strokeLinecap="round" />
                </svg>
              ) : (
                'Untie'
              )}
            </button>
          )}
        </div>
      )}
      {decision.active && <DecisionCard active={decision.active} onPick={decision.pick} showRule={mode !== 'alone' || guide.missed} />}
      {phase === 'answer' && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick the number">
          {readChoices(n, grade).map((v) => (
            <button key={v} type="button" disabled={wrong.includes(v)} onClick={() => onPickNumber(v)} className={answerButtonClass}>
              {v}
            </button>
          ))}
        </div>
      )}
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}
      <ModeButtons modes={modes} mode={mode} onShow={onShowMe} onTry={() => start('try')} onAlone={() => start('alone')} onNew={onNew} allowNew={allowNew} />
    </div>
  )
}
