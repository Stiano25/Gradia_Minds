/**
 * Divide three ways: one collection shared into equal groups, shown as a picture and written three ways.
 *   divide_say:   say it. 12 shared into 3 equal groups is 4 in each group, and we write 12 ÷ 3 = 4.
 *   divide_tiles: write it. The child touches number tiles in order to build the sentence: 12, ÷, 3, =, 4.
 *   divide_bar:   draw it. One bar for all 12, cut into 3 equal parts of 4. The bar and the sentence match.
 * n is the number of groups (the number we divide by), b is how many are in each group (the answer) and the whole is n x b,
 * so every division is exact. Grades 2 and 3 only (Grade 1 has no division). Pure logic.
 * Mirrors backend/engine/packs/maths/groups/divideWays.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a tile is one of tileIds (whole, div, groups, eq, answer, times, extra1, extra2); the sentence has five
 * places, filled in order by the tiles in `order`.
 */
import { choose, fresh, gradeOf, inRange, numberOptions, pickThing, shuffled, tapPoint, watch, type NsStep, type NsThing } from '../numberSense/shared'
import { divRange, gpOffers, gpPick, type GpSceneBase, type GpSceneOptions } from './shared'

export type DivideTask = 'divide_say' | 'divide_tiles' | 'divide_bar'
export const DIVIDE_TASKS: DivideTask[] = ['divide_say', 'divide_tiles', 'divide_bar']

export const DIVIDE_RULE = '÷ means share into equal groups.'
export const TILE_RULE = 'Start with all of them. Then ÷, the groups, =, and the answer.'
export const BAR_RULE = 'The whole bar is cut into equal parts. Each part is the same.'

export type TileId = 'whole' | 'div' | 'groups' | 'eq' | 'answer' | 'times' | 'extra1' | 'extra2'

export type DivideTile = { id: TileId; label: string }

export type DivideScene = GpSceneBase & {
  tool: 'divide_ways'
  task: DivideTask
  /** Groups (the number we divide by). */
  n: number
  /** How many in each group (the answer). */
  b: number
  total: number
  thing: NsThing
  /** The division sentence: "12 ÷ 3 = 4". */
  sentence: string
  /** The five tiles that make the sentence, in order. */
  order: TileId[]
  /** Every tile on the tray (the five, a times sign and two wrong numbers), shuffled. */
  tiles: DivideTile[]
}

const DIVIDE_THINGS = ['mango', 'orange', 'apple', 'banana', 'egg', 'bottle_top', 'bead', 'block', 'counter', 'star']

export const divideSentence = (total: number, n: number, b: number) => `${total} ÷ ${n} = ${b}`

export const tileStepId = (k: number) => `dv_tile_${k}`

/** The five tiles of the sentence, in order, for these numbers. */
export const sentenceOrder = (): TileId[] => ['whole', 'div', 'groups', 'eq', 'answer']

/** What each tile says. */
export const tileLabel = (id: TileId, total: number, n: number, b: number, extras: [number, number]): string =>
  id === 'whole' ? String(total) : id === 'groups' ? String(n) : id === 'answer' ? String(b) : id === 'div' ? '÷' : id === 'eq' ? '=' : id === 'times' ? '×' : String(id === 'extra1' ? extras[0] : extras[1])

/** Two wrong numbers for the tray: never the whole, the groups or the answer, so no tile looks like another. */
const extraNumbers = (total: number, n: number, b: number): [number, number] => {
  const taken = new Set([total, n, b])
  const out: number[] = []
  for (const c of [n + b, total + 1, total - 1, b + 1, n + 1, total + n, total + 2, b + 2]) if (out.length < 2 && c >= 1 && !taken.has(c) && !out.includes(c)) out.push(c)
  return [out[0] ?? total + 3, out[1] ?? total + 4]
}

/** Why a tile is not the one that goes next. */
const tileReason = (slot: number, id: TileId, total: number, n: number, b: number): string => {
  const want = ['all of them: ' + total, '÷', 'the number of groups: ' + n, '=', 'how many in each group: ' + b][slot]
  if (id === 'times') return `× is for multiplying. We share, so we use ÷. Next is ${want}.`
  if (id === 'div' || id === 'eq') return `That sign comes in another place. Next is ${want}.`
  if (id === 'extra1' || id === 'extra2') return `That number is not in this story. Next is ${want}.`
  if (id === 'whole') return `${total} is all of them. It goes at the start. Next is ${want}.`
  if (id === 'groups') return `${n} is how many groups there are. Next is ${want}.`
  return `${b} is how many in each group. It is the answer, so it goes last. Next is ${want}.`
}

export const divideScene = (o: GpSceneOptions): DivideScene => {
  const grade = gradeOf(o.grade)
  const asked = DIVIDE_TASKS.includes(o.task as DivideTask) ? (o.task as DivideTask) : 'divide_say'
  const task: DivideTask = gpOffers('divide_ways', asked, Math.max(2, grade)) ? asked : 'divide_say'
  const level = Math.max(0, Math.min(2, Math.trunc(Number(o.level)) || 0))
  const r = divRange(grade)
  const n = inRange(o.n, r.n) ? (o.n as number) : gpPick(o.seed, `dv-n|${task}|${grade}`, r.n)
  const b = inRange(o.b, r.b) ? (o.b as number) : gpPick(o.seed, `dv-b|${task}|${grade}|${n}`, r.b)
  const thing = pickThing(o.seed, 'dv-thing', DIVIDE_THINGS)
  const total = n * b
  const sentence = divideSentence(total, n, b)
  const order = sentenceOrder()
  const extras = extraNumbers(total, n, b)
  const ids: TileId[] = [...order, 'times', 'extra1', 'extra2']
  const labelOf = (id: TileId) => tileLabel(id, total, n, b, extras)
  const tiles: DivideTile[] = shuffled(fresh(o.seed, `dv-tiles|${n}|${b}`), ids).map((id) => ({ id, label: labelOf(id) }))
  const steps: NsStep[] = []

  const eachOptions = numberOptions(b, [b - 1, b + 1, n], 1)
  const eachStep = (prompt: string) =>
    choose({
      id: 'div_each',
      prompt,
      options: eachOptions.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(b),
      reasons: Object.fromEntries(
        eachOptions.map((x) => [String(x), x === b ? `Yes. ${n} groups of ${b} make ${total}. So ${b} in each group.` : x === n ? `${n} is how many groups there are. Count the ${thing.many} in one group: ${b}.` : `Count the ${thing.many} in one group. There are ${b}, not ${x}.`])
      ),
      rule: 'Each group has the same. Count one group.',
      after: `${total} ÷ ${n} = ${b}`,
    })
  const sentenceOptions = (wrong: string[]) => {
    const opts = shuffled(fresh(o.seed, `dv-opts|${task}|${n}|${b}`), [{ id: 'right', label: sentence }, ...wrong.map((label, i) => ({ id: `w${i}`, label }))])
    return opts
  }

  if (task === 'divide_say') {
    steps.push(watch('dv_intro', `${total} ${thing.many} are shared into ${n} equal groups. Each group has ${b}.`, 3000))
    steps.push(
      choose({
        id: 'div_sign',
        prompt: 'What does ÷ mean?',
        options: shuffled(fresh(o.seed, 'dv-sign'), [
          { id: 'share', label: 'Share into equal groups' },
          { id: 'join', label: 'Put them all together' },
          { id: 'take', label: 'Take some away' },
        ]),
        correct: 'share',
        reasons: {
          share: 'Yes. ÷ means share into equal groups.',
          join: 'Putting together is adding. ÷ means share into equal groups.',
          take: 'Taking away is subtracting. ÷ means share into equal groups.',
        },
        rule: DIVIDE_RULE,
      })
    )
    steps.push(eachStep(`${total} ${thing.many} are shared into ${n} equal groups. How many in each group?`))
    const opts = sentenceOptions([`${n} ÷ ${total} = ${b}`, `${total} × ${n} = ${b}`])
    steps.push(
      choose({
        id: 'div_read',
        prompt: 'Which sentence matches the picture?',
        options: opts,
        correct: 'right',
        reasons: Object.fromEntries(
          opts.map((x) => [
            x.id,
            x.id === 'right' ? `Yes. ${total} ÷ ${n} = ${b}. All ${total}, shared into ${n} groups, ${b} in each.` : x.label.includes('×') ? `× is for multiplying. We share, so we use ÷. The right one is ${sentence}.` : `We start with all ${total}. The right one is ${sentence}.`,
          ])
        ),
        rule: 'Say the whole first, then ÷, then the number of groups.',
        after: sentence,
      })
    )
    steps.push(watch('dv_done', `${sentence}. We read it: ${total} shared into ${n} groups is ${b} in each group.`, 3200))
  } else if (task === 'divide_tiles') {
    steps.push(watch('dv_intro', `${total} ${thing.many} are shared into ${n} equal groups. Now we write it with number tiles.`, 3000))
    steps.push(eachStep(`${total} ${thing.many} are shared into ${n} equal groups. How many in each group?`))
    const says = [
      `Touch the tile for all of them: ${total}.`,
      'Now the ÷ tile.',
      'Now the tile for the number of groups.',
      'Now the = tile.',
      'Last, the answer: how many in each group.',
    ]
    order.forEach((id, k) => {
      steps.push({
        id: tileStepId(k),
        kind: 'tap',
        say: says[k],
        after: k === order.length - 1 ? sentence : undefined,
        point: tapPoint('div_tile', 'Which tile goes next?', TILE_RULE),
        target: () => id,
        // a tile with the same number is as good (2 ÷ 2: the groups and the answer are both "2")
        check: (tapped) => (tapped === id || labelOf(tapped as TileId) === labelOf(id) ? null : tileReason(k, tapped as TileId, total, n, b)),
      })
    })
    steps.push(watch('dv_done', `${sentence}. We wrote it with tiles: all ${total}, ÷, ${n} groups, =, ${b} in each.`, 3200))
  } else {
    steps.push(watch('dv_intro', `One bar is all ${total} ${thing.many}. We cut the bar into ${n} equal parts.`, 3000))
    const partOptions = eachOptions
    steps.push(
      choose({
        id: 'div_part',
        prompt: `The bar is cut into ${n} equal parts. How many in each part?`,
        options: partOptions.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(b),
        reasons: Object.fromEntries(
          partOptions.map((x) => [String(x), x === b ? `Yes. ${n} equal parts of ${b} make ${total}.` : x === n ? `${n} is how many parts there are. Each part is ${b}.` : `Every part is the same. ${n} parts of ${b} make ${total}, not ${x}.`])
        ),
        rule: BAR_RULE,
        after: `${total} ÷ ${n} = ${b}`,
      })
    )
    const opts = sentenceOptions([`${total} × ${n} = ${b}`, `${n} ÷ ${total} = ${b}`])
    steps.push(
      choose({
        id: 'div_bar_sentence',
        prompt: 'Which sentence matches the bar?',
        options: opts,
        correct: 'right',
        reasons: Object.fromEntries(
          opts.map((x) => [
            x.id,
            x.id === 'right' ? `Yes. The whole bar is ${total}. Cut into ${n} parts, each part is ${b}. ${sentence}.` : x.label.includes('×') ? `× is for multiplying. We cut the bar, so we use ÷. The right one is ${sentence}.` : `The whole bar, ${total}, comes first. The right one is ${sentence}.`,
          ])
        ),
        rule: 'The whole bar is the first number. ÷ is cutting it into equal parts.',
        after: sentence,
      })
    )
    steps.push(watch('dv_done', `${sentence}. The bar is ${total}. ${n} equal parts, ${b} in each part.`, 3200))
  }

  return { tool: 'divide_ways', task, grade, level, seed: o.seed, n, b, total, thing, sentence, order, tiles, steps }
}
