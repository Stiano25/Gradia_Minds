/**
 * Decision points: the engine never assumes a child knows WHY or WHEN to do something, so it teaches the
 * decision. Pure logic (no drawing), shared by every tool and subject; core/DecisionCard.tsx draws it.
 * Mirrors backend/engine/core/decision.js (generated: npm run gen:engine).
 *
 *   show  (I do):  the reason and the rule are the step sentence; the right option is highlighted for a moment.
 *   try   (we do): the child picks. A wrong pick says why it is wrong and the rule, then asks again.
 *                  After MAX_DECISION_MISSES wrong picks the tool picks, with the reason.
 *   alone (you do): nothing is asked. The child must just do the right action. Only after a miss does the
 *                  question appear, with the rule, and it then plays like try.
 */
import type { OfferedMode } from './modes'
import type { StepResult } from './types'

export type DecisionOption = { id: string; label: string; /** A picture id the tool can draw (optional). */ picture?: string }

export type DecisionPoint = {
  id: string
  /** The question, in words a child understands. */
  prompt: string
  options: DecisionOption[]
  /** The id of the right option. */
  correct: string
  /** Why each option is right or wrong, one short sentence each. */
  reasons: Record<string, string>
  /** One short sentence, said every time. */
  rule: string
}

/** After this many wrong picks the tool makes the pick, with the reason. */
export const MAX_DECISION_MISSES = 2

export type DecisionState = {
  /** Wrong options picked so far (greyed out). */
  wrong: string[]
  /** The question is on screen. */
  asked: boolean
  /** Settled: the child got it, or the tool picked. */
  resolved: boolean
  /** The tool had to pick. */
  helped: boolean
}

export const newDecisionState = (): DecisionState => ({ wrong: [], asked: false, resolved: false, helped: false })

/** Is the decision asked as a question right now? Always in try; in alone only after a miss; never in show. */
export const decisionAsked = (mode: OfferedMode, missed: boolean) => mode === 'try' || (mode === 'alone' && missed)

/** Is the rule written out beside the decision? In show and try always; in alone only after a miss. */
export const ruleShown = (mode: OfferedMode, missed: boolean) => mode !== 'alone' || missed

const sentenceKey = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

/** Join parts into one caption, dropping any sentence that already appeared (case and punctuation ignored). */
export const joinSentences = (...parts: (string | undefined | null)[]): string => {
  const seen = new Set<string>()
  const out: string[] = []
  for (const part of parts) {
    for (const sentence of (part ?? '').split(/(?<=[.!?])\s+/)) {
      const t = sentence.trim()
      const key = sentenceKey(t)
      if (!key || seen.has(key)) continue
      seen.add(key)
      out.push(t)
    }
  }
  return out.join(' ')
}

/** Show me: the sentence for the step, the reason for the right option and then the rule. */
export const showSentence = (d: DecisionPoint) => joinSentences(d.reasons[d.correct], d.rule)

/** Look up a reason (never undefined). */
export const reasonFor = (d: DecisionPoint, optionId: string) => d.reasons[optionId] ?? d.reasons[d.correct]

export type DecisionPick = {
  state: DecisionState
  outcome: 'correct' | 'wrong' | 'helped'
  /** What to say now. */
  say: string
  /** Which option to highlight (the right one, once settled). */
  highlight: string | null
}

/**
 * The child picked (or acted as) option `pickedId`.
 * Right: settled. Wrong: its reason and the rule, and ask again. The second wrong pick: the tool picks the
 * right one, with the reason.
 */
export const pickDecision = (d: DecisionPoint, state: DecisionState, pickedId: string): DecisionPick => {
  if (state.resolved) return { state, outcome: 'correct', say: reasonFor(d, d.correct), highlight: d.correct }
  if (pickedId === d.correct) {
    return {
      state: { ...state, asked: true, resolved: true },
      outcome: state.wrong.length > 0 ? 'helped' : 'correct',
      say: reasonFor(d, d.correct),
      highlight: d.correct,
    }
  }
  const wrong = state.wrong.includes(pickedId) ? state.wrong : [...state.wrong, pickedId]
  if (wrong.length >= MAX_DECISION_MISSES) {
    return {
      state: { wrong, asked: true, resolved: true, helped: true },
      outcome: 'helped',
      say: joinSentences(reasonFor(d, pickedId), reasonFor(d, d.correct), d.rule),
      highlight: d.correct,
    }
  }
  return { state: { ...state, wrong, asked: true }, outcome: 'wrong', say: joinSentences(reasonFor(d, pickedId), d.rule), highlight: null }
}

/** The wording of a miss (the child did the wrong action, or picked wrong): its reason and the rule. */
export const missSentence = (d: DecisionPoint, optionId: string) => joinSentences(reasonFor(d, optionId), d.rule)

/**
 * The step_result a tool emits for a decision. `errorKind` is 'decision' on a miss, and `decisionId` says
 * which decision, so lesson generation knows which one failed.
 */
export const decisionResult = (
  d: DecisionPoint,
  o: {
    itemId: string
    seed: number
    mode: OfferedMode
    representation: StepResult['representation']
    ladderLevel?: StepResult['ladderLevel']
    storyType?: string
    routineStep?: StepResult['routineStep']
    outcome: StepResult['outcome']
    hintsUsed: number
    ms: number
    toolLevel?: number
    methodId?: string
  }
): StepResult => ({
  itemId: o.itemId,
  seed: o.seed,
  mode: o.mode,
  representation: o.representation,
  ladderLevel: o.ladderLevel ?? 0,
  storyType: o.storyType ?? '',
  routineStep: o.routineStep ?? 'decision',
  outcome: o.outcome,
  errorKind: o.outcome === 'wrong' ? 'decision' : null,
  decisionId: d.id,
  hintsUsed: o.hintsUsed,
  ms: o.ms,
  ...(o.toolLevel !== undefined ? { toolLevel: o.toolLevel } : {}),
  ...(o.methodId !== undefined ? { methodId: o.methodId } : {}),
})
