import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import type { PathMap } from '@/types'

// Shared, per-user cache for the Grade 1-3 engine reads (GET /learner/path/next and
// /learner/path/map), so one page load makes one request of each no matter how many
// components ask. Entries are dropped when a round/review/why is saved (invalidateEngine)
// and expire after a short time as a safety net.

const TTL_MS = 45_000

type Entry<T> = { key: string; at: number; promise: Promise<T> }

let nextEntry: Entry<any> | null = null
let mapEntry: Entry<PathMap> | null = null

const currentKey = () => String(useAuthStore.getState().user?.id ?? 'anon')

const read = <T>(entry: Entry<T> | null, key: string): Promise<T> | null =>
  entry && entry.key === key && Date.now() - entry.at < TTL_MS ? entry.promise : null

/** GET /learner/path/next, shared. */
export const getPathNextCached = (): Promise<any> => {
  const key = currentKey()
  const hit = read(nextEntry, key)
  if (hit) return hit
  const promise: Promise<any> = api.learner.getPathNext()
  const entry: Entry<any> = { key, at: Date.now(), promise }
  nextEntry = entry
  promise.catch(() => {
    if (nextEntry === entry) nextEntry = null
  })
  return promise
}

/** GET /learner/path/map, shared. `force` skips the cache (used by refetch). */
export const getPathMapCached = (force = false): Promise<PathMap> => {
  const key = currentKey()
  const hit = force ? null : read(mapEntry, key)
  if (hit) return hit
  const promise: Promise<PathMap> = api.learner.getPathMap()
  const entry: Entry<PathMap> = { key, at: Date.now(), promise }
  mapEntry = entry
  promise.catch(() => {
    if (mapEntry === entry) mapEntry = null
  })
  return promise
}

/** Start both reads in parallel as soon as the learner frame mounts. */
export const prefetchEngine = () => {
  void getPathNextCached().catch(() => {})
  void getPathMapCached().catch(() => {})
}

/** Call after a round, review or why question is saved, so the next read is fresh. */
export const invalidateEngine = () => {
  nextEntry = null
  mapEntry = null
}
