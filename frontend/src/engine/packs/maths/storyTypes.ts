/**
 * Maths story types: joining, taking_away, part_whole, comparing (how many more or fewer), equal_groups (groups x size) and sharing (a total shared equally).
 *
 * Template marks (see storyMaker.ts):
 *   {name} {name2}   names          {thing}   the things, plural     {place}  where, e.g. "at the market"
 *   {who} {whom}     the name the first time, then he/she and him/her (by the name's gender)
 *   {k1} {k2}        two kinds of the thing (big and small, red and blue) for parts and whole
 *   {c} {cs}         what the things sit in (equal groups: one basket, many baskets) or who gets them (sharing: one friend, many friends)
 *   {n:role}         a number       {d}       the extra number (level 5)
 *   [word]           a word from the word bank (shown as a chip)
 *   In a question, the plain words are the question words and the [..] words are chips.
 * Every number in a story is 2 or more, so {thing} can always be plural.
 *
 * Levels: 2 phrase, 3 one sentence ({t, needs}), 4 and 5 frames (one sentence per role; the unknown role's
 * sentence is left out and the question asks for it). Every role has a known sentence and a hidden one (_x, "some") for when it is the unknown;
 * the unknown result is left out. Frames may have `needs` (thing kinds that must fit: animate, object, food) and `q_<unknown>` (a question that fits this frame better than the shared ones).
 * Mirrors backend/engine/packs/maths/storyTypes.js.
 */
import type { StoryType } from '../../core/types'

export type Frame = Record<string, string>

export type MathsStoryType = StoryType & {
  /** Which unknown can be asked, by grade. */
  unknownsByGrade: Record<number, string[]>
  /** Unknown id -> the role whose number is the answer. */
  unknownRole: Record<string, string>
  /** Unknown id -> the operation that finds the answer. */
  operations: Record<string, '+' | '-' | '×' | '÷'>
  /** Roles in the order the equation shows them, and the sign between the first two. */
  equation: { order: string[]; sign: '+' | '-' | '×' | '÷' }
  /** Shared question wording per unknown (level 2 questions are in questions2). */
  questions: Record<string, string[]>
  questions2: string[]
  /** Hints for the routine. */
  hints: { which_story: string; build: string; asked: Record<string, string> }
}

/** Non-result unknowns (change, start, part) only appear from this ladder level up. */
export const NON_RESULT_MIN_LEVEL = 4

const joining: MathsStoryType = {
  id: 'joining',
  label: 'Joining: some, then more come',
  roles: [
    { id: 'start', label: 'Start' },
    { id: 'change', label: 'Change' },
    { id: 'result', label: 'Result' },
  ],
  pictureModel: 'join_groups',
  grades: [1, 2, 3],
  unknownsByGrade: { 1: ['result'], 2: ['result', 'change'], 3: ['result', 'change', 'start'] },
  unknownRole: { result: 'result', change: 'change', start: 'start' },
  operations: { result: '+', change: '-', start: '-' },
  equation: { order: ['start', 'change', 'result'], sign: '+' },
  questions: {
    result: ['How many {thing} does {who} have [in all]?', 'How many {thing} are there [altogether]?', 'How many {thing} does {who} have now?'],
    change: ['How many [more] did {who} get?'],
    start: ['How many {thing} did {who} have at first?', 'How many {thing} were there at first?'],
  },
  questions2: ['How many [in all]?', 'How many [altogether]?'],
  hints: {
    which_story: 'Some, then more come. It gets bigger.',
    build: 'Make the first group, then add the second group.',
    asked: {
      result: 'We want the total.',
      change: 'We want how many more came.',
      start: 'We want how many there were at first.',
    },
  },
  templates: {},
}

const takingAway: MathsStoryType = {
  id: 'taking_away',
  label: 'Taking away: some, then some go',
  roles: [
    { id: 'start', label: 'Start' },
    { id: 'change', label: 'Change' },
    { id: 'result', label: 'Result' },
  ],
  pictureModel: 'take_away',
  grades: [1, 2, 3],
  unknownsByGrade: { 1: ['result'], 2: ['result', 'change'], 3: ['result', 'change', 'start'] },
  unknownRole: { result: 'result', change: 'change', start: 'start' },
  operations: { result: '-', change: '-', start: '+' },
  equation: { order: ['start', 'change', 'result'], sign: '-' },
  questions: {
    result: ['How many {thing} does {who} have [left]?', 'How many {thing} are [left]?', 'How many {thing} does {who} have now?'],
    change: ['How many did {who} give away?'],
    start: ['How many {thing} did {who} have at first?', 'How many {thing} were there at first?'],
  },
  questions2: ['How many are [left]?', 'How many are there now?'],
  hints: {
    which_story: 'Some, then some go. It gets smaller.',
    build: 'Make the group, then take some away.',
    asked: {
      result: 'We want how many are left.',
      change: 'We want how many went away.',
      start: 'We want how many there were at first.',
    },
  },
  templates: {},
}

const partWhole: MathsStoryType = {
  id: 'part_whole',
  label: 'Parts and whole',
  roles: [
    { id: 'part1', label: 'Part' },
    { id: 'part2', label: 'Part' },
    { id: 'whole', label: 'Whole' },
  ],
  pictureModel: 'part_whole_bar',
  grades: [1, 2, 3],
  unknownsByGrade: { 1: ['whole'], 2: ['whole', 'part'], 3: ['whole', 'part'] },
  unknownRole: { whole: 'whole', part: 'part2' },
  operations: { whole: '+', part: '-' },
  equation: { order: ['part1', 'part2', 'whole'], sign: '+' },
  questions: {
    whole: ['How many {thing} are there [in all]?', 'How many {thing} are there [altogether]?'],
    part: ['How many are [the rest]?', '[how many are] in the other part?'],
  },
  questions2: ['How many [in all]?', 'How many [altogether]?'],
  hints: {
    which_story: 'Two parts make a whole.',
    build: 'Fill the two parts of the bar.',
    asked: {
      whole: 'We want the whole.',
      part: 'We want the missing part.',
    },
  },
  templates: {},
}

const comparing: MathsStoryType = {
  id: 'comparing',
  label: 'Comparing: how many more or fewer',
  roles: [
    { id: 'big', label: 'Bigger group' },
    { id: 'small', label: 'Smaller group' },
    { id: 'diff', label: 'Difference' },
  ],
  pictureModel: 'compare_bars',
  grades: [1, 2, 3],
  unknownsByGrade: { 1: ['diff'], 2: ['diff'], 3: ['diff'] },
  unknownRole: { diff: 'diff' },
  // "How many more" is taking away: nobody gets any more. We find the gap, so we take the small number from the big number.
  operations: { diff: '-' },
  equation: { order: ['big', 'small', 'diff'], sign: '-' },
  questions: {
    diff: ['[how many more] {thing} does {name} have than {name2}?', 'How many [fewer] {thing} does {name2} have than {name}?'],
  },
  // Level 2 shows only two numbers, so the short question must always be there and must always ask for the gap
  // ("How many more?"). "How many fewer?" would leave the child asking: fewer than whom?
  questions2: ['[how many more]?'],
  hints: {
    which_story: 'Two groups to compare. We ask how many more.',
    build: 'Line up the two groups. The extra ones are the gap. Take the small number from the big number.',
    asked: {
      diff: 'We want how many more. That is the gap between the two groups.',
    },
  },
  templates: {},
}

const equalGroups: MathsStoryType = {
  id: 'equal_groups',
  label: 'Equal groups: the same number in every group',
  roles: [
    { id: 'groups', label: 'Groups' },
    { id: 'size', label: 'In each group' },
    { id: 'result', label: 'Total' },
  ],
  pictureModel: 'equal_groups',
  // Not for Grade 1. The total is the only unknown for now (finding a missing factor is division, a later build).
  grades: [2, 3],
  unknownsByGrade: { 2: ['result'], 3: ['result'] },
  unknownRole: { result: 'result' },
  operations: { result: '×' },
  equation: { order: ['groups', 'size', 'result'], sign: '×' },
  questions: {
    result: ['How many {thing} are there [altogether]?', 'How many {thing} are there [in all]?'],
  },
  questions2: ['How many [altogether]?', 'How many [in all]?'],
  hints: {
    which_story: 'Every group has the same number in it. They are equal groups.',
    build: 'Make the groups. Put the same number in each one. Then count them all.',
    asked: {
      result: 'We want the total in all the groups.',
    },
  },
  templates: {},
}

const sharing: MathsStoryType = {
  id: 'sharing',
  label: 'Sharing: share equally',
  roles: [
    { id: 'total', label: 'Total' },
    { id: 'groups', label: 'Shared among' },
    { id: 'each', label: 'Each gets' },
  ],
  pictureModel: 'sharing',
  // Not for Grade 1. What each one gets is the only unknown, and the share is always exact (no remainder).
  grades: [2, 3],
  unknownsByGrade: { 2: ['each'], 3: ['each'] },
  unknownRole: { each: 'each' },
  operations: { each: '÷' },
  equation: { order: ['total', 'groups', 'each'], sign: '÷' },
  questions: {
    each: ['How many {thing} does [each] {c} get?', 'How many {thing} will [each] {c} get?'],
  },
  questions2: ['How many does [each] {c} get?', 'How many will [each] one get?'],
  hints: {
    which_story: 'The things are shared out so everyone gets the same. That is sharing.',
    build: 'Make the total. Share them out one at a time until none are left. Count what each one has.',
    asked: {
      each: 'We want how many each one gets.',
    },
  },
  templates: {},
}

const OF = 'object food'

joining.templates = {
  2: [
    { t: '{n:start} {thing} and {n:change} [more]' },
    { t: '{n:start} and {n:change} [more] {thing}' },
    { t: '{n:start} {thing}, then {n:change} [more] are added', needs: OF },
    { t: '{n:start} {thing}, {n:change} [more] added', needs: OF },
    { t: '{n:start} {thing}, then {n:change} [more] come', needs: 'animate' },
    { t: '{n:start} {thing}, {n:change} [more] came', needs: 'animate' },
  ],
  3: [
    { t: '{name} had {n:start} {thing} and got {n:change} [more].', needs: OF },
    { t: '{name} had {n:start} {thing} and added {n:change} [more].', needs: OF },
    { t: '{name} had {n:start} {thing} and found {n:change} [more].', needs: OF },
    { t: '{name} had {n:start} {thing}. A friend gave {whom} {n:change} [more].', needs: OF },
    { t: '{name} had {n:start} {thing}, then {n:change} [more] came.', needs: 'animate' },
    { t: '{name} had {n:start} {thing}, then {n:change} [more] were bought.', needs: 'animate' },
    { t: '{name} had {n:start} {thing}. Later, {n:change} [more] came.', needs: 'animate' },
    { t: '{name} had {n:start} {thing}. Next, {n:change} [more] were bought.', needs: 'animate' },
  ],
  4: [
    {
      needs: OF,
      start: '{name} had {n:start} {thing} {place}.',
      start_x: '{name} had some {thing} {place}.',
      change: '{who} got {n:change} [more].',
      change_x: '{who} got some [more].',
      result: 'Now {who} has {n:result} {thing} [altogether].',
      q_change: 'How many [more] did {who} get?',
    },
    {
      needs: OF,
      start: 'There were {n:start} {thing} {place}.',
      start_x: 'There were some {thing} {place}.',
      change: '{who} brought {n:change} [more].',
      change_x: '{who} brought some [more].',
      result: 'Now there are {n:result} {thing}.',
      q_change: 'How many [more] did {who} bring?',
    },
    {
      needs: OF,
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: 'A friend gave {whom} {n:change} [more].',
      change_x: 'A friend gave {whom} some [more].',
      result: 'Now {who} has {n:result} {thing}.',
      q_change: 'How many [more] did {who} get?',
    },
    {
      needs: OF,
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: '{who} added {n:change} [more].',
      change_x: '{who} added some [more].',
      result: 'Now {who} has {n:result} {thing} [in all].',
      q_change: 'How many [more] did {who} add?',
    },
    {
      needs: 'object',
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: '{who} picked up {n:change} [more].',
      change_x: '{who} picked up some [more].',
      result: 'Now {who} has {n:result} {thing}.',
      q_change: 'How many [more] did {who} pick up?',
    },
    {
      needs: 'animate',
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: 'Then {n:change} [more] came.',
      change_x: 'Then some [more] came.',
      result: 'Now {who} has {n:result} {thing}.',
      q_change: 'How many [more] came?',
    },
    {
      needs: 'animate',
      start: 'There were {n:start} {thing} {place}.',
      start_x: 'There were some {thing} {place}.',
      change: 'Then {n:change} [more] were bought.',
      change_x: 'Then some [more] were bought.',
      result: 'Now there are {n:result} {thing} [altogether].',
      q_change: 'How many [more] were bought?',
    },
    {
      needs: 'animate',
      start: '{name} had {n:start} {thing} {place}.',
      start_x: '{name} had some {thing} {place}.',
      change: 'Later, {n:change} [more] came.',
      change_x: 'Later, some [more] came.',
      result: 'Now {who} has {n:result} {thing} [in all].',
      q_change: 'How many [more] came later?',
    },
    {
      needs: 'animate',
      start: 'There were {n:start} {thing}.',
      start_x: 'There were some {thing}.',
      change: 'Next, {n:change} [more] were bought.',
      change_x: 'Next, some [more] were bought.',
      result: 'Now there are {n:result} {thing}.',
      q_change: 'How many [more] were bought next?',
    },
  ],
}
joining.templates[5] = joining.templates[4]

takingAway.templates = {
  2: [
    { t: '{n:start} {thing}, then {n:change} go away' },
    { t: '{n:start} [take away] {n:change}' },
    { t: '{n:start} {thing}, {n:change} gone' },
    { t: '{n:start} {thing}, then {name} [gave away] {n:change}', needs: OF },
    { t: '{n:start} {thing}, then {n:change} ran away', needs: 'animate' },
  ],
  3: [
    { t: '{name} had {n:start} {thing} and [gave away] {n:change}.', needs: OF },
    { t: '{name} had {n:start} {thing}, then {n:change} got lost.', needs: OF },
    { t: '{name} had {n:start} {thing} and lost {n:change}.', needs: OF },
    { t: '{name} had {n:start} {thing} and gave {n:change} to a friend.', needs: OF },
    { t: '{name} had {n:start} {thing}, then {n:change} ran away.', needs: 'animate' },
    { t: '{name} had {n:start} {thing}, then {n:change} were sold.', needs: 'animate' },
    { t: '{name} had {n:start} {thing}, then {n:change} went home.', needs: 'animate' },
    { t: '{name} had {n:start} {thing}. Later, {n:change} ran away.', needs: 'animate' },
  ],
  4: [
    {
      needs: OF,
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: '{who} gave {n:change} to a friend.',
      change_x: '{who} gave some to a friend.',
      result: 'Now {who} has {n:result} [left].',
      q_change: 'How many did {who} give to a friend?',
    },
    {
      needs: OF,
      start: 'There were {n:start} {thing} {place}.',
      start_x: 'There were some {thing} {place}.',
      change: '{name} [gave away] {n:change}.',
      change_x: '{name} [gave away] some.',
      result: 'Now there are {n:result} [left].',
      q_change: 'How many did {who} give away?',
    },
    {
      needs: OF,
      start: '{name} had {n:start} {thing} {place}.',
      start_x: '{name} had some {thing} {place}.',
      change: 'Then {n:change} got lost.',
      change_x: 'Then some got lost.',
      result: 'Now {who} has {n:result} {thing} [left].',
      q_change: 'How many {thing} got lost?',
    },
    {
      needs: OF,
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: '{who} [gave away] {n:change}.',
      change_x: '{who} [gave away] some.',
      result: 'Now {who} has {n:result} [left].',
      q_change: 'How many did {who} give away?',
    },
    {
      needs: 'food',
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: '{who} [ate] {n:change}.',
      change_x: '{who} [ate] some.',
      result: 'Now {who} has {n:result} [left].',
      q_change: 'How many did {who} eat?',
    },
    {
      needs: 'object',
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: '{who} lent {n:change} to a friend.',
      change_x: '{who} lent some to a friend.',
      result: 'Now {who} has {n:result} [left].',
      q_change: 'How many did {who} lend?',
    },
    {
      needs: 'animate',
      start: '{name} had {n:start} {thing}.',
      start_x: '{name} had some {thing}.',
      change: 'Then {n:change} ran away.',
      change_x: 'Then some ran away.',
      result: 'Now {who} has {n:result} [left].',
      q_change: 'How many ran away?',
    },
    {
      needs: 'animate',
      start: 'There were {n:start} {thing} {place}.',
      start_x: 'There were some {thing} {place}.',
      change: 'Then {n:change} were sold.',
      change_x: 'Then some were sold.',
      result: 'Now there are {n:result} [left].',
      q_change: 'How many were sold?',
    },
    {
      needs: 'animate',
      start: '{name} had {n:start} {thing} {place}.',
      start_x: '{name} had some {thing} {place}.',
      change: 'Then {n:change} went home.',
      change_x: 'Then some went home.',
      result: 'Now {who} has {n:result} {thing} [left].',
      q_change: 'How many went home?',
    },
    {
      needs: 'animate',
      start: 'There were {n:start} {thing}.',
      start_x: 'There were some {thing}.',
      change: 'Later, {n:change} ran away.',
      change_x: 'Later, some ran away.',
      result: 'Now there are {n:result} [left].',
      q_change: 'How many ran away later?',
    },
  ],
}
takingAway.templates[5] = takingAway.templates[4]

partWhole.templates = {
  2: [
    { t: '{n:part1} {thing} and {n:part2} {thing}' },
    { t: '{n:part1} here and {n:part2} there' },
    { t: '{n:part1} {k1} and {n:part2} {k2} {thing}' },
    { t: '{n:part1} {k1} {thing}, {n:part2} {k2}' },
  ],
  3: [
    { t: '{name} has {n:part1} {k1} {thing} and {n:part2} {k2} ones.' },
    { t: 'There are {n:part1} {k1} {thing} and {n:part2} {k2} ones.' },
    { t: '{name} has {n:part1} {thing} and {name2} has {n:part2}.' },
    { t: '{name} counts {n:part1} {k1} {thing} and {n:part2} {k2} ones.' },
  ],
  4: [
    {
      part1: '{name} has {n:part1} {thing}.',
      part1_x: '{name} has some {thing}.',
      part2: '{name2} has {n:part2} {thing}.',
      part2_x: '{name2} has some {thing}.',
      whole: '[both] have {n:whole} {thing}.',
      q_whole: 'How many {thing} do they have [altogether]?',
      q_part: 'How many {thing} does {name2} have?',
    },
    {
      part1: 'There are {n:part1} {k1} {thing}.',
      part1_x: 'There are some {k1} {thing}.',
      part2: 'There are {n:part2} {k2} {thing}.',
      part2_x: 'There are some {k2} {thing}.',
      whole: '[altogether] there are {n:whole} {thing}.',
      q_part: 'How many {k2} {thing} are there?',
    },
    {
      part1: '{name} has {n:part1} {k1} {thing}.',
      part1_x: '{name} has some {k1} {thing}.',
      part2: '{who} also has {n:part2} {k2} {thing}.',
      part2_x: '{who} also has some {k2} {thing}.',
      whole: '{who} has {n:whole} {thing} [in all].',
      q_part: 'How many {k2} {thing} does {who} have?',
    },
    {
      part1: '{name} has {n:part1} {k1} {thing}.',
      part1_x: '{name} has some {k1} {thing}.',
      part2: '{name2} has {n:part2} {k2} {thing}.',
      part2_x: '{name2} has some {k2} {thing}.',
      whole: '[both] have {n:whole} {thing}.',
      q_part: 'How many {k2} {thing} does {name2} have?',
    },
  ],
}
partWhole.templates[5] = partWhole.templates[4]

comparing.templates = {
  2: [
    { t: '{name}: {n:big} {thing}. {name2}: {n:small}.' },
    { t: '{name} has {n:big}, {name2} has {n:small}' },
    { t: '{n:big} {thing} here and {n:small} there' },
    { t: '{n:big} {thing} and {n:small} {thing}, side by side' },
  ],
  3: [
    { t: '{name} has {n:big} {thing} and {name2} has {n:small}.' },
    { t: '{name} has {n:big} {thing}. {name2} has {n:small}.' },
    { t: '{name2} has {n:small} {thing} and {name} has {n:big}.' },
    { t: '{name} counts {n:big} {thing} and {name2} counts {n:small}.' },
  ],
  4: [
    {
      big: '{name} has {n:big} {thing}.',
      small: '{name2} has {n:small} {thing}.',
      q_diff: '[how many more] {thing} does {name} have than {name2}?',
    },
    {
      big: '{name} has {n:big} {thing} {place}.',
      small: '{name2} has {n:small}.',
      q_diff: 'How many [fewer] {thing} does {name2} have than {name}?',
    },
    {
      big: '{name} has {n:big} {thing}, [more than] {name2}.',
      small: '{name2} has {n:small}.',
      q_diff: 'How many [fewer] {thing} does {name2} have than {name}?',
    },
    {
      big: '{name} has {n:big} {thing}.',
      small: '{name2} has {n:small}, [fewer than] {name}.',
      q_diff: '[how many more] {thing} does {name} have than {name2}?',
    },
  ],
}
comparing.templates[5] = comparing.templates[4]

equalGroups.templates = {
  2: [
    { t: '{n:groups} {cs} of {n:size} {thing}' },
    { t: '{n:groups} [groups of] {n:size} {thing}' },
    { t: '{n:groups} {cs}, [each] with {n:size} {thing}' },
    { t: '{n:groups} {cs}: {n:size} {thing} [in every] {c}' },
    { t: '{n:size} {thing} [per] {c}, {n:groups} {cs}' },
  ],
  3: [
    { t: '{name} has {n:groups} {cs}, [each] with {n:size} {thing}.' },
    { t: '{name} has {n:groups} {cs} with {n:size} {thing} [in every] {c}.' },
    { t: 'There are {n:groups} {cs} with {n:size} {thing} in [each] {c}.' },
    { t: '{name} puts {n:size} {thing} in [each] of {n:groups} {cs}.', needs: OF },
    { t: '{name} keeps {n:size} {thing} in [each] of {n:groups} {cs}.', needs: 'animate' },
  ],
  4: [
    {
      needs: OF,
      groups: '{name} has {n:groups} {cs} {place}.',
      size: '[each] {c} has {n:size} {thing}.',
      q_result: 'How many {thing} does {who} have [altogether]?',
    },
    {
      groups: 'There are {n:groups} {cs} {place}.',
      size: '[in every] {c} there are {n:size} {thing}.',
      q_result: 'How many {thing} are there [altogether]?',
    },
    {
      needs: OF,
      groups: '{name} has {n:groups} {cs}.',
      size: '{who} puts {n:size} {thing} in [each] {c}.',
      q_result: 'How many {thing} does {who} have [in all]?',
    },
    {
      needs: 'animate',
      groups: '{name} has {n:groups} {cs} {place}.',
      size: 'There are {n:size} {thing} in [each] {c}.',
      q_result: 'How many {thing} are there [altogether]?',
    },
    {
      needs: OF,
      groups: '{name} brings {n:groups} {cs}.',
      size: 'In [each] {c} there are {n:size} {thing}.',
      q_result: 'How many {thing} are there [in all]?',
    },
  ],
}
equalGroups.templates[5] = equalGroups.templates[4]

// Sharing: told in time order (the total, then who shares it). What each one gets is asked, never told.
sharing.templates = {
  2: [
    { t: '{n:total} {thing} to share [equally] among {n:groups} {cs}' },
    { t: 'Share {n:total} {thing} [equally] among {n:groups} {cs}' },
    { t: '{n:total} {thing} shared [equally] among {n:groups} {cs}' },
    { t: '{n:groups} {cs} share {n:total} {thing} [equally]' },
  ],
  3: [
    { t: '{name} [shares] {n:total} {thing} [equally] among {n:groups} {cs}.' },
    { t: '{name} divides {n:total} {thing} [equally] among {n:groups} {cs}.' },
    { t: 'There are {n:total} {thing} for {n:groups} {cs} to share [equally].' },
    { t: 'Share {n:total} {thing} [equally] among {n:groups} {cs}.' },
  ],
  4: [
    {
      total: '{name} has {n:total} {thing} {place}.',
      groups: '{who} [shares] them [equally] among {n:groups} {cs}.',
      q_each: 'How many {thing} does [each] {c} get?',
    },
    {
      total: 'There are {n:total} {thing} {place}.',
      groups: '{name} [shares] them [equally] among {n:groups} {cs}.',
      q_each: 'How many {thing} will [each] {c} get?',
    },
    {
      total: '{name} has {n:total} {thing}.',
      groups: 'To be [fair], {who} gives each of {n:groups} {cs} the same.',
      q_each: 'How many {thing} does [each] {c} get?',
    },
    {
      total: '{name} brings {n:total} {thing}.',
      groups: '{who} [shares] them [equally] among {n:groups} {cs}.',
      q_each: 'How many {thing} does [each] {c} get?',
    },
  ],
}
sharing.templates[5] = sharing.templates[4]

export const MATHS_STORY_TYPES: MathsStoryType[] = [joining, takingAway, partWhole, comparing, equalGroups, sharing]
export const STORY_TYPE_BY_ID = new Map(MATHS_STORY_TYPES.map((t) => [t.id, t]))

/** Plain data for the catalog (no templates, only how many there are per ladder level). */
export const describeStoryType = (t: MathsStoryType) => ({
  id: t.id,
  label: t.label,
  roles: t.roles,
  pictureModel: t.pictureModel,
  grades: t.grades,
  unknownsByGrade: t.unknownsByGrade,
  operations: t.operations,
  equation: t.equation,
  nonResultMinLevel: NON_RESULT_MIN_LEVEL,
  patternCounts: Object.fromEntries(Object.entries(t.templates).map(([lvl, list]) => [lvl, (list ?? []).length])),
})
