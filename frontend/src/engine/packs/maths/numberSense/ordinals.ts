/**
 * Ordinal positions: a line (a queue or a race) of animals and things. Words first, second, third ... with the numerals
 * 1st, 2nd, 3rd ... up to 10th in Grade 1 and 20th in Grades 2 and 3. Questions: "Who is 3rd?" and "What position is
 * the goat?". The decision is where to start counting: at the front. A look-alike set turns the same line the other
 * way round, so the front is not always on the left. Pure logic.
 * Mirrors backend/engine/packs/maths/numberSense/ordinals.js (generated: npm run gen:engine).
 */
import { pickInt } from '../../../core/random'
import { choose, fresh, gradeOf, NS_THINGS, nsThing, numberOptions, shuffled, tapPoint, type NsRange, type NsSceneBase, type NsSceneOptions, type NsStep } from './shared'

export type OrdinalTask = 'ordinal_who' | 'ordinal_position'
export const ORDINAL_TASKS: OrdinalTask[] = ['ordinal_who', 'ordinal_position']

export const ORDINAL_WORDS = [
  'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
  'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth',
]

/** st, nd, rd or th: 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st, 22nd, 101st, 111th. */
export const ordinalSuffix = (n: number): string => {
  const v = Math.abs(Math.trunc(n))
  if (v % 100 >= 11 && v % 100 <= 13) return 'th'
  if (v % 10 === 1) return 'st'
  if (v % 10 === 2) return 'nd'
  if (v % 10 === 3) return 'rd'
  return 'th'
}

/** 1st, 2nd, 3rd ... */
export const ordinalNumeral = (n: number) => `${n}${ordinalSuffix(n)}`

/** first ... twentieth. Above 20 the numeral stays (we do not teach the words yet). */
export const ordinalWord = (n: number): string => (n >= 1 && n <= 20 ? ORDINAL_WORDS[n - 1] : ordinalNumeral(n))

/** "3rd (third)": the numeral with its word. */
export const ordinalBoth = (n: number) => `${ordinalNumeral(n)} (${ordinalWord(n)})`

/** "1st, 2nd, 3rd": the numerals up to k (the middle is left out when it is long). */
export const ordinalList = (k: number) => (k <= 5 ? Array.from({ length: k }, (_, i) => ordinalNumeral(i + 1)).join(', ') : `1st, 2nd, 3rd ... ${ordinalNumeral(k)}`)

export const START_RULE = 'Start at the front. The front is 1st.'

/** How long the line may be: Grade 1 to 10, Grades 2 and 3 to 20. */
export const ordinalMax = (grade: number) => (gradeOf(grade) === 1 ? 10 : 20)
export const ordinalRange = (grade: number): NsRange => ({ min: 3, max: ordinalMax(grade) })

/** The line at a ladder level: 5, then 6 to 10, then 6 to 10 turned either way, then 11 to 20. */
export const lineLength = (level: number, grade: number, seed: number): number => {
  const rand = fresh(seed, `ordinal-n|${level}`)
  if (level <= 0) return 5
  if (level >= 3 && gradeOf(grade) >= 2) return pickInt(rand, 11, 20)
  return pickInt(rand, 6, 10)
}

export type OrdinalScene = NsSceneBase & {
  tool: 'ordinals'
  /** How many are in the line. */
  n: number
  /** The position asked for (1 is the front). */
  k: number
  /** Which way the line faces: the front is on that side. */
  facing: 'left' | 'right'
  /** The line from the front: racers[0] is 1st. */
  racers: { id: string; thing: string; name: string }[]
  /** Level 0 writes 1st, 2nd, 3rd under each one. */
  labels: boolean
  /** The one asked about (what position is it?), or null. */
  target: string | null
}

/** A position that is not the same from the front and the back (so front and back give different answers). */
export const pickPosition = (n: number, seed: number): number => {
  const rand = fresh(seed, `ordinal-k|${n}`)
  const opts = Array.from({ length: n }, (_, i) => i + 1).filter((p) => p > 1 && p < n && p !== n + 1 - p)
  return opts.length ? opts[pickInt(rand, 0, opts.length - 1)] : 2
}

export const ordinalScene = (o: NsSceneOptions): OrdinalScene => {
  const grade = gradeOf(o.grade)
  const task = (ORDINAL_TASKS.includes(o.task as OrdinalTask) ? o.task : 'ordinal_who') as OrdinalTask
  const level = Math.max(0, Math.min(3, Math.trunc(Number(o.level)) || 0))
  const max = ordinalMax(grade)
  const n = Number.isInteger(o.n) && (o.n as number) >= 3 && (o.n as number) <= max ? (o.n as number) : Math.min(max, lineLength(level, grade, o.seed))
  const k = Number.isInteger(o.b) && (o.b as number) >= 1 && (o.b as number) <= n ? (o.b as number) : pickPosition(n, o.seed)
  const rand = fresh(o.seed, `ordinal-line|${n}`)
  const animals = shuffled(rand, NS_THINGS.filter((t) => t.tag === 'animal').map((t) => t.id))
  const others = shuffled(rand, NS_THINGS.filter((t) => t.tag !== 'animal').map((t) => t.id))
  const ids = [...animals, ...others].slice(0, n)
  const racers = ids.map((thing, i) => ({ id: `r${i}`, thing, name: nsThing(thing).one }))
  // levels 0 and 1 face left (the front is on the left, so counting goes the way we read); later levels may turn
  const facing: 'left' | 'right' = o.flip === true ? 'right' : o.flip === false ? 'left' : level >= 2 && fresh(o.seed, 'ordinal-facing')() < 0.5 ? 'right' : 'left'
  const side = facing === 'left' ? 'left' : 'right'
  const me = racers[k - 1]
  const fromBack = n + 1 - k
  const marks = racers.slice(0, k).map((r, i) => ({ id: r.id, label: ordinalNumeral(i + 1) }))
  const steps: NsStep[] = []

  steps.push(
    choose({
      id: 'ordinal_start',
      prompt: 'Where do we start counting from?',
      say: `The line goes to the ${side}. The flag is at the front. Where do we start counting from?`,
      options: [
        { id: 'front', label: 'The front' },
        { id: 'back', label: 'The back' },
      ],
      correct: 'front',
      reasons: {
        front: 'Yes. The front is first. The one at the front is 1st.',
        back: 'The back is last. If we start at the back, we count the wrong way. Start at the front.',
      },
      rule: START_RULE,
    })
  )

  if (task === 'ordinal_who') {
    steps.push({
      id: 'ordinal_who',
      kind: 'tap',
      say: `Who is ${ordinalNumeral(k)} (${ordinalWord(k)})? Touch it.`,
      showSay: `Count from the front: ${ordinalList(k)}. Who is ${ordinalNumeral(k)}?`,
      point: tapPoint('ordinal_who', `Who is ${ordinalNumeral(k)}?`, START_RULE),
      target: () => me.id,
      check: (id) => {
        if (id === me.id) return null
        const p = racers.findIndex((r) => r.id === id) + 1
        if (p === fromBack) return `That one is ${ordinalNumeral(p)} from the front. You counted from the back. Start at the front.`
        return `That one is ${ordinalNumeral(p)}. We want ${ordinalNumeral(k)}. Count from the front: ${ordinalList(k)}.`
      },
      marks,
      after: `The ${me.name} is ${ordinalNumeral(k)} (${ordinalWord(k)}).`,
    })
  } else {
    const options = numberOptions(k, [fromBack, k + 1, k - 1], 1).filter((p) => p <= n)
    const reasons: Record<string, string> = {}
    for (const p of options) {
      reasons[String(p)] =
        p === k
          ? `Yes. Count from the front: ${ordinalList(k)}. The ${me.name} is ${ordinalNumeral(k)}.`
          : p === fromBack
            ? `That counts from the back. Start at the front: the ${me.name} is ${ordinalNumeral(k)}.`
            : `Count again from the front: ${ordinalList(k)}. The ${me.name} is ${ordinalNumeral(k)}, not ${ordinalNumeral(p)}.`
    }
    steps.push(
      choose({
        id: 'ordinal_position',
        meta: { target: me.id },
        prompt: `What position is the ${me.name}?`,
        options: options.map((p) => ({ id: String(p), label: ordinalBoth(p) })),
        correct: String(k),
        reasons,
        rule: START_RULE,
        after: `The ${me.name} is ${ordinalNumeral(k)} (${ordinalWord(k)}).`,
      })
    )
    steps[steps.length - 1].marks = marks
  }
  return { tool: 'ordinals', task, grade, level, seed: o.seed, n, k, facing, racers, labels: level === 0, target: task === 'ordinal_position' ? me.id : null, steps }
}

/** Look-alike lines: the same line turned the other way round. The front is not always on the left. */
export const ordinalLookAlikes = (seed: number, grade?: number) => {
  const g = gradeOf(grade)
  const n = pickInt(fresh(seed, 'ordinal-look'), 6, Math.min(10, ordinalMax(g)))
  const k = pickPosition(n, seed)
  return {
    why: 'A line can face either way. The front is where the line is going. Always count from the front.',
    items: [
      { item: { n, k, flip: false }, note: `The line goes to the left. The front is on the left. ${ordinalNumeral(k)} is ${k} places from the front.` },
      { item: { n, k, flip: true }, note: `The same line turned round. The front is on the right now. ${ordinalNumeral(k)} is still ${k} places from the front, not from the back.` },
    ],
  }
}
