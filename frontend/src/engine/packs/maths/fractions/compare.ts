/**
 * Comparing unit fractions of the same whole (Grade 3 only): two wholes of the same kind and the same size, one cut into n equal
 * parts and the other into b, one part shaded in each. The child sees which shaded part is bigger and why:
 * "More parts means smaller parts." Unit fractions only (1/2, 1/4, 1/8). Pure logic.
 * This job goes beyond the seed's wording (a product choice): the seed asks only for naming 1/2, 1/4 and 1/8 in Grade 3.
 * Mirrors backend/engine/packs/maths/fractions/compare.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: the shaded parts are left and right.
 */
import { choose, fresh, tapPoint, watch, type NsStep } from '../numberSense/shared'
import { comparePairs, frCap, frNumWord, frOne, frPicture, frPickFrom, pickWhole, type FrSceneBase, type FrSceneOptions, type FrWholeKind } from './shared'

export type CompareTask = 'compare_unit'
export const COMPARE_TASKS: CompareTask[] = ['compare_unit']

export type CompareScene = FrSceneBase & {
  tool: 'compare_fractions'
  task: CompareTask
  /** Parts in the left whole, and in the right whole. */
  n: number
  b: number
  whole: FrWholeKind
  /** Which side has the bigger shaded part (the one cut into fewer parts). */
  bigger: 'left' | 'right'
  /** The part that is shaded in each whole. */
  shadedLeft: number
  shadedRight: number
}

export const COMPARE_RULE = 'More parts means smaller parts.'

export const compareScene = (o: FrSceneOptions): CompareScene => {
  const level = o.level === undefined ? 0 : Math.max(0, Math.min(1, Math.trunc(Number(o.level)) || 0))
  const pairs = comparePairs(3, o.level === undefined ? undefined : level)
  const all = comparePairs(3)
  const asked = all.find((p) => p.n === o.n && (o.b === undefined || p.b === o.b))
  const pair = asked ?? frPickFrom(o.seed, 'fc-pair', pairs)
  const { n, b } = pair
  const whole = pickWhole(o.seed, 'fr-whole')
  const small = Math.min(n, b)
  const large = Math.max(n, b)
  const bigger: 'left' | 'right' = n < b ? 'left' : 'right'
  const smaller = bigger === 'left' ? 'right' : 'left'
  const shadedLeft = Math.floor(fresh(o.seed, `fc-left|${n}`)() * n)
  const shadedRight = Math.floor(fresh(o.seed, `fc-right|${b}`)() * b)
  const steps: NsStep[] = []

  steps.push(
    watch('fc_intro', `Cut into ${frNumWord(n)} and ${frNumWord(b)} equal parts.`, 3800)
  )

  steps.push({
    id: 'fc_bigger',
    kind: 'tap',
    say: 'Touch the bigger shaded part.',
    after: `The ${bigger} is bigger: ${frOne(small)}.`,
    point: tapPoint('fc_tap_bigger', 'Which shaded part is bigger?', 'Both wholes are the same size.'),
    target: () => bigger,
    check: (id) => (id === bigger ? null : id === smaller ? 'That part is smaller. Look again.' : 'Touch one of the shaded parts.'),
  })

  const first = { id: `d${n}`, label: frOne(n), picture: frPicture(1, n) }
  const second = { id: `d${b}`, label: frOne(b), picture: frPicture(1, b) }
  steps.push(
    choose({
      id: 'fc_which_more',
      prompt: `Which is more, ${frOne(n)} or ${frOne(b)}?`,
      options: [first, second],
      correct: `d${small}`,
      reasons: {
        [`d${small}`]: 'Yes. Fewer parts means bigger parts.',
        [`d${large}`]: 'More parts means smaller parts.',
      },
      rule: 'More equal parts means smaller parts.',
      after: `${frCap(frOne(small))} is more than ${frOne(large)}.`,
    })
  )

  steps.push(
    choose({
      id: 'fc_more_parts',
      prompt: 'Cut into more equal parts. Each part is...',
      options: [
        { id: 'bigger', label: 'bigger' },
        { id: 'smaller', label: 'smaller' },
        { id: 'same', label: 'the same' },
      ],
      correct: 'smaller',
      reasons: {
        smaller: 'Yes. More parts means smaller parts.',
        bigger: 'Not quite. More parts make smaller parts.',
        same: 'Not the same. More parts, smaller parts.',
      },
      rule: COMPARE_RULE,
    })
  )

  steps.push(watch('fc_done', `${frCap(frOne(small))} is more than ${frOne(large)}.`, 3400))

  return { tool: 'compare_fractions', task: 'compare_unit', grade: 3, level, seed: o.seed, n, b, whole, bigger, shadedLeft, shadedRight, steps }
}
