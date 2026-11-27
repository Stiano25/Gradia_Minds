/**
 * Guess my rule: the lesson shows a few "in -> out" pairs made by one rule; the child picks the rule, then gives the next
 * output. Pure logic, deterministic from the seed. Grades 1 to 3 (add, take away, double, skip-count, times).
 */
import { pickInt } from '../../../core/random'
import { choose, fresh, gradeOf, numberOptions, shuffled, type NsSceneBase, type NsSceneOptions } from './shared'

export type GuessRuleTask = 'rule_guess'
export const GUESS_RULE_TASKS: GuessRuleTask[] = ['rule_guess']

export type GuessRuleDef = { id: string; text: string; grades: number[]; ins: number[]; apply: (x: number) => number }

export const GUESS_RULES: GuessRuleDef[] = [
  { id: 'add1', text: 'add 1', grades: [1], ins: [1, 2, 3, 4, 5, 6, 7, 8, 9], apply: (x) => x + 1 },
  { id: 'add2', text: 'add 2', grades: [1, 2], ins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], apply: (x) => x + 2 },
  { id: 'add3', text: 'add 3', grades: [1, 2], ins: [1, 2, 3, 4, 5, 6, 7, 8, 9], apply: (x) => x + 3 },
  { id: 'sub1', text: 'take away 1', grades: [1], ins: [2, 3, 4, 5, 6, 7, 8, 9, 10], apply: (x) => x - 1 },
  { id: 'sub2', text: 'take away 2', grades: [1, 2], ins: [3, 4, 5, 6, 7, 8, 9, 10, 12], apply: (x) => x - 2 },
  { id: 'add10', text: 'add 10', grades: [1, 2, 3], ins: [1, 2, 3, 4, 5, 6, 7, 8, 9], apply: (x) => x + 10 },
  { id: 'double', text: 'double it', grades: [1, 2, 3], ins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], apply: (x) => x * 2 },
  { id: 'add5', text: 'add 5', grades: [2, 3], ins: [2, 5, 8, 10, 12, 15, 20], apply: (x) => x + 5 },
  { id: 'times5', text: 'times 5', grades: [2, 3], ins: [1, 2, 3, 4, 6, 7, 8, 9], apply: (x) => x * 5 },
  { id: 'sub10', text: 'take away 10', grades: [2, 3], ins: [12, 15, 20, 25, 30, 35, 40, 50], apply: (x) => x - 10 },
  { id: 'add20', text: 'add 20', grades: [3], ins: [5, 10, 15, 20, 30, 40, 55], apply: (x) => x + 20 },
  { id: 'times3', text: 'times 3', grades: [3], ins: [1, 2, 3, 4, 5, 6, 7, 8, 9], apply: (x) => x * 3 },
  { id: 'times10', text: 'times 10', grades: [3], ins: [1, 2, 3, 4, 5, 6, 7, 8, 9], apply: (x) => x * 10 },
]

export type GuessRuleScene = NsSceneBase & {
  tool: 'guess_rule'
  rule: GuessRuleDef
  /** Pairs shown to the child, smallest input first. */
  pairs: { a: number; b: number }[]
  /** The rule choices (the right one and rules that do not fit the pairs), in a fixed shuffled order. */
  choices: GuessRuleDef[]
  /** The input whose output the child gives after finding the rule, and the output choices. */
  nextIn: number
  nextOut: number
  nextChoices: number[]
}

export const guessRuleScene = (o: NsSceneOptions): GuessRuleScene => {
  const grade = gradeOf(o.grade)
  const pool = GUESS_RULES.filter((r) => r.grades.includes(grade))
  const rand = fresh(o.seed, 'guess_rule')
  const rule = pool[pickInt(rand, 0, pool.length - 1)]
  const ins = shuffled(rand, rule.ins).slice(0, 4)
  const shown = ins.slice(0, 3).sort((a, b) => a - b)
  const nextIn = ins[3]
  const pairs = shown.map((a) => ({ a, b: rule.apply(a) }))
  // distractors: rules from this or any grade that break at least one pair
  const wrong = shuffled(
    rand,
    GUESS_RULES.filter((r) => r.id !== rule.id && r.grades.some((g) => g <= grade + 1) && pairs.some((p) => r.apply(p.a) !== p.b) && r.apply(nextIn) >= 0),
  ).slice(0, 3)
  const choices = shuffled(rand, [rule, ...wrong])
  const nextOut = rule.apply(nextIn)
  const nextChoices = numberOptions(nextOut, [nextIn + 1, nextOut + 1, nextOut - 1, nextOut + 2, nextOut - 2], 0, 3)
  const ruleReasons: Record<string, string> = {}
  for (const c of choices) {
    const bad = pairs.find((p) => c.apply(p.a) !== p.b)
    ruleReasons[c.id] = bad ? `Not this one. ${c.text} would turn ${bad.a} into ${c.apply(bad.a)}, but it turned into ${bad.b}.` : `Yes. ${c.text} fits every pair.`
  }
  const nextReasons: Record<string, string> = {}
  for (const v of nextChoices) nextReasons[String(v)] = v === nextOut ? `Yes. ${rule.text}: ${nextIn} becomes ${nextOut}.` : `Not this one. Use the rule, ${rule.text}, on ${nextIn}.`
  const steps = [
    choose({
      id: 'rule_which',
      prompt: 'Which rule turns every number in into the number out?',
      options: choices.map((c) => ({ id: c.id, label: c.text })),
      correct: rule.id,
      reasons: ruleReasons,
      rule: 'Try the rule on every pair. The right rule works for all of them.',
    }),
    choose({
      id: 'rule_next',
      prompt: `What comes out when ${nextIn} goes in?`,
      options: nextChoices.map((v) => ({ id: String(v), label: String(v) })),
      correct: String(nextOut),
      reasons: nextReasons,
      rule: 'Use the rule on the new number.',
    }),
  ]
  return { tool: 'guess_rule', task: 'rule_guess', grade, level: o.level, seed: o.seed, steps, rule, pairs, choices, nextIn, nextOut, nextChoices }
}
