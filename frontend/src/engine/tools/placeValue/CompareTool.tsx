import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ALL_MODES, isChildTurn } from '../../core/modes'
import { usePulse } from '../../core/guide'
import { DecisionCard } from '../../core/DecisionCard'
import { showSentence, type DecisionPick, type DecisionPoint } from '../../core/decision'
import type { WalkStep } from '../../core/useWalkthrough'
import { ShowSteps } from '../ShowSteps'
import { COMPARE_RULE, SYMBOL_WORDS, compareNumbers, compareSentence, compareStepSentence, compareSteps, comparePlaces, firstPlace, type CompareSymbol } from '../../packs/maths/placeValue/logic'
import { PLACE_WORD, compareBand, digitAt, digitsOf, inBand, needsThousands, numberToWords, placesUsed, type PlaceId } from '../../packs/maths/placeValue/numbers'
import { compareBiggerDecision, comparePlaceDecision, compareSymbolDecision } from '../../packs/maths/placeValue/decisions'
import { comparePair, type PlaceValueNumbers, type PlaceValueTool } from '../../packs/maths/placeValue/items'
import { CubeArt, FlatArt, RodArt, ThousandArt } from './art'
import { ModeButtons, ToolTitle, type PlaceValueToolProps } from './Shell'
import { usePvSession } from './session'

/**
 * Comparing two numbers with blocks or with the chart. Biggest place first; if the digits are the same, go to
 * the next place; the first place that is different decides. Then the sign, with its words:
 * > is more than, < is less than, = is the same as.
 *
 * Show me (I do): the decision "Which place do we look at first?" is shown with its reason, each place is looked at in
 * turn, and the sign is chosen with the rule.
 * Let me try (we do): the decisions are asked as cards; the next place pulses when the digits were the same.
 * On my own (you do): the child taps the place to look at, then the bigger number, then the sign. Nothing is asked
 * until a miss; then the decision comes up with the rule.
 */

type Phase = 'none' | 'place' | 'look' | 'bigger' | 'symbol' | 'done'
const SIGNS: CompareSymbol[] = ['>', '<', '=']
/** The short word that sits on each sign button, so no button is a bare symbol. */
const SIGN_SHORT: Record<CompareSymbol, string> = { '>': 'more', '<': 'less', '=': 'the same' }

export const CompareTool = ({
  tool,
  view,
  numbers,
  grade = 2,
  seed = 1,
  toolLevel = 0,
  modes = ALL_MODES,
  allowNew = true,
  autoStart = false,
  onNumbersChange,
  onEvent,
}: PlaceValueToolProps & { tool: PlaceValueTool; view: 'blocks' | 'chart' }) => {
  const [variant, setVariant] = useState(seed)
  const [own, setOwn] = useState<PlaceValueNumbers>(() => comparePair(grade, seed))
  const band = compareBand(grade)
  const given = numbers ?? own
  const ok = inBand(given.a, band) && inBand(given.b, band)
  const pair = ok ? { a: given.a, b: given.b as number } : comparePair(grade, variant)
  const { a, b } = pair
  const setNumbers = (next: PlaceValueNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const key = `${tool}|compare|${a}|${b}`

  const S = usePvSession({ itemKey: key, seed: variant, representation: view === 'blocks' ? 'pictorial' : 'abstract', toolLevel, methodId: `${tool}_compare`, onEvent })
  const { mode, guide, decision, walk, later } = S

  /** 1000 is one thousand: a thousands place (the numbers here stop at 1000). */
  const k = needsThousands(a, b)
  const result = useMemo(() => compareNumbers(a, b, k), [a, b, k])
  const steps = useMemo(() => compareSteps(a, b, k), [a, b, k])
  const places = useMemo(() => comparePlaces(a, b, k), [a, b, k])
  const first = firstPlace(a, b, k)
  const placeD = useMemo(() => comparePlaceDecision(a, b, k), [a, b, k])
  const biggerD = useMemo(() => (a === b ? null : compareBiggerDecision(a, b, k)), [a, b, k])
  const symbolD = useMemo(() => compareSymbolDecision(a, b, k), [a, b, k])

  const [phase, setPhase] = useState<Phase>('none')
  const [cur, setCur] = useState(-1)
  const [wrongSigns, setWrongSigns] = useState<string[]>([])
  const [picked, setPicked] = useState<CompareSymbol | null>(null)
  const refs = useRef<Record<string, HTMLElement | null>>({})
  const childTurn = isChildTurn(mode)

  const reset = useCallback(() => {
    S.clear()
    setPhase('none')
    setCur(-1)
    setWrongSigns([])
    setPicked(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    reset()
  }, [reset])

  const ask = (point: DecisionPoint, after: (pick: DecisionPick) => void, miss?: string) => {
    S.setSay({ text: '' })
    decision.open(point, {
      onPick: (pick, _id, ms) => {
        S.emitDecision(point, pick.outcome, pick.state.wrong.length, ms)
        S.setSay({ text: pick.say, tone: pick.outcome === 'wrong' ? 'bad' : 'good' })
        if (pick.outcome !== 'correct') guide.miss()
      },
      onSettled: (pick) => {
        decision.close()
        after(pick)
      },
    })
    // A wrong tap brought the card up: it is counted as that wrong pick.
    if (miss) decision.pick(miss)
  }

  const complete = (m: typeof mode, helped = false) => {
    setPhase('done')
    setPicked(result.symbol)
    S.setSay({ text: `${compareSentence(a, b)} ${result.deciding ? `The ${PLACE_WORD[result.deciding].many} decide.` : 'Every place is the same.'}`, tone: 'good' })
    onEvent?.({ type: 'step_done', step: 0, helped })
    S.finish(m)
  }

  /** Move to the symbol step. Try: asked as a card. Alone: the three sign buttons. */
  const toSymbol = () => {
    setPhase('symbol')
    if (S.modeRef.current === 'try') ask(symbolD, () => complete('try'))
    else S.setSay({ text: '' })
  }

  /** Look at place index i: say what the digits are. */
  const lookAt = (i: number) => {
    setCur(i)
    const st = steps[i]
    if (!st) return
    const m = S.modeRef.current
    if (!st.same) {
      setPhase('bigger')
      if (m === 'try' && biggerD) {
        S.setSay({ text: compareStepSentence(st, a, b) })
        later(() => ask(biggerD, toSymbol), 1800)
      } else S.setSay({ text: m === 'alone' ? '' : compareStepSentence(st, a, b) })
      return
    }
    setPhase('look')
    if (i >= places.length - 1) {
      // Every place is the same: the numbers are the same.
      S.setSay({ text: m === 'alone' ? '' : `${compareStepSentence(st, a, b)} Every place is the same.` })
      later(toSymbol, m === 'alone' ? 0 : 1600)
      return
    }
    S.setSay({ text: m === 'alone' ? '' : compareStepSentence(st, a, b) })
  }

  const start = (as: 'try' | 'alone') => {
    reset()
    S.setModeNow(as)
    setPhase('place')
    if (as === 'try') {
      S.setSay({ text: `Compare ${a} and ${b}.` })
      ask(placeD, () => lookAt(0))
    } else S.setSay({ text: '' })
  }

  const onHeader = (pl: PlaceId) => {
    if (!childTurn || S.solved || decision.active) return
    const m = S.modeRef.current
    if (phase === 'place') {
      if (pl === first) {
        guide.clear()
        S.emitDecision(placeD, 'correct', 0, 0)
        S.setSay({ text: placeD.reasons[pl], tone: 'good' })
        lookAt(0)
      } else {
        guide.miss()
        ask(placeD, () => lookAt(0), pl)
      }
      return
    }
    if (phase === 'look') {
      const here = steps[cur]
      if (here && here.same && places[cur + 1] === pl) {
        guide.clear()
        lookAt(cur + 1)
      } else {
        guide.miss()
        const order = here?.same ? `Go in order. After the ${PLACE_WORD[places[cur]].many} comes the ${PLACE_WORD[places[cur + 1]].many}.` : 'The digits are different here. The bigger digit decides.'
        S.setSay({ text: m === 'alone' ? `${order} ${COMPARE_RULE}` : order, tone: 'bad' })
        S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'decision' })
      }
    }
  }

  const onBigger = (which: 'a' | 'b') => {
    if (!childTurn || S.solved || decision.active || !biggerD) return
    if (phase !== 'look' && phase !== 'bigger') return
    const here = steps[cur]
    if (!here || here.same) {
      guide.miss()
      S.setSay({ text: 'These digits are the same. Look at the next place.', tone: 'bad' })
      S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'decision' })
      return
    }
    if (which === biggerD.correct) {
      guide.clear()
      S.emitDecision(biggerD, 'correct', 0, 0)
      S.setSay({ text: biggerD.reasons[which], tone: 'good' })
      toSymbol()
    } else {
      guide.miss()
      ask(biggerD, toSymbol, which)
    }
  }

  const onSign = (s: CompareSymbol) => {
    if (!childTurn || S.solved || decision.active || phase !== 'symbol') return
    if (s === result.symbol) {
      guide.clear()
      S.emitDecision(symbolD, wrongSigns.length ? 'helped' : 'correct', wrongSigns.length, 0)
      complete(S.modeRef.current, wrongSigns.length >= 2)
      return
    }
    guide.miss()
    S.emitDecision(symbolD, 'wrong', 0, 0)
    const next = [...wrongSigns, s]
    setWrongSigns(next)
    // after a second wrong try the right sign glows softly; the child taps it (counted as helped)
    if (next.length >= 2) S.setSay({ text: `${symbolD.reasons[result.symbol]}`, tone: 'good' })
    else S.setSay({ text: `${symbolD.reasons[s]} ${symbolD.rule}`, tone: 'bad' })
  }

  // ---- Show me -----------------------------------------------------------------------------------------------

  const presentStep = (point: DecisionPoint): WalkStep => ({
    say: point.id === 'compare_symbol' ? `We can pick > more, < less or = the same. ${showSentence(point)}` : showSentence(point),
    run: (done) => {
      decision.present(point)
      later(() => {
        decision.close()
        done()
      }, Math.max(3000, showSentence(point).length * 55))
    },
  })

  const showSteps = (): WalkStep[] => {
    const list: WalkStep[] = [
      { say: `Compare ${a} and ${b}. ${COMPARE_RULE}`, run: (done) => { setPhase('place'); later(done, 2200) } },
      presentStep(placeD),
    ]
    steps.forEach((st, i) => {
      list.push({
        say: compareStepSentence(st, a, b),
        run: (done) => {
          setCur(i)
          setPhase('look')
          later(done, 2600)
        },
      })
    })
    if (biggerD) list.push(presentStep(biggerD))
    list.push(presentStep(symbolD))
    list.push({
      say: `${compareSentence(a, b)}`,
      tone: 'good',
      run: (done) => {
        setPicked(result.symbol)
        setPhase('done')
        S.setSolved(true)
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
    let next = comparePair(grade, variant + 1)
    for (let k = 2; k < 12 && next.a === a && next.b === b; k++) next = comparePair(grade, variant + k)
    setVariant((v) => v + 1)
    setNumbers(next)
  }

  // ---- guide -------------------------------------------------------------------------------------------------

  const here = cur >= 0 ? steps[cur] : undefined
  const nextPlace = phase === 'look' && here?.same ? places[cur + 1] : undefined
  const targetRef = childTurn && !S.solved && !decision.active ? (phase === 'place' ? `head-${first}` : nextPlace ? `head-${nextPlace}` : phase === 'bigger' || (phase === 'look' && here && !here.same) ? (result.relation === 'less' ? 'num-b' : 'num-a') : phase === 'symbol' ? `sign-${result.symbol}` : null) : null
  usePulse(() => (targetRef ? refs.current[targetRef] : null), guide.on && !!targetRef, `${targetRef}-${cur}-${phase}`)

  // ---- drawing -------------------------------------------------------------------------------------------------

  const lookedAt = cur >= 0 ? places[cur] : null
  const cell = (n: number, pl: PlaceId) => {
    const d = digitAt(digitsOf(n, k), pl)
    if (view === 'chart') return <span className="font-brand text-3xl font-bold text-brand-ink">{d}</span>
    return (
      <span className="flex min-h-14 flex-wrap items-end justify-center gap-0.5">
        {Array.from({ length: d }, (_, i) =>
          pl === 'thousands' ? <ThousandArt key={i} className="h-10 w-10" /> : pl === 'hundreds' ? <FlatArt key={i} className="h-9 w-9" /> : pl === 'tens' ? <RodArt key={i} className="h-10 w-2.5" /> : <CubeArt key={i} className="h-3.5 w-3.5" />
        )}
        {d === 0 && <span className="text-sm text-slate-400">none</span>}
      </span>
    )
  }
  const showSign = phase === 'done' || (mode === 'show' && picked)
  const sign = picked ?? result.symbol
  const ring = (pl: PlaceId) => (lookedAt === pl ? 'bg-brand-sun-soft ring-4 ring-brand-sun/60' : 'bg-white')
  const title = S.solved ? `${a} ${sign} ${b}` : `Compare ${a} and ${b}`

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={S.sayNow} />
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-2 sm:p-3">
        <div className="grid items-stretch gap-1.5" style={{ gridTemplateColumns: `4.5rem repeat(${places.length}, minmax(0, 1fr))` }}>
          <span />
          {places.map((pl) => (
            <button
              key={pl}
              type="button"
              ref={(el) => {
                refs.current[`head-${pl}`] = el
              }}
              aria-disabled={!childTurn || (phase !== 'place' && phase !== 'look')}
              onClick={() => onHeader(pl)}
              className={`min-h-11 rounded-xl border-2 border-brand-purple px-1 font-brand text-base font-bold text-brand-purple focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60 ${lookedAt === pl ? 'bg-brand-sun-soft ring-4 ring-brand-sun/60' : 'bg-white hover:bg-brand-purple-soft'}`}
            >
              {PLACE_WORD[pl].label}
              {view === 'chart' ? <span className="ml-1 hidden text-slate-400 sm:inline">({PLACE_WORD[pl].letter})</span> : null}
            </button>
          ))}
          {(['a', 'b'] as const).map((which) => {
            const n = which === 'a' ? a : b
            const used = placesUsed(n, k)
            return (
              <div key={which} className="contents">
                <button
                  type="button"
                  ref={(el) => {
                    refs.current[`num-${which}`] = el
                  }}
                  aria-disabled={!childTurn || (phase !== 'look' && phase !== 'bigger')}
                  onClick={() => onBigger(which)}
                  className="flex flex-col items-center justify-center rounded-xl border-2 border-slate-300 bg-white p-1 font-brand text-2xl font-bold text-brand-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
                >
                  {n}
                  <span className="text-[11px] font-bold leading-tight text-slate-500">{numberToWords(n, k)}</span>
                </button>
                {places.map((pl) => (
                  <div key={pl} className={`flex items-center justify-center rounded-xl border p-1 transition-colors ${ring(pl)} ${used.includes(pl) ? 'border-slate-200' : 'border-dashed border-slate-300'}`}>
                    {cell(n, pl)}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
        {phase !== 'none' && lookedAt && here && !here.same && (
          <p className="mt-2 font-brand-body text-sm font-bold text-brand-purple">{PLACE_WORD[lookedAt].label}: {here.a} and {here.b}. The first place that is different decides.</p>
        )}
      </div>
      {phase === 'symbol' && childTurn && !decision.active && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick the sign">
          {SIGNS.map((s) => (
            <button
              key={s}
              type="button"
              ref={(el) => {
                refs.current[`sign-${s}`] = el
              }}
              disabled={wrongSigns.includes(s)}
              onClick={() => onSign(s)}
              className={`min-h-12 min-w-11 rounded-full border-2 px-4 font-brand text-xl font-bold text-brand-purple focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60 disabled:border-slate-200 disabled:text-slate-300 ${
                wrongSigns.length >= 2 && s === result.symbol ? 'border-brand-sun bg-brand-sun-soft shadow-[0_0_18px_4px_rgba(245,165,36,0.55)] motion-safe:animate-pulse' : 'border-brand-purple bg-white hover:bg-brand-purple-soft'
              }`}
            >
              {s} <span className="text-base">{SIGN_SHORT[s]}</span>
            </button>
          ))}
        </div>
      )}
      {showSign && (
        <p className="font-brand text-2xl font-bold text-brand-purple" aria-live="polite">
          {a} {sign} {b} <span className="text-lg text-brand-ink">({a} {SYMBOL_WORDS[sign]} {b})</span>
        </p>
      )}
      {decision.active && <DecisionCard active={decision.active} onPick={decision.pick} showRule={mode !== 'alone' || guide.missed} />}
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}
      <ModeButtons modes={modes} mode={mode} onShow={onShowMe} onTry={() => start('try')} onAlone={() => start('alone')} onNew={onNew} allowNew={allowNew} />
    </div>
  )
}
