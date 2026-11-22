/**
 * The decisions the maths tools teach, the words for them and the look-alike pattern notes. Pure logic.
 * The principle: never assume the child knows why or when; teach the decision.
 * Mirrors backend/engine/packs/maths/decisions.js (generated: npm run gen:engine).
 *
 * Decision ids (also in the catalog): line_which, hop_size, count_on_start, make_ten_first, add_three_pair, story_type.
 */
import type { DecisionPoint } from '../../core/decision'
import type { PatternStep } from '../../core/pattern'
import type { PackDecision, PackPattern } from '../../core/registry'

type StageLike = { from: number; to: number; size: number; hops: number }

// ---- The number line: the hop decides the marks ----------------------------------------------------

export const LINE_RULE_HEAD = 'The hop decides the marks.'
const LINE_RULE_PARTS: Record<number, string> = {
  100: 'Hundred hops need hundreds marks.',
  10: 'Ten hops need tens marks.',
  1: 'One hops need ones marks.',
}

/** The rule, said every time a line is chosen. Ten and one are always named; a hundred only when the plan hops by it. */
export const lineRule = (sizes: number[] = [10, 1]) => {
  const want = [...new Set([...sizes, 10, 1])].filter((s) => LINE_RULE_PARTS[s]).sort((a, b) => b - a)
  return [LINE_RULE_HEAD, ...want.map((s) => LINE_RULE_PARTS[s])].join(' ')
}

/** Line decisions only apply to plans that hop by 1, 10 or 100 (skip counting keeps its own step). */
export const hasLineDecisions = (stages: StageLike[]) => stages.length > 0 && stages.every((s) => s.size === 1 || s.size === 10 || s.size === 100)

export const LINE_IDS: Record<number, string> = { 1: 'ones', 10: 'tens', 100: 'hundreds' }
const LINE_LABELS: Record<string, string> = { ones: 'The ones line', tens: 'The tens line', hundreds: 'The hundreds line' }
const HOP_WORDS: Record<number, string> = { 1: 'one', 10: 'ten', 100: 'a hundred' }
const MARK_WORDS: Record<number, string> = { 1: 'ones', 10: 'tens', 100: 'hundreds' }

/** Which hop sizes are offered: 10 and 1, and 100 as well when the plan hops by it. */
const offered = (sizes: number[]) => (sizes.includes(100) ? [100, 10, 1] : [10, 1])

/** Which line do we need now? `size` is the hop size of the next stage; `sizes` are all the sizes the plan uses. */
export const lineDecision = (size: number, sizes: number[] = [10, 1]): DecisionPoint => {
  const list = offered([...sizes, size])
  const options = list.map((s) => ({ id: LINE_IDS[s], label: LINE_LABELS[LINE_IDS[s]] }))
  const reasons: Record<string, string> = {}
  for (const s of list) {
    const id = LINE_IDS[s]
    if (s === size) reasons[id] = `Yes. Use ${MARK_WORDS[size]} marks.`
    else if (s < size) reasons[id] = 'Marks too close together.'
    else reasons[id] = 'Marks too far apart.'
  }
  return { id: 'line_which', prompt: 'Which line do we need?', options, correct: LINE_IDS[size], reasons, rule: lineRule([...sizes, size]) }
}

const hopsWord = (size: number, hops: number) => `${hops} ${size === 100 ? (hops === 1 ? 'hundred' : 'hundreds') : hops === 1 ? 'ten' : 'tens'}`

/** Level 2: how big should each hop be? */
export const hopSizeDecision = (s: StageLike, sizes: number[] = [10, 1]): DecisionPoint => {
  const dist = Math.abs(s.to - s.from)
  const list = offered([...sizes, s.size])
  const options = list.map((x) => ({ id: `hop_${x}`, label: `Hops of ${x}` }))
  const reasons: Record<string, string> = {}
  for (const x of list) {
    const id = `hop_${x}`
    if (x === s.size) {
      reasons[id] = x === 1 ? `Only ${dist}: hop one.` : `${hopsWord(x, s.hops)}: hop ${HOP_WORDS[x]}.`
    } else if (x > s.size) reasons[id] = `Too big for ${dist}.`
    else reasons[id] = `That takes ${dist / x} hops.`
  }
  return {
    id: 'hop_size',
    prompt: 'How big is each hop?',
    options,
    correct: `hop_${s.size}`,
    reasons,
    rule: 'Biggest hop that fits.',
  }
}

// ---- Count on: where do we start? ---------------------------------------------------------------

export const countOnStartDecision = (a: number, b: number): DecisionPoint => {
  const big = Math.max(a, b)
  const small = Math.min(a, b)
  return {
    id: 'count_on_start',
    prompt: 'Where do we start?',
    options: [
      { id: 'bigger', label: `The bigger number, ${big}` },
      { id: 'smaller', label: `The smaller number, ${small}` },
    ],
    correct: 'bigger',
    reasons: {
      bigger: `Start at ${big}: fewer hops.`,
      smaller: `Counting on ${big} takes longer.`,
    },
    rule: 'Start at the bigger number.',
  }
}

// ---- Ten frame: fill the ten first ----------------------------------------------------------------

export const makeTenDecision = (a: number, _b: number): DecisionPoint => ({
  id: 'make_ten_first',
  prompt: 'What do we do first?',
  options: [
    { id: 'fill_ten', label: 'Fill the ten first' },
    { id: 'count_all', label: 'Count everything' },
  ],
  correct: 'fill_ten',
  reasons: {
    fill_ten: `${a} needs ${10 - a} more first.`,
    count_all: `Counting all is slow.`,
  },
  rule: 'Fill the ten first.',
})

// ---- Ten frame: which two make 10 first? -----------------------------------------------------------------------------

/**
 * Add three numbers: which two do we add first? The two that make 10 (a full ten frame); a sum of 10 or less looks for 5 (a full row).
 * When no two make it, the right answer is "none". Keep in step with threePlan (methods/index.ts).
 */
export const addThreeDecision = (a: number, b: number, c: number): DecisionPoint => {
  const v = [a, b, c]
  const target = a + b + c <= 10 ? 5 : 10
  const pairs: [string, number, number, number][] = [['ab', 0, 1, 2], ['ac', 0, 2, 1], ['bc', 1, 2, 0]]
  const hit = pairs.find(([, i, j]) => v[i] + v[j] === target)
  const reasons: Record<string, string> = {}
  for (const [id, i, j] of pairs) {
    const sum = v[i] + v[j]
    if (hit && hit[0] === id) reasons[id] = `${v[i]} and ${v[j]} make ${target}.`
    else reasons[id] = `${v[i]} and ${v[j]} make ${sum}.`
  }
  reasons.none = hit
    ? `Add ${v[hit[1]]} and ${v[hit[2]]} first.`
    : `No two make ${target}.`
  return {
    id: 'add_three_pair',
    prompt: `Which two make ${target} first?`,
    options: [...pairs.map(([id, i, j]) => ({ id, label: `${v[i]} and ${v[j]}` })), { id: 'none', label: `None make ${target}` }],
    correct: hit ? hit[0] : 'none',
    reasons,
    rule: `Find two making ${target}.`,
  }
}

// ---- Word problems: which story, and what is asked ------------------------------------------------

const STORY_CHOICES: Record<string, { picture: string; label: string }> = {
  joining: { picture: 'join_groups', label: 'Some, then more come' },
  taking_away: { picture: 'take_away', label: 'Some, then some go' },
  part_whole: { picture: 'part_whole_bar', label: 'Parts make a whole' },
  comparing: { picture: 'compare_bars', label: 'Compare two groups' },
  equal_groups: { picture: 'equal_groups', label: 'Equal groups' },
  sharing: { picture: 'sharing', label: 'Sharing equally' },
}
const STORY_SAYS: Record<string, string> = {
  joining: 'It gets bigger: joining.',
  taking_away: 'It gets smaller: taking away.',
  part_whole: 'Two parts make a whole.',
  comparing: 'Compare: take small from big.',
  equal_groups: 'Equal groups: all the same.',
  sharing: 'We share equally: sharing.',
}
/** Why a wrong picture does not fit this story. */
const STORY_NOT: Record<string, string> = {
  joining: 'Here, more come. It grows.',
  taking_away: 'Here some go. It shrinks.',
  part_whole: 'Two parts make a whole.',
  comparing: 'We compare two groups here.',
  equal_groups: 'Every group is the same.',
  sharing: 'Things are shared out equally.',
}

const STORY_RULE = 'What happens to the group?'

/** The Story step as a decision: which kind of story is it? */
export const storyDecision = (storyType: string, grade?: number): DecisionPoint => {
  // Grade 1 has no equal groups or sharing story, so those cards are not offered there
  const ids = Object.keys(STORY_CHOICES).filter((id) => !(grade === 1 && (id === 'equal_groups' || id === 'sharing') && storyType !== id))
  const correct = STORY_CHOICES[storyType] && ids.includes(storyType) ? storyType : 'joining'
  const reasons: Record<string, string> = {}
  for (const id of ids) reasons[id] = id === correct ? STORY_SAYS[id] : STORY_NOT[correct]
  return {
    id: 'story_type',
    prompt: 'Which picture fits the story?',
    options: ids.map((id) => ({ id, label: STORY_CHOICES[id].label, picture: STORY_CHOICES[id].picture })),
    correct,
    reasons,
    rule: STORY_RULE,
  }
}

/** The Asked step: why the question points at the total, what is left, or the missing part. */
export const askedReason = (storyType: string, unknown: string) => {
  if (unknown === 'whole' || (storyType === 'joining' && unknown === 'result')) return 'We want the total.'
  if (storyType === 'taking_away' && unknown === 'result') return 'We want what is left.'
  if (storyType === 'equal_groups') return 'We want the total.'
  if (storyType === 'sharing') return 'We want each share.'
  if (unknown === 'diff') return 'We want how many more.'
  return 'We want the missing part.'
}

// ---- Pattern spotting on the number line ------------------------------------------------------------

/**
 * "The ones stay the same: 750, 760, 770…" after the second hop of a stage, when there is a third hop to
 * predict. For hops of ten the ones stay; of one the tens stay (only while no ten is crossed); of a hundred
 * the tens and ones stay. Returns null when no honest pattern holds.
 */
export const linePattern = (s: StageLike): PatternStep | null => {
  if (s.hops < 3 || (s.size !== 1 && s.size !== 10 && s.size !== 100)) return null
  const dir = s.to > s.from ? 1 : -1
  const at = (k: number) => s.from + dir * s.size * k
  const shown = [at(0), at(1), at(2)]
  const next = at(3)
  if (s.size === 10 && !shown.every((v) => v % 10 === shown[0] % 10)) return null
  if (s.size === 100 && !shown.every((v) => v % 100 === shown[0] % 100)) return null
  if (s.size === 1 && ![...shown, next].every((v) => Math.floor(v / 10) === Math.floor(shown[0] / 10))) return null
  const note = s.size === 10 ? 'The ones stay the same' : s.size === 1 ? 'The tens stay the same' : 'Tens and ones stay'
  return { shown, note, next }
}

/** A landing on a hundred is called out: "800, a new hundred!" (null for any other landing). */
export const hundredCallout = (v: number) => (v > 0 && v % 100 === 0 ? `${v}, a new hundred!` : null)

// ---- What the catalog lists ---------------------------------------------------------------------------

const LINE_DECISION_METHODS = ['add_tens_ones', 'sub_tens_ones', 'count_up_missing']
const lineSample = lineDecision(10, [100, 10, 1])
const hopSample = hopSizeDecision({ from: 0, to: 10, size: 10, hops: 1 }, [100, 10, 1])
const addThreeSample = addThreeDecision(6, 7, 4)
const plainOptions = (d: DecisionPoint) => d.options.map((o) => ({ id: o.id, label: o.label }))

export const MATHS_DECISIONS: PackDecision[] = [
  { id: 'line_which', tool: 'number_line', methods: LINE_DECISION_METHODS, prompt: lineSample.prompt, options: plainOptions(lineSample), rule: lineSample.rule, grades: [1, 2, 3] },
  { id: 'hop_size', tool: 'number_line', methods: LINE_DECISION_METHODS, prompt: hopSample.prompt, options: plainOptions(hopSample), rule: hopSample.rule, grades: [1, 2, 3] },
  {
    id: 'count_on_start',
    tool: 'number_line',
    methods: ['count_on'],
    prompt: 'Where do we start?',
    options: [
      { id: 'bigger', label: 'The bigger number' },
      { id: 'smaller', label: 'The smaller number' },
    ],
    rule: 'Start at the bigger number.',
    grades: [1, 2, 3],
  },
  {
    id: 'make_ten_first',
    tool: 'ten_frame',
    methods: ['make_ten'],
    prompt: 'What do we do first?',
    options: [
      { id: 'fill_ten', label: 'Fill the ten first' },
      { id: 'count_all', label: 'Count everything' },
    ],
    rule: 'Fill the ten first.',
    grades: [1, 2],
  },
  {
    id: 'add_three_pair',
    tool: 'ten_frame',
    methods: ['add_three'],
    prompt: addThreeSample.prompt,
    options: plainOptions(addThreeSample),
    rule: addThreeSample.rule,
    grades: [1, 2, 3],
  },
  {
    id: 'story_type',
    tool: 'word_problem',
    methods: [],
    prompt: 'Which picture fits the story?',
    options: Object.entries(STORY_CHOICES).map(([id, c]) => ({ id, label: c.label })),
    rule: STORY_RULE,
    grades: [1, 2, 3],
  },
]

export const MATHS_PATTERNS: PackPattern[] = [
  { id: 'line_next_landing', tool: 'number_line', note: 'Ones or tens stay put.', grades: [2, 3] },
]
