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
  100: 'Hops of a hundred need a line marked in hundreds.',
  10: 'Hops of ten need a line marked in tens.',
  1: 'Hops of one need a line marked in ones.',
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
    if (s === size) reasons[id] = `Yes. We hop ${HOP_WORDS[size]}, so we need a line marked in ${MARK_WORDS[size]}.`
    else if (s < size) reasons[id] = `Hops of ${HOP_WORDS[size]} would skip over every mark on that line. We need a line marked in ${MARK_WORDS[size]}.`
    else reasons[id] = `The marks on that line are too far apart for hops of ${HOP_WORDS[size]}. We need a line marked in ${MARK_WORDS[size]}.`
  }
  return { id: 'line_which', prompt: 'Which line do we need now?', options, correct: LINE_IDS[size], reasons, rule: lineRule([...sizes, size]) }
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
      reasons[id] = x === 1 ? `Yes. We only go ${dist} more, so we hop one at a time.` : `Yes. We go ${dist}, which is ${hopsWord(x, s.hops)}, so we hop ${HOP_WORDS[x]} at a time.`
    } else if (x > s.size) reasons[id] = `That hop is too big. We only go ${dist}.`
    else reasons[id] = `That would work, but it is ${dist / x} hops. Use the bigger hop that fits.`
  }
  return {
    id: 'hop_size',
    prompt: 'How big should each hop be?',
    options,
    correct: `hop_${s.size}`,
    reasons,
    rule: 'Use the biggest hop that fits, then smaller hops to finish.',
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
      bigger: `Yes. ${big} is bigger than ${small}, so we start at ${big} and count on ${small}. That is fewer hops.`,
      smaller: `Starting at ${small} means counting on ${big}, which is a lot more hops.`,
    },
    rule: 'Start at the bigger number, then count on the smaller one.',
  }
}

// ---- Ten frame: fill the ten first ----------------------------------------------------------------

export const makeTenDecision = (a: number, b: number): DecisionPoint => ({
  id: 'make_ten_first',
  prompt: 'What do we do first?',
  options: [
    { id: 'fill_ten', label: 'Fill the ten first' },
    { id: 'count_all', label: 'Count everything' },
  ],
  correct: 'fill_ten',
  reasons: {
    fill_ten: `Yes. ${a} needs ${10 - a} more to make a full ten. Then only ${a + b - 10} are left to add.`,
    count_all: `Counting everything is slow, and it is easy to lose count of ${a + b}. A full ten is easy to see.`,
  },
  rule: 'Fill the ten first, then add the rest.',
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
  for (const [id, i, j, k] of pairs) {
    const sum = v[i] + v[j]
    if (hit && hit[0] === id) reasons[id] = `Yes. ${v[i]} and ${v[j]} make ${target}. Then we only add the ${v[k]} that is left.`
    else reasons[id] = hit ? `${v[i]} and ${v[j]} make ${sum}, not ${target}. Look for the two that make ${target}.` : `${v[i]} and ${v[j]} make ${sum}, not ${target}. No two of these make ${target}.`
  }
  reasons.none = hit
    ? `Look again. ${v[hit[1]]} and ${v[hit[2]]} make ${target}, so we add those first.`
    : `Yes. No two of these make ${target}, so we add two of them first, then add the third.`
  return {
    id: 'add_three_pair',
    prompt: `Which two make ${target} first?`,
    options: [...pairs.map(([id, i, j]) => ({ id, label: `${v[i]} and ${v[j]}` })), { id: 'none', label: `None make ${target}` }],
    correct: hit ? hit[0] : 'none',
    reasons,
    rule: `Look for two that make ${target}. Add them first, then add the third.`,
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
  joining: 'Some more came, so the group gets bigger: joining.',
  taking_away: 'Some went away, so the group gets smaller: taking away.',
  part_whole: 'There are two parts that make one whole: parts and whole.',
  comparing: 'Two groups sit side by side and we ask how many more. The gap is the extra ones, so we take the small number from the big number: comparing.',
  equal_groups: 'Every group has the same number in it, so it is equal groups. We count the groups and how many are in each one.',
  sharing: 'We know the total and how many friends share it, and each gets the same, so it is sharing. We find how many each one gets.',
}
/** Why a wrong picture does not fit this story. */
const STORY_NOT: Record<string, string> = {
  joining: 'In this story some more come, so the group gets bigger.',
  taking_away: 'In this story some go away, so the group gets smaller.',
  part_whole: 'In this story nothing joins or goes away. Two parts make a whole.',
  comparing: 'In this story nothing joins or goes away. Two groups sit side by side and we ask how many more.',
  equal_groups: 'In this story every group has the same number in it. These are equal groups.',
  sharing: 'In this story the things are shared out so that each one gets the same. This is sharing.',
}

const STORY_RULE = 'Ask: does the group get bigger, get smaller, are there two parts, are two groups side by side, does every group have the same number in it, or are the things shared out equally?'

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
  if (unknown === 'whole' || (storyType === 'joining' && unknown === 'result')) return 'The question asks for the total.'
  if (storyType === 'taking_away' && unknown === 'result') return 'The question asks for what is left.'
  if (storyType === 'equal_groups') return 'The question asks for the total in all the equal groups.'
  if (storyType === 'sharing') return 'The question asks how many each one gets.'
  if (unknown === 'diff') return 'The question asks how many more. That is the gap between the two groups.'
  return 'The question asks for the missing part.'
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
  const note = s.size === 10 ? 'The ones stay the same' : s.size === 1 ? 'The tens stay the same' : 'The tens and the ones stay the same'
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
    rule: 'Start at the bigger number, then count on the smaller one.',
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
    rule: 'Fill the ten first, then add the rest.',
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
  { id: 'line_next_landing', tool: 'number_line', note: 'After the second hop of a run: the ones stay the same (hops of ten), the tens stay the same (hops of one).', grades: [2, 3] },
]
