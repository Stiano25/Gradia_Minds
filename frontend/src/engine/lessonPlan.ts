/**
 * Engine items saved on a lesson by the generation planning step
 * (backend/engine/planner.js). Stored in lesson.quiz.engine and sent to learners
 * as lesson.engine. They hold no answer key: the engine works answers out itself.
 */
export type EngineItemMode = 'show' | 'try' | 'alone'

export type EngineLessonItem = {
  id: string
  outcomeIndex: number
  outcome: string
  method: string
  tool: string
  thing: string
  mode: EngineItemMode
  /** a and b as the method defines them; count is only used by skip_count, c by add_three. */
  numbers: { a: number; b: number; count?: number; c?: number }
  story?: string
  /** Word problems (tool 'word_problem'): the story the engine builds from these. */
  storyType?: string
  ladderLevel?: number
  seed?: number
  grade?: number
  /** Place value tools (bundles, base_ten, place_value_chart): what to do (build, trade_up, trade_down, read, compare, expanded). */
  task?: string
  representation?: 'concrete' | 'pictorial' | 'abstract'
  /** Approved words for a show item (step path): numbers already filled in. */
  narration?: { intro: string; lines: string[] }
  /** Approved words for a word item (step path): the sentence still holds {a} and {b}. */
  storyContext?: { setting: string; names: string[]; thing: string; sentence: string }
  /** Step path: the teaching way chosen for this activity, with the template and its mode (the item's own `mode` stays show/try/alone). */
  /** Step path: the skill-map step this item belongs to (set with `way`). */
  stepId?: string
  /** Step path probe: a memory question from an earlier finished step (`fromStep`). Saved as evidence for that step, never counted in this round. */
  probe?: boolean
  fromStep?: string
  way?: 'A' | 'B' | 'C'
  template?: 'drag' | 'tap' | 'draw' | 'story'
  wayMode?: string
  /** Step path: which of the activity's 3 sections (4, 4 and 2 questions) the item is in. */
  section?: number
  /** Step path: the page this activity is set on ('blank' first, then baskets, drawer, shelf). Data only: no renderer reads it yet. */
  setting?: string
  /** Set by the lesson block when a section plays as one exercise game: its alone turns, the turn it starts at (2 = no demo), whether it opens with the Start screen, and how long Vibe celebrates at its end (ms). */
  game?: { turns: number; startTurn: number; intro: boolean; celebrateMs: number }
}

export type EngineLessonPlan = {
  version: number
  items: EngineLessonItem[]
  notEngine: { outcomeIndex: number; outcome: string }[]
  plannedAt?: string
  /** True when engine planning failed and the lesson uses the old way for every outcome. */
  failed?: boolean
  /** True when the engine covers every outcome (no old-way questions or AI diagrams). */
  engineOnly?: boolean
  /** Which outcomes (0-based) the engine teaches, and which use the old way (with a reason). */
  coverage?: {
    engineOutcomes: number[]
    oldWayOutcomes: { outcomeIndex: number; outcome: string; reason: string }[]
  }
  /** Per outcome (key = outcomeIndex): an easier worked example and turn, used when the child is stuck. */
  rescue?: Record<string, { show?: EngineLessonItem; try?: EngineLessonItem }>
  /** Per outcome: how the plan was adapted to this child. */
  adapt?: Record<string, 'support' | 'core' | 'stretch'>
}

/** Items grouped per outcome: the worked example first, then the child's turns. */
export const groupEngineItems = (plan?: EngineLessonPlan | null) => {
  const groups = new Map<number, { outcome: string; show?: EngineLessonItem; tries: EngineLessonItem[] }>()
  for (const item of plan?.items ?? []) {
    const g = groups.get(item.outcomeIndex) ?? { outcome: item.outcome, tries: [] }
    if (item.mode === 'show') g.show = item
    else g.tries.push(item)
    groups.set(item.outcomeIndex, g)
  }
  return [...groups.values()].filter((g) => g.show || g.tries.length)
}

export const hasEngineItems = (plan?: EngineLessonPlan | null) => (plan?.items?.length ?? 0) > 0
