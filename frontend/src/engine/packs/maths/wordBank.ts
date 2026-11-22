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
  W('more', 'Others come. There are extra.', ['joining'], 'group_grows', '+', 'zaidi', 'Later: "more than".'),
  W('total', 'The number counted all.', ['joining', 'part_whole'], 'whole_bar', '+', 'jumla'),
  W('left', 'What stays after some go.', ['taking_away'], 'group_shrinks', '-', 'baki', 'Not a side. What stays.'),
  W('take away', 'Remove some from the group.', ['taking_away'], 'cross_out', '-', 'ondoa'),
  W('gave away', 'Some went away. Fewer now.', ['taking_away'], 'cross_out', '-', 'alitoa'),
  W('ate', 'Some were eaten. Fewer now.', ['taking_away'], 'cross_out', '-', 'alikula', 'Only for food.'),
  W('fewer', 'Not as many as another.', ['comparing'], 'compare_gap', '-', '', 'Smaller group. Find the gap.'),
  W('more than', 'This group has extra.', ['comparing'], 'compare_gap', null, '', 'No one comes. Compare groups.'),
  W('fewer than', 'This group is smaller.', ['comparing'], 'compare_gap', null, '', 'Use it for counting things.'),
  W('less than', 'Smaller than another group.', ['comparing'], 'compare_gap', null, '', 'Say "fewer than" for things.'),
  W('how many more', 'Asks for the gap.', ['comparing'], 'compare_gap', '-', '', 'Do not add. Take away.'),
  W('difference', 'The gap between two numbers.', ['comparing'], 'compare_gap', '-', '', 'Take small from big.'),
  W('each', 'Every one. Same each.', ['equal_groups', 'sharing'], 'equal_groups', '×', 'kila', 'The size of one group.'),
  W('groups of', 'Groups with the same number.', ['equal_groups'], 'equal_groups', '×', '', '3 groups of 4 means 4+4+4.'),
  W('in every', 'In each group.', ['equal_groups'], 'equal_groups', '×', 'katika kila'),
  W('per', '4 in each basket.', ['equal_groups'], 'equal_groups', '×', '', 'It means each group.'),
  W('shares', 'Gives out so all get.', ['sharing'], 'sharing', '÷', '', 'Fair means the same.'),
  W('equally', 'The same for everyone.', ['sharing'], 'sharing', '÷', 'kwa usawa'),
  W('among', 'Shared out to each one.', ['sharing'], 'sharing', '÷', '', '3 friends make 3 shares.'),
  W('between', 'Shared out to two.', ['sharing'], 'sharing', '÷', '', 'For 3 or more: "among".'),
  W('fair', 'Everyone gets the same.', ['sharing'], 'sharing', '÷', '', 'A fair share is equal.'),
  W('both', 'The two of them together.', ['part_whole'], 'whole_bar', '+', 'wote wawili'),
  W('some are', 'Part of the whole.', ['part_whole'], 'bar_part', null, 'baadhi ni'),
  W('the rest', 'The other part left.', ['part_whole'], 'bar_part_other', '-', 'zilizobaki'),
  W('how many are', 'Asks for one part.', ['part_whole'], 'bar_part', null, 'ni ngapi'),
]

export const WORD_BANK_BY_ID = new Map(WORD_BANK.map((w) => [w.id, w]))
