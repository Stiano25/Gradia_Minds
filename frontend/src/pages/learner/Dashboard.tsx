import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { QuestNextCard } from '@/components/learner/QuestNextCard'
import { toHomeLesson, type HomeFlags, type HomeView, type NextNodeTask, type NextTaskResponse } from '@/components/learner/home/homeData'
import { groupCards, countEarned, isLearnedLesson, type CardInfo } from '@/components/learner/cards/cardData'
import { useCatalogStore } from '@/components/learner/cards/catalogStore'
import { useAuthStore } from '@/store/useAuthStore'
import { api, type LearnerNodeCatalog } from '@/lib/api'
import { isGrade7to9 } from '@/lib/complexityBands'

type Loaded = {
  loading: boolean
  error: string | null
  data: NextTaskResponse | NextNodeTask | null
  flags: HomeFlags
  catalog: LearnerNodeCatalog | null
  /** Grades 1-6: finished lessons from the progress report, for the fan on the "all done" page. */
  legacyCards: CardInfo[]
}

const START: Loaded = { loading: true, error: null, data: null, flags: { finished: null, started: null }, catalog: null, legacyCards: [] }

/**
 * Learner home: "Up next for you". One recommended lesson as a card, why it is next, and one button.
 * Presentation only: the lesson comes from the same next-task and catalog requests as before.
 */
export const LearnerDashboard = () => {
  const user = useAuthStore((s) => s.user)
  const nodeGrade = isGrade7to9(user?.grade)
  const [state, setState] = useState<Loaded>(START)
  const request = useRef(0)

  const load = useCallback(async () => {
    const id = ++request.current
    setState((s) => ({ ...s, loading: true, error: null }))
    const [next, extra] = await Promise.allSettled([
      api.learner.getNextTask() as Promise<NextTaskResponse | NextNodeTask>,
      nodeGrade ? useCatalogStore.getState().load(true) : api.learner.getProgressReport(),
    ])
    if (id !== request.current) return
    if (next.status === 'rejected') {
      setState({ ...START, loading: false, error: next.reason instanceof Error ? next.reason.message : 'Could not load your next lesson.' })
      return
    }
    let flags: HomeFlags = { finished: null, started: null }
    let catalog: LearnerNodeCatalog | null = null
    let legacyCards: CardInfo[] = []
    if (extra.status === 'fulfilled') {
      if (nodeGrade) {
        catalog = extra.value as LearnerNodeCatalog
        const list = catalog.lessons ?? []
        flags = { finished: list.some(isLearnedLesson), started: list.some((l) => l.mastered || l.inProgress || l.started) }
      } else {
        const report = extra.value as Awaited<ReturnType<typeof api.learner.getProgressReport>>
        const sum = report.summary
        if (sum) {
          const finished = (sum.completed ?? 0) > 0 || (sum.stepsFinished ?? 0) > 0
          flags = { finished, started: finished || (sum.inProgress ?? 0) > 0 || (sum.lessonsTracked ?? 0) > 0 }
        }
        legacyCards = (report.recentLessons ?? [])
          .filter((l) => l.completed)
          .map((l) => ({ key: l.lessonId, href: `/learner/lessons/${l.lessonId}`, title: l.title, familyId: null, state: 'earned' as const }))
      }
    }
    setState({ loading: false, error: null, data: next.value, flags, catalog, legacyCards })
  }, [nodeGrade])

  useEffect(() => {
    void load()
    return () => {
      request.current++
    }
  }, [load])

  const view: HomeView = useMemo(() => {
    if (state.loading) return { kind: 'load' }
    if (state.error) return { kind: 'err', message: state.error }
    const lesson = toHomeLesson(state.data, state.flags, state.catalog, user?.grade)
    if (lesson) return { kind: 'lesson', lesson }
    if (state.catalog) {
      const earned = groupCards(state.catalog).earned
      return { kind: 'none', cards: earned, count: countEarned(state.catalog) }
    }
    return { kind: 'none', cards: state.legacyCards, count: null }
  }, [state, user?.grade])

  return (
    <LearnerPage home>
      <div className="lh-home lh-dark print:hidden">
        <QuestNextCard view={view} onRetry={() => void load()} />
      </div>
    </LearnerPage>
  )
}
