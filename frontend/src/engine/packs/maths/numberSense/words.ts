/**
 * Number words with numerals and things. Match a word, a numeral and a set (one to twenty in Grade 1, to 100 in Grade 2,
 * to 1000 in Grade 3, using numberToWords); build the words for teens and tens ("fourteen = four + teen = 10 + 4");
 * and the tricky ones (eleven, twelve, fifteen; thirteen against thirty; twelve against twenty). Pure logic.
 * Mirrors backend/engine/packs/maths/numberSense/words.js (generated: npm run gen:engine).
 */
import { pickInt } from '../../../core/random'
import { numberToWords } from '../placeValue/numbers'
import { numberWord } from '../storyMaker'
import { choose, fresh, gradeOf, numberOptions, pickThing, shuffled, watch, type NsRange, type NsSceneBase, type NsSceneOptions, type NsStep, type NsThing } from './shared'

export type WordsTask = 'words_match' | 'words_build' | 'words_tricky'
export const WORDS_TASKS: WordsTask[] = ['words_match', 'words_build', 'words_tricky']

export const WORDS_RULE = 'Word, numeral, things: same number.'

/** What a tricky word is mixed up with: teen against ty, and the special words. */
export const TRICKY_NS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90]

/** The tricky numbers that fit a grade: Grade 1 stays within 20; older children add the tens. */
export const trickyFor = (grade: number) => TRICKY_NS.filter((n) => n <= wordsMax(grade))

/** Short stems: four-teen, thir-teen, fif-teen, eigh-teen; twen-ty, thir-ty, for-ty. */
export const TEEN_STEM: Record<number, string> = { 3: 'thir', 4: 'four', 5: 'fif', 6: 'six', 7: 'seven', 8: 'eigh', 9: 'nine' }
export const TY_STEM: Record<number, string> = { 2: 'twen', 3: 'thir', 4: 'for', 5: 'fif', 6: 'six', 7: 'seven', 8: 'eigh', 9: 'nine' }

/** The biggest number a grade says in words: 20, 100 and 1000. */
export const wordsMax = (grade: number) => (gradeOf(grade) === 1 ? 20 : gradeOf(grade) === 2 ? 100 : 1000)

export const wordsMatchRange = (grade: number): NsRange => ({ min: 1, max: wordsMax(grade) })

/** What a build item may be: teens in Grade 1, up to 99 in Grade 2, up to 999 in Grade 3. */
export const wordsBuildRange = (grade: number): NsRange => ({ min: 13, max: gradeOf(grade) === 1 ? 19 : gradeOf(grade) === 2 ? 99 : 999 })

export const isTeen = (n: number) => n >= 13 && n <= 19
export const isTyNumber = (n: number) => n >= 20 && n <= 90 && n % 10 === 0

/** Does the build task have words for this number? (a bare "hundred" such as 300 is not split) */
export const buildFits = (n: number, grade: number) => Number.isInteger(n) && n >= 13 && n <= wordsBuildRange(grade).max && !(n >= 100 && n % 100 === 0)

/** The number a word is most mixed up with: thirteen and thirty, twelve and twenty. */
export const lookAlikeNumber = (n: number): number | null => {
  if (isTeen(n)) return (n - 10) * 10
  if (isTyNumber(n) && n >= 30) return n / 10 + 10
  if (n === 20) return 12
  if (n === 12) return 20
  return null
}

/** "Teen means ten and some more." / "Ty means tens." / ''. */
export const endingNote = (n: number) => (isTeen(n) ? 'Teen means ten and more.' : isTyNumber(n) ? 'Ty means tens.' : '')

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const SPECIAL: Record<number, { wrong: string[]; note: string }> = {
  11: { wrong: ['oneteen', 'tenone'], note: 'Eleven is 10 and 1.' },
  12: { wrong: ['twoteen', 'twenty'], note: 'Twelve is 10 and 2.' },
  15: { wrong: ['fiveteen', 'fifty'], note: 'Fifteen is 10 and 5.' },
}

export type WordsScene = NsSceneBase & {
  tool: 'number_words'
  mode: 'match' | 'build' | 'tricky'
  n: number
  word: string
  /** What the child sees first (match). */
  from: 'set' | 'numeral' | 'word'
  thing: NsThing
  /** Over 20 the set is drawn as tens and ones. */
  useBlocks: boolean
  /** Build: the pieces of the word; `value` shows once `at` steps are done. */
  parts: { text: string; value: string; at: number }[]
  /** Build: the whole sentence, "fourteen = four + teen = 10 + 4". */
  sentence: string
  /** The number it is mixed up with (tricky). */
  other: number | null
  /** The word, numeral and set show once this many steps are done (0 = from the start). */
  reveal: { numeral: number; word: number; set: number }
}

const numeralOptions = (n: number, conf: number | null): number[] => {
  const near = n > 20 ? [n % 10 !== Math.floor(n / 10) % 10 && n < 100 ? (n % 10) * 10 + Math.floor(n / 10) : n + 10, n - 10, n + 1] : [n + 1, n - 1]
  return numberOptions(n, conf !== null ? [conf, ...near] : near, 1)
}

const wordOptions = (n: number, conf: number | null): number[] => {
  const near = n > 20 ? [n + 10, n - 10, n + 1] : [n + 1, n - 1]
  return numberOptions(n, conf !== null ? [conf, ...near] : near, 1)
}

const matchSteps = (n: number, word: string, from: WordsScene['from'], thing: NsThing, useBlocks: boolean): NsStep[] => {
  const conf = lookAlikeNumber(n)
  const numeralStep = (prompt: string, why: string) => {
    const opts = numeralOptions(n, conf)
    const reasons: Record<string, string> = {}
    for (const x of opts) reasons[String(x)] = x === n ? `Yes. ${why}` : `${x} is "${numberToWords(x)}".`
    return choose({ id: 'word_numeral', prompt, options: opts.map((x) => ({ id: String(x), label: String(x) })), correct: String(n), reasons, rule: WORDS_RULE, after: `${word} is ${n}.` })
  }
  const wordStep = (prompt: string) => {
    const opts = wordOptions(n, conf)
    const reasons: Record<string, string> = {}
    for (const x of opts) reasons[String(x)] = x === n ? `Yes. ${n} is "${word}".` : `"${numberToWords(x)}" is ${x}.`
    return choose({
      id: 'word_word',
      prompt,
      options: opts.map((x) => ({ id: String(x), label: numberToWords(x) })),
      correct: String(n),
      reasons,
      rule: WORDS_RULE,
      after: `${n} is "${word}".`,
    })
  }
  const setLine = useBlocks ? 'tens and ones' : thing.many
  const done = watch('words_done', `${capital(word)} is ${n}.`, 3200)
  if (from === 'set') return [numeralStep(`How many ${useBlocks ? 'are there' : thing.many}?`, `We count ${n}.`), wordStep(`Which word says ${n}?`), done]
  if (from === 'numeral') return [wordStep(`Which word says ${n}?`), watch('words_set', `Now count the ${setLine}.`, 1800), done]
  return [numeralStep(`Which number is "${word}"?`, `"${word}" is ${n}.`), watch('words_set', `Now count the ${setLine}.`, 1800), done]
}

const buildSteps = (n: number, word: string) => {
  const parts: WordsScene['parts'] = []
  const steps: NsStep[] = []
  let sentence = ''
  const valueQ = (id: string, prompt: string, right: number, wrongA: number, wrongB: number, rightWhy: string, why: (x: number) => string) => {
    const opts = [...new Set([right, wrongA, wrongB])].filter((x) => x >= 0)
    for (let d = 1; opts.length < 3; d++) if (!opts.includes(right + d)) opts.push(right + d)
    opts.sort((a, b) => a - b)
    const reasons: Record<string, string> = {}
    for (const x of opts) reasons[String(x)] = x === right ? rightWhy : why(x)
    return choose({ id, prompt, options: opts.map((x) => ({ id: String(x), label: String(x) })), correct: String(right), reasons, rule: 'Break the word into parts.', after: rightWhy.replace(/^Yes\. /, '') })
  }
  const textQ = (id: string, prompt: string, options: { id: string; label: string }[], correct: string, reasons: Record<string, string>, after: string) =>
    choose({ id, prompt, options, correct, reasons, rule: 'Break the word into parts.', after })

  if (isTeen(n)) {
    const ones = n - 10
    const stem = TEEN_STEM[ones]
    const stemNote = stem === numberWord(ones) ? '' : `"${stem}" is short for ${numberWord(ones)}.`
    sentence = `${word} = ${stem} + teen = 10 + ${ones}`
    parts.push({ text: stem, value: String(ones), at: 2 }, { text: 'teen', value: '10', at: 1 })
    steps.push(
      textQ(
        'build_teen',
        'What does "teen" tell us?',
        [
          { id: 'ten', label: 'Ten and some more' },
          { id: 'ones', label: 'Just ones' },
          { id: 'hundred', label: 'A hundred' },
        ],
        'ten',
        {
          ten: 'Yes. Teen means ten.',
          ones: 'It has a ten too.',
          hundred: 'Teen is not a hundred.',
        },
        'Teen means ten.'
      ),
      valueQ('build_part', `What is "${stem}" in ${word}?`, ones, ones + 1, ones - 1, stemNote || `Yes. "${stem}" is ${ones}.`, (x) => `"${stem}" is ${ones}, not ${x}.`),
      valueQ('build_total', `10 + ${ones} = ?`, n, ones * 10 + 1, ones, `Yes. 10 + ${ones} = ${n}.`, (x) => (x === ones ? `${x} is only the ones.` : `${x} is "${numberToWords(x)}".`))
    )
  } else if (isTyNumber(n)) {
    const d = n / 10
    const stem = TY_STEM[d]
    const stemNote = stem === numberWord(d) ? '' : `"${stem}" is short for ${numberWord(d)}.`
    sentence = `${word} = ${stem} + ty = ${d} tens`
    parts.push({ text: stem, value: String(d), at: 2 }, { text: 'ty', value: 'tens', at: 1 })
    steps.push(
      textQ(
        'build_ty',
        'What does "ty" tell us?',
        [
          { id: 'tens', label: 'Tens' },
          { id: 'ones', label: 'Ones' },
          { id: 'hundreds', label: 'Hundreds' },
        ],
        'tens',
        {
          tens: 'Yes. Ty means tens.',
          ones: 'Ty is not ones.',
          hundreds: 'Ty is not hundreds.',
        },
        'Ty means tens.'
      ),
      valueQ('build_part', `How many tens in ${word}?`, d, d + 1, d - 1, stemNote || `Yes. "${stem}" is ${d}.`, (x) => `"${stem}" is ${d}, not ${x}.`),
      valueQ('build_total', `${d} tens = ?`, n, d, n + 10, `Yes. ${d} tens = ${n}.`, (x) => (x === d ? `${x} is only ${x} ones.` : `${x} is too big.`))
    )
  } else if (n < 100) {
    const t = Math.floor(n / 10)
    const u = n % 10
    const tw = numberWord(t * 10) as string
    const ow = numberWord(u) as string
    sentence = `${word} = ${tw} + ${ow} = ${t * 10} + ${u}`
    parts.push({ text: tw, value: String(t * 10), at: 1 }, { text: ow, value: String(u), at: 2 })
    steps.push(
      valueQ('build_part', `How much is "${tw}" here?`, t * 10, t, t * 10 + 10, `Yes. "${tw}" is ${t * 10}.`, (x) => (x === t ? `${x} is only ${x} ones.` : `${x} is one ten too many.`)),
      valueQ('build_part', `How much is "${ow}"?`, u, u + 1, u - 1, `Yes. "${ow}" is ${u}.`, (x) => `"${ow}" is ${u}, not ${x}.`),
      valueQ('build_total', `${t * 10} + ${u} = ?`, n, u * 10 + t, t * 10, `Yes. ${t * 10} + ${u} = ${n}.`, (x) => (x === t * 10 ? `${x} is only the tens. Add ${u}.` : `${x} has the digits swapped.`))
    )
  } else {
    const h = Math.floor(n / 100)
    const r = n % 100
    const hw = `${numberWord(h)} hundred`
    const rw = numberToWords(r)
    sentence = `${word} = ${h * 100} + ${r}`
    parts.push({ text: hw, value: String(h * 100), at: 1 }, { text: rw, value: String(r), at: 2 })
    steps.push(
      valueQ('build_part', `How much is "${hw}" here?`, h * 100, h * 10, h, `Yes. "${hw}" is ${h * 100}.`, (x) => (x === h ? `${x} is only ${x} ones.` : `${x} is only ${h} tens.`)),
      valueQ('build_part', `How much is "${rw}"?`, r, r + 10, r === 0 ? r + 1 : r < 10 ? r * 10 : (r % 10) * 10 + Math.floor(r / 10), `Yes. "${rw}" is ${r}.`, (x) => `"${rw}" is ${r}, not ${x}.`),
      valueQ('build_total', `${h * 100} + ${r} = ?`, n, n + 10, n - 10, `Yes. ${h * 100} + ${r} = ${n}.`, (x) => `${x} is "${numberToWords(x)}".`)
    )
  }
  steps.push(watch('words_done', `${sentence} = ${n}.`, 3600))
  return { steps, parts, sentence: `${sentence} = ${n}` }
}

const trickySteps = (n: number, word: string, seed: number): { steps: NsStep[]; other: number | null } => {
  const sp = SPECIAL[n]
  const rand = fresh(seed, `tricky|${n}`)
  if (sp) {
    const rightWord = word
    const wordOpts = shuffled(rand, [{ id: 'right', label: rightWord }, ...sp.wrong.map((w, i) => ({ id: `w${i}`, label: w }))])
    const reasons: Record<string, string> = { right: sp.note }
    sp.wrong.forEach((w, i) => {
      reasons[`w${i}`] = w === 'twenty' || w === 'fifty' ? `${capital(w)} is ${w === 'twenty' ? 20 : 50}.` : `We do not say "${w}".`
    })
    const first = choose({ id: 'word_tricky', prompt: `Which word says ${n}?`, options: wordOpts, correct: 'right', reasons, rule: 'Some words are special.', after: `${n} is "${word}".` })
    const opts = numberOptions(n, [n - 1, n - 10], 1)
    const r2: Record<string, string> = {}
    for (const x of opts) r2[String(x)] = x === n ? `Yes. "${word}" is ${n}.` : x === n - 1 ? `${x} is "${numberToWords(x)}".` : `${x} is only the ones.`
    const second = choose({ id: 'word_numeral', prompt: `Which number is "${word}"?`, options: opts.map((x) => ({ id: String(x), label: String(x) })), correct: String(n), reasons: r2, rule: WORDS_RULE, after: `"${word}" is ${n}.` })
    return { steps: [first, second, watch('words_done', sp.note, 3800)], other: null }
  }
  const other = lookAlikeNumber(n) as number
  const ow = numberToWords(other)
  const noteFor = (x: number) => (isTeen(x) ? `${capital(numberToWords(x))} is 10 and ${x - 10}.` : isTyNumber(x) ? `${capital(numberToWords(x))} is ${x / 10} tens.` : x === 12 ? 'Twelve is 10 and 2.' : '')
  const opts = numberOptions(n, [other, n + 1], 1)
  const reasons: Record<string, string> = {}
  for (const x of opts) reasons[String(x)] = x === n ? noteFor(n) : x === other ? `${x} is "${ow}".` : `${x} is "${numberToWords(x)}".`
  const first = choose({ id: 'word_tricky', prompt: `Which number is "${word}"?`, options: opts.map((x) => ({ id: String(x), label: String(x) })), correct: String(n), reasons, rule: 'Look at the word end.', after: `"${word}" is ${n}.` })
  const wopts = numberOptions(other, [n, other + 1], 1)
  const wr: Record<string, string> = {}
  for (const x of wopts) wr[String(x)] = x === other ? noteFor(other) : x === n ? `"${word}" is ${n}.` : `"${numberToWords(x)}" is ${x}.`
  const second = choose({
    id: 'word_tricky',
    prompt: `Which word says ${other}?`,
    options: wopts.map((x) => ({ id: String(x), label: numberToWords(x) })),
    correct: String(other),
    reasons: wr,
    rule: 'Look at the word end.',
    after: `${other} is "${ow}".`,
  })
  return { steps: [first, second, watch('words_done', noteFor(n), 4000)], other }
}

export const wordsScene = (o: NsSceneOptions): WordsScene => {
  const grade = gradeOf(o.grade)
  const task = (WORDS_TASKS.includes(o.task as WordsTask) ? o.task : 'words_match') as WordsTask
  const level = Math.max(0, Math.min(3, Math.trunc(Number(o.level)) || 0))
  const rand = fresh(o.seed, `words-n|${task}|${grade}|${level}`)
  const base = { tool: 'number_words' as const, task, grade, level, seed: o.seed }
  const thing = pickThing(o.seed, 'words-thing')

  if (task === 'words_build') {
    const range = wordsBuildRange(grade)
    const lo = grade === 1 ? 13 : grade === 2 ? 20 : 101
    let n = Number.isInteger(o.n) && buildFits(o.n as number, grade) ? (o.n as number) : pickInt(rand, lo, range.max)
    if (!buildFits(n, grade)) n = grade === 3 ? n + 1 : 14
    const word = numberToWords(n)
    const b = buildSteps(n, word)
    return { ...base, mode: 'build', n, word, from: 'word', thing, useBlocks: false, parts: b.parts, sentence: b.sentence, other: null, reveal: { numeral: 3, word: 0, set: 99 }, steps: b.steps }
  }
  if (task === 'words_tricky') {
    const pool = trickyFor(grade)
    const n = Number.isInteger(o.n) && pool.includes(o.n as number) ? (o.n as number) : pool[pickInt(rand, 0, pool.length - 1)]
    const word = numberToWords(n)
    const t = trickySteps(n, word, o.seed)
    return { ...base, mode: 'tricky', n, word, from: 'word', thing, useBlocks: false, parts: [], sentence: '', other: t.other, reveal: { numeral: 1, word: 0, set: 99 }, steps: t.steps }
  }
  const max = wordsMax(grade)
  const lo = level >= 3 ? (grade === 1 ? 11 : grade === 2 ? 21 : 101) : 1
  const hi = level >= 3 ? max : Math.min(20, max)
  const n = Number.isInteger(o.n) && (o.n as number) >= 1 && (o.n as number) <= max ? (o.n as number) : pickInt(rand, lo, hi)
  const word = numberToWords(n)
  const from = (['set', 'numeral', 'word'] as const)[pickInt(fresh(o.seed, 'words-from'), 0, 2)]
  const useBlocks = n > 20
  const steps = matchSteps(n, word, from, thing, useBlocks)
  const reveal = from === 'set' ? { set: 0, numeral: 1, word: 2 } : from === 'numeral' ? { numeral: 0, word: 1, set: 1 } : { word: 0, numeral: 1, set: 1 }
  return { ...base, mode: 'match', n, word, from, thing, useBlocks, parts: [], sentence: '', other: null, reveal, steps }
}

/** Look-alike words: a teen and the ty that sounds like it. */
export const wordLookAlikes = (seed: number, grade?: number) => {
  void grade
  const rand = fresh(seed, 'words-look')
  const teen = pickInt(rand, 13, 19)
  const ty = (teen - 10) * 10
  return {
    why: 'Teen and ty sound alike.',
    items: [
      { item: { n: teen }, note: `${capital(numberToWords(teen))} is 10 and ${teen - 10}.` },
      { item: { n: ty }, note: `${capital(numberToWords(ty))} is ${ty / 10} tens.` },
    ],
  }
}
