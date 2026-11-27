/**
 * Fraction strips: a whole strip with strips for halves, quarters (and eighths in Grade 3) stacked below it, all the same whole and
 * lined up. The child touches parts and sees that parts of different strips can be the same length:
 *   strips_quarters: 2 quarters are as long as 1 half. Grades 2 and 3.
 *   strips_eighths:  2 eighths are as long as 1 quarter, and 4 eighths are as long as 1 half. Grade 3 only.
 * Unit fractions are named; "same length" is shown on the strips. Pure logic.
 * Mirrors backend/engine/packs/maths/fractions/strips.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a half is h0, h1; a quarter q0 to q3; an eighth e0 to e7 (left to right).
 */
import { choose, fresh, gradeOf, numberOptions, tapPoint, watch, type NsStep } from '../numberSense/shared'
import type { FrSceneBase, FrSceneOptions } from './shared'

export type StripsTask = 'strips_quarters' | 'strips_eighths'
export const STRIPS_TASKS: StripsTask[] = ['strips_quarters', 'strips_eighths']

export type StripsScene = FrSceneBase & {
  tool: 'fraction_strips'
  task: StripsTask
  /** The strips from top to bottom as parts counts: [1, 2, 4] or [1, 2, 4, 8]. */
  rows: number[]
  /** The half the tool talks about (0 or 1), the quarter inside it that is used for eighths (0 to 3). */
  half: number
  quarter: number
  /** The eighth the child touches (strips_eighths). */
  eighth: number
}

export const STRIP_RULE = 'The strips are the same whole. Parts that are the same length are the same amount.'

export const stripId = (row: number, i: number) => `${row === 2 ? 'h' : row === 4 ? 'q' : 'e'}${i}`

export const stripsScene = (o: FrSceneOptions): StripsScene => {
  const grade = gradeOf(o.grade)
  const asked: StripsTask = STRIPS_TASKS.includes(o.task as StripsTask) ? (o.task as StripsTask) : 'strips_quarters'
  const task: StripsTask = asked === 'strips_eighths' && grade < 3 ? 'strips_quarters' : asked
  const level = task === 'strips_eighths' ? 1 : 0
  const half = Math.floor(fresh(o.seed, 'fs-half')() * 2)
  const quarter = Math.floor(fresh(o.seed, 'fs-quarter')() * 4)
  const eighth = Math.floor(fresh(o.seed, 'fs-eighth')() * 8)
  const rows = task === 'strips_eighths' ? [1, 2, 4, 8] : [1, 2, 4]
  const steps: NsStep[] = []

  if (task === 'strips_quarters') {
    steps.push(watch('fs_intro', 'One whole strip. Under it are two halves and four quarters. Every strip is the same whole.', 3400))
    steps.push({
      id: 'fs_half',
      kind: 'tap',
      say: 'Touch one half.',
      after: 'One half is one of two equal parts.',
      point: tapPoint('fs_tap_half', 'Which part is one half?', 'A half is one of two equal parts.'),
      target: () => stripId(2, half),
      check: (id) => (id === 'h0' || id === 'h1' ? null : 'That is not a half. A half is one of the two long parts.'),
    })
    steps.push({
      id: 'fs_quarter',
      kind: 'tap',
      say: 'Touch one quarter.',
      after: 'One quarter is one of four equal parts.',
      point: tapPoint('fs_tap_quarter', 'Which part is one quarter?', 'A quarter is one of four equal parts.'),
      target: () => stripId(4, half * 2),
      check: (id) => (/^q[0-3]$/.test(id) ? null : 'That is not a quarter. A quarter is one of the four short parts.'),
    })
    const options = numberOptions(2, [1, 4, 3], 1)
    steps.push(
      choose({
        id: 'fs_quarters_in_half',
        prompt: 'How many quarters are as long as one half?',
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: '2',
        reasons: Object.fromEntries(
          options.map((x) => [
            String(x),
            x === 2 ? 'Yes. Two quarters are as long as one half. 2 quarters = 1 half.' : x === 4 ? 'Four quarters make the whole strip, not one half.' : 'One quarter is shorter than one half. We need more quarters.',
          ])
        ),
        rule: STRIP_RULE,
        after: '2 quarters = 1 half.',
      })
    )
    steps.push(watch('fs_done', 'Two quarters are as long as one half. 2 quarters = 1 half. Same length, two names.', 3400))
  } else {
    steps.push(watch('fs_intro', 'One whole strip. Under it are halves, quarters and eighths. Every strip is the same whole.', 3400))
    steps.push({
      id: 'fs_eighth',
      kind: 'tap',
      say: 'Touch one eighth.',
      after: 'One eighth is one of eight equal parts.',
      point: tapPoint('fs_tap_eighth', 'Which part is one eighth?', 'An eighth is one of eight equal parts.'),
      target: () => stripId(8, eighth),
      check: (id) => (/^e[0-7]$/.test(id) ? null : 'That is not an eighth. An eighth is one of the eight shortest parts.'),
    })
    const inQuarter = numberOptions(2, [1, 4, 3], 1)
    steps.push(
      choose({
        id: 'fs_eighths_in_quarter',
        prompt: 'How many eighths are as long as one quarter?',
        options: inQuarter.map((x) => ({ id: String(x), label: String(x) })),
        correct: '2',
        reasons: Object.fromEntries(
          inQuarter.map((x) => [
            String(x),
            x === 2 ? 'Yes. Two eighths are as long as one quarter. 2 eighths = 1 quarter.' : x === 4 ? 'Four eighths are as long as one half. One quarter is shorter.' : 'One eighth is shorter than one quarter. We need more eighths.',
          ])
        ),
        rule: STRIP_RULE,
        after: '2 eighths = 1 quarter.',
      })
    )
    const inHalf = numberOptions(4, [2, 8, 3], 1)
    steps.push(
      choose({
        id: 'fs_eighths_in_half',
        prompt: 'How many eighths are as long as one half?',
        options: inHalf.map((x) => ({ id: String(x), label: String(x) })),
        correct: '4',
        reasons: Object.fromEntries(
          inHalf.map((x) => [
            String(x),
            x === 4 ? 'Yes. Four eighths are as long as one half. 4 eighths = 1 half.' : x === 8 ? 'Eight eighths make the whole strip, not one half.' : 'Two eighths are as long as one quarter. One half is longer, so we need more.',
          ])
        ),
        rule: STRIP_RULE,
        after: '4 eighths = 1 half.',
      })
    )
    steps.push(watch('fs_done', `2 eighths = 1 quarter. 4 eighths = 1 half. Same length, different names.`, 3600))
  }

  return { tool: 'fraction_strips', task, grade, level, seed: o.seed, rows, half, quarter, eighth, steps }
}

