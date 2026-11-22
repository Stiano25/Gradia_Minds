/**
 * The "why does this work?" questions of the Grade 1-3 Numbers skill map (docs/skill-map-g1-3-numbers.md), as decision
 * points: the question, the options, the right one, a reason for every option and one rule. Each is asked after a child
 * finishes a step cleanly (backend/engine/rules/path.js), so the question has no numbers in it.
 * Mirrors backend/engine/packs/maths/whyDecisions.js (generated: npm run gen:engine).
 *
 * Two more why questions have their own tool and live there: add_three_pair (decisions.ts, the ten frame) and
 * order_flip (numberSense/sorting.ts, order by size).
 */
import type { DecisionPoint } from '../../core/decision'
import type { PackDecision } from '../../core/registry'

type Why = { point: DecisionPoint; tool: string; methods: string[]; grades: number[] }

const why = (
  id: string,
  tool: string,
  methods: string[],
  grades: number[],
  prompt: string,
  options: [string, string, string][],
  correct: string,
  rule: string
): Why => ({
  tool,
  methods,
  grades,
  point: {
    id,
    prompt,
    options: options.map(([oid, label]) => ({ id: oid, label })),
    correct,
    reasons: Object.fromEntries(options.map(([oid, , reason]) => [oid, reason])),
    rule,
  },
})

const WHYS: Why[] = [
  why(
    'count_same_moved',
    'counting',
    [],
    [1, 2, 3],
    'Did spreading change how many?',
    [
      ['same', 'No, still the same number', 'Nothing added or taken.'],
      ['more', 'Yes, there are more now', 'They only look more.'],
      ['fewer', 'Yes, there are fewer now', 'They only moved.'],
    ],
    'same',
    'Moving keeps the number.'
  ),
  why(
    'ones_only_change',
    'column_board',
    [],
    [1, 2, 3],
    'Why only the ones change?',
    [
      ['ones_only', 'We only add ones', 'Only ones are added.'],
      ['all_change', 'Every column changes', 'No tens are added.'],
      ['tens_change', 'The tens change most', 'We add no tens.'],
    ],
    'ones_only',
    'Add ones, ones change.'
  ),
  why(
    'tens_only_change',
    'column_board',
    [],
    [1, 2, 3],
    'Why do only tens change?',
    [
      ['tens_only', 'We only add tens', 'Ten multiples have 0 ones.'],
      ['ones_too', 'The ones change too', 'Ones are 0 and 0.'],
      ['both', 'Both columns change', 'Only tens are added.'],
    ],
    'tens_only',
    'Only tens change.'
  ),
  why(
    'stop_at_ten',
    'number_line',
    ['jump_back_to_ten'],
    [1, 2, 3],
    'Why stop at ten first?',
    [
      ['easy_place', 'Ten is an easy place', 'Ten is easy to see.'],
      ['anywhere', 'We can stop anywhere', 'Hops get hard to follow.'],
      ['far', 'It is the longest hop', 'It is a short hop.'],
    ],
    'easy_place',
    'Hop to ten first.'
  ),
  why(
    'add_finds_takeaway',
    'number_line',
    ['count_up_missing'],
    [1, 2, 3],
    'Why can adding solve take-away?',
    [
      ['undo', 'Adding undoes taking away', 'Adding back reaches the start.'],
      ['same_thing', 'They are the same thing', 'They undo each other.'],
      ['sometimes', 'It only works sometimes', 'It works every time.'],
    ],
    'undo',
    'They undo. Count up.'
  ),
  why(
    'tens_with_tens',
    'number_line',
    ['add_tens_ones'],
    [2, 3],
    'Why add tens with tens?',
    [
      ['same_worth', 'Tens are worth the same', 'Each ten is worth ten.'],
      ['any_digits', 'Add any digits together', 'Ten is worth more.'],
      ['tens_ones', 'Add tens to ones', 'Add tens first.'],
    ],
    'same_worth',
    'Tens with tens.'
  ),
  why(
    'add_checks_takeaway',
    'number_line',
    ['count_up_missing'],
    [2, 3],
    'Why can adding check?',
    [
      ['back_to_start', 'Adding back reaches start', 'Back at start is right.'],
      ['bigger', 'The answer is bigger', 'Add the answer back.'],
      ['cannot', 'It cannot check it', 'It can. Adding undoes.'],
    ],
    'back_to_start',
    'Add back. Start means right.'
  ),
  why(
    'times_swap_same',
    'arrays',
    [],
    [2, 3],
    'Why is 3 × 4 = 4 × 3?',
    [
      ['turn', 'Turn it: same counters', 'Rows become columns.'],
      ['more', 'The second one has more', 'Turning adds no counters.'],
      ['different', 'They are different sums', 'Same number, different look.'],
    ],
    'turn',
    'Turning keeps the total.'
  ),
  why(
    'hundreds_with_hundreds',
    'column_board',
    [],
    [3],
    'Why add hundreds with hundreds?',
    [
      ['same_worth', 'Hundreds are worth the same', 'Each is worth a hundred.'],
      ['any_column', 'Any column will do', 'Columns differ in worth.'],
      ['ones_first', 'Hundreds go with the ones', 'Hundreds are worth more.'],
    ],
    'same_worth',
    'Line up by worth.'
  ),
  why(
    'add_finds_gap',
    'number_line',
    ['count_up_missing'],
    [3],
    'Why can adding help?',
    [
      ['count_up', 'The gap is counted up', 'Counting up measures the gap.'],
      ['smaller', 'The gap is smaller', 'It is the space between.'],
      ['cannot', 'Adding cannot find a gap', 'It can. Hops make it.'],
    ],
    'count_up',
    'The gap is the count.'
  ),
  why(
    'array_turn_answer',
    'arrays',
    [],
    [3],
    'Why does turning keep it?',
    [
      ['same_counters', 'Same counters, new shape', 'Turning only moves counters.'],
      ['adds', 'Turning adds counters', 'Turning adds nothing.'],
      ['removes', 'Turning takes some away', 'Turning takes nothing away.'],
    ],
    'same_counters',
    'Turning only moves counters.'
  ),
]

/** The real decision points (reasons for every option), for a tool or a test. */
export const WHY_DECISION_POINTS: DecisionPoint[] = WHYS.map((w) => w.point)

/** What the catalog lists. */
export const WHY_DECISIONS: PackDecision[] = WHYS.map((w) => ({
  id: w.point.id,
  tool: w.tool,
  methods: w.methods,
  prompt: w.point.prompt,
  options: w.point.options.map((o) => ({ id: o.id, label: o.label })),
  rule: w.point.rule,
  grades: w.grades,
}))
