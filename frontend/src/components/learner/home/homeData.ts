import type { LearnerNodeCatalog } from '@/lib/api'
import { peekResume } from '@/pages/learner/player/resumeStore'
import { parseGradeNumber } from '@/lib/complexityBands'
import { stateOfLesson, isLearnedLesson, cleanTitle, type CardInfo } from '@/components/learner/cards/cardData'
import type { CardState } from '@/components/learner/cards/FamilyArt'

export type NextTaskPayload = {
  lessonId: string
  title: string
  progress: number
  reason: 'continue' | 'next'
  subjectId: string
  subjectName: string
  strandId: string
  strandName: string
  subStrandId: string
  subStrandName: string
  unitId: string | null
  retake?: boolean
}

export type NextTaskResponse = {
  navigationMode: 'quest' | 'browse'
  grade: string | null
  complexityBand: string
  catalog: {
    subjectCount: number
    subjectNames: string[]
    crossSubjectAvailable: boolean
    limitation: string | null
  }
  task: NextTaskPayload | null
}

/** Grade 7-9 recommender response: one concept-brain node. */
export type NextNodeTask = {
  nodeId: string | null
  title?: string | null
  familyId?: string | null
  familyName?: string | null
  grade?: number | null
  reason?: 'continue' | 'fix_gap' | 'refresh' | 'next_new' | 'none'
  /** 1, 2 or 3 when the server knows where the learner stopped (answers saved from another phone). */
  step?: 1 | 2 | 3 | null
  estimatedMinutes?: number | null
  href?: string | null
  /** For fix_gap: the title of the lesson the learner is stuck on (the card shows the easier lesson). */
  stuckTitle?: string | null
}


/** Welcome conversation timing (ms from the moment the bubble appears). */
export const WELCOME = {
  line1Start: 1150,
  line1Ms: 1100,
  line2Start: 4700,
  line2Ms: 1400,
  foldAt: 8800,
  tapFoldAfter: 4500,
} as const

export type HomeStatus = 'first' | 'continue' | 'next' | 'topic' | 'fix_gap' | 'refresh'

/** One small card in the route strip under the button. */
export interface RouteStop {
  key: string
  title: string
  familyId: string | null
  state: CardState
  /** 0..1, how much the card is dimmed. */
  opacity: number
  current: boolean
}

export interface HomeLesson {
  status: HomeStatus
  title: string
  href: string
  familyId: string | null
  /** Colour of the card: earned = learned, ink = started, sketch = not started. */
  state: CardState
  /** "Grade 8 · Maths" */
  meta: string
  /** The three-part bar: parts done, and whether the part the learner is in is half filled. */
  bar: { done: number; partial: boolean }
  /** The handwritten line under the card. */
  note: string
  noteTone: 'yellow' | 'green'
  button: string
  /** The lesson player id, when a saved place can be cleared with "Start again". */
  restartId: string | null
  route: RouteStop[]
  /** Wide screens: what comes after this lesson, nearest first (up to 3). */
  ahead?: RouteStop[]
}

export type HomeView =
  | { kind: 'load' }
  | { kind: 'err'; message: string }
  | { kind: 'none'; cards: CardInfo[]; count: number | null }
  | { kind: 'lesson'; lesson: HomeLesson }

/** null means "we could not find out". */
export interface HomeFlags {
  /** Has finished at least one lesson. */
  finished: boolean | null
  /** Has started or finished anything at all (first visit when false). */
  started: boolean | null
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

const isNode = (d: NextTaskResponse | NextNodeTask | null): d is NextNodeTask => !!d && 'nodeId' in d

const gradeText = (g: unknown): string | null => {
  const s = g === null || g === undefined ? '' : String(g).trim()
  if (!s) return null
  return /^\d+$/.test(s) ? `Grade ${s}` : /^k$/i.test(s) ? 'Kindergarten' : s
}

/** "Ratio and rates" to "ratio and rates" (but leave names such as "ALGEX" alone). */
const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s)

const stopOf = (l: { nodeId: string; title: string; familyId?: string | null; mastered: boolean; inProgress: boolean; started?: boolean }, opacity: number): RouteStop => ({
  key: l.nodeId,
  title: cleanTitle(l.title),
  familyId: l.familyId ?? null,
  state: stateOfLesson(l),
  opacity,
  current: false,
})

/**
 * One next-task response to what the home page shows.
 * Returns null when there is nothing left to do (the "every lesson done" page).
 */
export function toHomeLesson(
  data: NextTaskResponse | NextNodeTask | null,
  flags: HomeFlags,
  catalog: LearnerNodeCatalog | null,
  userGrade?: string | null,
): HomeLesson | null {
  if (!data) return null
  const first = flags.started === false

  if (isNode(data)) {
    const href = data.href || (data.nodeId ? `/learner/player/${data.nodeId}` : null)
    if (!href || !data.nodeId) return null
    const title = cleanTitle(data.title || 'Your next lesson')
    const family = data.familyName ?? null
    const list = catalog?.lessons ?? []
    const idx = list.findIndex((l) => l.nodeId === data.nodeId)
    const here = idx >= 0 ? list[idx] : null
    const siblings = list.filter((l) => l.familyId === data.familyId)
    const sibIdx = siblings.findIndex((l) => l.nodeId === data.nodeId)
    const topicStart =
      flags.finished === true && data.reason === 'next_new' && sibIdx === 0 && siblings.length > 0 && siblings.every((l) => !l.mastered && !l.inProgress && !l.started)
    // A saved stopping point on this phone means the lesson was started: resume it at its real step.
    const local = peekResume(data.nodeId)
    const step = local?.step ?? data.step ?? null
    // The server knows it was started (another phone), but the exact place is only on that phone.
    const otherPhone = !local && (!!data.step || data.reason === 'continue')
    const status: HomeStatus =
      data.reason === 'continue' || step
        ? 'continue'
        : first
          ? 'first'
          : data.reason === 'fix_gap'
            ? 'fix_gap'
            : data.reason === 'refresh'
              ? 'refresh'
              : topicStart
                ? 'topic'
                : 'next'

    const state: CardState =
      status === 'refresh' ? 'earned' : status === 'continue' ? 'ink' : here ? stateOfLesson(here) : 'sketch'
    const gradeNo = data.grade ?? (here ? parseGradeNumber(here.grade) : NaN)
    const grade = gradeText(Number.isFinite(Number(gradeNo)) && Number(gradeNo) > 0 ? gradeNo : userGrade)

    // The note under the card says the real reason this lesson is next.
    let note: string
    let noteTone: 'yellow' | 'green' = 'yellow'
    switch (status) {
      case 'first':
        note = grade ? `${grade} starts here` : 'Your first lesson'
        break
      case 'continue':
        note = step ? `You stopped at step ${step}` : 'Pick up where you left off'
        break
      case 'fix_gap':
        note = data.stuckTitle ? `This one makes ${cleanTitle(data.stuckTitle)} easier` : 'This one makes your next lesson easier'
        break
      case 'refresh':
        note = 'You learned this before. One more go keeps it.'
        noteTone = 'green'
        break
      case 'topic':
        note = family ? `A new topic: ${lowerFirst(family)}` : 'A new topic'
        break
      default: {
        const before = idx > 0 ? list.slice(Math.max(0, idx - 2), idx) : []
        if (before.length === 2 && before.every(isLearnedLesson)) note = 'You learned the two lessons before it'
        else if (before.length >= 1 && isLearnedLesson(before[before.length - 1])) note = 'You learned the lesson before it'
        else note = family ? `Next in ${family}` : 'Your next lesson'
      }
    }

    const bar =
      state === 'earned' ? { done: 3, partial: false } : step ? { done: step - 1, partial: true } : state === 'ink' ? { done: 0, partial: true } : { done: 0, partial: false }

    // Route strip: the lesson before, this lesson, the lesson after (or the lesson it makes easier).
    const cur: RouteStop = { key: data.nodeId, title, familyId: data.familyId ?? null, state, opacity: 1, current: true }
    let route: RouteStop[] = [cur]
    if (status === 'fix_gap' && data.stuckTitle) {
      const stuck = list.find((l) => cleanTitle(l.title) === cleanTitle(data.stuckTitle ?? ''))
      route.push(stuck ? stopOf(stuck, 0.7) : { key: 'stuck', title: cleanTitle(data.stuckTitle), familyId: null, state: 'ink', opacity: 0.7, current: false })
    } else if (idx >= 0) {
      // First visit: the strip starts at this lesson (h1).
      const prev = !first && idx > 0 && list[idx - 1] ? [stopOf(list[idx - 1], 0.75)] : []
      const next = (first || idx === 0 ? [idx + 1, idx + 2] : [idx + 1]).map((i, n) => (list[i] ? stopOf(list[i], n === 0 ? 0.65 : 0.45) : null)).filter(Boolean) as RouteStop[]
      route = [...prev, cur, ...next].slice(0, 3)
    }

    const ahead: RouteStop[] =
      status === 'fix_gap' && data.stuckTitle ? route.slice(1) : idx >= 0 ? list.slice(idx + 1, idx + 4).map((l) => stopOf(l, 1)) : []

    return {
      status,
      title,
      href: otherPhone ? `${href}${href.includes('?') ? '&' : '?'}other=1` : href,
      familyId: data.familyId ?? null,
      state,
      meta: `${grade ?? 'Your grade'} · Maths`,
      bar,
      note,
      noteTone,
      button: status === 'first' ? 'Start my first lesson' : status === 'continue' ? 'Carry on' : 'Start lesson',
      restartId: status === 'continue' ? data.nodeId : null,
      route,
      ahead,
    }
  }

  const task = data.task
  if (!task) return null
  const progress = clamp(task.progress || 0, 0, 100)
  const href = `/learner/lessons/${task.lessonId}${task.retake ? '?retake=1' : ''}`
  const status: HomeStatus = task.reason === 'continue' || progress > 0 ? 'continue' : first ? 'first' : 'next'
  const grade = gradeText(userGrade)
  const state: CardState = progress > 0 || status === 'continue' ? 'ink' : 'sketch'
  return {
    status,
    title: task.title,
    href,
    familyId: null,
    state,
    meta: `${grade ?? 'Your grade'} · ${task.subjectName || 'Maths'}`,
    bar: { done: Math.min(2, Math.floor((progress / 100) * 3)), partial: progress > 0 },
    note:
      status === 'first'
        ? grade
          ? `${grade} starts here`
          : 'Your first lesson'
        : status === 'continue'
          ? progress > 0
            ? `You are ${Math.round(progress)}% of the way`
            : 'Pick up where you left off'
          : 'Your next lesson',
    noteTone: 'yellow',
    button: status === 'first' ? 'Start my first lesson' : status === 'continue' ? 'Carry on' : 'Start lesson',
    restartId: null,
    route: [{ key: task.lessonId, title: task.title, familyId: null, state, opacity: 1, current: true }],
    ahead: [],
  }
}

export const LOCK_FIRST = 'Practice opens after your first lesson.'
export const LOCK_OFFLINE = 'Practice needs the internet too.'

// ---------------------------------------------------------------------------
// Practice question (PLACEHOLDER).
// There is no "quick round" endpoint yet, so this builds one small multiple-choice
// question on the device. It is the same all day for the same grade.
// ---------------------------------------------------------------------------

export interface PracticeQuestion {
  text: string
  choices: string[]
  correct: number
}

const seedOf = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const build = (rand: () => number, text: string, correct: number, wrongs: number[]): PracticeQuestion => {
  const seen = new Set<number>([correct])
  const wrong: number[] = []
  for (const w of wrongs) {
    let v = w
    while (seen.has(v) || v < 0) v += 1
    seen.add(v)
    wrong.push(v)
  }
  const options = wrong.slice(0, 2)
  const at = Math.floor(rand() * 3)
  options.splice(at, 0, correct)
  return { text, choices: options.map(String), correct: at }
}

export function makePracticeQuestion(gradeNumber: number, dayKey: string): PracticeQuestion {
  const rand = rng(seedOf(`${dayKey}|${Number.isFinite(gradeNumber) ? gradeNumber : 'x'}`))
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1))
  const g = Number.isFinite(gradeNumber) ? gradeNumber : 7

  if (g <= 2) {
    const a = int(3, 9)
    const b = int(3, 9)
    return build(rand, `What is ${a} + ${b}?`, a + b, [a + b - 1, a + b + 1])
  }
  if (g <= 4) {
    const a = int(3, 9)
    const b = int(3, 9)
    return build(rand, `What is ${a} × ${b}?`, a * b, [a * (b + 1), a * (b - 1)])
  }
  if (g <= 6) {
    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => rand() - 0.5).slice(0, 3)
    const n = digits[0] * 100 + digits[1] * 10 + digits[2]
    const pos = int(0, 1) // tens or hundreds
    const d = pos === 0 ? digits[1] : digits[0]
    const value = d * (pos === 0 ? 10 : 100)
    return build(rand, `What is the ${d} worth in ${n}?`, value, pos === 0 ? [d, d * 100] : [d * 10, d])
  }
  if (int(0, 1) === 0) {
    let n = int(101, 989)
    if (n % 10 === 5) n += 1
    const nearest = Math.round(n / 10) * 10
    return build(rand, `Round ${n} to the nearest ten.`, nearest, [nearest + 10, nearest - 10])
  }
  const a = int(2, 9)
  const b = int(2, 6)
  const c = int(2, 6)
  return build(rand, `What is ${a} + ${b} × ${c}?`, a + b * c, [(a + b) * c, a + b + c])
}

export const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
