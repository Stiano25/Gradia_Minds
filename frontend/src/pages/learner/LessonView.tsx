import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom'
import { EngineLessonBlock, hasEngineItems } from '@/engine'
import { useState, useEffect, useCallback } from 'react'
import { StaggeredEntry } from '@/components/animations/StaggeredEntry'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { learnerButton } from '@/lib/learnerUi'
import { ArrowLeft, Play } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import type { Lesson } from '@/types'
import { LazyLottie } from '@/components/ui/LazyLottie'
import { LessonTeachingFromLesson } from '@/components/learner/LessonTeachingBlocks'
import { AdaptiveQuizPanel } from '@/components/learner/AdaptiveQuizPanel'
import { QuestNextCard, type NextTaskResponse } from '@/components/learner/QuestNextCard'
import { QuestLessonSwitch } from '@/components/learner/QuestLessonSwitch'
import { usesQuestNavigation, isGrade1to3, parseGradeNumber } from '@/lib/complexityBands'
import { useLearnerPath } from '@/hooks/useLearnerPath'
import { checkpointForLesson } from '@/lib/learnerPathRoad'
import { LessonSteps, type LessonStage } from '@/components/learner/player/LessonSteps'
import { StepButton } from '@/components/learner/player/StepButton'
import { IdlePauseOverlay } from '@/components/learner/player/IdlePauseOverlay'
import { useIdlePause } from '@/hooks/useIdlePause'
import { FinishCard } from '@/components/learner/player/FinishCard'
import type { LessonRewards } from '@/components/learner/quiz/types'
import { useRewardsStore } from '@/store/useRewardsStore'

export const LessonView = () => {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { path } = useLearnerPath({ enabled: usesQuestNavigation(user?.grade) && !isGrade1to3(user?.grade) })
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Quiz / adaptive session follow-up
  const [showResults, setShowResults] = useState(false)
  // Which part of the lesson the child is on. Reset when the lesson changes.
  const [stage, setStage] = useState<LessonStage>('hook')
  const [rewards, setRewards] = useState<LessonRewards | null>(null)
  const idle = useIdlePause(stage === 'show' || (stage === 'practice' && !showResults))
  const [sessionPassed, setSessionPassed] = useState(false)
  const [nextLessons, setNextLessons] = useState<Lesson[]>([])
  // Bumped by "Try again": remounts the quiz panel as a fresh retake attempt.
  const [attemptNonce, setAttemptNonce] = useState(0)
  const [scaffoldOffer, setScaffoldOffer] = useState<{
    needsScaffold: boolean
    lesson?: { id: string; title: string } | null
  } | null>(null)
  const [preferredModality, setPreferredModality] = useState<string>('mixed')
  const [topicMastered, setTopicMastered] = useState(false)
  const [questNext, setQuestNext] = useState<NextTaskResponse | null>(null)
  const [loadingQuestNext, setLoadingQuestNext] = useState(false)

  const resolveDiagramUrl = useCallback(
    (briefId?: string | null) => {
      if (!lesson || !briefId) return null
      const briefs = lesson.visualBriefs || []
      const assets = lesson.visualAssets || []
      const images = lesson.images || []
      const byId = assets.find((a) => a.id === briefId)
      if (byId?.url) return byId.url
      const idx = briefs.findIndex((b) => b.id === briefId)
      if (idx >= 0) return assets[idx]?.url || images[idx] || null
      return null
    },
    [lesson]
  )

  const loadNextLessons = async (lessonId: string) => {
    try {
      const nextData = await api.learner.getNextLessons(lessonId)
      setNextLessons(nextData.nextLessons || [])
    } catch (err) {
      console.error('Error loading next lessons:', err)
      setNextLessons([])
    }
  }

  const startRetake = () => {
    setShowResults(false)
    setSessionPassed(false)
    setTopicMastered(false)
    setScaffoldOffer(null)
    setRewards(null)
    setStage('practice')
    setAttemptNonce((n) => n + 1)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAdaptiveSessionComplete = async (
    _pct: number,
    passed: boolean,
    masteredFromSession = false,
    earned?: LessonRewards
  ) => {
    if (!lesson || !id) return
    setRewards(earned ?? null)
    if (earned) {
      useRewardsStore.getState().set({
        totalStars: earned.totalStars,
        weekLessons: earned.weekLessons,
        weeklyGoal: earned.weeklyGoal,
      })
    }
    setShowResults(true)
    setStage('finish')
    setSessionPassed(!!passed)
    setTopicMastered(!!masteredFromSession)

    try {
      const scaffold = (await api.learner.getScaffold(id)) as typeof scaffoldOffer
      setScaffoldOffer(scaffold?.needsScaffold ? scaffold : null)
    } catch {
      /* ignore */
    }

    if (!masteredFromSession) {
      try {
        const mastery = (await api.learner.getSkillMastery()) as Array<{
          learningOutcomeKey?: string
          status?: string
        }>
        // Only this lesson's skills count; the endpoint returns every skill ever attempted.
        const keys = new Set(
          (lesson.quiz?.questions || []).map((q) => q.learningOutcomeKey).filter(Boolean) as string[]
        )
        if (keys.size > 0) {
          setTopicMastered(
            [...keys].every((k) =>
              (mastery || []).some((m) => m.learningOutcomeKey === k && m.status === 'mastered')
            )
          )
        }
      } catch {
        /* ignore */
      }
    }

    if (usesQuestNavigation(lesson.grade)) {
      setLoadingQuestNext(true)
      try {
        setQuestNext((await api.learner.getNextTask()) as NextTaskResponse)
      } catch {
        setQuestNext(null)
      } finally {
        setLoadingQuestNext(false)
      }
    } else if (passed) {
      await loadNextLessons(id)
    }
  }

  useEffect(() => {
    const fetchLesson = async () => {
      if (!id) {
        setError('Lesson ID is required')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        setShowResults(false)
        setSessionPassed(false)
        setTopicMastered(false)
        setAttemptNonce(0)
        setRewards(null)
        setStage('hook')
        const lessonData = (await api.learner.getLesson(id)) as Lesson & {
          isCompleted?: boolean
          progress?: number
          sessionReview?: { score?: { percentage?: number }; practiceScore?: { percentage?: number } }
        }
        setLesson(lessonData)
        if (lessonData.isCompleted) {
          setShowResults(true)
          setStage('finish')
          setSessionPassed(true)
          try {
            const mastery = (await api.learner.getSkillMastery()) as Array<{
              learningOutcomeKey?: string
              status?: string
            }>
            const keys = new Set(
              (lessonData.quiz?.questions || [])
                .map((q) => q.learningOutcomeKey)
                .filter(Boolean) as string[]
            )
            if (keys.size > 0) {
              setTopicMastered(
                [...keys].every((k) =>
                  (mastery || []).some((m) => m.learningOutcomeKey === k && m.status === 'mastered')
                )
              )
            }
          } catch {
            /* ignore */
          }
        }
        // "Back to my lesson" and other retake links go straight to the questions.
        if (searchParams.get('retake') === '1') {
          setShowResults(false)
          setStage('practice')
        }
        try {
          const profile = (await api.learner.getProfile()) as { preferredModality?: string }
          if (profile?.preferredModality) setPreferredModality(profile.preferredModality)
        } catch {
          /* ignore */
        }
      } catch (err: any) {
        console.error('Error fetching lesson:', err)
        setError(err.message || 'Failed to load lesson')
      } finally {
        setLoading(false)
      }
    }

    fetchLesson()

  }, [id, user?.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-ev-page flex items-center justify-center p-4">
        <div className="bg-white rounded-ev-lg border-2 border-ev-line p-8 text-center max-w-md">
          <div className="w-40 h-40 sm:w-48 sm:h-48 mx-auto">
            <LazyLottie animationKey="loading" style={{ width: '100%', height: '100%' }} />
          </div>
        </div>
      </div>
    )
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen bg-ev-page flex items-center justify-center p-4">
        <div className="bg-white rounded-ev-lg border-2 border-ev-line p-8 text-center max-w-md">
          <h1 className="text-3xl font-black text-ev-ink mb-4">
            {error ? 'Error' : 'Lesson Not Found'}
          </h1>
          <p className="text-ev-muted mb-6"  >
            {error || 'The lesson you\'re looking for doesn\'t exist or has been removed.'}
          </p>
          <Link 
            to="/learner" 
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ev-pink text-white font-semibold hover:brightness-105 transition-all"
             
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const questNav = usesQuestNavigation(lesson.grade)
  const earlyPrimary = isGrade1to3(lesson.grade)
  const parsedGrade = parseGradeNumber(lesson.grade)
  const gradeNumber = Number.isFinite(parsedGrade) && parsedGrade >= 1 ? parsedGrade : undefined
  const checkpoint = id ? checkpointForLesson(path.subjects, id) : null
  // Set when this lesson is a detour from a lesson the child found tricky.
  const returnToId = searchParams.get('returnTo')
  const enginePlan = lesson.engine ?? lesson.quiz?.engine ?? null
  const hasEngine = hasEngineItems(enginePlan)
  // Grade 1–3 skip long written teaching; engine items (watch me / your turn) teach instead.
  const hasWrittenTeaching =
    !earlyPrimary &&
    Boolean(lesson.content || (lesson.contentBlocks && lesson.contentBlocks.length > 0))
  const hasTeaching = hasEngine || hasWrittenTeaching
  const hasQuiz =
    Boolean(lesson.quiz) &&
    ((lesson.quiz?.questionCount ?? lesson.quiz?.questions?.length) || 0) > 0
  // "Try together" joins this list once hints exist; no hint content ships today.
  const stages: LessonStage[] = hasTeaching
    ? ['hook', 'show', 'practice', 'finish']
    : ['hook', 'practice', 'finish']
  const nextAfterHook: LessonStage = hasTeaching ? 'show' : 'practice'

  return (
    <LearnerPage>
      <StaggeredEntry>
        <div className="max-w-4xl xl:max-w-5xl mx-auto">
          <button
            type="button"
            onClick={() => (questNav ? navigate('/learner/lessons') : navigate(-1))}
            className={learnerButton('secondary', 'md', 'mb-6')}
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          {questNav && id && !isGrade1to3(user?.grade) ? <QuestLessonSwitch currentLessonId={id} /> : null}

          {idle.paused ? <IdlePauseOverlay onResume={idle.resume} /> : null}

          <LessonSteps stages={stages} current={stage} />

          <div className="bg-white rounded-ev-lg border-2 border-ev-line p-6 sm:p-8">
            {stage === 'hook' && (
              // Placeholder hook: the lesson's own title and description until
              // teaching idea cards supply a real hook.
              <div className="py-6 text-center" data-lesson-stage="hook">
                <h1 className="font-encode text-3xl font-black tracking-tight text-[var(--gradia-ink)] sm:text-5xl">
                  {lesson.title}
                </h1>
                {lesson.description ? (
                  <p className="mx-auto mt-4 max-w-xl text-lg text-ev-muted sm:text-xl">
                    {lesson.description}
                  </p>
                ) : null}
                <StepButton onClick={() => setStage(nextAfterHook)} className="mt-8">
                  Let us go
                </StepButton>
              </div>
            )}

            {stage === 'show' && hasTeaching && (
              <div data-lesson-stage="show">
                <h2 className="mb-4 font-encode text-2xl font-black text-[var(--gradia-ink)]">{lesson.title}</h2>
                {hasEngine && enginePlan ? (
                  <div className="mb-8">
                    <EngineLessonBlock plan={enginePlan} lessonId={id} grade={gradeNumber} onDone={() => setStage('practice')} />
                  </div>
                ) : null}
                {hasWrittenTeaching && (
                <LessonTeachingFromLesson
                  lesson={lesson}
                  showDiagrams={
                    preferredModality === 'visual' ||
                    preferredModality === 'mixed' ||
                    preferredModality === 'text_steps' ||
                    Boolean(lesson.images?.length)
                  }
                />
                )}
                <div className="mt-8 text-center">
                  <StepButton onClick={() => setStage('practice')}>I am ready to try</StepButton>
                </div>
              </div>
            )}

            {(stage === 'practice' || stage === 'finish') && (
              <div className="space-y-6" data-lesson-stage={stage}>
                {hasQuiz ? (
                  <AdaptiveQuizPanel
                    key={`${id}-${attemptNonce}`}
                    retake={attemptNonce > 0 || searchParams.get('retake') === '1'}
                    onRetake={startRetake}
                    lesson={lesson as Lesson & { isCompleted?: boolean; progress?: number }}
                    lessonId={id!}
                    preferredModality={preferredModality}
                    resolveDiagramUrl={resolveDiagramUrl}
                    onSessionComplete={handleAdaptiveSessionComplete}
                    checkpoint={
                      checkpoint
                        ? { obstacleKey: checkpoint.obstacleKey, unitName: checkpoint.unitName }
                        : null
                    }
                  />
                ) : (
                  <p className="text-center text-lg text-ev-muted">
                    This lesson has no questions yet.
                  </p>
                )}

                {showResults && (
                  <div className="space-y-6">
                    <FinishCard
                      passed={sessionPassed}
                      mastered={topicMastered}
                      rewards={rewards}
                      onAgain={startRetake}
                    />

                    {returnToId ? (
                      <div className="p-5 rounded-ev-md bg-[var(--gradia-mint)] border-2 border-[var(--gradia-green)]">
                        <h4 className="text-lg font-bold text-[var(--gradia-ink)] mb-2">Ready to go back?</h4>
                        <p className="text-sm text-[var(--gradia-ink)] mb-3">
                          You have practised the tricky part. Now try your lesson again.
                        </p>
                        <Link
                          to={`/learner/lessons/${returnToId}?retake=1`}
                          className={learnerButton('primary', 'md')}
                        >
                          <ArrowLeft className="w-4 h-4" />
                          Back to my lesson
                        </Link>
                      </div>
                    ) : null}

                    {scaffoldOffer?.needsScaffold && scaffoldOffer.lesson && (
                      <div className="p-5 rounded-ev-md bg-emerald-50 border-2 border-ev-green">
                        <h4 className="text-lg font-bold text-emerald-900 mb-2">Try this one first</h4>
                        <p className="text-sm text-emerald-800 mb-3">
                          This lesson helps with the tricky part. Then you come back to finish this one.
                        </p>
                        <Link
                          to={`/learner/lessons/${scaffoldOffer.lesson.id}?returnTo=${id}`}
                          className={learnerButton('primary', 'md')}
                        >
                          <Play className="w-4 h-4" />
                          {scaffoldOffer.lesson.title}
                        </Link>
                      </div>
                    )}

                    {questNav ? (
                      <QuestNextCard data={questNext} loading={loadingQuestNext} />
                    ) : (
                      sessionPassed &&
                      nextLessons.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-lg font-bold text-ev-ink">What is next?</h4>
                          {nextLessons.map((nextLesson) => (
                            <Link
                              key={nextLesson.id}
                              to={`/learner/lessons/${nextLesson.id}`}
                              className="block p-4 rounded-ev-sm bg-white border-2 border-ev-line hover:border-[var(--gradia-green)] transition-all"
                            >
                              <div className="flex items-center gap-3">
                                <Play className="w-5 h-5 text-[var(--gradia-ink)]" />
                                <span className="font-bold text-ev-ink">{nextLesson.title}</span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </StaggeredEntry>
    </LearnerPage>
  )
}
