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
    'Did the number change when we spread them out?',
    [
      ['same', 'No, it is still the same number', 'Yes. Nothing was added and nothing was taken away. We only moved them, so there are still the same number.'],
      ['more', 'Yes, there are more now', 'They only look more because they take up more room. Nothing was added.'],
      ['fewer', 'Yes, there are fewer now', 'Nothing was taken away. They only moved, so there are not fewer.'],
    ],
    'same',
    'Moving things around does not change how many there are.'
  ),
  why(
    'ones_only_change',
    'column_board',
    [],
    [1, 2, 3],
    'Why only the ones change?',
    [
      ['ones_only', 'We are only adding ones', 'Yes. We add ones to the ones column. There are no tens to add, so the tens stay the same.'],
      ['all_change', 'Every column changes', 'The tens have nothing added to them, so they stay the same.'],
      ['tens_change', 'The tens change most', 'We are not adding any tens. Only the ones change.'],
    ],
    'ones_only',
    'Ones go with ones. If we add only ones, only the ones column changes.'
  ),
  why(
    'tens_only_change',
    'column_board',
    [],
    [1, 2, 3],
    'Why do only the tens change?',
    [
      ['tens_only', 'We are only adding tens', 'Yes. A multiple of 10 has 0 ones. Adding 0 ones changes nothing, so only the tens change.'],
      ['ones_too', 'The ones change too', 'The ones are 0 and 0. Adding nothing leaves the ones as 0.'],
      ['both', 'Both columns change', 'Only the tens column has anything to add. The ones stay at 0.'],
    ],
    'tens_only',
    'Multiples of 10 have 0 ones, so only the tens column changes.'
  ),
  why(
    'stop_at_ten',
    'number_line',
    ['jump_back_to_ten'],
    [1, 2, 3],
    'Why stop at the ten first?',
    [
      ['easy_place', 'A ten is an easy place to count from', 'Yes. A ten is a place we know well. From the ten we can see exactly how much is left to take away.'],
      ['anywhere', 'We can stop anywhere', 'We could, but then the hops are harder to follow. A ten is the easiest place to land.'],
      ['far', 'It is the longest hop', 'It is the nearest ten, so it is a short hop. We stop there because a ten is easy to count from.'],
    ],
    'easy_place',
    'Hop back to the ten first, then take away what is left.'
  ),
  why(
    'add_finds_takeaway',
    'number_line',
    ['count_up_missing'],
    [1, 2, 3],
    'Why can adding find a take-away answer?',
    [
      ['undo', 'Adding undoes taking away', 'Yes. If we take some away and then add them back, we are where we started. So counting up finds what was taken away.'],
      ['same_thing', 'Adding and taking away are the same', 'They are not the same, but they undo each other. That is why adding can find the answer.'],
      ['sometimes', 'It only works sometimes', 'It works every time. Adding always undoes taking away.'],
    ],
    'undo',
    'Adding and taking away undo each other. Count up to find what was taken away.'
  ),
  why(
    'tens_with_tens',
    'number_line',
    ['add_tens_ones'],
    [2, 3],
    'Why add tens with tens?',
    [
      ['same_worth', 'Tens are all worth the same', 'Yes. Tens are all worth ten each, so they can be put together. We keep the ones for after.'],
      ['any_digits', 'We can add any digits together', 'A ten and a one are not worth the same. Add tens with tens and ones with ones.'],
      ['tens_ones', 'We add the tens to the ones', 'A ten is worth more than a one. We add tens with tens first, then ones.'],
    ],
    'same_worth',
    'Add things that are worth the same: tens with tens, ones with ones.'
  ),
  why(
    'add_checks_takeaway',
    'number_line',
    ['count_up_missing'],
    [2, 3],
    'Why can adding check a take-away?',
    [
      ['back_to_start', 'Adding the answer back gets us to the start', 'Yes. Take away, then add the answer back. If we are at the start number again, the take-away was right.'],
      ['bigger', 'The answer is bigger', 'The answer to a take-away is smaller. We check by adding it back to the number we took away.'],
      ['cannot', 'It cannot check it', 'It can. Adding undoes taking away, so we should get back to where we began.'],
    ],
    'back_to_start',
    'Take away, then add the answer back. Back at the start means it is right.'
  ),
  why(
    'times_swap_same',
    'arrays',
    [],
    [2, 3],
    'Why is 3 × 4 the same as 4 × 3?',
    [
      ['turn', 'Turn the array: it is the same counters', 'Yes. Turn the array and the rows become columns. The counters are the same, so the total is the same.'],
      ['more', 'The second one has more', 'Both have the same counters. Turning does not add any.'],
      ['different', 'They are different sums', 'They look different, but turning the array shows they hold the same number.'],
    ],
    'turn',
    'Turn an array and the total stays the same: 3 × 4 = 4 × 3.'
  ),
  why(
    'hundreds_with_hundreds',
    'column_board',
    [],
    [3],
    'Why add hundreds with hundreds?',
    [
      ['same_worth', 'Hundreds are all worth the same', 'Yes. Hundreds are worth a hundred each. We line up the columns so hundreds go with hundreds.'],
      ['any_column', 'Any column will do', 'A hundred is worth more than a ten or a one. Each column has its own worth, so we keep them apart.'],
      ['ones_first', 'Hundreds go with the ones', 'Hundreds are worth much more than ones. Hundreds go with hundreds.'],
    ],
    'same_worth',
    'Line up the columns: hundreds with hundreds, tens with tens, ones with ones.'
  ),
  why(
    'add_finds_gap',
    'number_line',
    ['count_up_missing'],
    [3],
    'Why can adding find the gap?',
    [
      ['count_up', 'The gap is how far we count up', 'Yes. The gap is how much we add to the small number to reach the big one. Counting up measures it.'],
      ['smaller', 'The gap is the smaller number', 'The gap is the space between the two numbers, not one of them. We count up to find it.'],
      ['cannot', 'Adding cannot find a gap', 'It can. Count up from the small number to the big one. The hops add up to the gap.'],
    ],
    'count_up',
    'The gap is how far we count up from the small number to the big one.'
  ),
  why(
    'array_turn_answer',
    'arrays',
    [],
    [3],
    'Why does turning the array give the same answer?',
    [
      ['same_counters', 'It is the same counters in a new shape', 'Yes. Turning only moves the counters round. None are added and none are taken away.'],
      ['adds', 'Turning adds counters', 'Nothing is added when we turn the array. The count stays the same.'],
      ['removes', 'Turning takes some away', 'Nothing is taken away when we turn the array. The count stays the same.'],
    ],
    'same_counters',
    'Turning an array moves the counters but never adds or takes any away.'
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
