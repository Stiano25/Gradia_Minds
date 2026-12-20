import type { LearnerNodeCatalog } from '@/lib/api'
import { peekResume } from '@/pages/learner/player/resumeStore'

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

/** The laptop layout starts here. Keep in sync with learner-home.css and PinPad.tsx. */
export const LAPTOP_QUERY = '(min-width: 900px)'

/** Welcome conversation timing (ms from the moment the bubble appears). */
export const WELCOME = {
  line1Start: 1150,
  line1Ms: 1100,
  line2Start: 4700,
  line2Ms: 1400,
  foldAt: 8800,
  tapFoldAfter: 4500,
} as const

export type HomeStatus = 'first' | 'next' | 'half' | 'topic'

export interface HomeLesson {
  status: HomeStatus
  title: string
  href: string
  /** Small line above the title, e.g. "Lesson 3 of 5 · Whole numbers". */
  kicker: string
  /** Chip in the corner of the moving picture. */
  tag: string
  minutes: number | null
  /** 0..11: how many of the 12 pieces of the bar are done. */
  at: number
  btnLong: string
  btnShort: string
  arrow: boolean
  /** Handwritten note on the opening screen. */
  note: string
  /** Second line of the avatar's welcome. */
  ask: string
}

export type HomeView =
  | { kind: 'load' }
  | { kind: 'err'; message: string }
  | { kind: 'none' }
  | { kind: 'lesson'; lesson: HomeLesson }

/** null means "we could not find out". */
export interface HomeFlags {
  /** Has finished at least one lesson (practice opens). */
  finished: boolean | null
  /** Has started or finished anything at all (first visit when false). */
  started: boolean | null
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

/** Map progress 0-100 to the 12-piece bar. */
export const progressToPieces = (progress: number) => clamp(Math.floor((progress / 100) * 12), 0, 11)

const isNode = (d: NextTaskResponse | NextNodeTask | null): d is NextNodeTask => !!d && 'nodeId' in d

const copyFor = (status: HomeStatus, title: string, family: string | null) => {
  switch (status) {
    case 'first':
      return {
        btnLong: 'Start my first lesson',
        btnShort: 'Start',
        arrow: false,
        note: 'here we go!',
        ask: 'Shall we start your first lesson?',
        tag: 'Screen 1: the first idea',
      }
    case 'half':
      return {
        btnLong: 'Carry on',
        btnShort: 'Carry on',
        arrow: true,
        note: 'welcome back!',
        ask: `Want to finish ${title}?`,
        tag: 'Where you stopped',
      }
    case 'topic':
      return {
        btnLong: family ? `Start ${family}` : 'Start new topic',
        btnShort: 'Start',
        arrow: false,
        note: 'a new topic!',
        ask: family ? `New topic! Ready for ${family}?` : `Ready for ${title}?`,
        tag: family ? `New topic: ${family}` : 'A new topic',
      }
    default:
      return {
        btnLong: 'Start lesson',
        btnShort: 'Start lesson',
        arrow: false,
        note: 'here we go!',
        ask: `Ready for ${title}?`,
        tag: 'Screen 1: the first idea',
      }
  }
}

/**
 * One next-task response to what the home card shows.
 * Returns null when there is nothing left to do (the "All caught up!" card).
 */
export function toHomeLesson(
  data: NextTaskResponse | NextNodeTask | null,
  flags: HomeFlags,
  catalog: LearnerNodeCatalog | null,
): HomeLesson | null {
  if (!data) return null
  const first = flags.started === false

  if (isNode(data)) {
    const href = data.href || (data.nodeId ? `/learner/player/${data.nodeId}` : null)
    if (!href || !data.nodeId) return null
    const title = data.title || 'Your next lesson'
    const family = data.familyName ?? null
    const siblings = catalog?.lessons.filter((l) => l.familyId === data.familyId) ?? []
    const idx = siblings.findIndex((l) => l.nodeId === data.nodeId)
    const position = idx >= 0 ? `Lesson ${idx + 1} of ${siblings.length}` : null
    const topicStart =
      flags.finished === true &&
      data.reason === 'next_new' &&
      idx === 0 &&
      siblings.length > 0 &&
      siblings.every((l) => !l.mastered && !l.inProgress && !l.started)
    // A saved stopping point on this phone means the lesson was started: resume it at its real step.
    const local = peekResume(data.nodeId)
    const saved = local ?? (data.step ? { step: data.step } : null)
    // The server knows it was started (another phone), but the exact place is only on that phone.
    const otherPhone = !local && (!!data.step || data.reason === 'continue')
    const status: HomeStatus =
      data.reason === 'continue' || saved ? 'half' : first ? 'first' : topicStart ? 'topic' : 'next'
    const kicker =
      status === 'first'
        ? ['Your first lesson', family].filter(Boolean).join(' · ')
        : status === 'topic'
          ? ['New topic', position].filter(Boolean).join(' · ')
          : [position, family].filter(Boolean).join(' · ') || 'Next lesson'
    return {
      status,
      title: status === 'topic' && siblings[0] ? siblings[0].title : title,
      href: otherPhone ? `${href}${href.includes('?') ? '&' : '?'}other=1` : href,
      kicker,
      minutes: data.estimatedMinutes ?? null,
      at: local ? (local.step - 1) * 4 : 0,
      ...copyFor(status, title, family),
      ...(data.reason === 'fix_gap' && data.stuckTitle
        ? { kicker: `Helps with ${data.stuckTitle}`, ask: `Let's practise ${title} first. It helps with ${data.stuckTitle}.` }
        : {}),
    }
  }

  const task = data.task
  if (!task) return null
  const progress = clamp(task.progress || 0, 0, 100)
  const href = `/learner/lessons/${task.lessonId}${task.retake ? '?retake=1' : ''}`
  const status: HomeStatus = task.reason === 'continue' || progress > 0 ? 'half' : first ? 'first' : 'next'
  const where = [task.subjectName, task.subStrandName || task.strandName].filter(Boolean).join(' · ')
  return {
    status,
    title: task.title,
    href,
    kicker: status === 'first' ? ['Your first lesson', task.subjectName].filter(Boolean).join(' · ') : where || 'Next lesson',
    minutes: null,
    at: status === 'half' ? progressToPieces(progress) : 0,
    ...copyFor(status, task.title, null),
  }
}

/** Line 2 of the welcome for the states that have no lesson card. */
export const ASK_NONE = "You've done every lesson for now!"
export const ASK_ERR = "I can't reach your lessons right now."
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
