import type { ParentWeeklyReport } from '@/lib/api'
import type { ParentChild } from '@/types'
import type { SubjectSummary } from './parentHomeData'

/**
 * Made-up data for the dev-only preview (`/parent?sample=1`, development builds only),
 * so Stiano can see every state on localhost. None of this is real and none of it ships.
 */

export interface WalkthroughData {
  lessonTitle: string
  needFor?: string
  question: string
  tries?: { wrong: number; total: number }
  /** The child's working, rebuilt from the known mistake pattern (not the child's own writing). Sample only. */
  wrongLines?: string[]
  wrongMark?: number
  wrongNote?: string
  rule?: string
  check?: { prompt: string; options: { label: string; correct: boolean }[] }
  fixLines?: string[]
  ask?: string
  topic?: string
  fixTitle?: string
  rightWhy?: string
  listenFor?: string
  askLine?: string
  nextLessonTitle?: string
  practice?: { q: string; a: string }[]
  /** Set for real families only: built from the child's saved answer and the lesson file. */
  real?: {
    typedAnswer: string
    /** The child's mistake, worded for the parent ("added the tops and the bottoms"). */
    did: string
    /** Why that gives a wrong answer. */
    reason: string
    /** The lesson's steps for this question. */
    why: string[]
    answer: string
    /** The lesson that needs help, when it is an earlier one than the lesson the question came from. */
    gapTitle: string | null
  }
}

export type SampleWalkthrough = WalkthroughData &
  Required<Pick<WalkthroughData, 'wrongLines' | 'wrongMark' | 'wrongNote' | 'rule' | 'check' | 'fixLines' | 'ask' | 'practice'>>

export const SAMPLE_WALKTHROUGH: SampleWalkthrough = {
  lessonTitle: 'Combined operations on fractions with brackets',
  needFor: '{name} needs this for the next lesson, brackets with fractions.',
  question: '2/3 + 1/2 × 3/4',
  tries: { wrong: 6, total: 9 },
  wrongLines: ['2/3 + 1/2 = 7/6', '7/6 × 3/4 = 7/8'],
  wrongMark: 0,
  wrongNote: 'added first',
  rule: '× and ÷ come before + and −',
  check: {
    prompt: 'Which part comes first?',
    options: [
      { label: '2/3 + 1/2', correct: false },
      { label: '1/2 × 3/4', correct: true },
    ],
  },
  fixLines: ['1/2 × 3/4 = 3/8', '2/3 + 3/8 = 1 1/24'],
  topic: 'Fractions',
  fixTitle: 'Do the × part first, then the +',
  rightWhy: 'Yes. The × part goes first, even though + comes first in the line.',
  listenFor: 'the × part, 1/2 × 3/4',
  askLine: 'Which part do you do first?',
  ask: 'Give {name} this question and ask: which part do you do first?',
  nextLessonTitle: 'Subtracting integers',
  practice: [
    { q: '1/2 + 1/3 × 3/4', a: '3/4' },
    { q: '3/4 − 1/2 × 1/2', a: '1/2' },
    { q: '1/5 + 2/3 × 3/5', a: '3/5' },
  ],
}

export const SAMPLE_CHILDREN: (ParentChild & { avatar?: string | null })[] = [
  { id: 'sample-amani', name: 'Amani', email: '', grade: '7', avatar: 'scientist' },
  { id: 'sample-zuri', name: 'Zuri', email: '', grade: '7', avatar: 'ranger' },
  { id: 'sample-baraka', name: 'Baraka', email: '', grade: '9', avatar: 'astronaut' },
]

const report = (id: string, name: string, practiceDays: number, families: ParentWeeklyReport['families'], roundsThisWeek?: number): ParentWeeklyReport => ({
  child: { id, name, grade: null },
  weekStart: '2026-12-14',
  weekEnd: '2026-12-20',
  practiceDays,
  targetDays: 4,
  roundsThisWeek,
  targetRounds: roundsThisWeek == null ? undefined : 8,
  families,
  action: null,
})

const fam = (
  familyId: string,
  familyName: string,
  status: ParentWeeklyReport['families'][number]['status'],
  gapSkills: string[] = [],
): ParentWeeklyReport['families'][number] => ({
  familyId,
  familyName,
  familyNameSw: familyName,
  status,
  gapSkills,
  latestActivityAt: '2026-12-18T10:00:00.000Z',
})

export const SAMPLE_REPORTS: Record<string, ParentWeeklyReport> = {
  'sample-amani': report('sample-amani', 'Amani', 3, [
    fam('FRAC', 'Fractions', 'likely_gap', ['Combined operations on fractions with brackets']),
    fam('RATIO', 'Ratio', 'on_track'),
  ], 3),
  'sample-zuri': report('sample-zuri', 'Zuri', 1, [fam('FRAC', 'Fractions', 'likely_gap', ['Order of steps'])], 9),
  'sample-baraka': report('sample-baraka', 'Baraka', 0, []),
}

type Sub = Omit<SubjectSummary, 'topics'> & { topics?: SubjectSummary['topics'] }
const withTopics = (map: Record<string, Sub[]>): Record<string, SubjectSummary[]> =>
  Object.fromEntries(Object.entries(map).map(([id, list]) => [id, list.map((s) => ({ ...s, topics: s.topics || [] }))]))

export const SAMPLE_SUBJECTS: Record<string, SubjectSummary[]> = withTopics({
  'sample-amani': [
    {
      key: 'maths', name: 'Maths', total: 94, started: 26, mastered: 11,
      gaps: ['Order of steps', 'Subtracting integers'],
      mistakes: {
        'Order of steps': [
          { label: 'added first', count: 6 },
          { label: 'worked left to right', count: 2 },
          { label: 'skipped the brackets', count: 1 },
        ],
        'Subtracting integers': [
          { label: 'added instead of subtracting', count: 4 },
          { label: 'lost the minus sign', count: 3 },
        ],
      },
      lessons: [
        { title: 'Order of steps', state: 'help' },
        { title: 'Subtracting integers', state: 'help' },
        { title: 'Ratio and proportion', state: 'way' },
        { title: 'Equivalent fractions', state: 'way' },
        { title: 'Adding integers', state: 'mastered' },
        { title: 'Place value to millions', state: 'mastered' },
      ],
      topics: [
        { name: 'Fractions', status: 'likely_gap', gaps: ['Order of steps'] },
        { name: 'Ratio', status: 'on_track', gaps: [] },
      ],
    },
    {
      key: 'english', name: 'English', total: 30, started: 14, mastered: 5, gaps: ['Past tense of irregular verbs'],
      lessons: [{ title: 'Past tense of irregular verbs', state: 'help' }, { title: 'Writing a letter', state: 'way' }],
    },
    {
      key: 'science', name: 'Integrated Science', total: 40, started: 12, mastered: 5, gaps: ['Separating mixtures'],
      lessons: [{ title: 'Separating mixtures', state: 'help' }, { title: 'The water cycle', state: 'way' }],
    },
    { key: 'kiswahili', name: 'Kiswahili', total: 28, started: 9, mastered: 4, gaps: [], lessons: [{ title: 'Msamiati', state: 'way' }] },
  ],
  'sample-zuri': [
    { key: 'maths', name: 'Maths', total: 134, started: 10, mastered: 0, gaps: ['Order of steps'], lessons: [{ title: 'Order of steps', state: 'help' }, { title: 'Whole numbers', state: 'way' }] },
  ],
  'sample-baraka': [
    {
      key: 'maths', name: 'Maths', total: 105, started: 18, mastered: 2,
      gaps: ['Subtracting integers', 'Decimals on a number line'],
      lessons: [
        { title: 'Subtracting integers', state: 'help' },
        { title: 'Decimals on a number line', state: 'help' },
        { title: 'Adding integers', state: 'mastered' },
      ],
    },
  ],
})
