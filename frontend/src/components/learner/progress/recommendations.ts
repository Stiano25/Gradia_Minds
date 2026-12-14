/** Which lessons the Recommendations page shows. No runtime imports, so backend tests can load it. */
import type { CatalogItem } from './progressData'

export interface Pick {
  key: 'next' | 'finish' | 'skill'
  title: string
  /** The catalog lesson to open; "Worth practising" has none. */
  item?: CatalogItem
}

/** Next up, Pick up again, Worth practising. A lesson appears once, under the first of these. */
export const pickRecommendations = (items: CatalogItem[], practice: { skillFocus: string; learningOutcomeKey?: string }[]): Pick[] => {
  const picks: Pick[] = []
  const used = new Set<string>()
  const add = (key: Pick['key'], title: string, id: string | undefined, item?: CatalogItem) => {
    picks.push({ key, title, item })
    used.add(title)
    if (id) used.add(id)
  }
  const free = (title: string, id?: string) => !used.has(title) && !(id && used.has(id))
  const idOf = (it: CatalogItem) => it.nodeId ?? it.lessonId

  const next = items.find((it) => it.isRecommended && !it.mastered)
  if (next) add('next', next.title, idOf(next), next)

  const unfinished = items.find((it) => it.inProgress && !it.mastered && free(it.title, idOf(it)))
  if (unfinished) add('finish', unfinished.title, idOf(unfinished), unfinished)

  const skill = practice.find((s) => free(s.skillFocus, s.learningOutcomeKey))
  if (skill) add('skill', skill.skillFocus, skill.learningOutcomeKey)

  return picks
}
