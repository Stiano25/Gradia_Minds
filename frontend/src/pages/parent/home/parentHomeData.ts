import { api, type ParentWeeklyReport } from '@/lib/api'
import type { FamilyProfile, ParentChild } from '@/types'
import { sortChildren } from '@/components/learner/progress/useParentChild'
import { SAMPLE_CHILDREN, SAMPLE_REPORTS, SAMPLE_SUBJECTS, SAMPLE_WALKTHROUGH, type SampleWalkthrough, type WalkthroughData } from './parentSample'
import { buildWalkthrough, mistakeLists } from './parentStuck'

export type { SampleWalkthrough, WalkthroughData }

export type LessonState = 'help' | 'way' | 'mastered'

export interface SubjectLesson {
  title: string
  state: LessonState
}

export interface SubjectSummary {
  key: string
  name: string
  /** Lessons the child can see in this subject (0 when the lesson list did not load). */
  total: number
  started: number
  mastered: number
  /** Names the report says need help: stuck, due a refresh, low scores, or the earlier lesson behind a stuck one. It does not say which. */
  gaps: string[]
  lessons: SubjectLesson[]
  /** Grouped wrong answers per gap name, from the child's saved answers. */
  mistakes?: Record<string, { label: string; count: number }[]>
  /** Per gap name: the later lesson whose answers show those mistakes, when it is not the gap lesson itself. */
  mistakesFrom?: Record<string, string>
  /** Topics (lesson families) the weekly report mentions for this subject. */
  topics: { name: string; status: 'on_track' | 'likely_gap' | 'not_enough_data'; gaps: string[] }[]
}

export interface HomeChild extends ParentChild {
  avatar?: string | null
}

export interface ChildHome {
  child: HomeChild
  report: ParentWeeklyReport | null
  reportFailed: boolean
  catalogFailed: boolean
  subjects: SubjectSummary[]
}

export interface Family {
  children: HomeChild[]
}

/** Dev-only preview with made-up data: `?sample=1`. Never active in a production build. */
export const isSampleMode = (search: string) => import.meta.env.DEV && new URLSearchParams(search).get('sample') === '1'

export const withSample = (path: string, sample: boolean) => (sample ? `${path}${path.includes('?') ? '&' : '?'}sample=1` : path)

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'lessons'

const SELECTED_KEY = 'gradia_parent_selected_child'
export const getSelectedChildId = () => sessionStorage.getItem(SELECTED_KEY)
export const setSelectedChildId = (id: string) => sessionStorage.setItem(SELECTED_KEY, id)

/** The lesson list comes in two shapes (grades 1 to 6 and grades 7 to 9). Read only the fields both have. */
interface CatalogLesson {
  title: string
  familyId: string
  subjectName?: string
  started?: boolean
  inProgress?: boolean
  completed?: boolean
  mastered?: boolean
}

const buildSubjects = (
  report: ParentWeeklyReport | null,
  catalog: CatalogLesson[] | null,
): SubjectSummary[] => {
  const map = new Map<string, SubjectSummary>()
  const familySubject = new Map<string, string>()
  // Grades 7 to 9 lessons carry no subject name: they are Maths only (the lesson list is Maths-only today).
  const fallbackName = catalog ? 'Maths' : 'Lessons'
  const ensure = (name: string) => {
    const key = slug(name)
    let entry = map.get(key)
    if (!entry) {
      entry = { key, name, total: 0, started: 0, mastered: 0, gaps: [], lessons: [], topics: [] }
      map.set(key, entry)
    }
    return entry
  }
  for (const lesson of catalog || []) {
    const subject = ensure(lesson.subjectName || fallbackName)
    familySubject.set(lesson.familyId, subject.name)
    subject.total += 1
    if (lesson.mastered) {
      subject.mastered += 1
      subject.started += 1
      subject.lessons.push({ title: lesson.title, state: 'mastered' })
    } else if (lesson.started || lesson.inProgress || lesson.completed) {
      subject.started += 1
      subject.lessons.push({ title: lesson.title, state: 'way' })
    }
  }
  for (const family of report?.families || []) {
    const known = familySubject.get(family.familyId)
    if (family.status !== 'likely_gap') {
      // Only attach a calm topic to a subject we already know; the lesson list says which subject it is.
      const target = known ? ensure(known) : catalog ? null : ensure(fallbackName)
      target?.topics.push({ name: family.familyName, status: family.status, gaps: [] })
      continue
    }
    const subject = ensure(known || fallbackName)
    subject.topics.push({ name: family.familyName, status: family.status, gaps: family.gapSkills })
    const names = family.gapSkills.length ? family.gapSkills : [family.familyName]
    for (const name of names) {
      if (subject.gaps.includes(name)) continue
      subject.gaps.push(name)
      // A gap lesson is listed once, as needing help, not also as "on its way".
      const index = subject.lessons.findIndex((lesson) => lesson.title === name)
      if (index >= 0) {
        if (subject.lessons[index].state === 'way') subject.lessons.splice(index, 1)
        else continue
      }
      subject.lessons.unshift({ title: name, state: 'help' })
    }
  }
  return [...map.values()].sort(
    (a, b) => b.gaps.length - a.gaps.length || b.started - a.started || a.name.localeCompare(b.name),
  )
}

let familyCache: { at: number; sample: boolean; data: Family } | null = null
const homeCache = new Map<string, { at: number; data: ChildHome }>()
const TTL = 60_000

export const loadFamily = async (sample: boolean, force = false): Promise<Family> => {
  if (sample) return { children: SAMPLE_CHILDREN }
  if (!force && familyCache && !familyCache.sample && Date.now() - familyCache.at < TTL) return familyCache.data
  const { children } = await api.parent.getChildren()
  const avatars = new Map<string, string | null>()
  try {
    const profiles = await api.profiles.getProfiles()
    for (const profile of profiles.children) avatars.set(profile.id, (profile as FamilyProfile).avatar ?? null)
  } catch (error) {
    // Avatars are decoration: fall back to the name tile.
    console.error('Failed to load avatars:', error)
  }
  const data = { children: sortChildren(children).map((child) => ({ ...child, avatar: avatars.get(child.id) ?? null })) }
  familyCache = { at: Date.now(), sample: false, data }
  return data
}

export const loadChildHome = async (child: HomeChild, sample: boolean, force = false): Promise<ChildHome> => {
  if (sample) {
    return { child, report: SAMPLE_REPORTS[child.id] || null, reportFailed: false, catalogFailed: false, subjects: SAMPLE_SUBJECTS[child.id] || [] }
  }
  const cached = homeCache.get(child.id)
  if (!force && cached && Date.now() - cached.at < TTL) return cached.data
  const [reportResult, catalogResult, stuckResult] = await Promise.allSettled([
    api.parent.getChildWeeklyReport(child.id),
    api.parent.getChildLessonCatalog(child.id),
    api.parent.getChildStuckLessons(child.id).then(({ lessons }) => mistakeLists(lessons)),
  ])
  const report = reportResult.status === 'fulfilled' ? reportResult.value : null
  if (reportResult.status === 'rejected') console.error('Failed to load weekly parent report:', reportResult.reason)
  if (catalogResult.status === 'rejected') console.error('Failed to load lesson list:', catalogResult.reason)
  const lessons = catalogResult.status === 'fulfilled'
    ? (catalogResult.value.lessons as unknown as CatalogLesson[])
    : null
  const subjects = buildSubjects(report, lessons)
  // No mistakes to show is fine: the screens leave them out.
  if (stuckResult.status === 'rejected') console.error('Failed to load stuck lessons:', stuckResult.reason)
  else {
    for (const subject of subjects) {
      const { lists, from } = stuckResult.value
      const own = subject.gaps.filter((gap) => lists[gap]).map((gap) => [gap, lists[gap]])
      if (own.length) {
        subject.mistakes = Object.fromEntries(own)
        subject.mistakesFrom = from
      }
    }
  }
  const data: ChildHome = {
    child,
    report,
    reportFailed: !report,
    catalogFailed: !lessons,
    subjects,
  }
  if (report) homeCache.set(child.id, { at: Date.now(), data })
  return data
}

/**
 * The dev sample, or for a real family the walk-through built from the child's own saved answer.
 * Null when there is nothing we can back up (and for real families when no `childId` is given).
 */
export function loadWalkthrough(childName: string, lessonTitle: string, sample: boolean): Promise<SampleWalkthrough | null>
export function loadWalkthrough(childName: string, lessonTitle: string, sample: boolean, childId: string | undefined): Promise<WalkthroughData | null>
export async function loadWalkthrough(childName: string, lessonTitle: string, sample: boolean, childId?: string): Promise<WalkthroughData | null> {
  if (sample) {
    return { ...SAMPLE_WALKTHROUGH, lessonTitle, ask: SAMPLE_WALKTHROUGH.ask.replace('{name}', childName), needFor: SAMPLE_WALKTHROUGH.needFor?.replace('{name}', childName) }
  }
  if (!childId) return null
  try {
    const { lessons } = await api.parent.getChildStuckLessons(childId)
    const lesson = lessons.find((item) => item.title === lessonTitle)
    return lesson ? await buildWalkthrough(childName, lesson) : null
  } catch (error) {
    console.error('Failed to load the walk-through:', error)
    return null
  }
}

/* ---------- The home message (parent-home-lines-v1.md) ---------- */

export type MomentKind = 'away' | 'slow' | 'pace' | 'stuck' | 'quiet' | 'good' | 'none'

export interface Pace {
  rounds: number
  target: number
  /** Monday = 1 to Sunday = 7 in Nairobi, to place the "by today" stretch. */
  dayOfWeek: number
}

/** The pace track needs this week's rounds, which only reports for Grade 7 to 9 carry. */
export const paceOf = (report: ParentWeeklyReport | null): Pace | null => {
  if (!report || report.roundsThisWeek == null || !report.targetRounds) return null
  const day = new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'Africa/Nairobi' })
  const dayOfWeek = Math.max(1, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(day) + 1)
  return { rounds: report.roundsThisWeek, target: report.targetRounds, dayOfWeek }
}

/** Rounds are only counted for the Grade 7 to 9 node lessons, which are Maths. The report carries no subject name. */
export const PACE_SUBJECT = 'Maths'

/** Where the child should be by the end of today, in rounds (the prototype's rule). */
export const roundsByToday = (pace: Pace) => (pace.target * pace.dayOfWeek) / 7
export const isBehind = (pace: Pace) => pace.rounds < roundsByToday(pace) - 0.5

/** Planned Maths lessons for a grade, from the content record. Grades without a count show no number. */
export const PLANNED_MATHS_LESSONS: Record<string, number> = { '7': 134, '8': 94, '9': 105 }

const gradeLabel = (grade?: string | null) => {
  const g = (grade || '').trim()
  if (!g) return null
  return /^\d+$/.test(g) ? `Grade ${g}` : g
}

export type PipKind = 'mastered' | 'learned' | 'help'

/** One pip per started lesson, in the order of the approved design: mastered, learned and settling in, needs help. */
export const pipsOf = (subject: SubjectSummary): PipKind[] => {
  const help = Math.min(subject.gaps.length, subject.started)
  const mastered = Math.min(subject.mastered, subject.started - help)
  const learned = Math.max(0, subject.started - help - mastered)
  return [...Array(mastered).fill('mastered'), ...Array(learned).fill('learned'), ...Array(help).fill('help')] as PipKind[]
}

/** The line under a subject name: what the strip means for the child. */
export const subjectLine = (subject: SubjectSummary): { lead: string; mark?: string; rest?: string } => {
  if (subject.gaps.length) {
    return { lead: 'Needs help with ', mark: subject.gaps[0], rest: subject.gaps.length > 1 ? `, and ${subject.gaps.length - 1} more` : '' }
  }
  if (!subject.started) return { lead: 'Not started yet' }
  return { lead: 'Nothing needs help this week' }
}

export interface Moment {
  kind: MomentKind
  heading: string
  sub: string
  /** The lesson named by the moment, when there is one. */
  lesson?: string
  subjectKey?: string
  /** Bold part of the small line, e.g. "8 rounds". */
  bold?: string
  pace?: Pace
}

const weekNumber = (iso?: string) => {
  const time = iso ? new Date(iso).getTime() : Date.now()
  return Math.floor(time / (7 * 24 * 3600 * 1000))
}

/**
 * Picks the most specific moment the data can prove. Moments that need signals the
 * report does not have yet (Back, Unstuck, Mastered this week, the count of tries or
 * new lessons) are left out; see the build log.
 */
export const pickMoment = (name: string, home: ChildHome): Moment => {
  const { report, subjects } = home
  if (!report) return { kind: 'none', heading: '', sub: '' }
  const pick = <T,>(list: T[]) => list[weekNumber(report.weekStart) % list.length]
  const stuckSubject = subjects.find((subject) => subject.gaps.length)
  const stuckLesson = stuckSubject?.gaps[0]

  if (report.practiceDays === 0) {
    // STUB: the report has no "days since last practice", so "away" means no practice this week.
    return {
      kind: 'away',
      heading: pick([`${name}\u2019s lessons are waiting.`, `Time to pick up where ${name} left off.`]),
      sub: 'Learned lessons need a check now and then to stay learned. One short lesson starts them.',
    }
  }
  const pace = paceOf(report)
  if (pace) {
    const grade = gradeLabel(home.child.grade)
    if (isBehind(pace)) {
      return {
        kind: 'slow',
        heading: `${name} is moving slower than ${grade || 'the year'} needs.`,
        sub: `keeps ${grade ? `${grade} ${PACE_SUBJECT}` : 'the year'} on time.`,
        bold: `${pace.target} rounds`,
        pace,
        lesson: stuckLesson,
        subjectKey: stuckSubject?.key,
      }
    }
    return {
      kind: 'pace',
      heading: `${name} is on pace${grade ? ` for ${grade}` : ''}.`,
      sub: `of ${PACE_SUBJECT} this week. About ${pace.target} a week keeps the year on time.`,
      bold: `${pace.rounds} ${pace.rounds === 1 ? 'round' : 'rounds'}`,
      pace,
      lesson: stuckLesson,
      subjectKey: stuckSubject?.key,
    }
  }
  if (stuckLesson && stuckSubject) {
    const family = report.families.find((item) => item.status === 'likely_gap')
    const topic = family?.familyName || stuckSubject.name
    return {
      kind: 'stuck',
      heading: pick([`${name} needs a hand with ${topic}.`, `${name} needs help with ${stuckLesson}.`]),
      sub: 'A few minutes together helps.',
      lesson: stuckLesson,
      subjectKey: stuckSubject.key,
    }
  }
  if (report.practiceDays <= 2) {
    return {
      kind: 'quiet',
      heading: pick([`A quiet week for ${name}.`, `A lighter week for ${name}.`]),
      sub: 'A little on most days keeps lessons fresh.',
    }
  }
  // The "good week" small line needs a count of new lessons, which the report does not send: heading alone.
  return {
    kind: 'good',
    heading: pick([`${name} had a good week.`, `A steady week for ${name}.`]),
    sub: '',
  }
}
