import type { RoutineStep } from '../../core/types'

/** The "digest the question" routine, in maths words. */
export const MATHS_ROUTINE: (RoutineStep & { grades: number[] })[] = [
  { id: 'see', label: 'Look and read', short: 'Look', grades: [1, 2, 3] },
  { id: 'find_numbers', label: 'Find the numbers', short: 'Numbers', grades: [1, 2, 3] },
  { id: 'what_asked', label: 'What is asked?', short: 'Asked', grades: [1, 2, 3] },
  { id: 'which_story', label: 'Bigger, smaller or a whole?', short: 'Story', grades: [1, 2, 3] },
  { id: 'build', label: 'Build it', short: 'Build', grades: [1, 2, 3] },
  { id: 'check', label: 'Check it', short: 'Check', grades: [1, 2, 3] },
]
