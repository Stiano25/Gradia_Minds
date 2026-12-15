/** Shared helpers for the Progress and Recommendations pages. */

/** The parts of a catalog row both lesson grades and node grades have. */
export interface CatalogItem {
  lessonId?: string
  nodeId?: string
  title: string
  familyId: string
  familyName: string
  /** Grade the lesson belongs to, as the catalog sends it (for example "7"). */
  grade?: string
  mastered: boolean
  inProgress: boolean
  /** Has any saved answers, including lessons already passed but not mastered. */
  started?: boolean
  isRecommended: boolean
}

export interface TopicFamily {
  id: string
  name: string
  items: CatalogItem[]
  mastered: number
  started: boolean
  done: boolean
  hasNext: boolean
}

const gradeKey = (grade: unknown) => {
  const text = String(grade ?? '').trim()
  const digits = text.match(/\d+/)
  return digits ? digits[0] : text.toLowerCase()
}

/**
 * Only the child's own grade, so topic counts match the lessons they can open.
 * Topics with no lessons for that grade drop out. Unknown grade: keep every row.
 */
export const itemsForGrade = <T extends { grade?: string }>(items: T[], grade: string | null | undefined): T[] => {
  const own = gradeKey(grade)
  if (!own) return items
  return items.filter((item) => gradeKey(item.grade) === own)
}

/** One card per topic family, in the order the catalog lists them. */
export const groupFamilies = (items: CatalogItem[]): TopicFamily[] => {
  const map = new Map<string, TopicFamily>()
  for (const item of items) {
    const key = item.familyId || item.familyName
    let fam = map.get(key)
    if (!fam) {
      fam = { id: key, name: item.familyName, items: [], mastered: 0, started: false, done: false, hasNext: false }
      map.set(key, fam)
    }
    fam.items.push(item)
    if (item.mastered) fam.mastered += 1
    if (item.mastered || item.inProgress || item.started) fam.started = true
    if (item.isRecommended) fam.hasNext = true
  }
  const list = Array.from(map.values())
  for (const fam of list) fam.done = fam.items.length > 0 && fam.mastered === fam.items.length
  return list
}

/** Where a catalog row opens: a lesson page (grades 1 to 6) or the node player (grades 7 to 9). */
export const itemHref = (item: CatalogItem, nodeGrade: boolean) =>
  nodeGrade && item.nodeId ? `/learner/player/${item.nodeId}` : item.lessonId ? `/learner/lessons/${item.lessonId}` : item.nodeId ? `/learner/player/${item.nodeId}` : '/learner/learn'

export const MAX_PIECES = 12

export type PieceState = 'done' | 'current' | 'todo'

/** Up to 12 pieces for a family bar; each piece covers a slice of its lessons. */
export const familyPieces = (items: CatalogItem[]): PieceState[] => {
  const n = items.length
  if (n === 0) return []
  const count = Math.min(n, MAX_PIECES)
  const pieces: PieceState[] = []
  let currentTaken = false
  for (let k = 0; k < count; k += 1) {
    const slice = items.slice(Math.floor((k * n) / count), Math.floor(((k + 1) * n) / count))
    const allDone = slice.every((it) => it.mastered)
    if (allDone) {
      pieces.push('done')
    } else if (!currentTaken && slice.some((it) => it.inProgress || it.started || it.isRecommended || it.mastered)) {
      currentTaken = true
      pieces.push('current')
    } else {
      pieces.push('todo')
    }
  }
  return pieces
}
