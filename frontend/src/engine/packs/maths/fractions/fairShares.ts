/**
 * Fair shares of a whole: a chapati, an orange or a chocolate bar is cut into 2, 4 or 8 EQUAL parts. Two jobs:
 *   cut_shade: the whole is cut, the child touches one part to shade it, then says how many parts, the name and how it is written.
 *   name_part: the whole is already cut with one part shaded; the child names it and writes it.
 * "One of two equal parts is one half, 1/2." Grade 2: halves and quarters. Grade 3 adds eighths. Unit fractions only. Pure logic.
 * Mirrors backend/engine/packs/maths/fractions/fairShares.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a part is p0, p1, ... (left to right, or clockwise from the top).
 */
import { choose, fresh, gradeOf, numberOptions, shuffled, tapPoint, watch, type NsStep } from '../numberSense/shared'
import {
  FR_WHOLE_WORDS,
  equalCut,
  frCap,
  frNumWord,
  frOne,
  frParts,
  frPartsAt,
  frPicture,
  frPickFrom,
  pickWhole,
  type FrSceneBase,
  type FrSceneOptions,
  type FrWholeKind,
} from './shared'

export type FairTask = 'cut_shade' | 'name_part'
export const FAIR_TASKS: FairTask[] = ['cut_shade', 'name_part']

export type FairScene = FrSceneBase & {
  tool: 'fair_shares'
  task: FairTask
  /** Equal parts. */
  n: number
  whole: FrWholeKind
  cut: number[]
  /** The part that is shaded (name_part), or the part the tool shades in Show me (cut_shade). */
  shaded: number
}

export const partId = (i: number) => `p${i}`

/** One short rule for the grade: only the names the grade knows. */
export const nameRule = (grade: number) =>
  frParts(grade).includes(8) ? 'Equal parts: 2 halves, 4 quarters, 8 eighths.' : 'Equal parts: 2 halves, 4 quarters.'

export const SHADE_RULE = 'Any part will do. All are equal.'
export const WRITE_RULE = 'Bottom: all the parts. Top: parts we take.'

export const fairScene = (o: FrSceneOptions): FairScene => {
  const grade = gradeOf(o.grade)
  const task: FairTask = FAIR_TASKS.includes(o.task as FairTask) ? (o.task as FairTask) : 'cut_shade'
  const level = o.level === undefined ? 0 : Math.max(0, Math.min(2, Math.trunc(Number(o.level)) || 0))
  const parts = frParts(grade)
  const n = parts.includes(o.n as number) ? (o.n as number) : frPickFrom(o.seed, `fr-n|${task}|${grade}`, frPartsAt(grade, o.level === undefined ? undefined : level))
  const whole = pickWhole(o.seed, 'fr-whole')
  const w = FR_WHOLE_WORDS[whole]
  const cut = equalCut(n)
  const shaded = Math.floor(fresh(o.seed, `fr-shade|${n}`)() * n)
  const near = n === 2 ? 4 : n === 4 ? 2 : 4
  const steps: NsStep[] = []

  steps.push(
    watch(
      'fr_intro',
      task === 'cut_shade'
        ? `${frCap(w.a)}, cut into ${frNumWord(n)} equal parts.`
        : `${frCap(w.a)}: ${frNumWord(n)} equal parts, one shaded.`,
      3200
    )
  )

  const countOptions = numberOptions(n, [n / 2, n * 2, n + 1], 1)
  steps.push(
    choose({
      id: 'fr_how_many_parts',
      prompt: 'How many equal parts?',
      options: countOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(n),
      reasons: Object.fromEntries(countOptions.map((x) => [String(x), x === n ? `Yes. ${n} equal parts.` : `Count again. There are ${n}, not ${x}.`])),
      rule: 'Count every part. They are equal.',
      after: `${frCap(frNumWord(n))} equal parts.`,
    })
  )

  if (task === 'cut_shade') {
    steps.push({
      id: 'fr_shade',
      kind: 'tap',
      say: `Touch one part to shade it.`,
      after: `One of ${frNumWord(n)} equal parts is shaded.`,
      point: tapPoint('fr_shade_tap', 'Which part do we shade?', SHADE_RULE),
      target: () => partId(shaded),
      check: (id) => {
        const k = Number(id.slice(1))
        return id.startsWith('p') && Number.isInteger(k) && k >= 0 && k < n ? null : `Touch a part of the ${w.name}.`
      },
    })
  }

  const nameOrder = shuffled(fresh(o.seed, `fr-name-order|${n}`), [
    { id: 'right', label: frOne(n) },
    { id: 'near', label: frOne(near) },
    { id: 'whole', label: `the whole ${w.name}` },
  ])
  steps.push(
    choose({
      id: 'fr_name',
      prompt: 'What do we call this part?',
      options: nameOrder,
      correct: 'right',
      reasons: {
        right: `Yes. One of ${frNumWord(n)} parts is ${frOne(n)}.`,
        near: `${frCap(frNumWord(n))} parts: each is ${frOne(n)}.`,
        whole: 'One part is not all of it.',
      },
      rule: nameRule(grade),
      after: `${frCap(frOne(n))}.`,
    })
  )

  const symbolOrder = shuffled(fresh(o.seed, `fr-symbol-order|${n}`), [
    { id: 'right', label: `1 over ${n}`, picture: frPicture(1, n) },
    { id: 'flip', label: `${n} over 1`, picture: frPicture(n, 1) },
    { id: 'other', label: `1 over ${near}`, picture: frPicture(1, near) },
  ])
  steps.push(
    choose({
      id: 'fr_symbol',
      prompt: `How do we write ${frOne(n)}?`,
      options: symbolOrder,
      correct: 'right',
      reasons: {
        right: `Yes. 1 on top, ${n} on the bottom.`,
        flip: `${n} parts, so ${n} goes on the bottom.`,
        other: `It has ${n} parts, not ${near}.`,
      },
      rule: WRITE_RULE,
      after: `${frCap(frOne(n))}: one of ${frNumWord(n)} parts.`,
    })
  )

  steps.push(watch('fr_done', `We write ${frOne(n)} as 1 over ${n}.`, 3400))

  return { tool: 'fair_shares', task, grade, level, seed: o.seed, n, whole, cut, shaded, steps }
}
