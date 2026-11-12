/**
 * Quick looks (subitising): a small set (2 to 10) is flashed for about a second and a half. The child says how many
 * without counting; then the set is shown again with the groups marked ("3 and 2 make 5") so the child learns
 * to see groups, not to count one by one. Three layouts, easiest first: dice patterns, a ten frame, scattered dots.
 * Pure logic. Mirrors backend/engine/packs/maths/numberSense/quickLooks.js (generated: npm run gen:engine).
 */
import { pickInt, pickOne } from '../../../core/random'
import { choose, fresh, gradeOf, inRange, numberOptions, shuffled, watch, type NsRange, type NsSceneBase, type NsSceneOptions } from './shared'

export type QuickLayout = 'dice' | 'frame' | 'scatter'
export type QuickTask = 'look_dice' | 'look_frame' | 'look_scatter'
export const QUICK_TASKS: QuickTask[] = ['look_dice', 'look_frame', 'look_scatter']
export const QUICK_LAYOUT: Record<QuickTask, QuickLayout> = { look_dice: 'dice', look_frame: 'frame', look_scatter: 'scatter' }

/** How long the set is flashed (ms). */
export const FLASH_MS = 1500

export const QUICK_RULE = 'Look for groups you know.'

/** How many dots a quick look may show. Grade 1 starts with one die (to 6); older children also get two dice. */
export const quickRange = (task: QuickTask, grade: number): NsRange => {
  const g = gradeOf(grade)
  if (task === 'look_dice') return { min: 2, max: g === 1 ? 6 : 10 }
  if (task === 'look_scatter') return { min: 3, max: g === 1 ? 7 : 10 }
  return { min: 2, max: 10 }
}

export type QuickDot = { x: number; y: number; g: number }
export type QuickDie = { x: number; y: number; size: number }

export type QuickScene = NsSceneBase & {
  tool: 'quick_looks'
  layout: QuickLayout
  n: number
  /** The groups the dots fall into (3 and 2 for 5). */
  groups: number[]
  dots: QuickDot[]
  /** Dice only: the faces. */
  dice: QuickDie[]
  /** The picture is w by h. */
  w: number
  h: number
  reveal: string
}

/** The spots on a die face, 0 to 1 across and down. */
export const pipSpots = (k: number): [number, number][] => {
  const c: [number, number] = [0.5, 0.5]
  const tl: [number, number] = [0.25, 0.25]
  const tr: [number, number] = [0.75, 0.25]
  const bl: [number, number] = [0.25, 0.75]
  const br: [number, number] = [0.75, 0.75]
  if (k === 1) return [c]
  if (k === 2) return [tl, br]
  if (k === 3) return [tl, c, br]
  if (k === 4) return [tl, tr, bl, br]
  if (k === 5) return [tl, tr, c, bl, br]
  return [[0.28, 0.2], [0.28, 0.5], [0.28, 0.8], [0.72, 0.2], [0.72, 0.5], [0.72, 0.8]]
}

/** The groups a number splits into on dice (one die to 6, two dice after that, as even as can be). */
export const diceGroups = (n: number): number[] => (n <= 6 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)])

const SCATTER_SPLITS: Record<number, number[][]> = {
  2: [[2]],
  3: [[3]],
  4: [[2, 2]],
  5: [[3, 2]],
  6: [[3, 3], [4, 2]],
  7: [[4, 3], [5, 2]],
  8: [[4, 4], [5, 3]],
  9: [[5, 4], [6, 3]],
  10: [[5, 5], [6, 4]],
}

/** The groups scattered dots fall into (the same seed gives the same split). */
export const scatterGroups = (n: number, seed: number): number[] => {
  const options = SCATTER_SPLITS[n] ?? [[n]]
  return pickOne(fresh(seed, `scatter-split|${n}`), options)
}

/** "5 and 2 make 7." The sentence that shows how to see it. */
export const revealSentence = (layout: QuickLayout, n: number, groups: number[]): string => {
  if (layout === 'frame') {
    if (n === 5) return 'A full row is 5. Five is a whole row.'
    if (n < 5) return `${n} is in the top row. A full row is 5, so ${n} is ${5 - n} less than 5.`
    return `5 and ${n - 5} make ${n}. A full row is 5.${n === 10 ? ' Two full rows.' : ''}`
  }
  if (groups.length === 1) return layout === 'dice' ? `This is the ${n} on a dice. You know it.` : `It is a group you know: ${n}.`
  return `${groups.join(' and ')} make ${n}.${layout === 'dice' ? ' Two dice you know.' : ''}`
}

const dotsFor = (layout: QuickLayout, n: number, groups: number[], seed: number) => {
  const dots: QuickDot[] = []
  const dice: QuickDie[] = []
  let w = 100
  let h = 50
  if (layout === 'frame') {
    h = 44
    for (let i = 0; i < n; i++) dots.push({ x: 10 + (i % 5) * 16 + 8, y: 6 + Math.floor(i / 5) * 16 + 8, g: i < 5 ? 0 : 1 })
    return { dots, dice, w, h }
  }
  const rand = fresh(seed, `quick-pos|${layout}|${n}`)
  if (layout === 'dice') {
    const size = 40
    const xs = groups.length === 1 ? [30] : [6, 54]
    groups.forEach((k, gi) => {
      dice.push({ x: xs[gi], y: 5, size })
      pipSpots(k).forEach(([px, py]) => dots.push({ x: xs[gi] + px * size, y: 5 + py * size, g: gi }))
    })
    return { dots, dice, w, h }
  }
  // scattered: each group keeps a pattern the child knows, the groups sit apart
  const centres =
    groups.length === 1
      ? [[50, 25]]
      : groups.length === 2
        ? [[26, 25], [74, 25]]
        : [[20, 17], [52, 35], [80, 16]]
  const order = shuffled(rand, centres)
  groups.forEach((k, gi) => {
    const jx = pickInt(rand, -4, 4)
    const jy = pickInt(rand, -3, 3)
    const turn = rand() < 0.5
    pipSpots(k).forEach(([px, py]) => {
      const ux = turn ? py : px
      const uy = turn ? px : py
      dots.push({ x: order[gi][0] + jx + (ux - 0.5) * 26, y: order[gi][1] + jy + (uy - 0.5) * 24, g: gi })
    })
  })
  w = 100
  h = 50
  return { dots, dice, w, h }
}

/** A quick look: the flash, "how many?", and the reveal. */
export const quickScene = (o: NsSceneOptions): QuickScene => {
  const grade = gradeOf(o.grade)
  const task = (QUICK_TASKS.includes(o.task as QuickTask) ? o.task : 'look_dice') as QuickTask
  const layout = QUICK_LAYOUT[task]
  const range = quickRange(task, grade)
  const n = inRange(o.n, range) ? (o.n as number) : pickInt(fresh(o.seed, `quick-n|${task}|${grade}`), range.min, range.max)
  const groups = layout === 'dice' ? diceGroups(n) : layout === 'frame' ? (n > 5 ? [5, n - 5] : [n]) : scatterGroups(n, o.seed)
  const reveal = revealSentence(layout, n, groups)
  const { dots, dice, w, h } = dotsFor(layout, n, groups, o.seed)
  const options = numberOptions(n, [n - 1, n + 1], 1)
  const reasons: Record<string, string> = {}
  for (const x of options) reasons[String(x)] = x === n ? `Yes. ${reveal}` : `It was ${n}, not ${x}. ${reveal}`
  return {
    tool: 'quick_looks',
    task,
    grade,
    level: QUICK_TASKS.indexOf(task),
    seed: o.seed,
    layout,
    n,
    groups,
    dots,
    dice,
    w,
    h,
    reveal,
    steps: [
      watch('flash', `Look fast. Do not count. ${QUICK_RULE}`, FLASH_MS),
      choose({
        id: 'subitise_how_many',
        prompt: 'How many did you see?',
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(n),
        reasons,
        rule: QUICK_RULE,
      }),
      watch('see', reveal, 3200),
    ],
  }
}
