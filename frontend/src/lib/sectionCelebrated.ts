import type { PathMap, PathMapSection } from '@/types'

/** Which finished sections the child has already seen the celebration for (per user, in localStorage). */
const keyFor = (userId: string | undefined) => `ev_section_celebrated_${userId ?? 'anon'}`

export const readCelebrated = (userId: string | undefined): string[] => {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = JSON.parse(localStorage.getItem(keyFor(userId)) || '[]')
    return Array.isArray(raw) ? raw.filter((k): k is string => typeof k === 'string') : []
  } catch {
    return []
  }
}

export const markSectionCelebrated = (userId: string | undefined, sectionKey: string) => {
  if (typeof localStorage === 'undefined') return
  const prev = readCelebrated(userId)
  if (prev.includes(sectionKey)) return
  localStorage.setItem(keyFor(userId), JSON.stringify([...prev, sectionKey]))
}

export const isSectionDone = (s: PathMapSection) => s.total > 0 && s.done === s.total

/** A section that was not finished in `before` but is finished in `after`. */
export const newlyCompletedSection = (before: PathMap | null, after: PathMap): PathMapSection | null => {
  if (!before) return null
  const wasDone = new Set(before.sections.filter(isSectionDone).map((s) => s.key))
  return after.sections.find((s) => isSectionDone(s) && !wasDone.has(s.key)) ?? null
}
