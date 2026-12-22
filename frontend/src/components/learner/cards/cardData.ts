import type { LearnerNodeCatalog, LearnerNodeChoice } from '@/lib/api'
import type { CardState } from './FamilyArt'

/** One card on the Cards tab or in the fan on the home page. */
export interface CardInfo {
  key: string
  /** Lesson to open. Null when the card has no lesson page to open. */
  href: string | null
  title: string
  familyId: string | null
  state: CardState
}

/** Drop a bracketed part of a lesson name for small labels. */
export const cleanTitle = (t: string) => t.replace(/\s*\(.*?\)/g, '').trim()

/** Learned or any later level. The catalog only flags "mastered" (top level) and "inProgress" (not yet Learned). */
export const isLearnedLesson = (l: Pick<LearnerNodeChoice, 'mastered' | 'inProgress' | 'started'>): boolean => l.mastered || (!!l.started && !l.inProgress)

export const stateOfLesson = (l: Pick<LearnerNodeChoice, 'mastered' | 'inProgress' | 'started'>): CardState =>
  isLearnedLesson(l) ? 'earned' : l.inProgress || l.started ? 'ink' : 'sketch'

const toCard = (l: LearnerNodeChoice): CardInfo => ({
  key: l.nodeId,
  href: `/learner/player/${l.nodeId}`,
  title: cleanTitle(l.title),
  familyId: l.familyId ?? null,
  state: stateOfLesson(l),
})

export interface CardGroups {
  earned: CardInfo[]
  progress: CardInfo[]
  /** The next lessons to colour in, recommended one first. Up to 3. */
  next: CardInfo[]
}

export function groupCards(catalog: LearnerNodeCatalog): CardGroups {
  const lessons = catalog.lessons ?? []
  const earned = lessons.filter(isLearnedLesson).map(toCard)
  const progress = lessons.filter((l) => !isLearnedLesson(l) && (l.inProgress || l.started)).map(toCard)
  const open = lessons.filter((l) => !l.mastered && !l.inProgress && !l.started)
  const rec = open.findIndex((l) => l.nodeId === catalog.recommendedNodeId || l.isRecommended)
  const ordered = rec > 0 ? [open[rec], ...open.slice(0, rec), ...open.slice(rec + 1)] : open
  return { earned, progress, next: ordered.slice(0, 3).map(toCard) }
}

/** The number on the card icon in the header: lessons learned. */
export const countEarned = (catalog: LearnerNodeCatalog | null): number | null => (catalog ? (catalog.lessons ?? []).filter(isLearnedLesson).length : null)
