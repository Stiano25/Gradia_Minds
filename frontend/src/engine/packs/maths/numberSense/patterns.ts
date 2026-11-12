/**
 * Patterns: AB, ABB and ABC with things or colours (continue it, find the missing piece, name "the part that repeats"),
 * growing patterns of blocks (1, 2, 3 ... or 1, 3, 5 ...), and number patterns (count by 2, 5 and 10; older children
 * count by bigger steps). The "what comes next" questions use the core pattern step, so the same note, choices and help
 * wording are used everywhere. Pure logic.
 * Mirrors backend/engine/packs/maths/numberSense/patterns.js (generated: npm run gen:engine).
 */
import { pickInt } from '../../../core/random'
import { patternChoices, patternHelp, patternSentence, type PatternStep } from '../../../core/pattern'
import { COLOURS, COUNT_THING_IDS, choose, discPiece, fresh, gradeOf, listWords, shuffled, thingPiece, watch, type NsPiece, type NsSceneBase, type NsSceneOptions, type NsStep } from './shared'

export type PatternTask = 'pattern_continue' | 'pattern_missing' | 'pattern_unit' | 'pattern_grow' | 'pattern_number'
export const PATTERN_TASKS: PatternTask[] = ['pattern_continue', 'pattern_missing', 'pattern_unit', 'pattern_grow', 'pattern_number']

export const UNIT_RULE = 'Find the part that repeats.'
export const NEXT_RULE = 'The part that repeats comes again and again.'

/** The steps a number pattern may count by, per grade. */
export const NUMBER_STEPS: Record<number, number[]> = { 1: [2, 5, 10], 2: [3, 4, 5, 10, 20], 3: [6, 7, 8, 9, 25, 50, 100] }

/** The biggest number in a number pattern: 20 (100 when counting by 10) in Grade 1, 100 in Grade 2, 1000 in Grade 3. */
export const numberCap = (grade: number, step: number) => (gradeOf(grade) === 1 ? (step === 10 ? 100 : 20) : gradeOf(grade) === 2 ? 100 : 1000)

/** The steps a growing pattern may grow by, per grade. */
export const GROW_STEPS: Record<number, number[]> = { 1: [1, 2], 2: [1, 2, 3], 3: [2, 3, 4] }

export type PatternScene = NsSceneBase & {
  tool: 'patterns'
  kind: 'pieces' | 'grow' | 'number'
  /** The unit as letters: AB, ABB, ABC (pieces only). */
  letters: string
  /** One piece per letter (pieces only). */
  kinds: Record<string, NsPiece>
  /** The whole pattern, the hidden pieces included (pieces only). */
  seq: NsPiece[]
  /** Which places the child fills (pieces: places in seq; grow and number: places in terms). */
  hidden: number[]
  /** The whole pattern as numbers (grow: blocks in each stack; number: the numbers). */
  terms: number[]
  /** What we add each time (grow and number). */
  step: number
  /** The part that repeats, in words. */
  unitWords: string
}

const unitOf = (letters: string, kinds: Record<string, NsPiece>) => [...letters].map((l) => kinds[l].name)

/** Which letters a level uses: AB first, then ABB or ABC. */
export const lettersFor = (level: number, seed: number) => (level <= 0 ? 'AB' : fresh(seed, 'pattern-letters')() < 0.5 ? 'ABB' : 'ABC')

const buildKinds = (letters: string, seed: number): Record<string, NsPiece> => {
  const rand = fresh(seed, 'pattern-kinds')
  const distinct = [...new Set(letters)]
  const out: Record<string, NsPiece> = {}
  if (rand() < 0.5) {
    const ids = shuffled(rand, COUNT_THING_IDS).slice(0, distinct.length)
    distinct.forEach((l, i) => (out[l] = thingPiece(ids[i], l)))
  } else {
    const cols = shuffled(rand, COLOURS).slice(0, distinct.length)
    distinct.forEach((l, i) => (out[l] = { ...discPiece(cols[i], 'big', l), name: cols[i] }))
  }
  return out
}

const stepWords = (step: number) => `${step} ${step === 1 ? 'block' : 'blocks'}`

export const patternScene = (o: NsSceneOptions): PatternScene => {
  const grade = gradeOf(o.grade)
  const task = (PATTERN_TASKS.includes(o.task as PatternTask) ? o.task : 'pattern_continue') as PatternTask
  const level = Math.max(0, Math.min(3, Math.trunc(Number(o.level)) || 0))
  const steps: NsStep[] = []
  const base = { tool: 'patterns' as const, task, grade, level, seed: o.seed }

  if (task === 'pattern_grow' || task === 'pattern_number') {
    const isGrow = task === 'pattern_grow'
    const allowed = isGrow ? GROW_STEPS[grade] : NUMBER_STEPS[grade]
    const step = o.n !== undefined && allowed.includes(o.n) ? (o.n as number) : allowed[pickInt(fresh(o.seed, `pattern-step|${task}|${grade}`), 0, allowed.length - 1)]
    const rand = fresh(o.seed, `pattern-start|${task}|${step}`)
    const start = isGrow ? pickInt(rand, 1, 2) : step * pickInt(rand, grade === 1 ? 0 : 1, Math.max(grade === 1 ? 0 : 1, Math.floor(numberCap(grade, step) / step) - 4))
    const terms = Array.from({ length: 5 }, (_, i) => start + step * i)
    const what = isGrow ? 'blocks' : 'numbers'
    const addWords = isGrow ? `We add ${stepWords(step)} each time` : `We add ${step} each time`
    const options = (step >= 10 ? [step, Math.round(step / 2), step * 2] : [step, step === 1 ? 2 : step - 1, step + 1]).filter((x, i, a) => x >= 1 && a.indexOf(x) === i)
    const sortedOptions = options.sort((a, b) => a - b)
    const reasons: Record<string, string> = {}
    for (const x of sortedOptions) {
      reasons[String(x)] =
        x === step
          ? `Yes. ${terms[0]} to ${terms[1]} is ${step}. ${addWords}.`
          : `${terms[1]} take away ${terms[0]} is ${step}, not ${x}. Look at two ${what} next to each other.`
    }
    steps.push(
      choose({
        id: isGrow ? 'grow_step' : 'number_step',
        prompt: isGrow ? 'How many blocks do we add each time?' : 'How much do we add each time?',
        say: isGrow ? `The stacks grow. How many blocks do we add each time?` : 'Look at the numbers. How much do we add each time?',
        options: sortedOptions.map((x) => ({ id: String(x), label: String(x) })),
        correct: String(step),
        reasons,
        rule: 'Look at two next to each other. The same is added each time.',
      })
    )
    for (const k of [3, 4]) {
      const p: PatternStep = { shown: terms.slice(0, k), note: addWords, next: terms[k] }
      const opts = patternChoices(p, 3)
      const r: Record<string, string> = {}
      for (const x of opts) r[String(x)] = x === p.next ? `Yes. ${terms[k - 1]} and ${step} make ${p.next}. ${patternSentence(p)}` : `${patternHelp(p)} ${terms[k - 1]} and ${step} make ${p.next}.`
      steps.push(
        choose({
          id: isGrow ? 'grow_next' : 'number_next',
          meta: { fills: k },
          prompt: isGrow ? `How many blocks in the next stack?` : `What number comes next?`,
          options: opts.map((x) => ({ id: String(x), label: String(x) })),
          correct: String(p.next),
          reasons: r,
          rule: 'Add the same each time.',
          after: `${terms[k - 1]} and ${step} make ${p.next}.`,
        })
      )
    }
    return { ...base, kind: isGrow ? 'grow' : 'number', letters: '', kinds: {}, seq: [], hidden: [3, 4], terms, step, unitWords: '', steps }
  }

  const letters = lettersFor(level, o.seed)
  const kinds = buildKinds(letters, o.seed)
  const unit = unitOf(letters, kinds)
  const unitWords = unit.join(', ')
  const len = letters.length
  const total = task === 'pattern_continue' ? len * 2 + 3 : len * 3
  const seq = Array.from({ length: total }, (_, i) => ({ ...kinds[letters[i % len]], id: `s${i}` }))
  const hidden =
    task === 'pattern_continue'
      ? [len * 2 + 1, len * 2 + 2]
      : task === 'pattern_missing'
        ? [pickInt(fresh(o.seed, 'pattern-hole'), len, total - 2)]
        : []
  const letterAt = (i: number) => letters[i % len]
  const nameAt = (i: number) => kinds[letterAt(i)].name
  const distinct = [...new Set(letters)]
  const rand = fresh(o.seed, 'pattern-order')

  for (const idx of hidden) {
    const right = letterAt(idx)
    const reasons: Record<string, string> = {}
    for (const l of distinct) {
      const lead = task === 'pattern_missing' ? `Look at the pattern. ${unitWords} comes again and again.` : `After ${nameAt(idx - 1)} comes ${kinds[right].name}.`
      reasons[l] = l === right ? `Yes. ${lead} The part that repeats is ${unitWords}.` : `${lead} It is ${kinds[right].name}, not ${kinds[l].name}. The part that repeats is ${unitWords}.`
    }
    steps.push(
      choose({
        id: task === 'pattern_missing' ? 'pattern_missing' : 'pattern_next',
        meta: { fills: idx },
        prompt: task === 'pattern_missing' ? 'What goes in the empty place?' : idx === hidden[0] ? 'What comes next?' : 'And then?',
        say: task === 'pattern_missing' ? `One piece is missing. What goes in the empty place?` : idx === hidden[0] ? `Look at the pattern. What comes next?` : 'What comes after that?',
        options: shuffled(rand, distinct).map((l) => ({ id: l, label: kinds[l].name, picture: `p:${l}` })),
        correct: right,
        reasons,
        rule: NEXT_RULE,
        after: `${kinds[right].name}.`,
      })
    )
  }

  // name the part that repeats
  const short = len > 1 ? unit.slice(0, len - 1).join(', ') : ''
  const long = [...unit, unit[0]].join(', ')
  const unitOptions = [
    { id: 'unit', label: unitWords },
    ...(short ? [{ id: 'short', label: short }] : []),
    { id: 'long', label: long },
  ]
  steps.push(
    choose({
      id: 'pattern_unit',
      prompt: 'Which part repeats?',
      say: 'Look again. Which part repeats?',
      options: shuffled(rand, unitOptions),
      correct: 'unit',
      reasons: {
        unit: `Yes. ${unitWords} comes again and again. It is the part that repeats.`,
        short: `${short} is only part of it. After ${short} the pattern goes on with ${unit[len - 1]}. The part that repeats is ${unitWords}.`,
        long: `${long} is too long. The pattern starts again after ${unitWords}.`,
      },
      rule: UNIT_RULE,
      after: `${unitWords} is the part that repeats.`,
    })
  )
  steps.push(watch('pattern_done', `The pattern is ${listWords(seq.map((p) => p.name))}. The part that repeats is ${unitWords}.`, 3600))
  return { ...base, kind: 'pieces', letters, kinds, seq, hidden, terms: [], step: 0, unitWords, steps }
}
