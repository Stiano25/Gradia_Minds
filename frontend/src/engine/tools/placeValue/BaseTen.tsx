import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ALL_MODES, isChildTurn } from '../../core/modes'
import { usePulse } from '../../core/guide'
import { DecisionCard } from '../../core/DecisionCard'
import { showSentence, type DecisionPick, type DecisionPoint } from '../../core/decision'
import type { WalkStep } from '../../core/useWalkthrough'
import { ShowSteps } from '../ShowSteps'
import { toolButtonSide } from '../events'
import { TRADES, applyTrade, canTrade, nextTrade, piecesOf, piecesValue, samePieces, tradePlan, tradeProgress, type Pieces, type TradeId } from '../../packs/maths/placeValue/logic'
import { PLACES, PLACE_WORD, placeCount, placeSentence, type PlaceId } from '../../packs/maths/placeValue/numbers'
import { tradeDecision, tradeDownDecision } from '../../packs/maths/placeValue/decisions'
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
import { BundleArt, CubeArt, FlatArt, RodArt } from './art'
import { CompareTool } from './CompareTool'
import { ModeButtons, ToolTitle, answerButtonClass, type PlaceValueToolProps } from './Shell'
import { popIn, usePvSession } from './session'

/**
 * Base-ten blocks (pictorial): ones cubes, tens rods, hundreds flats. A rod is like a bundle of ten sticks and a
 * flat is like ten bundles; the legend under the board says so. Trade 10 ones for 1 ten, 10 tens for 1 hundred,
 * and back. The words and the numbers always sit beside the pieces.
 *
 * Tasks: build (add pieces until the board shows the number), trade_up, trade_down, read, compare.
 * Show me (I do): pieces are added or traded one at a time, with the decision "Do we have 10 ones?" and its reason.
 * Let me try (we do): the decision is asked; the next button pulses and its column is outlined.
 * On my own (you do): nothing until a miss; then the decision comes up with the rule.
 * Ladder: 0 build with the pieces named, 1 trade both ways, 2 read and compare.
 */

type Phase = 'none' | 'work' | 'answer' | 'done'

const PIECE_WORD: Record<PlaceId, { one: string; many: string }> = {
  hundreds: { one: 'flat', many: 'flats' },
  tens: { one: 'rod', many: 'rods' },
  ones: { one: 'cube', many: 'cubes' },
}

/** "2 tens and 14 ones" (places with nothing are left out). */
export const blocksText = (p: Pieces) => {
  const parts = PLACES.filter((pl) => p[pl] > 0).map((pl) => placeCount(p[pl], pl))
  if (parts.length === 0) return '0'
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
}

const UP: TradeId[] = ['ones_to_ten', 'tens_to_hundred']
const DOWN: TradeId[] = ['ten_to_ones', 'hundred_to_tens']
const TRADE_LABEL: Record<TradeId, string> = {
  ones_to_ten: 'Trade 10 ones for 1 ten',
  tens_to_hundred: 'Trade 10 tens for 1 hundred',
  ten_to_ones: 'Trade 1 ten for 10 ones',
  hundred_to_tens: 'Trade 1 hundred for 10 tens',
}
const DEST: Record<TradeId, PlaceId> = { ones_to_ten: 'tens', tens_to_hundred: 'hundreds', ten_to_ones: 'ones', hundred_to_tens: 'tens' }

export const BaseTen = (props: PlaceValueToolProps) => {
  const { task: taskProp, grade = 2, toolLevel = 0 } = props
  const task: PlaceValueTask = taskProp && TOOL_TASKS.base_ten.includes(taskProp) ? taskProp : taskForLevel('base_ten', toolLevel)
  if (task === 'compare') return <CompareTool {...props} tool="base_ten" view="blocks" grade={grade} />
  return <BaseTenBoard {...props} task={task} />
}

const BaseTenBoard = ({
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
  const [variant, setVariant] = useState(seed)
  const [own, setOwn] = useState<PlaceValueNumbers>(() => ({ a: placeValueNumber(task, grade, seed) }))
  const fits = placeValueNumbersFit(task, numbers ?? own, grade)
  const n = fits ? (numbers ?? own).a : placeValueNumber(task, grade, variant)
  const setNumbers = (next: PlaceValueNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const setup = useMemo(() => pieceSetup('base_ten', task, n, grade, variant), [task, n, grade, variant])
  const tidy = useMemo(() => piecesOf(n), [n])
  const key = `base_ten|${task}|${n}|${variant}`
  const isRead = task === 'read'
  const isBuild = task === 'build'
  const isDown = task === 'trade_down'

  const S = usePvSession({ itemKey: key, seed: variant, representation: 'pictorial', toolLevel, methodId: `base_ten_${task}`, onEvent })
  const { mode, guide, decision, walk, later } = S

  const [p, setP] = useState<Pieces>(setup.start)
  const pRef = useRef<Pieces>(setup.start)
  const [phase, setPhase] = useState<Phase>('none')
  const [wrong, setWrong] = useState<number[]>([])
  const [hot, setHot] = useState<{ place: PlaceId; count: number } | null>(null)
  const [legendHot, setLegendHot] = useState(false)
  const made = useRef<{ place: PlaceId; from: number } | null>(null)
  const refs = useRef<Record<string, HTMLElement | null>>({})

  const want = isBuild ? tidy : setup.want
  const setPieces = (next: Pieces) => {
    pRef.current = next
    setP(next)
  }

  const reset = useCallback(() => {
    S.clear()
    pRef.current = setup.start
    setP(setup.start)
    setPhase('none')
    setWrong([])
    setHot(null)
    setLegendHot(false)
    made.current = null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, setup])

  useEffect(() => {
    reset()
  }, [reset])

  useEffect(() => {
    const m = made.current
    if (!m) return
    made.current = null
    for (let i = m.from; i < p[m.place]; i++) popIn(refs.current[`piece-${m.place}-${i}`])
  }, [p])

  const childTurn = isChildTurn(mode)
  const tidyTitle = placeSentence(n)
  const untidy = p.ones >= 10 || p.tens >= 10

  // ---- decisions ---------------------------------------------------------------------------------------------

  const pointFor = (cur: Pieces): DecisionPoint | null => {
    const t = nextTrade(cur, want)
    if (t === 'ones_to_ten') return tradeDecision(cur.ones, 'ones')
    if (t === 'tens_to_hundred') return tradeDecision(cur.tens, 'tens')
    if (t === 'ten_to_ones') return tradeDownDecision(want.ones, cur.ones, 'ones')
    if (t === 'hundred_to_tens') return tradeDownDecision(want.tens, cur.tens, 'tens')
    return null
  }

  /** The place that still needs pieces (building: biggest first). */
  const placeToFill = (cur: Pieces): PlaceId | null => PLACES.find((pl) => (pl !== 'hundreds' || grade >= 3 || want.hundreds > 0) && cur[pl] < want[pl]) ?? null

  const instruct = (cur: Pieces) => {
    if (isBuild) {
      if (cur.ones >= 10 || cur.tens >= 10) return 'That is a lot of one piece. Trade ten for the next piece.'
      const pl = placeToFill(cur)
      return pl ? `Add ${PIECE_WORD[pl].many}: ${want[pl] - cur[pl]} more for the ${PLACE_WORD[pl].many}.` : ''
    }
    const t = nextTrade(cur, want)
    return t ? `Press the button: ${TRADE_LABEL[t].toLowerCase()}.` : ''
  }

  const complete = (m: typeof mode) => {
    setPhase('done')
    setHot(null)
    S.setSay({ text: isDown ? 'The same number, in new pieces.' : `That is ${blocksText(tidy)}.`, tone: 'good' })
    onEvent?.({ type: 'step_done', step: 0, helped: false })
    S.finish(m)
  }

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

  const check = (cur: Pieces) => {
    const m = S.modeRef.current
    const done = isBuild ? samePieces(cur, tidy) : samePieces(cur, want)
    if (done) {
      if (m === 'try' && !isDown) ask(tradeDecision(cur.ones, 'ones'), () => complete(m))
      else complete(m)
      return
    }
    guide.clear()
    if (isBuild) {
      if (cur.ones >= 10 || cur.tens >= 10) {
        const point = cur.ones >= 10 ? tradeDecision(cur.ones, 'ones') : tradeDecision(cur.tens, 'tens')
        if (m === 'try') ask(point, () => S.setSay({ text: instruct(pRef.current) }))
        else S.setSay({ text: `${piecesValue(cur)}: ${instruct(cur)}` })
        return
      }
      if (piecesValue(cur) === n) {
        S.setSay({ text: 'The right number!', tone: 'good' })
        return
      }
      if (piecesValue(cur) > n) {
        S.setSay({ text: `That is ${piecesValue(cur)}. We want ${n}. Take one away.`, tone: 'bad' })
        guide.miss()
        return
      }
      S.setSay({ text: m === 'alone' ? '' : instruct(cur), tone: undefined })
      return
    }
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
      S.setSay({ text: as === 'try' ? 'Flats are hundreds. Rods are tens. Cubes are ones. Count each kind. Then pick the number.' : '' })
      return
    }
    setPhase('work')
    if (isBuild) {
      S.setSay({ text: as === 'try' ? instruct(setup.start) : '' })
      return
    }
    const first = pointFor(setup.start)
    if (as === 'try' && first) ask(first, () => S.setSay({ text: instruct(pRef.current) }))
  }

  const add = (pl: PlaceId, delta: 1 | -1) => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved) return
    const cur = pRef.current
    if (delta < 0 && cur[pl] === 0) return
    if (delta > 0 && cur[pl] >= 30) return
    const next = { ...cur, [pl]: cur[pl] + delta }
    if (delta > 0) made.current = { place: pl, from: cur[pl] }
    setPieces(next)
    // More pieces than the number has in this place (and not a pile to trade) is a miss.
    const over = delta > 0 && next[pl] > want[pl] && next[pl] < 10
    S.emitStep({ step: 'build', outcome: over ? 'wrong' : 'correct', errorKind: over ? 'numbers' : null })
    check(next)
  }

  const trade = (t: TradeId) => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved) return
    const cur = pRef.current
    const d = TRADES[t]
    const unit = t === 'ones_to_ten' ? 'ones' : t === 'tens_to_hundred' ? 'tens' : t === 'ten_to_ones' ? 'ones' : 'tens'
    if (!canTrade(cur, t)) {
      guide.miss()
      onEvent?.({ type: 'mistake', step: 0, tapped: cur[d.from], mistake: 'too_few' })
      S.emitStep({ step: 'build', outcome: 'wrong', errorKind: 'decision' })
      const point = d.takes === 10 ? tradeDecision(cur[d.from], unit) : tradeDownDecision(want[d.to], cur[d.to], unit)
      S.setSay({ text: `We only have ${placeCount(cur[d.from], d.from)}. We need ${d.takes}.`, tone: 'bad' })
      if (S.modeRef.current === 'alone') ask(point, () => S.setSay({ text: instruct(pRef.current) }), true)
      return
    }
    const needed = isBuild ? UP.includes(t) : tradeProgress(cur, want, t)
    if (!needed) {
      guide.miss()
      S.emitStep({ step: 'build', outcome: 'wrong', errorKind: 'decision' })
      S.setSay({ text: `That is not the trade we need now. ${instruct(cur)}`, tone: 'bad' })
      return
    }
    guide.clear()
    S.emitStep({ step: 'build', outcome: 'correct', errorKind: null })
    made.current = { place: d.to, from: cur[d.to] }
    const next = applyTrade(cur, t)
    setPieces(next)
    S.setSay({ text: d.say, tone: 'good' })
    check(next)
  }

  const onPickNumber = (v: number) => {
    if (v === n) {
      S.emitStep({ step: 'check', outcome: wrong.length >= 2 ? 'helped' : 'correct', errorKind: null })
      onEvent?.({ type: 'step_done', step: 0, helped: wrong.length >= 2 })
      setPhase('done')
      S.setSay({ text: 'Well done!', tone: 'good' })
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
      S.setSay({ text: 'Flats are hundreds, rods are tens and cubes are ones.' })
      S.finish(S.modeRef.current)
    } else S.setSay({ text: 'Not quite. Count the flats, the rods and the cubes.', tone: 'bad' })
  }

  // ---- Show me -----------------------------------------------------------------------------------------------

  const presentStep = (point: DecisionPoint): WalkStep => ({
    say: showSentence(point),
    run: (done) => {
      decision.present(point)
      later(() => {
        decision.close()
        done()
      }, Math.max(3000, showSentence(point).length * 55))
    },
  })

  const showSteps = (): WalkStep[] => {
    const steps: WalkStep[] = []
    if (isRead) {
      return [
        { say: 'A rod is like a bundle of ten sticks. A flat is like ten bundles.', run: (done) => { setPieces(want); setPhase('work'); setLegendHot(true); later(() => { setLegendHot(false); done() }, 2600) } },
        ...PLACES.filter((pl) => pl !== 'hundreds' || want.hundreds > 0).map((pl) => ({
          say: `${placeCount(want[pl], pl)}: ${want[pl]} ${want[pl] === 1 ? PIECE_WORD[pl].one : PIECE_WORD[pl].many}. That is ${want[pl] * (pl === 'hundreds' ? 100 : pl === 'tens' ? 10 : 1)}.`,
          run: (done: () => void) => later(done, 1800),
        })),
        { say: tidyTitle, tone: 'good' as const, run: (done) => { S.setSolved(true); later(done, 400) } },
      ]
    }
    steps.push({
      say: isBuild ? `We want ${n}. ${tidyTitle} A rod is like a bundle of ten sticks.` : `Here is ${blocksText(setup.start)}. We want ${blocksText(want)}.`,
      run: (done) => {
        setPieces(setup.start)
        setPhase('work')
        setLegendHot(true)
        later(() => {
          setLegendHot(false)
          done()
        }, 2400)
      },
    })
    if (isBuild) {
      let cur: Pieces = { hundreds: 0, tens: 0, ones: 0 }
      for (const pl of PLACES) {
        if (want[pl] === 0) continue
        const head = `${placeCount(want[pl], pl)}: add ${want[pl]} ${want[pl] === 1 ? PIECE_WORD[pl].one : PIECE_WORD[pl].many}:`
        steps.push({
          say: head,
          run: (done) => {
            for (let k = 1; k <= want[pl]; k++) {
              later(() => {
                made.current = { place: pl, from: k - 1 }
                cur = { ...cur, [pl]: k }
                setPieces(cur)
                walk.sayLive(`${head} ${Array.from({ length: k }, (_, i) => i + 1).join(', ')}`)
              }, 200 + (k - 1) * 450)
            }
            later(done, 200 + want[pl] * 450 + 400)
          },
        })
      }
      steps.push(presentStep(tradeDecision(want.ones, 'ones')))
    } else {
      let cur = setup.start
      for (const t of tradePlan(setup.start, want)) {
        const d = TRADES[t]
        const before = cur
        const point =
          t === 'ones_to_ten' ? tradeDecision(before.ones, 'ones') : t === 'tens_to_hundred' ? tradeDecision(before.tens, 'tens') : t === 'ten_to_ones' ? tradeDownDecision(want.ones, before.ones, 'ones') : tradeDownDecision(want.tens, before.tens, 'tens')
        steps.push(presentStep(point))
        steps.push({
          say: `${d.say} ${d.takes === 10 ? `Take ${d.takes} ${PLACE_WORD[d.from].many}.` : `Take 1 ${PLACE_WORD[d.from].one}.`}`,
          run: (done) => {
            setHot({ place: d.from, count: d.takes })
            later(() => {
              setHot(null)
              made.current = { place: d.to, from: before[d.to] }
              setPieces(applyTrade(before, t))
              later(done, 800)
            }, 1500)
          },
        })
        cur = applyTrade(cur, t)
      }
      if (!isDown) steps.push(presentStep(tradeDecision(cur.ones, 'ones')))
    }
    steps.push({ say: `${tidyTitle}`, tone: 'good', run: (done) => { S.setSolved(true); later(done, 400) } })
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

  // ---- guide --------------------------------------------------------------------------------------------------

  const active = phase === 'work' && childTurn && !S.solved && !decision.active
  const needTrade = active ? (isBuild ? (p.ones >= 10 ? 'ones_to_ten' : p.tens >= 10 ? 'tens_to_hundred' : null) : nextTrade(p, want)) : null
  const fillPlace = active && isBuild && !needTrade ? placeToFill(p) : null
  const targetRef = needTrade ? `trade-${needTrade}` : fillPlace ? `add-${fillPlace}` : null
  usePulse(() => (targetRef ? refs.current[targetRef] : null), guide.on && !!targetRef, `${targetRef}-${piecesValue(p)}`)
  const heading: PlaceId | null = guide.on ? (needTrade ? DEST[needTrade] : fillPlace) : null

  // ---- drawing -------------------------------------------------------------------------------------------------

  const showCounts = !isRead || mode !== 'alone' || guide.missed || S.solved || phase === 'done'
  const columns = PLACES.filter((pl) => pl !== 'hundreds' || grade >= 3 || p.hundreds > 0 || want.hundreds > 0)
  const art = (pl: PlaceId, i: number) => {
    const lit = hot && hot.place === pl && i < hot.count
    const cls = lit ? 'rounded ring-4 ring-brand-sun' : ''
    return (
      <span
        key={`${pl}-${i}`}
        ref={(el) => {
          refs.current[`piece-${pl}-${i}`] = el
        }}
        data-piece={pl}
        className={`inline-block ${cls}`}
      >
        {pl === 'hundreds' ? <FlatArt className="h-16 w-16" /> : pl === 'tens' ? <RodArt className="h-16 w-4" /> : <CubeArt className="h-5 w-5" />}
      </span>
    )
  }

  const upButtons = isBuild ? (untidy ? UP : []) : task === 'trade_up' ? UP : []
  const downButtons = isDown ? DOWN : []
  const tradeButtons = [...upButtons, ...downButtons].filter((t) => grade >= 3 || (t !== 'tens_to_hundred' && t !== 'hundred_to_tens') || p.hundreds > 0 || want.hundreds > 0)

  const title = isRead
    ? S.solved
      ? tidyTitle
      : 'What number is this?'
    : isBuild
      ? S.solved
        ? tidyTitle
        : `Make ${n} with blocks`
      : isDown
        ? `Show ${n} as ${blocksText(want)}`
        : `Trade up: show ${n} with the fewest pieces`
  const running = isBuild && toolLevel === 0 && phase === 'work' && piecesValue(p) > 0 ? placeSentence(piecesValue(p)) : ''

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={S.sayNow} />
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-2 sm:p-3">
        {phase === 'none' && mode !== 'show' ? (
          <p className="p-3 text-slate-600">Press Show me, Let me try or On my own to start.</p>
        ) : (
          <div className={`grid gap-2 ${columns.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {columns.map((pl) => (
              <div
                key={pl}
                className={`min-w-0 rounded-2xl border-2 p-2 transition-colors ${heading === pl ? 'border-dashed border-brand-sun bg-brand-sun-soft shadow-[0_0_14px_3px_rgba(245,165,36,0.45)]' : 'border-slate-200 bg-white/70'}`}
              >
                <p className="text-sm font-bold text-slate-700">{PLACE_WORD[pl].label}</p>
                <div className="flex min-h-20 flex-wrap items-end gap-1">{Array.from({ length: p[pl] }, (_, i) => art(pl, i))}</div>
                <p className="mt-1 min-h-5 font-brand-body text-sm font-bold text-brand-purple">{showCounts ? placeCount(p[pl], pl) : ''}</p>
                {isBuild && childTurn && phase === 'work' && !S.solved && (
                  <div className="mt-1 flex gap-1">
                    <button
                      type="button"
                      ref={(el) => {
                        refs.current[`add-${pl}`] = el
                      }}
                      onClick={() => add(pl, 1)}
                      aria-label={`Add one ${PIECE_WORD[pl].one}`}
                      className="min-h-11 flex-1 whitespace-nowrap rounded-full border-2 border-brand-purple bg-white px-1 font-brand text-sm font-bold text-brand-purple hover:bg-brand-purple-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
                    >
                      + {PIECE_WORD[pl].one}
                    </button>
                    <button
                      type="button"
                      onClick={() => add(pl, -1)}
                      aria-label={`Take one ${PIECE_WORD[pl].one} away`}
                      className="min-h-11 w-11 rounded-full border-2 border-slate-300 bg-white font-brand text-lg font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
                    >
                      −
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {running && <p className="font-brand-body text-base font-bold text-brand-ink">Now: {running}</p>}
        <div className={`flex flex-wrap items-center gap-3 rounded-xl px-2 py-1 text-sm font-bold text-slate-700 ${legendHot ? 'bg-brand-sun-soft ring-4 ring-brand-sun/60' : ''}`} aria-label="What the pieces are">
          <span className="flex items-center gap-1"><CubeArt className="h-4 w-4" /> cube = 1 one</span>
          <span className="flex items-center gap-1"><RodArt className="h-6 w-2" /> rod = 1 ten, like <BundleArt className="inline h-6 w-6" /> a bundle of 10 sticks</span>
          {(grade >= 3 || want.hundreds > 0) && <span className="flex items-center gap-1"><FlatArt className="h-6 w-6" /> flat = 1 hundred</span>}
        </div>
      </div>
      {childTurn && phase === 'work' && !S.solved && tradeButtons.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Trade">
          {tradeButtons.map((t) => (
            <button
              key={t}
              type="button"
              ref={(el) => {
                refs.current[`trade-${t}`] = el
              }}
              disabled={!!decision.active}
              onClick={() => trade(t)}
              className={toolButtonSide}
            >
              {TRADE_LABEL[t]}
            </button>
          ))}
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
