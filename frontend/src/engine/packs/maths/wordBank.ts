/**
 * Maths word bank: the small words that tell a child what a story is doing.
 * Each word has a child-friendly meaning, the story types it belongs to, what the picture shows,
 * the sign it suggests, a caution for tricky words, and a Kiswahili word where we are sure.
 * Mirrors backend/engine/packs/maths/wordBank.js.
 */
export type WordBankEntry = {
  id: string
  word: string
  meaning: string
  /** Story types the word belongs to. Empty = not used in a story type. */
  storyTypes: string[]
  /** What the picture shows for this word. */
  pictureCue: string
  sign: '+' | '-' | '×' | '÷' | null
  caution: string
  /** Kiswahili. Empty when not yet sure. */
  sw: string
  grades: number[]
}

const W = (
  word: string,
  meaning: string,
  storyTypes: string[],
  pictureCue: string,
  sign: '+' | '-' | '×' | '÷' | null,
  sw: string,
  caution = ''
): WordBankEntry => ({ id: word.replace(/ /g, '_'), word, meaning, storyTypes, pictureCue, sign, caution, sw, grades: [1, 2, 3] })

export const WORD_BANK: WordBankEntry[] = [
  W('altogether', 'All of them put together.', ['joining', 'part_whole', 'equal_groups'], 'groups_merge', '+', 'jumla'),
  W('in all', 'All of them counted together.', ['joining', 'part_whole', 'equal_groups'], 'groups_merge', '+', 'jumla'),
  W('more', 'Some others come, so there are extra.', ['joining'], 'group_grows', '+', 'zaidi', 'Later, "more" can also mean "more than", which compares two groups.'),
  W('total', 'The number you get when all are counted.', ['joining', 'part_whole'], 'whole_bar', '+', 'jumla'),
  W('left', 'What is still there after some go.', ['taking_away'], 'group_shrinks', '-', 'baki', 'It also means a side (left and right). Here it means what stays.'),
  W('take away', 'Remove some from the group.', ['taking_away'], 'cross_out', '-', 'ondoa'),
  W('gave away', 'Some went to someone else, so there are fewer.', ['taking_away'], 'cross_out', '-', 'alitoa'),
  W('ate', 'Some were eaten, so there are fewer.', ['taking_away'], 'cross_out', '-', 'alikula', 'Only for food.'),
  W('fewer', 'Not as many as another group.', ['comparing'], 'compare_gap', '-', '', 'It names the smaller group, but the answer is still the gap between the two groups.'),
  W('more than', 'This group has extra. It is bigger than the other group.', ['comparing'], 'compare_gap', null, '', 'Not the same as "more", where some others come. Here nobody comes. We look at two groups.'),
  W('fewer than', 'This group is not as big as the other group.', ['comparing'], 'compare_gap', null, '', 'Use "fewer" for things you can count. "Less" is for things you pour or measure.'),
  W('less than', 'Smaller than another number or group.', ['comparing'], 'compare_gap', null, '', 'We say "less than" for numbers: 5 is less than 7. For things we count we say "fewer than".'),
  W('how many more', 'Asks for the gap: how many extra the bigger group has.', ['comparing'], 'compare_gap', '-', '', 'Nobody gets any more here, so we do not add. We find the gap by taking the small number from the big number.'),
  W('difference', 'The gap between two numbers: how much bigger one is than the other.', ['comparing'], 'compare_gap', '-', '', 'We find it by taking the small number from the big number.'),
  W('each', 'Every one of the groups. Every group has the same number.', ['equal_groups', 'sharing'], 'equal_groups', '×', 'kila', 'It tells the size of one group. The groups are all the same size.'),
  W('groups of', 'Some groups, and every group has the same number in it.', ['equal_groups'], 'equal_groups', '×', '', '3 groups of 4 means 4 and 4 and 4.'),
  W('in every', 'In each one of the groups. The same number goes in every group.', ['equal_groups'], 'equal_groups', '×', 'katika kila'),
  W('per', 'For each one. 4 per basket means 4 in every basket.', ['equal_groups'], 'equal_groups', '×', '', 'It also shows up in "per day" and "per week". Here it means in each group.'),
  W('shares', 'Gives out the things so that everyone gets some.', ['sharing'], 'sharing', '÷', '', 'Sharing is fair only when everyone gets the same number.'),
  W('equally', 'The same for everyone. Nobody gets more than the others.', ['sharing'], 'sharing', '÷', 'kwa usawa'),
  W('among', 'Shared out to each one of the group.', ['sharing'], 'sharing', '÷', '', 'We share among 3 friends, so there are 3 shares.'),
  W('between', 'Shared out to each one of two (or a few).', ['sharing'], 'sharing', '÷', '', 'Used when sharing with two. For three or more we say "among".'),
  W('fair', 'Everyone gets the same, so nobody has more.', ['sharing'], 'sharing', '÷', '', 'A fair share means equal shares.'),
  W('both', 'The two of them together.', ['part_whole'], 'whole_bar', '+', 'wote wawili'),
  W('some are', 'A part of the whole has this thing.', ['part_whole'], 'bar_part', null, 'baadhi ni'),
  W('the rest', 'The other part that is left over.', ['part_whole'], 'bar_part_other', '-', 'zilizobaki'),
  W('how many are', 'Asks for the size of one part.', ['part_whole'], 'bar_part', null, 'ni ngapi'),
]

export const WORD_BANK_BY_ID = new Map(WORD_BANK.map((w) => [w.id, w]))
