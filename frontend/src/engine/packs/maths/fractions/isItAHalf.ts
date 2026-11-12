/**
 * Is it a half? (or a quarter?) Two wholes of the same kind sit side by side. One is cut into equal parts, the other into the
 * same number of parts that are NOT the same size. The child decides which cut is fair and why the other is not a half.
 *   half_or_not:    two parts.
 *   quarter_or_not: four parts.
 * "No. The parts are not the same size, so it is not a half." Grades 2 and 3. Pure logic.
 * Mirrors backend/engine/packs/maths/fractions/isItAHalf.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: the parts of the unequal whole are p0, p1, ... (the ones the child touches).
 */
import { choose, fresh, gradeOf, tapPoint, watch, type NsStep } from '../numberSense/shared'
import { FR_WHOLE_WORDS, biggestParts, equalCut, frA, frCap, frNumWord, frOne, frPlural, pickWhole, unequalCut, type FrSceneBase, type FrSceneOptions, type FrWholeKind } from './shared'

export type HalfTask = 'half_or_not' | 'quarter_or_not'
export const HALF_TASKS: HalfTask[] = ['half_or_not', 'quarter_or_not']

export type HalfScene = FrSceneBase & {
  tool: 'is_it_a_half'
  task: HalfTask
  /** Parts in each cut: 2 or 4. */
  n: number
  whole: FrWholeKind
  /** Which side has the equal cut. */
  equalSide: 'left' | 'right'
  equal: number[]
  unequal: number[]
  /** The biggest parts of the unequal cut. */
  biggest: number[]
}

export const SAME_SIZE_RULE = 'Only equal parts can be named. Check the sizes first.'

export const halfPartId = (i: number) => `p${i}`

export const halfScene = (o: FrSceneOptions): HalfScene => {
  const grade = gradeOf(o.grade)
  const task: HalfTask = HALF_TASKS.includes(o.task as HalfTask) ? (o.task as HalfTask) : 'half_or_not'
  const level = task === 'quarter_or_not' ? 1 : 0
  const n = task === 'half_or_not' ? 2 : 4
  const whole = pickWhole(o.seed, 'fr-whole')
  const w = FR_WHOLE_WORDS[whole]
  const equalSide: 'left' | 'right' = fresh(o.seed, `fr-side|${n}`)() < 0.5 ? 'left' : 'right'
  const otherSide = equalSide === 'left' ? 'right' : 'left'
  const equal = equalCut(n)
  const unequal = unequalCut(o.seed, n)
  const biggest = biggestParts(unequal)
  const steps: NsStep[] = []
  const side = (s: 'left' | 'right') => `the one on the ${s}`

  steps.push(watch('fr_intro', `Two ${w.plural}. Each is cut into ${frNumWord(n)} parts. One cut is fair. One is not. Look at the sizes.`, 3400))

  steps.push(
    choose({
      id: 'fr_which_equal',
      prompt: `Which ${w.name} is cut into ${frNumWord(n)} equal parts?`,
      options: [
        { id: 'left', label: 'The one on the left' },
        { id: 'right', label: 'The one on the right' },
      ],
      correct: equalSide,
      reasons: {
        [equalSide]: `Yes. ${n === 2 ? 'Both' : `All ${frNumWord(n)}`} parts are the same size. Each part is ${frOne(n)}.`,
        [otherSide]: `No. The parts are not the same size, so they are not ${frPlural(n)}.`,
      },
      rule: `${frCap(frPlural(n))} are equal parts. They must be the same size.`,
      after: `The parts on ${side(equalSide)} are the same size.`,
    })
  )

  steps.push(
    choose({
      id: 'fr_is_fraction',
      prompt: `Is the shaded part of the other ${w.name} ${frA(n)}?`,
      options: [
        { id: 'yes', label: 'Yes' },
        { id: 'no', label: 'No' },
      ],
      correct: 'no',
      reasons: {
        no: `No. The parts are not the same size, so it is not ${frA(n)}.`,
        yes: `Look at the parts. They are not the same size, so it is not ${frA(n)}.`,
      },
      rule: SAME_SIZE_RULE,
    })
  )

  steps.push({
    id: 'fr_bigger',
    kind: 'tap',
    say: `Touch a part that is bigger than the others.`,
    after: `That part is bigger. Parts that are not the same size are not ${frPlural(n)}.`,
    point: tapPoint('fr_bigger_tap', 'Which part is bigger?', 'When parts are not equal, some are bigger than others.'),
    target: () => halfPartId(biggest[0]),
    check: (id) => {
      const k = Number(id.slice(1))
      if (!id.startsWith('p') || !Number.isInteger(k) || k < 0 || k >= n) return `Touch a part of the ${w.name} that is not cut fairly.`
      return biggest.includes(k) ? null : 'That part is smaller. Look for the biggest part.'
    },
  })

  steps.push(watch('fr_done', `Equal parts are the same size. Only equal parts make ${frPlural(n)}. Parts that are not the same size do not.`, 3400))

  return { tool: 'is_it_a_half', task, grade, level, seed: o.seed, n, whole, equalSide, equal, unequal, biggest, steps }
}
