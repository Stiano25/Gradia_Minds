import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { WelcomeBubble, givenName, type BubbleMode } from '@/components/learner/WelcomeHeader'
import { DailyExerciseCard } from '@/components/learner/DailyExerciseCard'
import { QuestNextCard } from '@/components/learner/QuestNextCard'
import { ModalityPreferencePrompt } from '@/components/learner/ModalityPreferencePrompt'
import { prefersReducedMotion, useLearnerFrame } from '@/components/learner/home/FrameContext'
import {
  ASK_ERR,
  ASK_NONE,
  LOCK_FIRST,
  LOCK_OFFLINE,
  WELCOME,
  makePracticeQuestion,
  todayKey,
  toHomeLesson,
  type HomeFlags,
  type HomeView,
  type NextNodeTask,
  type NextTaskResponse,
} from '@/components/learner/home/homeData'
import { useAuthStore } from '@/store/useAuthStore'
import { api, type LearnerNodeCatalog } from '@/lib/api'
import { isGrade7to9, parseGradeNumber } from '@/lib/complexityBands'

type Loaded = {
  loading: boolean
  error: string | null
  data: NextTaskResponse | NextNodeTask | null
  flags: HomeFlags
  catalog: LearnerNodeCatalog | null
}

const START: Loaded = { loading: true, error: null, data: null, flags: { finished: null, started: null }, catalog: null }

/**
 * Learner home. The avatar welcomes the child from the band (a short
 * conversation), then the band folds and two cards slide up: the next lesson
 * and a quick practice round.
 */
export const LearnerDashboard = () => {
  const user = useAuthStore((s) => s.user)
  const frame = useLearnerFrame()
  const nodeGrade = isGrade7to9(user?.grade)
  const gradeNumber = parseGradeNumber(user?.grade)
  const [state, setState] = useState<Loaded>(START)
  const [bubble, setBubble] = useState<BubbleMode>('load')
  const [convKey, setConvKey] = useState(0)
  const bubbleRef = useRef<BubbleMode>('load')
  const convTimers = useRef<number[]>([])
  const tapTimer = useRef<number | null>(null)
  const request = useRef(0)

  const load = useCallback(async () => {
    const id = ++request.current
    setState((s) => ({ ...s, loading: true, error: null }))
    const [next, extra] = await Promise.allSettled([
      api.learner.getNextTask() as Promise<NextTaskResponse | NextNodeTask>,
      nodeGrade ? api.learner.getNodeCatalog() : api.learner.getProgressReport(),
    ])
    if (id !== request.current) return
    if (next.status === 'rejected') {
      setState({ ...START, loading: false, error: next.reason instanceof Error ? next.reason.message : 'Could not load your next lesson.' })
      return
    }
    let flags: HomeFlags = { finished: null, started: null }
    let catalog: LearnerNodeCatalog | null = null
    if (extra.status === 'fulfilled') {
      if (nodeGrade) {
        catalog = extra.value as LearnerNodeCatalog
        const list = catalog.lessons ?? []
        flags = { finished: list.some((l) => l.mastered), started: list.some((l) => l.mastered || l.inProgress) }
      } else {
        const sum = (extra.value as { summary?: { completed?: number; stepsFinished?: number; inProgress?: number; lessonsTracked?: number } }).summary
        if (sum) {
          const finished = (sum.completed ?? 0) > 0 || (sum.stepsFinished ?? 0) > 0
          flags = { finished, started: finished || (sum.inProgress ?? 0) > 0 || (sum.lessonsTracked ?? 0) > 0 }
        }
      }
    }
    setState({ loading: false, error: null, data: next.value, flags, catalog })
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
    const lesson = toHomeLesson(state.data, state.flags, state.catalog)
    return lesson ? { kind: 'lesson', lesson } : { kind: 'none' }
  }, [state])

  const name = givenName(user?.name)
  const first = view.kind === 'lesson' && view.lesson.status === 'first'
  const line1 = first ? (name ? `Hi ${name}, welcome to Gradia!` : 'Hi, welcome to Gradia!') : name ? `Welcome back, ${name}!` : 'Welcome back!'
  const line2 = view.kind === 'lesson' ? view.lesson.ask : view.kind === 'err' ? ASK_ERR : ASK_NONE

  const offline = view.kind === 'err'
  const lockText = offline ? LOCK_OFFLINE : first || (view.kind === 'lesson' && state.flags.finished === false) ? LOCK_FIRST : null
  const href = view.kind === 'lesson' ? view.lesson.href : '/learner/lessons'
  const question = useMemo(() => makePracticeQuestion(gradeNumber, todayKey()), [gradeNumber])

  // The welcome conversation: starts when the lesson is known, folds the band at the end.
  const clearConv = () => {
    convTimers.current.forEach(clearTimeout)
    convTimers.current = []
  }
  const { setFolded } = frame
  useEffect(() => {
    clearConv()
    if (view.kind === 'load') {
      bubbleRef.current = 'load'
      setBubble('load')
      setFolded(false)
      return
    }
    if (prefersReducedMotion()) {
      bubbleRef.current = 'settled'
      setBubble('settled')
      setFolded(true)
      return
    }
    bubbleRef.current = 'conv'
    setBubble('conv')
    setConvKey((k) => k + 1)
    setFolded(false)
    convTimers.current.push(window.setTimeout(() => setFolded(true), WELCOME.foldAt))
    convTimers.current.push(
      window.setTimeout(() => {
        bubbleRef.current = 'settled'
        setBubble('settled')
      }, WELCOME.foldAt + 600),
    )
    return clearConv
  }, [view.kind, setFolded])

  // Tapping the avatar shows the question again for a few seconds.
  useEffect(() => {
    frame.avatarTap.current = () => {
      if (bubbleRef.current !== 'settled') return
      if (tapTimer.current) clearTimeout(tapTimer.current)
      setFolded(false)
      tapTimer.current = window.setTimeout(() => setFolded(true), WELCOME.tapFoldAfter)
    }
    const tap = frame.avatarTap
    return () => {
      tap.current = null
    }
  }, [frame.avatarTap, setFolded])

  useEffect(
    () => () => {
      clearConv()
      if (tapTimer.current) clearTimeout(tapTimer.current)
      setFolded(false)
    },
    [setFolded],
  )

  return (
    <>
      {frame.slot ? createPortal(<WelcomeBubble mode={bubble} line1={line1} line2={line2} convKey={convKey} />, frame.slot) : null}
      <LearnerPage home>
        <div className="lh-cards print:hidden">
          <div className="lh-lesson">
            <QuestNextCard view={view} onRetry={() => void load()} />
          </div>
          <div className="lh-prac">
            <DailyExerciseCard loading={view.kind === 'load'} question={question} lockText={lockText} offline={offline} href={href} />
          </div>
        </div>
        <div className="print:hidden">
          <ModalityPreferencePrompt />
        </div>
      </LearnerPage>
    </>
  )
}
