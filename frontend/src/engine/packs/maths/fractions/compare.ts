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
import { FR_WHOLE_WORDS, comparePairs, frCap, frNumWord, frOne, frPicture, frPickFrom, pickWhole, type FrSceneBase, type FrSceneOptions, type FrWholeKind } from './shared'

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

export const COMPARE_RULE = 'The same whole cut into more equal parts has smaller parts.'

export const compareScene = (o: FrSceneOptions): CompareScene => {
  const level = o.level === undefined ? 0 : Math.max(0, Math.min(1, Math.trunc(Number(o.level)) || 0))
  const pairs = comparePairs(3, o.level === undefined ? undefined : level)
  const all = comparePairs(3)
  const asked = all.find((p) => p.n === o.n && (o.b === undefined || p.b === o.b))
  const pair = asked ?? frPickFrom(o.seed, 'fc-pair', pairs)
  const { n, b } = pair
  const whole = pickWhole(o.seed, 'fr-whole')
  const w = FR_WHOLE_WORDS[whole]
  const small = Math.min(n, b)
  const large = Math.max(n, b)
  const bigger: 'left' | 'right' = n < b ? 'left' : 'right'
  const smaller = bigger === 'left' ? 'right' : 'left'
  const shadedLeft = Math.floor(fresh(o.seed, `fc-left|${n}`)() * n)
  const shadedRight = Math.floor(fresh(o.seed, `fc-right|${b}`)() * b)
  const steps: NsStep[] = []

  steps.push(
    watch('fc_intro', `Two ${w.plural} the same size. The first is cut into ${frNumWord(n)} equal parts. The second is cut into ${frNumWord(b)}. One part is shaded in each.`, 3800)
  )

  steps.push({
    id: 'fc_bigger',
    kind: 'tap',
    say: 'Touch the bigger shaded part.',
    after: `The ${bigger} one is bigger. It is ${frOne(small)}.`,
    point: tapPoint('fc_tap_bigger', 'Which shaded part is bigger?', 'Look at the two shaded parts. They come from wholes of the same size.'),
    target: () => bigger,
    check: (id) => (id === bigger ? null : id === smaller ? 'That shaded part is smaller. Look at the two shaded parts again.' : 'Touch one of the shaded parts.'),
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
        [`d${small}`]: `Yes. ${frCap(frOne(small))} is more than ${frOne(large)}. The ${w.name} is cut into fewer parts, so each part is bigger.`,
        [`d${large}`]: `${frCap(frOne(large))} is less. The ${w.name} is cut into ${frNumWord(large)} parts, so each part is smaller.`,
      },
      rule: 'More equal parts means smaller parts.',
      after: `${frCap(frOne(small))} is more than ${frOne(large)}.`,
    })
  )

  steps.push(
    choose({
      id: 'fc_more_parts',
      prompt: `We cut the same ${w.name} into more equal parts. Each part is...`,
      options: [
        { id: 'bigger', label: 'bigger' },
        { id: 'smaller', label: 'smaller' },
        { id: 'same', label: 'the same' },
      ],
      correct: 'smaller',
      reasons: {
        smaller: 'Yes. The same whole is shared into more parts, so each part is smaller.',
        bigger: 'With more parts, the same whole is shared out more. Each part is smaller, not bigger.',
        same: 'The whole stays the same size, but it is shared into more parts. Each part is smaller.',
      },
      rule: COMPARE_RULE,
    })
  )

  steps.push(watch('fc_done', `${frCap(frOne(small))} is more than ${frOne(large)}. More parts means smaller parts.`, 3400))

  return { tool: 'compare_fractions', task: 'compare_unit', grade: 3, level, seed: o.seed, n, b, whole, bigger, shadedLeft, shadedRight, steps }
}
