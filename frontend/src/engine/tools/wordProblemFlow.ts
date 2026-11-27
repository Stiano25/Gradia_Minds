/**
 * Pure helpers for the word-problem tool: which routine steps a ladder level uses, which picture
 * cards to offer, which numbers are the right ones, and what lights up for a word.
 */
import type { RoutineStepId } from '../core/types'
import type { Story } from '../packs/maths/storyMaker'
import { GROUP_CONTAINERS } from '../packs/maths/storyContent'

/** The routine steps that apply at a ladder level. Lower levels skip steps that do not apply. */
export const stepsForLevel = (level: number): RoutineStepId[] => {
  if (level <= 1) return ['build', 'check']
  if (level === 2) return ['find_numbers', 'which_story', 'build', 'check']
  if (level >= 6) return ['which_story', 'build']
  return ['see', 'find_numbers', 'what_asked', 'which_story', 'build', 'check']
}

/** The picture models a child chooses between. */
export const PICTURE_CHOICES: { model: string; label: string }[] = [
  { model: 'join_groups', label: 'Some, then more come' },
  { model: 'take_away', label: 'Some, then some go' },
  { model: 'part_whole_bar', label: 'Parts make a whole' },
  { model: 'compare_bars', label: 'Compare two groups' },
  { model: 'equal_groups', label: 'Equal groups' },
  { model: 'sharing', label: 'Sharing equally' },
]

/** The role the question asks for. */
export const roleOfUnknown = (story: Story): string => (story.unknown === 'part' ? 'part2' : story.unknown)

/** Roles whose numbers the child needs (the unknown role is the answer, so it is not needed). */
export const knownRoles = (story: Story, order: string[]) => order.filter((r) => r !== roleOfUnknown(story))

/** Number chips for building the sum: the needed numbers, the extra number if there is one, and a decoy. Same story, same order. */
export const numberChips = (story: Story, needed: number[]): number[] => {
  const set = new Set<number>(needed)
  if (story.distractorNumber !== undefined) set.add(story.distractorNumber)
  let decoy = needed[0] + 1
  while (set.has(decoy) || decoy === story.answer) decoy++
  set.add(decoy)
  const list = [...set].sort((x, y) => x - y)
  const shift = story.seed % list.length
  return [...list.slice(shift), ...list.slice(0, shift)]
}

export type Hot = { roles: string[]; sign: boolean }
export const NO_HOT: Hot = { roles: [], sign: false }

/** What lights up in the picture for a word from the word bank. */
export const hotForWord = (storyType: string, wordId: string, unknownRole: string): Hot => {
  if (storyType === 'comparing') {
    if (wordId === 'how_many_more' || wordId === 'difference') return { roles: ['diff'], sign: true }
    if (wordId === 'more_than') return { roles: ['big'], sign: false }
    return { roles: ['small'], sign: false }
  }
  if (storyType === 'part_whole') {
    if (wordId === 'some_are') return { roles: ['part1'], sign: false }
    if (wordId === 'the_rest') return { roles: ['part2'], sign: false }
    if (wordId === 'how_many_are') return { roles: [unknownRole], sign: false }
    return { roles: ['whole'], sign: true }
  }
  if (storyType === 'equal_groups') {
    if (wordId === 'groups_of') return { roles: ['groups'], sign: true }
    if (wordId === 'altogether' || wordId === 'in_all') return { roles: ['result'], sign: true }
    return { roles: ['size'], sign: false }
  }
  if (storyType === 'sharing') {
    if (wordId === 'among' || wordId === 'between') return { roles: ['groups'], sign: true }
    if (wordId === 'each') return { roles: ['each'], sign: false }
    return { roles: ['total'], sign: true }
  }
  if (storyType === 'joining') {
    if (wordId === 'more') return { roles: ['change'], sign: true }
    return { roles: ['result'], sign: true }
  }
  if (wordId === 'left') return { roles: ['result'], sign: false }
  return { roles: ['change'], sign: true }
}

export const joinNumbers = (list: number[]) => (list.length <= 2 ? list.join(' and ') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`)

/** The frames a level-6 child fills: one line per role, with a blank where the number goes. */
export const buildFrames = (story: Story, thing: string, order: string[]): { role: string; before: string; after: string }[] => {
  const [a, b] = story.names
  if (story.storyType === 'equal_groups') {
    const box = GROUP_CONTAINERS[story.thingId] ?? { one: 'group', many: 'groups' }
    return [
      { role: order[0], before: `${a} has `, after: ` ${box.many}.` },
      { role: order[1], before: `Each ${box.one} has `, after: ` ${thing}.` },
      { role: order[2], before: `${a} has `, after: ` ${thing} altogether.` },
    ]
  }
  if (story.storyType === 'sharing')
    return [
      { role: order[0], before: `${a} has `, after: ` ${thing}.` },
      { role: order[1], before: `${a} shares them equally among `, after: ' friends.' },
      { role: order[2], before: 'Each friend gets ', after: ` ${thing}.` },
    ]
  if (story.storyType === 'joining')
    return [
      { role: order[0], before: `${a} had `, after: ` ${thing}.` },
      { role: order[1], before: `${a} got `, after: ' more.' },
      { role: order[2], before: `Now ${a} has `, after: '.' },
    ]
  if (story.storyType === 'taking_away')
    return [
      { role: order[0], before: `${a} had `, after: ` ${thing}.` },
      { role: order[1], before: `${a} gave away `, after: '.' },
      { role: order[2], before: `Now ${a} has `, after: ' left.' },
    ]
  if (story.storyType === 'comparing')
    return [
      { role: order[0], before: `${a} has `, after: ` ${thing}.` },
      { role: order[1], before: `${b} has `, after: ` ${thing}.` },
      { role: order[2], before: `${a} has `, after: ' more.' },
    ]
  return [
    { role: order[0], before: `${a} has `, after: ` ${thing}.` },
    { role: order[1], before: `${b} has `, after: ` ${thing}.` },
    { role: order[2], before: 'Both have ', after: `.` },
  ]
}
