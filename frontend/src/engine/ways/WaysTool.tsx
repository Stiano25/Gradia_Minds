import { useMemo, useRef, type ReactNode } from 'react'
import { decisionResult } from '../core/decision'
import type { EngineLessonItem } from '../lessonPlan'
import { tapPoint } from '../packs/maths/numberSense/shared'
import { DragTemplate, type DragMode, type DragRound } from '../templates/DragTemplate'
import { DrawTemplate, type DrawMode, type DrawRound } from '../templates/DrawTemplate'
import type { TurnPhase } from '../templates/ExerciseShell'
import { useRounds } from '../templates/shared'
import { StoryTemplate, type StoryRound } from '../templates/StoryTemplate'
import { TapTemplate, type TapMode, type TapRound } from '../templates/TapTemplate'
import type { ToolEvent } from '../tools/events'
import { SceneArt, type SceneName } from '../scenes/Scene'
import { makeRound, resolveMode, stripArt, type Made, type Template, type Way } from './buildRounds'
import { STEP_CONTENT } from './stepContent'

/** Does this engine item play on the exercise templates? (it carries a way, and its step has a spec) */
export const hasWaysSpec = (item: Partial<Pick<EngineLessonItem, 'stepId' | 'template' | 'way'>>) => !!(item.template && item.way && item.stepId && STEP_CONTENT[item.stepId])

const BACKDROP = { market: '#FFF1D6', yard: '#E6F5E3', school: '#E8EEFB', home: '#F6ECF7' }
const BUBBLES: Record<'drag' | 'tap' | 'draw', { demo: string; together: string; alone: string; done: string }> = {
  drag: { demo: 'Watch me.', together: 'Drag one with me.', alone: 'Now you.', done: 'Well done!' },
  tap: { demo: 'Watch me.', together: 'Tap with me.', alone: 'Now you.', done: 'Well done!' },
  draw: { demo: 'Watch me.', together: 'Draw with me.', alone: 'Now you.', done: 'Well done!' },
}
/** Which scene art sits behind each step setting (Scene.tsx is 400 x 240; the story board is 1000 x 600, so x2.5). */
const SCENE_ART: Record<'market' | 'yard' | 'school' | 'home', SceneName> = { market: 'kitchen', yard: 'clothesline', school: 'desk', home: 'kitchen' }
const plain = (s: string) => s.replace(/\*/g, '')

/**
 * A Grade 1 step on the exercise templates. The step's teaching way (item.way) picks the template and mode (item.template,
 * item.wayMode, from backend/engine/skillMap/waysGrade1.js); the step spec says what is on the board. Plays Start, Vibe's
 * demo, one turn together and three alone, and reports a step_result for every try, so mastery works as before. The way
 * travels on the item; LearnPath posts it with the round.
 */
export const WaysTool = ({ item, onEvent }: { item: Partial<EngineLessonItem>; onEvent?: (e: ToolEvent) => void }) => {
  const stepId = item.stepId as string
  const spec = STEP_CONTENT[stepId]
  const template = item.template as Template
  const wayMode = item.wayMode ?? ''
  const way = (item.way ?? 'A') as Way
  const seed = item.seed ?? 1
  const base = item.mode === 'alone' ? 1 : 0
  const mode = resolveMode(spec.form, template, wayMode)
  const owner = useRef(new WeakMap<object, Made>())
  const lvOf = (turn: number) => Math.min(2, base + (turn >= 3 ? 1 : 0) + (turn >= 4 ? 1 : 0))
  const get = useRounds((turn: number) => {
    const m = makeRound({ spec, template, wayMode, way, lv: lvOf(turn), turn, seed })
    m.items.forEach((o) => owner.current.set(o, m))
    return m
  })

  const itemKey = `ways|${stepId}|${way}|${seed}`
  const point = useMemo(() => tapPoint(`ways_${stepId}`, plain(spec.q[way === 'A' ? 0 : way === 'B' ? 1 : 2]), spec.fix), [stepId, spec, way])
  const report = (phase: TurnPhase, turn: number, ok: boolean, ms: number) => {
    if (phase === 'demo') return
    onEvent?.({
      type: 'step_result',
      result: decisionResult(point, { itemId: itemKey, seed, mode: phase === 'alone' ? 'alone' : 'try', representation: template === 'draw' ? 'pictorial' : 'concrete', outcome: ok ? 'correct' : 'wrong', hintsUsed: 0, ms, toolLevel: lvOf(turn), methodId: `ways_${stepId}` }),
    })
  }

  const kind = template === 'story' ? (wayMode === 'tap' ? 'tap' : 'drag') : template
  const shell = {
    title: spec.title,
    turns: item.game?.turns ?? 3,
    startTurn: item.game?.startTurn ?? 0,
    celebrateMs: item.game?.celebrateMs ?? 0,
    ...(item.game ? { intro: item.game.intro } : {}),
    bubbles: BUBBLES[kind],
    question: (ctx: { turn: number }) => get(ctx.turn).q,
    onEvent,
  }
  const doneSay = (r: unknown) => (r as Made).done
  const scene = ({ round }: { round: unknown }): ReactNode => {
    const strip = (round as Made).strip
    const s = strip ? stripArt(strip)(Math.min(480, strip.length * 150)) : null
    return (
      <g>
        {template === 'story' ? (
          <>
            <rect x={-2000} y={-2000} width={6000} height={6000} fill={BACKDROP[spec.scene]} />
            <g transform="scale(2.5)">
              <SceneArt name={SCENE_ART[spec.scene]} />
            </g>
            {/* a light wash so items and targets stay readable over the art */}
            <rect x={0} y={0} width={1000} height={600} fill="#FFFFFF" fillOpacity={0.4} />
          </>
        ) : null}
        {s ? <g transform="translate(500 90)">{s}</g> : null}
      </g>
    )
  }

  // drag: a target that takes only so many (cap), else the template's own rule
  const validate = (it: { id: string; group?: string }, t: { id: string; group?: string }, placed: Readonly<Record<string, string>>) => {
    const m = owner.current.get(it)
    const cap = m?.cap?.[t.id]
    if (cap !== undefined) return Object.values(placed).filter((x) => x === t.id).length < cap
    return mode === 'match' ? !Object.values(placed).includes(t.id) : mode === 'sort' ? it.group === t.group : true
  }
  const dragRound = (t: number): DragRound => {
    const m = get(t)
    return { ...m, targets: m.targets ?? [] } as unknown as DragRound
  }

  if (template === 'draw')
    return (
      <DrawTemplate
        {...shell}
        template="draw"
        mode={mode as DrawMode}
        rounds={(t) => get(t) as unknown as DrawRound}
        doneSay={doneSay}
        wrongSay={spec.fix}
        onDraw={(e) => report(e.phase, e.turn, e.ok, e.ms)}
      />
    )
  if (template === 'tap')
    return (
      <TapTemplate
        {...shell}
        template="tap"
        mode={mode as TapMode}
        rounds={(t) => get(t) as unknown as TapRound}
        scene={spec.form === 'seq' ? scene : undefined}
        doneSay={doneSay}
        wrongSay={spec.fix}
        onTap={(e) => report(e.phase, e.turn, e.ok, e.ms)}
      />
    )
  if (template === 'story')
    return (
      <StoryTemplate
        {...shell}
        template="story"
        mode={kind === 'tap' ? 'tap' : 'drag'}
        dragMode={mode as DragMode}
        tapMode={mode as TapMode}
        rounds={(t) => get(t) as unknown as StoryRound}
        scene={scene}
        validate={validate}
        doneSay={doneSay}
        wrongSay={spec.fix}
        onPlace={(e) => report(e.phase, e.turn, e.ok, e.ms)}
        onTap={(e) => report(e.phase, e.turn, e.ok, e.ms)}
      />
    )
  return (
    <DragTemplate
      {...shell}
      mode={mode as DragMode}
      rounds={dragRound}
      validate={validate}
      doneSay={doneSay}
      wrongSay={spec.fix}
      onPlace={(e) => report(e.phase, e.turn, e.ok, e.ms)}
    />
  )
}
