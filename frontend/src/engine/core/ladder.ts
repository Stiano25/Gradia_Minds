import type { WordLadderLevel } from './types'

/** The word ladder, the same for every subject. Which grades each level fits is part of the catalog. */
export const WORD_LADDER: (WordLadderLevel & { grades: number[] })[] = [
  { level: 0, id: 'symbols', label: 'Symbols only', short: 'Numbers and signs only', grades: [1, 2, 3] },
  { level: 1, id: 'symbols_chip', label: 'Symbols and a word', short: 'Symbols with one word chip', grades: [1, 2, 3] },
  { level: 2, id: 'phrase', label: 'Short phrase', short: 'A few words', grades: [1, 2, 3] },
  { level: 3, id: 'sentence', label: 'One sentence and a question', short: 'One sentence, then the question', grades: [1, 2, 3] },
  { level: 4, id: 'story', label: 'Two-sentence story', short: 'Two sentences, then the question', grades: [1, 2, 3] },
  { level: 5, id: 'harder', label: 'Harder wording', short: 'Question first, numbers as words, an extra number', grades: [1, 2, 3] },
  { level: 6, id: 'build', label: 'Build your own story', short: 'The child makes a story for the numbers', grades: [2, 3] },
]
