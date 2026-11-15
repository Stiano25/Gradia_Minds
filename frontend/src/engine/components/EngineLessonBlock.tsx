import { useRef, useState, type ComponentProps } from 'react'
import { FocusShell, ModePill, PlayShell, ProgressDots, Stage, SunButton, focusText } from '@/components/learner/FocusShell'
import { EngineTool } from './EngineTool'
import { VibeBubble } from '@/components/learner/player/VibeBubble'
import { api } from '@/lib/api'
import type { StepResult } from '../core/types'
import { MODE_LABELS } from '../core/modes'
import { SystemDrivenContext } from '../core/SystemDriven'
import { groupEngineItems, type EngineLessonItem, type EngineLessonPlan } from '../lessonPlan'
import { usesBallGame } from '../packs/maths/numberSense/sorting'
import { ladderLevelOf } from '../packs/maths/numberSense/items'

/** A wrong pick: the kind, the item, and the tapped value when the tool reports one. */
export type ItemMistake = { kind: string; itemId?: string; value?: number; mistake?: string }
export type ItemResult = { correct: boolean; hinted: boolean; ms?: number; mistakes?: ItemMistake[] }

type Step = { item: EngineLessonItem; kind: 'watch' | 'turn' | 'solo'; rescue?: boolean; /** Grade 1 colour sorting: one self-playing game (its own demo, guided turn, three alone, ending). */ ball?: boolean }

/** Is this item the Grade 1 colour-sorting ball game? (the same test the sorting tool uses) */
const isBallGame = (item: EngineLessonItem, grade?: number) => item.tool === 'sorting' && usesBallGame({ task: item.task, grade: item.grade ?? grade ?? 1, level: ladderLevelOf('sorting', (item.task ?? 'sort_rule') as never) })

/**
 * Plays a lesson's engine items in order: for each outcome, watch the worked
 * example (Show me), take turns with help (Let me try), then do the items saved with mode "alone" on their own
 * (On my own: no hints until a miss). Calls onDone when every step is done.
 */
export const EngineLessonBlock = ({
  plan,
  onDone,
  grade,
  lessonId,
  systemDriven = false,
  onItemResult,
  focus,
  support = false,
}: {
  plan: EngineLessonPlan
  onDone?: () => void
  grade?: number
  lessonId?: string
  /** The system chooses everything: hides the buttons that let the child switch mode (Show me, Let me try, On my own). */
  systemDriven?: boolean
  /** Called when the child finishes a turn (not a watched example): was it right, and was a hint used. */
  onItemResult?: (item: EngineLessonItem, result: ItemResult) => void
  /** Presentation only: render the full-width focus layout (top bar, stage, action bar). */
  focus?: { title?: string; young: boolean }
  /** From the path's teachingWay: true = give the hint bubble early, before a miss. */
  support?: boolean
}) => {
  const [steps, setSteps] = useState<Step[]>(() => {
    const out: Step[] = []
    for (const g of groupEngineItems(plan)) {
      // the ball game has the demo and the guided turn built in, so the show and try items collapse into one game
      const first = g.show ?? g.tries[0]
      if (first && isBallGame(first, grade)) {
        out.push({ item: first, kind: 'turn', ball: true })
        continue
      }
      if (g.show) out.push({ item: g.show, kind: 'watch' })
      g.tries.forEach((t) => out.push({ item: t, kind: t.mode === 'alone' ? 'solo' : 'turn' }))
    }
    return out
  })
  const rescued = useRef<Set<number>>(new Set())
  const [index, setIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const results = useRef<StepResult[]>([])
  const mistakes = useRef(0)
  const mistakeLog = useRef<ItemMistake[]>([])
  const sent = useRef<Set<string>>(new Set())

  const sendEvidence = (item: EngineLessonItem): boolean => {
    const rs = results.current
    const missed = mistakes.current
    results.current = []
    mistakes.current = 0
    const log = mistakeLog.current
    mistakeLog.current = []
    for (const r of rs) if (r.outcome === 'wrong' && r.errorKind) log.push({ kind: r.errorKind, itemId: item.id, ...(r.mistake ? { mistake: r.mistake } : {}) })
    const correct = rs.length > 0 ? rs.every((r) => r.outcome === 'correct') : missed === 0
    onItemResult?.(item, {
      correct,
      hinted: rs.some((r) => (r.hintsUsed || 0) > 0),
      ms: rs.reduce((n, r) => n + (r.ms || 0), 0),
      mistakes: log,
    })
    if (!lessonId || sent.current.has(item.id)) return correct
    sent.current.add(item.id)
    const last = rs[rs.length - 1]
    api.learner
      .submitEngineEvidence(lessonId, {
        itemId: item.id,
        correct,
        hintsUsed: rs.reduce((n, r) => n + (r.hintsUsed || 0), 0),
        errorKind: rs.find((r) => r.errorKind)?.errorKind ?? null,
        mistake: rs.find((r) => r.errorKind && r.mistake)?.mistake ?? null,
        toolLevel: last?.toolLevel ?? null,
        methodId: last?.methodId ?? null,
        ms: rs.length > 0 ? rs.reduce((n, r) => n + (r.ms || 0), 0) : null,
      })
      .catch((err) => console.warn('Could not save engine step result:', err))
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

  if (steps.length === 0) return null
  const step = steps[Math.min(index, steps.length - 1)]
  const isLast = index >= steps.length - 1
  const story = step.item.story || steps.find((s) => s.item.outcomeIndex === step.item.outcomeIndex && s.item.story)?.item.story

  const next = () => {
    setFinished(false)
    if (isLast) onDone?.()
    else setIndex((i) => i + 1)
  }

  const onToolEvent: ComponentProps<typeof EngineTool>['onEvent'] = (e) => {
    if (step.kind !== 'watch') {
      if (e.type === 'step_result') results.current.push(e.result)
      else if (e.type === 'mistake') {
        mistakes.current += 1
        mistakeLog.current.push({ kind: String(e.mistake).slice(0, 40), itemId: step.item.id, value: e.tapped })
      }
      else if (e.type === 'finished') {
        const correct = sendEvidence(step.item)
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
        <PlayShell>
          <EngineTool key={step.item.id} item={step.item} modes={['try']} autoStart grade={grade} onEvent={onToolEvent} />
        </PlayShell>
      </SystemDrivenContext.Provider>
    )
  }

  if (focus) {
    const text = focusText(focus.young)
    // extra support: a turn gets Vibe's hint (the worked intro line) up front instead of waiting for a miss
    const earlyHint = support && step.kind !== 'watch' ? step.item.narration?.intro : undefined
    const hasSide = !!(step.rescue || story || earlyHint || (step.kind === 'watch' && step.item.narration))
    const label = systemDriven ? (step.kind === 'watch' ? 'Watch' : 'Your turn') : step.kind === 'watch' ? MODE_LABELS.show : step.kind === 'solo' ? MODE_LABELS.alone : MODE_LABELS.try
    return (
      <SystemDrivenContext.Provider value={systemDriven}>
        <FocusShell
          title={focus.title}
          center={<ProgressDots index={index} total={steps.length} />}
          right={<ModePill label={label} tone={step.kind === 'watch' ? 'purple' : 'sun'} />}
          footer={
            <>
              <span />
              <SunButton young={focus.young} onClick={next} disabled={!finished}>
                {isLast ? 'Done' : step.kind === 'watch' ? 'Now you try' : 'Next one'}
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
                {earlyHint ? <VibeBubble text={earlyHint} tone="hint" /> : null}
                {story ? <p className={`font-lexend font-semibold text-[#1E1B2E] ${text} [@media(max-height:799px)]:lg:!text-[20px]`}>{story}</p> : null}
                {step.kind === 'watch' && step.item.narration ? (
                  <div className="space-y-2 rounded-[24px] border-[1.5px] border-[#EFECF6] bg-white p-3 md:p-4 md:[@media(min-height:800px)]:p-6" data-engine-narration>
                    {step.item.narration.intro ? <p className={`font-lexend font-semibold text-[#1E1B2E] ${text} [@media(max-height:799px)]:lg:!text-[20px]`}>{step.item.narration.intro}</p> : null}
                    {step.item.narration.lines.length > 0 ? (
                      <ul className="space-y-2">
                        {step.item.narration.lines.map((line, i) => (
                          <li key={i} className={`font-lexend font-semibold text-[#1E1B2E] ${text} [@media(max-height:799px)]:lg:!text-[20px]`}>
                            {line}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
            <div className="flex min-w-0 flex-1 flex-col max-md:order-1 max-md:min-h-[max(100%,300px)] max-md:shrink-0 md:min-h-0">
              <Stage key={step.item.id} watchOnly={step.kind === 'watch'}>
                <EngineTool
                  key={step.item.id}
                  item={step.item}
                  modes={step.kind === 'watch' ? ['show'] : step.kind === 'solo' ? ['alone'] : ['try']}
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
