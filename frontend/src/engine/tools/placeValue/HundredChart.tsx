import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ALL_MODES, isChildTurn } from '../../core/modes'
import { usePulse } from '../../core/guide'
import { DecisionCard } from '../../core/DecisionCard'
import { missSentence, showSentence, type DecisionPick, type DecisionPoint } from '../../core/decision'
import { patternChoices, patternHelp, predictedRight, type PatternStep } from '../../core/pattern'
import type { WalkStep } from '../../core/useWalkthrough'
import { ShowSteps } from '../ShowSteps'
import {
  MOVES,
  blankCount,
  chartBand,
  chartBlanks,
  chartMoveDecision,
  chartMoveStages,
  chartPageDecision,
  chartPageLabel,
  chartPageStart,
  chartPattern,
  chartRowDecision,
  chartRowStart,
  chartSumAnswer,
  chartSumStages,
  chartTensFirstDecision,
  missingChoices,
  missingHint,
  patternCells,
  patternKindFor,
  stagePath,
  wrapNote,
  type ChartOp,
  type ChartStage,
  type MoveDir,
} from '../../packs/maths/placeValue/chart'
import { TOOL_TASKS, placeValueNumbers, placeValueNumbersFit, taskForLevel, type PlaceValueNumbers, type PlaceValueTask } from '../../packs/maths/placeValue/items'
import { ModeButtons, ToolTitle, answerButtonClass, type PlaceValueToolProps } from './Shell'
import { popIn, usePvSession } from './session'
import { useIsNonReader } from '../../core/childText'

/**
 * Hundred chart (pictorial): a grid of numbers, 1 to 100 (Grade 3 uses a page of a hundred at a time: 101 to 200 ... 901 to
 * 1000). A move is a way: +10 down a row, -10 up, +1 right, -1 left; at the end of a row +1 wraps to the start of the next row.
 * Patterns: a column keeps its ones digit, a row keeps its tens. Words always go with the numbers.
 *
 * Tasks: find a number, move (+1, +10, -1, -10), missing numbers (fill by the pattern), and add or take away a 2-digit
 * number by moving the tens, then the ones (the same hops as on the number line).
 * Show me (I do): the way is said as a decision with its reason; the marker walks the path and the path stays lit.
 * Let me try (we do): the decision is asked ("Which way do we move for +10?"); the cell to tap pulses.
 * On my own (you do): tap where you land. Nothing is asked until a miss; then the question comes up with the rule.
 * Ladder: 0 find, 1 move, 2 missing numbers, 3 add and take away by moving.
 */

type Phase = 'none' | 'work' | 'pattern' | 'done'

const WORD_DIR: Record<string, MoveDir> = { down: 'down', up: 'up', right: 'right', left: 'left' }

/** Which way a tap went from a cell (down and up are whole rows, right and left are along the row). */
const dirOfTap = (from: number, to: number): MoveDir | null => {
  const d = to - from
  if (d === 0) return null
  if (Math.abs(d) >= 10 && d % 10 === 0) return d > 0 ? 'down' : 'up'
  if (Math.abs(d) < 10) return d > 0 ? 'right' : 'left'
  return null
}

/** "3 tens and 4 ones": five words at most. */
const tensOnes = (b: number) => {
  const t = Math.floor(b / 10)
  const o = b % 10
  return `${t} ${t === 1 ? 'ten' : 'tens'}${o ? ` and ${o} ${o === 1 ? 'one' : 'ones'}` : ''}`
}

/** The move as a short line: "Ten more", "One less 3 times". */
const moveSay = (s: ChartStage) => {
  const w = MOVES[s.move].meaning
  return `${w.charAt(0).toUpperCase()}${w.slice(1)}${s.count > 1 ? ` ${s.count} times` : ''}`
}

/** One short hint for a blank: "One more than 4". */
const hintLine = (h: { from: number; move: keyof typeof MOVES }) => {
  const w = MOVES[h.move].meaning
  return `${w.charAt(0).toUpperCase()}${w.slice(1)} than ${h.from}`
}

export const HundredChart = (props: PlaceValueToolProps) => {
  const { task: taskProp, toolLevel = 0 } = props
  const task: PlaceValueTask = taskProp && TOOL_TASKS.hundred_chart.includes(taskProp) ? taskProp : taskForLevel('hundred_chart', toolLevel)
  return <ChartGrid {...props} task={task} />
}

/** The hops the chart made, drawn like the number line (tens first, then ones), so the two tools are seen to be the same thing. */
const HopsStrip = ({ stages, from, to }: { stages: ChartStage[]; from: number; to: number }) => {
  const nonReader = useIsNonReader()
  const W = 320
  const pad = 26
  const weights = stages.map((s) => 1 + Math.min(s.count, 5) * 0.35)
  const total = weights.reduce((x, y) => x + y, 0)
  let at = pad
  const marks = [{ x: at, v: from }]
  const arcs = stages.map((s, i) => {
    const w = ((W - pad * 2) * weights[i]) / total
    const x1 = at
    at += w
    marks.push({ x: at, v: s.to })
    return { x1, x2: at, s }
  })
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-2">
      {nonReader ? null : <p className="font-lexend text-sm font-bold text-[var(--gradia-ink)]">Tens first, then ones.</p>}
      <svg viewBox={`0 0 ${W} 82`} className="block h-auto w-full" role="img" aria-label={`Hops from ${from} to ${to}`}>
        <line x1={pad - 10} x2={W - pad + 10} y1={48} y2={48} stroke="#1E293B" strokeWidth={2.5} strokeLinecap="round" />
        {arcs.map(({ x1, x2, s }, i) => (
          <g key={i}>
            <path d={`M${x1} 44 Q ${(x1 + x2) / 2} 0 ${x2} 44`} fill="none" stroke="#038A43" strokeWidth={3} strokeLinecap="round" />
            <text x={(x1 + x2) / 2} y={14} textAnchor="middle" fontSize={11} fontWeight={800} fill="#038A43">
              {nonReader ? '' : MOVES[s.move].label}
            </text>
          </g>
        ))}
        {marks.map((m, i) => (
          <g key={i}>
            <line x1={m.x} x2={m.x} y1={40} y2={56} stroke="#1E293B" strokeWidth={2.5} />
            <text x={m.x} y={74} textAnchor="middle" fontSize={13} fontWeight={800} fill="#0F172A">
              {m.v}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

const ChartGrid = ({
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
  const [own, setOwn] = useState<PlaceValueNumbers>(() => placeValueNumbers(task, grade, seed))
  const given = numbers ?? own
  const fits = placeValueNumbersFit(task, given, grade)
  const nums = fits ? given : placeValueNumbers(task, grade, variant)
  const a = nums.a
  const b = nums.b ?? 0
  const setNumbers = (next: PlaceValueNumbers) => (onNumbersChange ? onNumbersChange(next) : setOwn(next))
  const op: ChartOp | null = task === 'chart_add' ? 'add' : task === 'chart_subtract' ? 'subtract' : null
  const isFind = task === 'find'
  const isMissing = task === 'missing'
  const band = chartBand(grade)
  const stages = useMemo<ChartStage[]>(() => (op ? chartSumStages(op, a, b) : task === 'move' ? (chartMoveStages(a, grade, variant) ?? []) : []), [op, task, a, b, grade, variant])
  const blanks = useMemo(() => (isMissing ? chartBlanks(a, grade, variant) : []), [isMissing, a, grade, variant])
  const answer = op ? chartSumAnswer(op, a, b) : task === 'move' && stages.length ? stages[stages.length - 1].to : a
  const key = `hundred_chart|${task}|${a}|${b}|${variant}`
  const needPage = isFind && grade >= 3
  const startPage = needPage ? (chartPageStart(a) === 101 ? 201 : 101) : chartPageStart(a)

  const S = usePvSession({ itemKey: key, seed: variant, representation: 'pictorial', toolLevel, methodId: `hundred_chart_${task}`, onEvent })
  const { mode, guide, decision, walk, later } = S
  const childTurn = isChildTurn(mode)

  const [phase, setPhase] = useState<Phase>('none')
  const [page, setPage] = useState(startPage)
  const [marker, setMarker] = useState<number | null>(null)
  const [visited, setVisited] = useState<number[]>([])
  const [filled, setFilled] = useState<number[]>([])
  const [rowLit, setRowLit] = useState<number | null>(null)
  const [lit, setLit] = useState<number[]>([])
  const [flash, setFlash] = useState<number | null>(null)
  const [stageIdx, setStageIdx] = useState(0)
  const [blankOpen, setBlankOpen] = useState<number | null>(null)
  const [blankWrong, setBlankWrong] = useState<number[]>([])
  const [pat, setPat] = useState<{ step: PatternStep; wrong: number[] } | null>(null)
  const [pageAsked, setPageAsked] = useState(false)
  const st = useRef({ stage: 0, wrong: 0, rowAsked: false, tensAsked: false, moveAsked: false, busy: false })
  const refs = useRef<Record<string, HTMLElement | null>>({})

  const speak = (text: string, tone?: 'good' | 'bad') => {
    if (S.modeRef.current === 'show') walk.sayLive(text)
    else S.setSay({ text, tone })
  }

  const reset = useCallback(() => {
    S.clear()
    setPhase('none')
    setPage(startPage)
    setMarker(null)
    setVisited([])
    setFilled([])
    setRowLit(null)
    setLit([])
    setFlash(null)
    setStageIdx(0)
    setBlankOpen(null)
    setBlankWrong([])
    setPat(null)
    setPageAsked(false)
    st.current = { stage: 0, wrong: 0, rowAsked: false, tensAsked: false, moveAsked: false, busy: false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, startPage])

  useEffect(() => {
    reset()
  }, [reset])

  useEffect(() => {
    if (marker !== null) popIn(refs.current[`c${marker}`])
  }, [marker])

  const complete = (m: typeof mode, helped = false) => {
    setPhase('done')
    setPat(null)
    setBlankOpen(null)
    const say = isFind
      ? `That is ${a}. ${tensOnes(a)}.`
      : op
        ? `${a} ${op === 'add' ? '+' : '−'} ${b} = ${answer}.`
        : isMissing
          ? 'All the numbers are in.'
          : `We are at ${answer}.`
    S.setSolved(true)
    if (m === 'show') walk.sayLive(say)
    S.setSay({ text: say, tone: 'good' })
    onEvent?.({ type: 'step_done', step: 0, helped })
    S.finish(m)
  }

  /** Open a decision as a card; `wrongId` records a wrong pick the child already made (you do, after a miss). */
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

  // ---- walking a path (the marker steps, the cells stay lit) --------------------------------------------------------

  const walkPath = (stage: ChartStage, then: () => void) => {
    const path = stagePath(stage)
    st.current.busy = true
    setMarker(stage.from)
    setVisited((v) => (v.includes(stage.from) ? v : [...v, stage.from]))
    let k = 0
    const stepOnce = () => {
      if (k >= path.length) {
        st.current.busy = false
        then()
        return
      }
      const v = path[k]
      const prev = k === 0 ? stage.from : path[k - 1]
      setMarker(v)
      setVisited((vs) => (vs.includes(v) ? vs : [...vs, v]))
      const wrap = wrapNote(prev, stage.move)
      if (wrap) speak(wrap)
      k++
      later(stepOnce, (stage.count > 4 ? 300 : 450) + (wrap ? 1500 : 0))
    }
    later(stepOnce, 350)
  }

  // ---- move and add tasks ---------------------------------------------------------------------------------------------

  const stageDone = (i: number, helped: boolean) => {
    const stage = stages[i]
    const m = S.modeRef.current
    if (i < stages.length - 1) {
      speak(`Yes it is ${stage.to}.`, 'good')
      later(() => beginStage(i + 1), 1100)
      return
    }
    if (task === 'move') {
      speak(`Yes it is ${stage.to}.`, 'good')
      later(() => startPattern(helped), 1200)
      return
    }
    complete(m, helped)
  }

  const beginStage = (i: number) => {
    const stage = stages[i]
    const m = S.modeRef.current
    st.current.stage = i
    st.current.wrong = 0
    st.current.moveAsked = false
    setStageIdx(i)
    setMarker(stage.from)
    setVisited((v) => (v.includes(stage.from) ? v : [...v, stage.from]))
    guide.clear()
    const tap = `${moveSay(stage)}. Tap where you land.`
    const decide = () => {
      if (m === 'try') {
        st.current.moveAsked = true
        ask(chartMoveDecision(stage.move), () => S.setSay({ text: tap }))
      } else S.setSay({ text: '' })
    }
    const both = op !== null && stages.length > 1 && i === 0
    if (both && m === 'try') {
      st.current.tensAsked = true
      ask(chartTensFirstDecision(op as ChartOp, b), decide)
    } else decide()
  }

  const onStageTap = (v: number) => {
    const i = st.current.stage
    const stage = stages[i]
    if (st.current.busy) return
    const m = S.modeRef.current
    if (v === stage.to) {
      guide.clear()
      if (!st.current.moveAsked) S.emitDecision(chartMoveDecision(stage.move), st.current.wrong > 0 ? 'helped' : 'correct', 0, 0)
      setFlash(null)
      walkPath(stage, () => stageDone(i, st.current.wrong >= 2))
      return
    }
    st.current.wrong += 1
    guide.miss()
    setFlash(v)
    later(() => setFlash(null), 700)
    const dir = dirOfTap(stage.from, v)
    const point = chartMoveDecision(stage.move)
    // You do: ones first is a miss on the order, not on the way.
    const onesFirst = op !== null && i === 0 && stages.length > 1 && v === a + (op === 'add' ? 1 : -1) * stages[1].count
    if (onesFirst && m === 'alone' && !st.current.tensAsked) {
      st.current.tensAsked = true
      ask(chartTensFirstDecision(op as ChartOp, b), () => S.setSay({ text: `${moveSay(stage)}. Tap where you land.` }), 'ones')
      return
    }
    const reason = onesFirst
      ? chartTensFirstDecision(op as ChartOp, b).reasons.ones
      : dir
        ? missSentence(point, WORD_DIR[dir])
        : 'Have another go.'
    if (m === 'alone' && !st.current.moveAsked) {
      st.current.moveAsked = true
      ask(point, () => S.setSay({ text: `${moveSay(stage)}. Tap where you land.` }), dir ?? undefined)
      return
    }
    if (st.current.wrong >= 2) {
      speak('I move it for you.', 'bad')
      walkPath(stage, () => stageDone(i, true))
      return
    }
    speak(reason, 'bad')
  }

  // ---- pattern ---------------------------------------------------------------------------------------------------------

  const startPattern = (helped: boolean) => {
    const last = stages[stages.length - 1]
    const kind = patternKindFor(last.move)
    const step = chartPattern(last.to, kind, grade)
    setLit(patternCells(last.to, kind, grade))
    setPhase('pattern')
    setPat({ step, wrong: [] })
    S.setSay({ text: 'What comes next?' })
    if (helped) guide.miss()
  }

  const onPredict = (v: number) => {
    if (!pat) return
    const m = S.modeRef.current
    if (predictedRight(pat.step, v)) {
      S.emitStep({ step: 'check', outcome: pat.wrong.length >= 2 ? 'helped' : 'correct', errorKind: null })
      S.setSay({ text: `Yes it is ${v}.`, tone: 'good' })
      later(() => complete(m, pat.wrong.length >= 2), 1300)
      setPat(null)
      return
    }
    guide.miss()
    S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'calculation' })
    const wrong = [...pat.wrong, v]
    if (wrong.length >= 2) {
      S.setSay({ text: `${pat.step.next} comes next.`, tone: 'bad' })
      setPat(null)
      later(() => complete(m, true), 1800)
      return
    }
    setPat({ ...pat, wrong })
    S.setSay({ text: patternHelp(pat.step), tone: 'bad' })
  }

  // ---- find ------------------------------------------------------------------------------------------------------------

  const rowStart = chartRowStart(a)

  const askRow = (then?: () => void) => {
    st.current.rowAsked = true
    ask(chartRowDecision(a), () => {
      setRowLit(rowStart)
      S.setSay({ text: `Count along from ${rowStart}.` })
      then?.()
    })
  }

  const pickPage = (start: number) => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved || !needPage || page === chartPageStart(a)) return
    if (start === chartPageStart(a)) {
      S.emitDecision(chartPageDecision(a), 'correct', 0, 0)
      setPage(start)
      setPageAsked(true)
      S.setSay({ text: `It is on page ${chartPageLabel(start)}.`, tone: 'good' })
      return
    }
    guide.miss()
    setPage(start)
    ask(chartPageDecision(a), () => {
      setPage(chartPageStart(a))
      S.setSay({ text: `It is on page ${chartPageLabel(chartPageStart(a))}.` })
    }, `page_${start}`)
  }

  const onFindTap = (v: number) => {
    const m = S.modeRef.current
    if (needPage && page !== chartPageStart(a)) {
      S.setSay({ text: 'Find the page first.', tone: 'bad' })
      return
    }
    if (v === a) {
      guide.clear()
      S.emitStep({ step: 'check', outcome: st.current.wrong >= 2 ? 'helped' : 'correct', errorKind: null })
      setMarker(a)
      setFlash(null)
      complete(m, st.current.wrong >= 2)
      return
    }
    st.current.wrong += 1
    guide.miss()
    setFlash(v)
    later(() => setFlash(null), 700)
    S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'numbers' })
    const sameRow = chartRowStart(v) === rowStart
    if (!sameRow && m === 'alone' && !st.current.rowAsked) {
      askRow()
      return
    }
    if (st.current.wrong >= 2) {
      speak(`Here is ${a}.`, 'bad')
      setMarker(a)
      setRowLit(rowStart)
      later(() => complete(m, true), 1500)
      return
    }
    speak(
      sameRow
        ? `Count along from ${rowStart}.`
        : `Try row ${rowStart} to ${rowStart + 9}.`,
      'bad'
    )
  }

  // ---- missing numbers ---------------------------------------------------------------------------------------------------

  const openBlank = (v: number) => {
    setBlankOpen(v)
    setBlankWrong([])
    const m = S.modeRef.current
    S.setSay({ text: m === 'try' ? hintLine(missingHint(v, blanks, grade)) : '' })
  }

  const fillBlank = (v: number, helped: boolean) => {
    const next = [...filled, v]
    setFilled(next)
    setBlankOpen(null)
    setMarker(v)
    S.setSay({ text: `Yes it is ${v}.`, tone: 'good' })
    if (blanks.every((x) => next.includes(x))) later(() => complete(S.modeRef.current, helped), 1300)
  }

  const onChoose = (c: number) => {
    if (blankOpen === null) return
    const v = blankOpen
    if (c === v) {
      S.emitStep({ step: 'check', outcome: blankWrong.length >= 2 ? 'helped' : 'correct', errorKind: null })
      guide.clear()
      fillBlank(v, blankWrong.length >= 2)
      return
    }
    guide.miss()
    S.emitStep({ step: 'check', outcome: 'wrong', errorKind: 'calculation' })
    const wrong = [...blankWrong, c]
    setBlankWrong(wrong)
    const hint = missingHint(v, blanks, grade)
    if (wrong.length >= 2) {
      fillBlank(v, true)
      return
    }
    S.setSay({ text: hintLine(hint), tone: 'bad' })
  }

  // ---- tapping the grid ----------------------------------------------------------------------------------------------------

  const onCell = (v: number) => {
    if (!childTurn || phase !== 'work' || decision.active || S.solved || st.current.busy) return
    if (isFind) return onFindTap(v)
    if (isMissing) {
      if (blanks.includes(v) && !filled.includes(v)) openBlank(v)
      else if (blankOpen === null) S.setSay({ text: 'Tap a blank number.' })
      return
    }
    onStageTap(v)
  }

  // ---- start ---------------------------------------------------------------------------------------------------------------

  const start = (as: 'try' | 'alone') => {
    reset()
    S.setModeNow(as)
    setPhase('work')
    if (isFind) {
      S.setSay({ text: as === 'try' ? `Find ${a} on the chart.` : '' })
      if (as === 'try') {
        if (needPage) {
          ask(chartPageDecision(a), () => {
            setPage(chartPageStart(a))
            setPageAsked(true)
            askRow()
          })
        } else askRow()
      }
      return
    }
    if (isMissing) {
      S.setSay({ text: as === 'try' ? 'Tap a blank number.' : '' })
      return
    }
    setMarker(a)
    setVisited([a])
    if (op && as === 'try') S.setSay({ text: `${tensOnes(b)}.` })
    // the first stage is asked right away
    later(() => beginStage(0), op && as === 'try' ? 1400 : 0)
  }

  // ---- Show me ---------------------------------------------------------------------------------------------------------------

  const narrate = (point: DecisionPoint): WalkStep => ({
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
    const list: WalkStep[] = []
    if (isFind) {
      list.push({ say: `Find ${a}. ${tensOnes(a)}.`, run: (done) => { setPhase('work'); later(done, 2200) } })
      if (needPage) {
        list.push(narrate(chartPageDecision(a)))
        list.push({ say: `${a} is on the page ${chartPageLabel(chartPageStart(a))}.`, run: (done) => { setPage(chartPageStart(a)); later(done, 1500) } })
      }
      list.push(narrate(chartRowDecision(a)))
      list.push({
        say: `Count ${rowStart} to ${a}.`,
        run: (done) => {
          setRowLit(rowStart)
          let v = rowStart
          setMarker(v)
          const stepOnce = () => {
            if (v >= a) return later(done, 700)
            v += 1
            const at = v
            setMarker(at)
            setVisited((vs) => [...vs, at])
            later(stepOnce, 260)
          }
          later(stepOnce, 700)
        },
      })
      list.push({ say: `${a} is here.`, tone: 'good', run: (done) => { setFlash(null); S.setSolved(true); setPhase('done'); later(done, 600) } })
      return list
    }
    if (isMissing) {
      list.push({ say: 'Some numbers are missing.', run: (done) => { setPhase('work'); later(done, 2200) } })
      for (const v of blanks) {
        const hint = missingHint(v, blanks, grade)
        list.push({
          say: hintLine(hint),
          run: (done) => {
            setBlankOpen(v)
            later(() => {
              setFilled((f) => [...f, v])
              setBlankOpen(null)
              setMarker(v)
              later(done, 900)
            }, 2000)
          },
        })
      }
      list.push({ say: 'Every number follows the pattern.', tone: 'good', run: (done) => { S.setSolved(true); setPhase('done'); later(done, 600) } })
      return list
    }
    list.push({
      say: op ? `${a} ${op === 'add' ? '+' : '−'} ${b}. ${tensOnes(b)}.` : `Start at ${a}.`,
      run: (done) => {
        setPhase('work')
        setMarker(a)
        setVisited([a])
        later(done, 2400)
      },
    })
    if (op && stages.length > 1) list.push(narrate(chartTensFirstDecision(op, b)))
    stages.forEach((stage) => {
      list.push(narrate(chartMoveDecision(stage.move)))
      list.push({
        say: `${moveSay(stage)}.`,
        run: (done) => {
          setMarker(stage.from)
          walkPath(stage, () => later(done, 600))
        },
      })
    })
    if (task === 'move') {
      const last = stages[stages.length - 1]
      const kind = patternKindFor(last.move)
      const step = chartPattern(last.to, kind, grade)
      list.push({
        say: `${step.next} comes next.`,
        run: (done) => {
          setLit(patternCells(last.to, kind, grade))
          later(done, 3200)
        },
      })
    }
    list.push({
      say: op ? `${a} ${op === 'add' ? '+' : '−'} ${b} = ${answer}.` : `We are at ${answer}.`,
      tone: 'good',
      run: (done) => {
        S.setSolved(true)
        setPhase('done')
        later(done, 600)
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
    let next = placeValueNumbers(task, grade, variant + 1)
    for (let k = 2; k < 12 && next.a === a && (next.b ?? 0) === b; k++) next = placeValueNumbers(task, grade, variant + k)
    setVariant((v) => v + 1)
    setNumbers(next)
  }

  // ---- guide: in we do the cell to tap pulses; in you do only after a miss ---------------------------------------------------

  let target: number | null = null
  if (phase === 'work' && childTurn && !S.solved && !decision.active && !st.current.busy) {
    if (isFind) target = (!needPage || page === chartPageStart(a)) && (st.current.rowAsked || mode === 'alone') ? a : null
    else if (isMissing) target = blankOpen === null ? (blanks.find((x) => !filled.includes(x)) ?? null) : null
    else target = stages[stageIdx]?.to ?? null
  }
  usePulse(() => (target !== null ? refs.current[`c${target}`] : null), guide.on && target !== null, `${target}-${stageIdx}-${filled.length}-${rowLit}`)

  // ---- drawing ---------------------------------------------------------------------------------------------------------------

  const title = isFind
    ? S.solved
      ? `${a} is here`
      : `Find ${a}`
    : isMissing
      ? 'Fill in the missing numbers'
      : op
        ? `${a} ${op === 'add' ? '+' : '−'} ${b} = ${S.solved ? answer : '?'}`
        : `Start at ${a}`
  const showRule = toolLevel === 0 || mode === 'show' || mode === 'try' || guide.missed
  const cells = Array.from({ length: 100 }, (_, i) => page + i).filter((v) => v <= 1000)
  const hide = (v: number) => isMissing && blanks.includes(v) && !filled.includes(v) && !(phase === 'none' && mode !== 'show')
  const choices = blankOpen !== null ? missingChoices(blankOpen, grade) : []

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={S.sayNow} />
      {phase !== 'none' && showRule && !nonReader && stages[stageIdx] && <p className="font-lexend text-sm font-bold text-[var(--gradia-ink)]">{`${MOVES[stages[stageIdx].move].dir.charAt(0).toUpperCase()}${MOVES[stages[stageIdx].move].dir.slice(1)} is ${MOVES[stages[stageIdx].move].meaning}.`}</p>}
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-2 sm:p-3">
        {grade >= 3 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-encode text-base font-bold text-[var(--gradia-ink)]">Page {chartPageLabel(page)}</span>
            {needPage && childTurn && mode === 'alone' && phase === 'work' && !pageAsked && page !== chartPageStart(a) && (
              <div className="flex flex-wrap gap-1" role="group" aria-label="Pick a page">
                {Array.from({ length: 10 }, (_, i) => 1 + i * 100).map((p) => (
                  <button key={p} type="button" onClick={() => pickPage(p)} className="min-h-14 min-w-14 rounded-full border-2 border-[var(--gradia-green)] bg-white px-2 font-encode text-sm font-bold text-[var(--gradia-ink)] hover:bg-[var(--gradia-mint)]">
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="grid grid-cols-10 gap-0.5 sm:gap-1" role="grid" aria-label={`Number chart ${chartPageLabel(page)}`}>
          {cells.map((v) => {
            const isMarker = marker === v
            const on = visited.includes(v)
            const out = v < band.min || v > band.max
            const inRow = rowLit !== null && chartRowStart(v) === rowLit
            const inLit = lit.includes(v)
            const blank = hide(v)
            const open = blankOpen === v
            const cls = isMarker
              ? 'border-[var(--gradia-green)] bg-[var(--gradia-green)] text-[var(--gradia-ink)]'
              : flash === v
                ? 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 text-[var(--gradia-ink)]'
                : open
                  ? 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 text-[var(--gradia-ink)] ring-2 ring-[var(--gradia-yellow)]/70'
                  : on
                    ? 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 text-[var(--gradia-ink)]'
                    : inLit
                      ? 'border-[var(--gradia-green)] bg-[var(--gradia-mint)] text-[var(--gradia-ink)]'
                      : inRow
                        ? 'border-[var(--gradia-yellow)]/60 bg-[var(--gradia-yellow)]/20/60 text-[var(--gradia-ink)]'
                        : blank
                          ? 'border-dashed border-slate-400 bg-white text-slate-400'
                          : 'border-slate-200 bg-white text-[var(--gradia-ink)]'
            return (
              <button
                key={v}
                type="button"
                role="gridcell"
                ref={(el) => {
                  refs.current[`c${v}`] = el
                }}
                aria-label={blank ? 'Missing number' : String(v)}
                aria-disabled={!(childTurn && phase === 'work')}
                onClick={() => onCell(v)}
                className={`flex aspect-square min-w-0 items-center justify-center rounded border font-encode text-[10px] font-bold leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gradia-deep)]/80 sm:rounded-md sm:text-sm ${out ? 'opacity-35' : ''} ${cls}`}
              >
                {blank ? '?' : v}
              </button>
            )
          })}
        </div>
      </div>
      {decision.active && <DecisionCard active={decision.active} onPick={decision.pick} showRule={mode !== 'alone' || guide.missed} />}
      {pat && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="What comes next?">
          {patternChoices(pat.step).map((v) => (
            <button key={v} type="button" disabled={pat.wrong.includes(v)} onClick={() => onPredict(v)} className={answerButtonClass}>
              {v}
            </button>
          ))}
        </div>
      )}
      {blankOpen !== null && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Which number goes here?">
          {choices.map((c) => (
            <button key={c} type="button" disabled={blankWrong.includes(c)} onClick={() => onChoose(c)} className={answerButtonClass}>
              {c}
            </button>
          ))}
        </div>
      )}
      {op && (S.solved || phase === 'done') && <HopsStrip stages={stages} from={a} to={answer} />}
      {isMissing && phase === 'none' && mode !== 'show' && <p className="sr-only">{blankCount(grade)} numbers are blank.</p>}
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}
      <ModeButtons modes={modes} mode={mode} onShow={onShowMe} onTry={() => start('try')} onAlone={() => start('alone')} onNew={onNew} allowNew={allowNew} />
    </div>
  )
}
