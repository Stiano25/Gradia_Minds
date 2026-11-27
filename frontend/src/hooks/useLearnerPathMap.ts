import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { getPathMapCached } from '@/lib/learnerEngineCache'
import type { PathMap } from '@/types'

/** Loads the engine's journey map (Grades 1 to 3). Reads go through the shared engine cache. */
export const useLearnerPathMap = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const userId = useAuthStore((s) => s.user?.id) ?? 'anon'
  const [data, setData] = useState<PathMap | null>(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [outOfScope, setOutOfScope] = useState(false)
  const [tick, setTick] = useState(0)
  const forceNext = useRef(false)

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    const force = forceNext.current
    forceNext.current = false
    getPathMapCached(force)
      .then((res) => {
        if (cancelled) return
        setData(res)
        setOutOfScope(false)
      })
      .catch((err: Error & { code?: string }) => {
        if (cancelled) return
        if (err?.code === 'OUT_OF_SCOPE') {
          setOutOfScope(true)
          setData(null)
        } else {
          setError(err?.message || 'Could not load your path')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [enabled, tick, userId])

  const refetch = useCallback(() => {
    forceNext.current = true
    setTick((t) => t + 1)
  }, [])

  return { data, loading, error, outOfScope, refetch }
}
