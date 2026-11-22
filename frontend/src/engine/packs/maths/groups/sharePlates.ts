/**
 * Sharing plates: share N things onto P plates, so each plate has the same. Two jobs:
 *   share_one:    deal one to each plate in turn, again and again (the child touches a plate for every round of one).
 *   share_groups: put 2 (or more) on each plate at once. Faster, and each plate ends with the same.
 * Then: "Each plate has 4. 12 shared among 3 is 4. 12 ÷ 3 = 4." Divisions are always exact (no leftovers).
 * Grades 2 and 3 only (Grade 1 has no division). Pure logic.
 * Mirrors backend/engine/packs/maths/groups/sharePlates.js (generated: npm run gen:engine).
 *
 * Ids the tool draws: a plate is p0, p1, ...; the pile of things to share is "pile".
 */
import { choose, gradeOf, inRange, numberOptions, pickThing, tapPoint, watch, type NsStep, type NsThing } from '../numberSense/shared'
import { divRange, gpOffers, gpPick, repeatedSum, shareChunks, type GpSceneBase, type GpSceneOptions } from './shared'

export type ShareTask = 'share_one' | 'share_groups'
export const SHARE_TASKS: ShareTask[] = ['share_one', 'share_groups']

export const SHARE_RULE = 'Sharing fairly means every plate gets the same.'
export const DEAL_RULE = 'Go round the plates in turn.'

export type ShareScene = GpSceneBase & {
  tool: 'sharing_plates'
  task: ShareTask
  /** Plates. */
  n: number
  /** How many each plate gets. */
  b: number
  total: number
  thing: NsThing
  /** How many go on each plate in each round (1, 1, 1... or 2, 2, 1...). They add up to b. */
  chunks: number[]
}

export const plateId = (i: number) => `p${i}`

const SHARE_THINGS = ['mango', 'orange', 'apple', 'banana', 'egg', 'bottle_top', 'bead', 'block', 'counter', 'star']

/** The words for a number of things: "one mango", "2 mangoes". */
const amountWords = (k: number, thing: NsThing) => (k === 1 ? `one ${thing.one}` : `${k} ${thing.many}`)

/**
 * The taps that deal things onto n plates, round by round: tap k goes to plate k mod n, and puts chunks[round] on it.
 * A tap on the wrong plate says why (already has its share this round, or it is not that plate's turn).
 */
export const dealSteps = (n: number, chunks: number[], thing: NsThing, idPrefix = 'sh_deal'): NsStep[] => {
  const steps: NsStep[] = []
  chunks.forEach((amount, round) => {
    const upTo = chunks.slice(0, round + 1).reduce((a, c) => a + c, 0)
    for (let p = 0; p < n; p++) {
      const k = round * n + p
      steps.push({
        id: `${idPrefix}_${k}`,
        kind: 'tap',
        say: p === 0 ? `Touch plate 1: ${amountWords(amount, thing)} each.` : `Touch plate ${p + 1}.`,
        after: p === n - 1 ? `Each plate has ${upTo}.` : undefined,
        point: tapPoint('share_plate_tap', 'Which plate gets the next ones?', DEAL_RULE),
        target: () => plateId(p),
        check: (id, hist) => {
          if (id === plateId(p)) return null
          const g = Number(id.slice(1))
          const had = hist.filter((x) => x === id).length
          return had > round ? `Plate ${g + 1} has enough. Try plate ${p + 1}.` : `Plate ${p + 1} is next. We go round.`
        },
        label: (id, hist) => String(chunks.slice(0, hist.filter((x) => x === id).length + 1).reduce((a, c) => a + c, 0)),
      })
    }
  })
  return steps
}

export const shareScene = (o: GpSceneOptions): ShareScene => {
  const grade = gradeOf(o.grade)
  const asked = SHARE_TASKS.includes(o.task as ShareTask) ? (o.task as ShareTask) : 'share_one'
  const task: ShareTask = gpOffers('sharing_plates', asked, Math.max(2, grade)) ? asked : 'share_one'
  const level = Math.max(0, Math.min(1, Math.trunc(Number(o.level)) || 0))
  const r = divRange(grade)
  const n = inRange(o.n, r.n) ? (o.n as number) : gpPick(o.seed, `sh-n|${task}|${grade}`, r.n)
  const b = inRange(o.b, r.b) ? (o.b as number) : gpPick(o.seed, `sh-b|${task}|${grade}|${n}`, r.b)
  const thing = pickThing(o.seed, 'sh-thing', SHARE_THINGS)
  const total = n * b
  const chunks = task === 'share_one' ? Array.from({ length: b }, () => 1) : shareChunks(b)
  const steps: NsStep[] = []

  if (task === 'share_one') {
    steps.push(watch('sh_intro', `Share ${total} ${thing.many} onto ${n} plates.`, 3000))
    steps.push(
      choose({
        id: 'share_fair',
        prompt: 'How do we share fairly?',
        options: [
          { id: 'same', label: 'Every plate gets the same' },
          { id: 'first', label: 'The first plate gets the most' },
          { id: 'some', label: 'Some plates get none' },
        ],
        correct: 'same',
        reasons: {
          same: 'Yes. That is fair.',
          first: 'Not fair. Everyone gets the same.',
          some: 'Not fair. Every plate gets some.',
        },
        rule: SHARE_RULE,
      })
    )
  } else {
    const c = chunks[0]
    steps.push(watch('sh_intro', `Put ${c} on each plate at once.`, 3000))
    const options = numberOptions(n * c, [n + c, n * c + c, n], 1)
    steps.push(
      choose({
        id: 'share_round_out',
        prompt: 'How many go out in one round?',
        options: options.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(n * c),
        reasons: Object.fromEntries(options.map((x) => [String(x), x === n * c ? `Yes. ${n} × ${c} = ${n * c}.` : `${n} plates with ${c} each make ${n * c}.`])),
        rule: 'Count what goes on every plate.',
        after: `${repeatedSum(n, c)} = ${n * c}`,
      })
    )
  }

  steps.push(...dealSteps(n, chunks, thing))

  const options = numberOptions(b, [b - 1, b + 1, n], 1)
  steps.push(
    choose({
      id: 'share_each_has',
      prompt: `How many ${thing.many} does each plate have?`,
      options: options.map((x) => ({ id: String(x), label: String(x) })),
      correct: String(b),
      reasons: Object.fromEntries(
        options.map((x) => [String(x), x === b ? `Yes. Each plate has ${b}.` : x === n ? `${n} is how many plates. Count one plate.` : `One plate has ${b}, not ${x}.`])
      ),
      rule: 'Each plate has the same. Count one plate.',
      after: `${total} ÷ ${n} = ${b}`,
    })
  )
  steps.push(
    watch(
      'sh_done',
      task === 'share_one'
        ? `${total} shared among ${n} is ${b} each.`
        : `${total} ÷ ${n} = ${b}. Same answer, faster.`,
      3400
    )
  )

  return { tool: 'sharing_plates', task, grade, level, seed: o.seed, n, b, total, thing, chunks, steps }
}
