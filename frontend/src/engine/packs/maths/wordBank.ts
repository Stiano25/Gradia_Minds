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
  /** Story types the word belongs to. Empty = for a later story type (compare). */
  storyTypes: string[]
  /** What the picture shows for this word. */
  pictureCue: string
  sign: '+' | '-' | null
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
  sign: '+' | '-' | null,
  sw: string,
  caution = ''
): WordBankEntry => ({ id: word.replace(/ /g, '_'), word, meaning, storyTypes, pictureCue, sign, caution, sw, grades: [1, 2, 3] })

export const WORD_BANK: WordBankEntry[] = [
  W('altogether', 'All of them put together.', ['joining', 'part_whole'], 'groups_merge', '+', 'jumla'),
  W('in all', 'All of them counted together.', ['joining', 'part_whole'], 'groups_merge', '+', 'jumla'),
  W('more', 'Some others come, so there are extra.', ['joining'], 'group_grows', '+', 'zaidi', 'Later, "more" can also mean "more than", which compares two groups.'),
  W('total', 'The number you get when all are counted.', ['joining', 'part_whole'], 'whole_bar', '+', 'jumla'),
  W('left', 'What is still there after some go.', ['taking_away'], 'group_shrinks', '-', 'baki', 'It also means a side (left and right). Here it means what stays.'),
  W('take away', 'Remove some from the group.', ['taking_away'], 'cross_out', '-', 'ondoa'),
  W('gave away', 'Some went to someone else, so there are fewer.', ['taking_away'], 'cross_out', '-', 'alitoa'),
  W('ate', 'Some were eaten, so there are fewer.', ['taking_away'], 'cross_out', '-', 'alikula', 'Only for food.'),
  W('fewer', 'Not as many as another group.', [], 'compare_gap', '-', '', 'For comparing two groups. Not used in stories yet.'),
  W('both', 'The two of them together.', ['part_whole'], 'whole_bar', '+', 'wote wawili'),
  W('some are', 'A part of the whole has this thing.', ['part_whole'], 'bar_part', null, 'baadhi ni'),
  W('the rest', 'The other part that is left over.', ['part_whole'], 'bar_part_other', '-', 'zilizobaki'),
  W('how many are', 'Asks for the size of one part.', ['part_whole'], 'bar_part', null, 'ni ngapi'),
]

export const WORD_BANK_BY_ID = new Map(WORD_BANK.map((w) => [w.id, w]))
