import { useRef, useState, type ComponentProps } from 'react'
import { FocusShell, ModePill, PlayShell, ProgressDots, Stage, SunButton, focusText } from '@/components/learner/FocusShell'
import { EngineTool } from './EngineTool'
import { VibeBubble } from '@/components/learner/player/VibeBubble'
import type { StepResult } from '../core/types'
import { MODE_LABELS } from '../core/modes'
import { pickLine } from '../core/shortLine'
import { SystemDrivenContext } from '../core/SystemDriven'
import { BrainBreak } from '../templates/BrainBreak'
import { groupEngineItems, type EngineLessonItem, type EngineLessonPlan } from '../lessonPlan'
import { usesBallGame } from '../packs/maths/numberSense/sorting'
import { ladderLevelOf } from '../packs/maths/numberSense/items'
import { hasWaysSpec } from '../ways/WaysTool'
import { ActivityBar, ActivityProgressContext } from '../core/ActivityProgress'
import { SectionCelebration } from './SectionCelebration'
import { needsDemoForKind, type FlowAnswer } from '../core/activityFlow'

/** A 10-question activity: 3 sections of 4, 4 and 2 questions; Vibe celebrates after question 4 and 8. */
const CELEBRATE_MARKS = [4, 8]
const SECTION_CELEBRATION_MS = 1800
const FINAL_CELEBRATION_MS = 2600

/** A wrong pick: the kind, the item, and the tapped value when the tool reports one. */
export type ItemMistake = { kind: string; itemId?: string; value?: number; mistake?: string }
export type ItemResult = { correct: boolean; hinted: boolean; ms?: number; mistakes?: ItemMistake[] }

type Step = { item: EngineLessonItem; kind: 'watch' | 'turn' | 'solo'; rescue?: boolean; /** Sectioned activity: the section, and how many counted questions came before this step. */ section?: number; before?: number; /** A section that plays as one exercise game: how many questions it holds. */ counted?: number; /** Grade 1 colour sorting: one self-playing game (its own demo, guided turn, three alone, ending). */ ball?: boolean }

/** Is this item the Grade 1 colour-sorting ball game? (the same test the sorting tool uses) */
const isBallGame = (item: EngineLessonItem, grade?: number) => item.tool === 'sorting' && usesBallGame({ task: item.task, grade: item.grade ?? grade ?? 1, level: ladderLevelOf('sorting', (item.task ?? 'sort_rule') as never) })

/** Is this item "Compare the sets" by matching? It plays as one game on the exercise shell (demo, together, three alone), like the ball game. */
const isShellGame = (item: EngineLessonItem) => hasWaysSpec(item) || (item.tool === 'compare_sets' && (item.task ?? 'compare_match') === 'compare_match')

/**
 * Plays a lesson's engine items in order: for each outcome, watch the worked
 * example (Show me), take turns with help (Let me try), then do the items saved with mode "alone" on their own
 * (On my own: no hints until a miss). Calls onDone when every step is done.
 */
export const EngineLessonBlock = ({
  plan,
  onDone,
  grade,
  systemDriven = false,
  onItemResult,
  focus,
  support = false,
  breakAtEnd = true,
}: {
  plan: EngineLessonPlan
  onDone?: () => void
  grade?: number
  /** The system chooses everything: hides the buttons that let the child switch mode (Show me, Let me try, On my own). */
  systemDriven?: boolean
  /** Called when the child finishes a turn (not a watched example): was it right, and was a hint used. */
  onItemResult?: (item: EngineLessonItem, result: ItemResult) => void
  /** Presentation only: render the full-width focus layout (top bar, stage, action bar). */
  focus?: { title?: string; young: boolean }
  /** From the path's teachingWay: true = give the hint bubble early, before a miss. */
  support?: boolean
  /** Show a short brain break after the last activity, before onDone. The step path turns it off and counts its own sittings. */
  breakAtEnd?: boolean
}) => {
  const sectioned = plan.items.some((i) => i.section)
  const totalQuestions = plan.items.filter((i) => i.mode !== 'show').length
  const [steps, setSteps] = useState<Step[]>(() => {
    const out: Step[] = []
    if (sectioned) {
      // One activity of 10 questions in sections: a section whose items play on the exercise templates is one game
      // (demo, together, alone; the last section of 2 starts alone), the others play item by item.
      let before = 0
      const bySection = new Map<number, EngineLessonItem[]>()
      for (const it of plan.items) bySection.set(it.section ?? 1, [...(bySection.get(it.section ?? 1) ?? []), it])
      for (const [section, list] of [...bySection.entries()].sort((a, b) => a[0] - b[0])) {
        const counted = list.filter((i) => i.mode !== 'show').length
        const first = list[0]
        if (first && (isBallGame(first, grade) || isShellGame(first))) {
          const lead = list.some((i) => i.mode === 'show')
          const game = { turns: Math.max(1, lead ? counted - 1 : counted), startTurn: lead ? 0 : 2, intro: section === 1, celebrateMs: before + counted >= totalQuestions ? FINAL_CELEBRATION_MS : SECTION_CELEBRATION_MS }
          out.push({ item: { ...first, game }, kind: 'turn', ball: true, section, before, counted })
        } else {
          let done = before
          for (const it of list) {
            out.push({ item: it, kind: it.mode === 'show' ? 'watch' : it.mode === 'alone' ? 'solo' : 'turn', section, before: done })
            if (it.mode !== 'show') done += 1
          }
        }
        before += counted
      }
      return out
    }
    for (const g of groupEngineItems(plan)) {
      // the ball game has the demo and the guided turn built in, so the show and try items collapse into one game
      const first = g.show ?? g.tries[0]
      if (first && (isBallGame(first, grade) || isShellGame(first))) {
        out.push({ item: first, kind: 'turn', ball: true })
        continue
      }
      if (g.show) out.push({ item: g.show, kind: 'watch' })
      g.tries.forEach((t) => out.push({ item: t, kind: t.mode === 'alone' ? 'solo' : 'turn' }))
    }
    return out
  })
  const rescued = useRef<Set<number>>(new Set())
  // what has been played in this activity, for the per-kind demo rule (B4)
  const answerLog = useRef<FlowAnswer[]>([])
  const [index, setIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const [breaking, setBreaking] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const results = useRef<StepResult[]>([])
  const mistakes = useRef(0)
  const mistakeLog = useRef<ItemMistake[]>([])
  const lastCorrect = useRef(true)

  const sendEvidence = (item: EngineLessonItem, game = false): boolean => {
    const rs = results.current
    const missed = mistakes.current
    results.current = []
    mistakes.current = 0
    const log = mistakeLog.current
    mistakeLog.current = []
    for (const r of rs) if (r.outcome === 'wrong' && r.errorKind) log.push({ kind: r.errorKind, itemId: item.id, ...(r.mistake ? { mistake: r.mistake } : {}) })
    if (game && rs.length > 1) {
      // an exercise game holds several questions: each one is saved on its own
      rs.forEach((r, k) => {
        onItemResult?.({ ...item, mode: r.mode === 'alone' ? 'alone' : 'try' }, { correct: r.outcome === 'correct', hinted: (r.hintsUsed || 0) > 0, ms: r.ms || 0, mistakes: k === rs.length - 1 ? log : [] })
      })
      return rs.every((r) => r.outcome === 'correct')
    }
    const correct = rs.length > 0 ? rs.every((r) => r.outcome === 'correct') : missed === 0
    onItemResult?.(item, {
      correct,
      hinted: rs.some((r) => (r.hintsUsed || 0) > 0),
      ms: rs.reduce((n, r) => n + (r.ms || 0), 0),
      mistakes: log,
    })
    return correct
  }

  /** After a missed turn, slot in an easier worked example and turn (once per outcome). */
  const insertRescue = (item: EngineLessonItem) => {
    const r = plan.rescue?.[String(item.outcomeIndex)]
    if (!r || (!r.show && !r.try) || rescued.current.has(item.outcomeIndex)) return
    rescued.current.add(item.outcomeIndex)
    const extra: Step[] = []
    if (r.show) extra.push({ item: r.show, kind: 'watch', rescue: true })
    if (r.try) extra.push({ item: r.try, kind: 'turn' })
    setSteps((list) => {
      const at = list.findIndex((s) => s.item.id === item.id)
      if (at < 0) return list
      return [...list.slice(0, at + 1), ...extra, ...list.slice(at + 1)]
    })
  }

  /**
   * B4: after a turn, if the child got 2 "you do" answers of this kind wrong in a row, the kind's next question restarts with a demo
   * and "we do". The demo is the kind's earlier demo (or the question itself played as a demo); the next question becomes "we do".
   * Other kinds are not touched. Games (ball / exercise shell) run their own demo, so they are left alone.
   */
  const insertKindDemo = (done: Step) => {
    const kind = done.item.way
    answerLog.current.push({ kind, mode: done.kind === 'solo' ? 'alone' : 'try', correct: lastCorrect.current })
    if (done.ball || done.kind !== 'solo' || !needsDemoForKind(answerLog.current, kind)) return
    setSteps((list) => {
      const at = list.findIndex((s) => s.item.id === done.item.id)
      const to = list.findIndex((s, i) => i > at && s.kind !== 'watch' && !s.ball && s.item.way === kind)
      if (at < 0 || to < 0) return list
      const target = list[to]
      const earlier = list.find((s) => s.kind === 'watch' && s.item.way === kind)
      const demo: Step = { item: { ...(earlier?.item ?? target.item), id: `${target.item.id}-demo`, mode: 'show' }, kind: 'watch', rescue: true, section: target.section, before: target.before }
      const we: Step = { ...target, item: { ...target.item, mode: 'try' }, kind: 'turn' }
      answerLog.current.push({ kind, mode: 'show' })
      return [...list.slice(0, to), demo, we, ...list.slice(to + 1)]
    })
  }

  if (steps.length === 0) return null
  if (breaking) {
    return (
      <div className="fixed inset-0 z-50">
        <BrainBreak onDone={() => onDone?.()} />
      </div>
    )
  }
  if (celebrating) return <SectionCelebration />
  const step = steps[Math.min(index, steps.length - 1)]
  const isLast = index >= steps.length - 1
  const story = step.item.story || steps.find((s) => s.item.outcomeIndex === step.item.outcomeIndex && s.item.story)?.item.story

  const next = () => {
    setFinished(false)
    if (isLast) {
      if (breakAtEnd) setBreaking(true)
      else onDone?.()
    } else if (sectioned && !step.ball && step.section !== undefined && steps[index + 1].section !== step.section) {
      // a section just ended: Vibe celebrates in the centre for a moment, then the next section starts
      setCelebrating(true)
      window.setTimeout(() => {
        setCelebrating(false)
        setIndex((i) => i + 1)
      }, SECTION_CELEBRATION_MS)
    } else setIndex((i) => i + 1)
  }

  const onToolEvent: ComponentProps<typeof EngineTool>['onEvent'] = (e) => {
    if (step.kind !== 'watch') {
      if (e.type === 'step_result') results.current.push(e.result)
      else if (e.type === 'mistake') {
        mistakes.current += 1
        mistakeLog.current.push({ kind: String(e.mistake).slice(0, 40), itemId: step.item.id, value: e.tapped })
      }
      else if (e.type === 'finished') {
        const correct = sendEvidence(step.item, !!step.ball)
        lastCorrect.current = correct
        insertKindDemo(step)
        if (!correct && !step.ball && (step.kind === 'turn' || step.kind === 'solo')) insertRescue(step.item)
      }
    }
    if (e.type === 'finished') setFinished(true)
    // the ball game ends with its own wipe: no Next button, the page moves on by itself
    if (e.type === 'finished' && step.ball) next()
  }

  if (focus && step.ball) {
    return (
      <SystemDrivenContext.Provider value={systemDriven}>
        <ActivityProgressContext.Provider value={sectioned ? { before: step.before ?? 0, total: totalQuestions, marks: CELEBRATE_MARKS, final: (step.before ?? 0) + (step.counted ?? 0) >= totalQuestions } : null}>
          <PlayShell>
            <EngineTool key={step.item.id} item={step.item} modes={['try']} autoStart grade={grade} onEvent={onToolEvent} />
          </PlayShell>
        </ActivityProgressContext.Provider>
      </SystemDrivenContext.Provider>
    )
  }

  if (focus) {
    const text = focusText(focus.young)
    // extra support: a turn gets Vibe's hint (the worked intro line) up front instead of waiting for a miss
    // a 'watch' step is a "do it together" turn here: the tool runs in try mode (target pointed out), Vibe says one short line
    const together = step.kind === 'watch'
    const nar = step.item.narration
    const bubbleText = together
      ? pickLine([nar?.intro, ...(nar?.lines ?? [])], grade, story)
      : support
        ? pickLine([nar?.intro], grade, story)
        : ''
    const hasSide = !!(step.rescue || story || bubbleText)
    const label = together ? '' : systemDriven ? 'Your turn' : step.kind === 'solo' ? MODE_LABELS.alone : MODE_LABELS.try
    return (
      <SystemDrivenContext.Provider value={systemDriven}>
        <FocusShell
          title={focus.title}
          center={sectioned ? <ActivityBar answered={step.before ?? 0} total={totalQuestions} marks={CELEBRATE_MARKS} /> : <ProgressDots index={index} total={steps.length} />}
          right={label ? <ModePill label={label} tone="sun" /> : <span />}
          footer={
            <>
              <span />
              <SunButton young={focus.young} onClick={next} disabled={!finished}>
                {isLast ? 'Done' : 'Next'}
              </SunButton>
            </>
          }
        >
          <div className="flex w-full flex-1 flex-col gap-3 max-md:contents md:min-h-0 lg:flex-row lg:gap-6 [@media(min-height:800px)]:gap-5" data-engine-step={step.kind}>
            {hasSide ? (
              <div className="flex flex-col gap-[10px] max-md:order-2 max-md:mt-[10px] md:gap-3 lg:min-h-0 lg:w-[clamp(280px,28%,420px)] lg:shrink-0 lg:overflow-y-auto [@media(min-height:800px)]:gap-5">
                {step.rescue ? (
                  <p className={`font-lexend font-semibold text-[#5B3FA8] ${text} [@media(max-height:799px)]:lg:!text-[20px]`} data-engine-rescue>
                    Let's look at an easier one together.
                  </p>
                ) : null}
                {bubbleText ? <VibeBubble text={bubbleText} tone="hint" /> : null}
                {story ? <p className={`font-lexend font-semibold text-[#1E1B2E] ${text} [@media(max-height:799px)]:lg:!text-[20px]`}>{story}</p> : null}
              </div>
            ) : null}
            <div className="flex min-w-0 flex-1 flex-col max-md:order-1 max-md:min-h-[max(100%,300px)] max-md:shrink-0 md:min-h-0">
              <Stage key={step.item.id}>
                <EngineTool
                  key={step.item.id}
                  item={step.item}
                  modes={step.kind === 'solo' ? ['alone'] : ['try']}
                  autoStart
                  grade={grade}
                  onEvent={onToolEvent}
                />
              </Stage>
            </div>
          </div>
        </FocusShell>
      </SystemDrivenContext.Provider>
    )
  }

  return (
    <SystemDrivenContext.Provider value={systemDriven}>
    <div className="space-y-4" data-engine-step={step.kind}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-bold text-violet-800">
          {systemDriven ? (step.kind === 'watch' ? 'Watch' : 'Your turn') : step.kind === 'watch' ? MODE_LABELS.show : step.kind === 'solo' ? MODE_LABELS.alone : MODE_LABELS.try} · {index + 1} of {steps.length}
        </span>
      </div>
      {step.rescue ? (
        <p className="text-base font-semibold text-violet-700" data-engine-rescue>
          Let's look at an easier one together.
        </p>
      ) : null}
      {story ? <p className="text-lg font-semibold text-slate-800">{story}</p> : null}
      {step.kind === 'watch' && step.item.narration ? (
        <div className="space-y-2 rounded-2xl bg-violet-50 p-4" data-engine-narration>
          {step.item.narration.intro ? <p className="font-brand text-xl font-bold text-ev-ink sm:text-2xl">{step.item.narration.intro}</p> : null}
          {step.item.narration.lines.length > 0 ? (
            <ul className="space-y-1">
              {step.item.narration.lines.map((line, i) => (
                <li key={i} className="text-lg font-semibold text-violet-800 sm:text-xl">
                  {line}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <EngineTool
        key={step.item.id}
        item={step.item}
        modes={step.kind === 'watch' ? ['show'] : step.kind === 'solo' ? ['alone'] : ['try']}
        autoStart
        grade={grade}
        onEvent={onToolEvent}
      />
      {finished ? (
        <button
          type="button"
          onClick={next}
          className="min-h-12 rounded-full bg-emerald-600 px-6 text-lg font-bold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          {isLast ? 'Done' : step.kind === 'watch' ? 'Now you try' : 'Next one'}
        </button>
      ) : null}
    </div>
    </SystemDrivenContext.Provider>
  )
}
