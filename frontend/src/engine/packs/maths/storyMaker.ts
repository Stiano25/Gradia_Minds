/**
 * Story maker: a pure, seeded builder of maths word-problem items.
 * Same input => the same story, on the app and on the server (backend/engine/packs/maths/storyMaker.js).
 *
 * Ladder levels: 0 symbols only, 1 symbols and one word chip, 2 short phrase, 3 one sentence and
 * a question, 4 two-sentence story and a question, 5 harder wording (question first, numbers as
 * words, and in Grades 2 and 3 an extra number that is not needed), 6 the child builds a story.
 * Equal groups (Grades 2 and 3) is groups x size = total, with the total as the unknown.
 * Sharing (Grades 2 and 3) is total ÷ groups = each, with what each one gets as the unknown (always exact).
 */
import { hashString, mulberry32, pickInt, pickOne } from '../../core/random'
import { NON_RESULT_MIN_LEVEL, STORY_TYPE_BY_ID, type Frame, type MathsStoryType } from './storyTypes'
import { WORD_BANK_BY_ID } from './wordBank'
import { DISTRACTOR_TEMPLATES, GROUP_CONTAINERS, SHARE_RECIPIENTS, SHAREABLE_THINGS, STORY_NAMES, STORY_SETTINGS, STORY_THINGS, maxFor, nameGender, thingKind } from './storyContent'

export type StoryInput = {
  storyType: string
  grade: number
  ladderLevel: number
  seed: number
  thingId?: string
  /** Ask for this unknown if the grade and level allow it. */
  unknown?: string
}

export type TokenRole = 'number' | 'keyword' | 'thing' | 'name' | 'question' | 'other'
export type StoryToken = { text: string; role: TokenRole; ref?: string }
export type StorySentence = { text: string; tokens: StoryToken[] }
export type WordChip = { id: string; word: string; meaning: string; sign: '+' | '-' | '×' | '÷' | null; pictureCue: string; sw: string }

export type BuildTemplate = {
  kind: 'build_story'
  equation: string
  slots: { role: string; label: string; value: number }[]
  thingId: string
  settingId: string
  pictureModel: string
  wordIds: string[]
}

export type Story = {
  id: string
  seed: number
  storyType: string
  grade: number
  unknown: string
  numbers: Record<string, number>
  answer: number
  operation: '+' | '-' | '×' | '÷'
  ladderLevel: number
  pictureModel: string
  thingId: string
  settingId: string
  names: string[]
  /** The equation with a ? for the unknown, and in full. */
  equation: string
  equationFull: string
  sentences: StorySentence[]
  question: string
  wordChips: WordChip[]
  routineHints: { step: string; text: string }[]
  distractorNumber?: number
  /** Level 6 only: the slots the child fills with a story of their own. */
  template: BuildTemplate | null
}

/** Biggest number allowed: [levels 0-2, levels 3-4, level 5 and up] per grade. */
const BAND_MAX: Record<number, [number, number, number]> = { 1: [10, 20, 20], 2: [50, 100, 100], 3: [200, 500, 1000] }

const clampInt = (v: unknown, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.trunc(Number(v)) || lo))

/** Numbers in a story for this grade and level run from 2 up to max. */
export const storyBand = (grade: number, level: number) => {
  const g = clampInt(grade, 1, 3)
  const l = clampInt(level, 0, 6)
  const max = BAND_MAX[g][l <= 2 ? 0 : l <= 4 ? 1 : 2]
  return { min: 2, max }
}

/** Which unknowns a story may ask for at this grade and level. */
export const allowedUnknowns = (type: MathsStoryType, grade: number, level: number): string[] => {
  const list = type.unknownsByGrade[clampInt(grade, 1, 3)] ?? type.unknownsByGrade[type.grades[0]]
  return level < NON_RESULT_MIN_LEVEL ? [list[0]] : list
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

/** One to twenty, and the tens up to a hundred, as words. Other numbers stay as digits (null). */
export const numberWord = (n: number): string | null => {
  if (n >= 0 && n < 20) return ONES[n]
  if (n >= 20 && n < 100 && n % 10 === 0) return TENS[n / 10]
  if (n === 100) return 'one hundred'
  return null
}

/** The word chip to show at level 1, by story type and unknown. */
const CHIP_CHOICES: Record<string, Record<string, string[]>> = {
  joining: { result: ['altogether', 'in_all', 'total', 'more'], change: ['more'], start: ['more'] },
  taking_away: { result: ['left', 'take_away', 'gave_away', 'ate'], change: ['gave_away', 'take_away', 'ate'], start: ['left', 'gave_away'] },
  part_whole: { whole: ['both', 'altogether', 'in_all', 'total'], part: ['the_rest', 'some_are', 'how_many_are'] },
  comparing: { diff: ['how_many_more', 'difference', 'fewer_than', 'more_than'] },
  equal_groups: { result: ['each', 'groups_of', 'altogether', 'in_every', 'per'] },
  sharing: { each: ['shares', 'equally', 'each', 'among', 'fair'] },
}

/** Templates whose verbs fit this kind of thing (animals come, run away and are sold; objects are given and added). */
const fitting = (list: Frame[], kind: string) => list.filter((f) => !f.needs || f.needs.split(' ').includes(kind))

/** Level 1 word chips that suit the thing (only food is eaten; animals are not given away). */
const chipChoices = (typeId: string, unknown: string, kind: string): string[] => {
  const list = (CHIP_CHOICES[typeId][unknown] ?? []).filter((id) => (id !== 'ate' || kind === 'food') && (id !== 'gave_away' || kind !== 'animate'))
  return list.length ? list : ['left']
}

type Ctx = {
  name: string
  name2: string
  thing: string
  place: string
  numbers: Record<string, number>
  words: boolean
  d: number
  /** Two kinds of the thing for parts of a whole (big and small, red and blue). */
  k1: string
  k2: string
  /** What the things sit in (equal groups: one basket, many baskets) or who gets them (sharing: one friend, many friends). */
  c: string
  cs: string
  /** m or f: which pronoun {who} and {whom} give after the first mention. */
  gender: 'm' | 'f'
  /** Has the name been said yet in this story? */
  mentioned: boolean
}

const MARK = /(\{[^}]+\}|\[[^\]]+\])/g

const chipOf = (id: string): WordChip => {
  const w = WORD_BANK_BY_ID.get(id)
  if (!w) throw new Error(`Unknown word bank entry ${id}`)
  return { id: w.id, word: w.word, meaning: w.meaning, sign: w.sign, pictureCue: w.pictureCue, sw: w.sw }
}

const numberText = (v: number, words: boolean) => (words ? numberWord(v) ?? String(v) : String(v))

const finish = (tokens: StoryToken[]): StorySentence => {
  if (tokens.length && tokens[0].text) tokens[0] = { ...tokens[0], text: tokens[0].text[0].toUpperCase() + tokens[0].text.slice(1) }
  return { text: tokens.map((t) => t.text).join(''), tokens }
}

/** Turn a template into a sentence with tokens. In a question, plain words are question words. */
const compile = (tpl: string, ctx: Ctx, isQuestion = false): StorySentence => {
  const tokens: StoryToken[] = []
  for (const part of tpl.split(MARK)) {
    if (!part) continue
    if (part[0] === '{') {
      const key = part.slice(1, -1)
      if (key === 'name') {
        ctx.mentioned = true
        tokens.push({ text: ctx.name, role: 'name' })
      } else if (key === 'who') {
        if (ctx.mentioned) tokens.push({ text: ctx.gender === 'f' ? 'she' : 'he', role: 'other' })
        else {
          ctx.mentioned = true
          tokens.push({ text: ctx.name, role: 'name' })
        }
      } else if (key === 'whom') {
        if (ctx.mentioned) tokens.push({ text: ctx.gender === 'f' ? 'her' : 'him', role: 'other' })
        else {
          ctx.mentioned = true
          tokens.push({ text: ctx.name, role: 'name' })
        }
      }
      else if (key === 'name2') tokens.push({ text: ctx.name2, role: 'name' })
      else if (key === 'thing') tokens.push({ text: ctx.thing, role: 'thing' })
      else if (key === 'c') tokens.push({ text: ctx.c, role: 'other' })
      else if (key === 'cs') tokens.push({ text: ctx.cs, role: 'other' })
      else if (key === 'k1') tokens.push({ text: ctx.k1, role: 'other' })
      else if (key === 'k2') tokens.push({ text: ctx.k2, role: 'other' })
      else if (key === 'place') tokens.push({ text: ctx.place, role: 'other' })
      else if (key === 'd') tokens.push({ text: numberText(ctx.d, ctx.words), role: 'number', ref: 'distractor' })
      else if (key.startsWith('n:')) {
        const role = key.slice(2)
        tokens.push({ text: numberText(ctx.numbers[role], ctx.words), role: 'number', ref: role })
      } else throw new Error(`Unknown mark ${part}`)
    } else if (part[0] === '[') {
      const word = part.slice(1, -1)
      tokens.push({ text: word, role: 'keyword', ref: chipOf(word.replace(/ /g, '_')).id })
    } else {
      tokens.push({ text: part, role: isQuestion ? 'question' : 'other' })
    }
  }
  return finish(tokens)
}

const SIGN_TEXT = { '+': '+', '-': '−', '×': '×', '÷': '÷' } as const

/** The equation as a sentence: numbers, the sign, and a ? for the unknown (none when unknownRole is null). */
const equationSentence = (type: MathsStoryType, numbers: Record<string, number>, unknownRole: string | null): StorySentence => {
  const [a, b, c] = type.equation.order
  const num = (role: string): StoryToken =>
    role === unknownRole ? { text: '?', role: 'question' } : { text: String(numbers[role]), role: 'number', ref: role }
  const sign = SIGN_TEXT[type.equation.sign]
  return {
    text: '',
    tokens: [num(a), { text: ` ${sign} `, role: 'other' }, num(b), { text: ' = ', role: 'other' }, num(c)],
  }
}
const withText = (s: StorySentence): StorySentence => ({ ...s, text: s.tokens.map((t) => t.text).join('') })

const joinWords = (list: number[]) => (list.length <= 2 ? list.join(' and ') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`)

export const makeStory = (input: StoryInput): Story => {
  const type = STORY_TYPE_BY_ID.get(input.storyType)
  if (!type) throw new Error(`Unknown story type ${input.storyType}`)
  // A type that is not for this grade (equal groups or sharing in Grade 1) is told at the lowest grade it fits.
  const grade = Math.max(clampInt(input.grade, 1, 3), type.grades[0])
  const level = clampInt(input.ladderLevel, 0, 6)
  const seed = Math.trunc(Number(input.seed)) >>> 0
  const rand = mulberry32(seed ^ hashString(`${type.id}|${grade}|${level}`))

  // 1. What is unknown
  const options = allowedUnknowns(type, grade, level)
  const drawnUnknown = pickOne(rand, options)
  const unknown = input.unknown && options.includes(input.unknown) ? input.unknown : drawnUnknown
  const unknownRole = type.unknownRole[unknown]

  // 2. Numbers: a total, split in two. All are 2 or more.
  const { min, max } = storyBand(grade, level)
  const lo = Math.max(4, Math.round(max / 4))
  const total = pickInt(rand, lo, max)
  const [r1, r2, r3] = type.equation.order
  let numbers: Record<string, number>
  let wanted3 = total
  if (type.id === 'equal_groups') {
    // groups x size. Grade 2: 2 to 5 in a group and up to 5 groups (or 10 in a group); Grade 3: 2 to 10 by 2 to 10.
    // Level 0 to 2 keep the total within the band; the bands are 50, 100 and 100 or more, so every pair fits.
    const g = pickInt(rand, 2, grade === 2 ? 5 : 10)
    const s = grade === 2 && pickInt(rand, 0, 5) === 0 ? 10 : pickInt(rand, 2, grade === 2 ? 5 : 10)
    numbers = { [r1]: g, [r2]: s, [r3]: g * s }
    wanted3 = g * s
  } else if (type.id === 'sharing') {
    // total = groups x each, so the share is exact. Grade 2: 2 to 5 shared among 2 to 5 (totals up to 25);
    // Grade 3: within the 1 to 10 tables. Level 0 to 2 keep the total within the band, so every pair fits.
    const g = pickInt(rand, 2, grade === 2 ? 5 : 10)
    const e = pickInt(rand, 2, grade === 2 ? 5 : 10)
    numbers = { [r1]: g * e, [r2]: g, [r3]: e }
    wanted3 = g * e
  } else {
    const x = pickInt(rand, min, total - min)
    const y = total - x
    numbers =
      type.id === 'joining'
        ? { [r1]: x, [r2]: y, [r3]: total }
        : type.id === 'taking_away' || type.id === 'comparing'
          ? { [r1]: total, [r2]: x, [r3]: y } // comparing: the bigger group, the smaller group, and the gap between them
          : { [r1]: x, [r2]: y, [r3]: total }
  }
  const answer = numbers[unknownRole]

  // 3. Setting and thing: the thing must come in that many (a cow does not come in hundreds)
  const wanted = STORY_THINGS.find((t) => t.id === input.thingId)
  const eligible = (only?: string) =>
    STORY_SETTINGS.map((st) => ({
      st,
      ids: st.thingIds.filter((id) => (!only || id === only) && (type.id !== 'equal_groups' || GROUP_CONTAINERS[id]) && (type.id !== 'sharing' || SHAREABLE_THINGS.has(id)) && maxFor(STORY_THINGS.find((t) => t.id === id) as (typeof STORY_THINGS)[number], st.id) >= wanted3),
    })).filter((e) => e.ids.length > 0)
  const pool = wanted && eligible(wanted.id).length ? eligible(wanted.id) : eligible()
  const picked = pickOne(rand, pool)
  const setting = picked.st
  const drawnId = pickOne(rand, picked.ids)
  const thing = STORY_THINGS.find((t) => t.id === drawnId) as (typeof STORY_THINGS)[number]

  // 4. Two different names
  const i1 = pickInt(rand, 0, STORY_NAMES.length - 1)
  const i2 = (i1 + 1 + pickInt(rand, 0, STORY_NAMES.length - 2)) % STORY_NAMES.length
  const name = STORY_NAMES[i1]
  const name2 = STORY_NAMES[i2]
  const kind = thingKind(thing.tags)
  const kinds = kind === 'animate' ? [['big', 'small']] : [['big', 'small'], ['red', 'blue']]
  const [k1, k2] = pickOne(rand, kinds)

  // a bundle always means ten, so sticks only sit in bundles when each group has ten
  // in a sharing story the same two words name who gets the things: one friend, many friends
  const box =
    type.id === 'sharing'
      ? pickOne(rand, SHARE_RECIPIENTS)
      : thing.id === 'stick' && numbers.size !== 10
        ? { one: 'pile', many: 'piles' }
        : (GROUP_CONTAINERS[thing.id] ?? { one: 'group', many: 'groups' })
  const ctx: Ctx = { name, name2, thing: thing.many, place: setting.phrase, numbers, words: level === 5, d: 0, k1, k2, c: box.one, cs: box.many, gender: nameGender(name), mentioned: false }
  const full = equationSentence(type, numbers, null)
  const shown = equationSentence(type, numbers, level <= 1 ? unknownRole : null)

  let sentences: StorySentence[] = []
  let question = ''
  let distractorNumber: number | undefined
  let template: BuildTemplate | null = null
  let chipIds: string[] = []

  if (level <= 1) {
    sentences = [withText(shown)]
    if (level === 1) {
      const choices = chipChoices(type.id, unknown, kind)
      chipIds = [pickOne(rand, choices)]
    }
  } else if (level === 2) {
    sentences = [compile(pickOne(rand, fitting(type.templates[2] as Frame[], kind)).t, ctx)]
    question = compile(pickOne(rand, type.questions2), ctx, true).text
  } else if (level === 3) {
    const story = compile(pickOne(rand, fitting(type.templates[3] as Frame[], kind)).t, ctx)
    const q = compile(pickOne(rand, type.questions[unknown]), ctx, true)
    sentences = [story, q]
    question = q.text
  } else if (level <= 5) {
    const frame = pickOne(rand, fitting(type.templates[4] as Frame[], kind))
    const drawnQuestion = pickOne(rand, type.questions[unknown])
    const questionTpl = frame['q_' + unknown] ?? drawnQuestion
    // The story in time order. A result (or whole) that is asked for is left out; any other
    // unknown keeps its sentence with "some" instead of the number.
    const order = type.equation.order
    const roles = unknownRole === order[2] ? order.slice(0, 2) : order
    const story: StorySentence[] = []
    let q: StorySentence
    if (level === 4) {
      for (const r of roles) story.push(compile(frame[r === unknownRole ? r + '_x' : r], ctx))
      q = compile(questionTpl, ctx, true)
      sentences = [...story, q]
    } else {
      q = compile(questionTpl, ctx, true)
      for (const r of roles) story.push(compile(frame[r === unknownRole ? r + '_x' : r], ctx))
      if (grade >= 2) {
        const used = Object.values(numbers)
        let d = pickInt(rand, 2, 12)
        while (used.includes(d)) d++
        distractorNumber = d
        ctx.d = d
        // in the middle of the story, never first or last
        const at = pickInt(rand, 1, story.length - 1)
        story.splice(at, 0, compile(pickOne(rand, DISTRACTOR_TEMPLATES), ctx))
      }
      sentences = [q, ...story]
    }
    question = q.text
  } else {
    const prompt: StoryToken[] = [{ text: 'Make a story for ', role: 'other' }, ...full.tokens, { text: '.', role: 'other' }]
    sentences = [withText({ text: '', tokens: prompt })]
    question = 'Tell a story that fits.'
    template = {
      kind: 'build_story',
      equation: withText(full).text,
      slots: type.equation.order.map((role) => ({ role, label: type.roles.find((r) => r.id === role)?.label ?? role, value: numbers[role] })),
      thingId: thing.id,
      settingId: setting.id,
      pictureModel: type.pictureModel,
      wordIds: chipChoices(type.id, unknown, kind),
    }
  }

  // Word chips: the chosen one (level 1) or every keyword the sentences use.
  if (level >= 2 && level <= 5) {
    for (const s of sentences) for (const t of s.tokens) if (t.role === 'keyword' && t.ref && !chipIds.includes(t.ref)) chipIds.push(t.ref)
  }

  const known = type.equation.order.filter((r) => r !== unknownRole).map((r) => numbers[r])
  const routineHints = [
    { step: 'see', text: level <= 1 ? 'Look at the numbers and the sign.' : 'Read it slowly. Look at the picture.' },
    {
      step: 'find_numbers',
      text: `Use ${joinWords(known)}.${distractorNumber !== undefined ? ` The number ${distractorNumber} is not needed.` : ''}`,
    },
    { step: 'what_asked', text: type.hints.asked[unknown] },
    { step: 'which_story', text: type.hints.which_story },
    { step: 'build', text: type.hints.build },
    { step: 'check', text: `Check: ${withText(full).text}.` },
  ]

  const story: Story = {
    id: `${type.id}-g${grade}-l${level}-s${seed}`,
    seed,
    storyType: type.id,
    grade,
    unknown,
    numbers,
    answer,
    operation: type.operations[unknown],
    ladderLevel: level,
    pictureModel: type.pictureModel,
    thingId: thing.id,
    settingId: setting.id,
    names: [name, name2],
    equation: withText(equationSentence(type, numbers, unknownRole)).text,
    equationFull: withText(full).text,
    sentences,
    question,
    wordChips: chipIds.map(chipOf),
    routineHints,
    template,
  }
  if (distractorNumber !== undefined) story.distractorNumber = distractorNumber
  return story
}
