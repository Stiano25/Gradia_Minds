import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BigWinStage } from '@/components/learner/celebrations/Celebrations'
import { DeckCompleteStage } from '@/components/learner/celebrations/CardMoments'
import { api, type LearnerLessonAnswerResult, type LearnerLessonPlayerData } from '@/lib/api'

type AnswerResponse = { optionIndex?: number; value?: string | number | boolean; pairs?: [number, number][] }

const initialDrafts = (data: LearnerLessonPlayerData) => {
  const drafts: Record<string, string> = {}
  for (const question of data.lesson.questions) {
    const saved = data.state.answers[question.id]?.response
    if (saved?.optionIndex !== undefined) drafts[question.id] = String(saved.optionIndex)
    else if (saved?.value !== undefined) drafts[question.id] = String(saved.value)
  }
  return drafts
}

const initialPairDrafts = (data: LearnerLessonPlayerData) => {
  const drafts: Record<string, Record<number, string>> = {}
  for (const question of data.lesson.questions) {
    const savedPairs = data.state.answers[question.id]?.response.pairs
    if (!savedPairs) continue
    drafts[question.id] = Object.fromEntries(savedPairs.map(([left, right]) => [left, String(right)]))
  }
  return drafts
}

export const DatabaseLessonPlayer = () => {
  const { id = '' } = useParams()
  const [data, setData] = useState<LearnerLessonPlayerData | null>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [pairDrafts, setPairDrafts] = useState<Record<string, Record<number, string>>>({})
  const [results, setResults] = useState<Record<string, LearnerLessonAnswerResult>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [celebrate, setCelebrate] = useState(false)
  const [nextLesson, setNextLesson] = useState<{ id: string; title: string; meta?: string } | null>(null)
  // From the catalog once the lesson is done: the family's name, whether its level row is at the top, and whether the whole deck is learned.
  const [family, setFamily] = useState<string | undefined>(undefined)
  const [mastered, setMastered] = useState(false)
  const [deck, setDeck] = useState<{ title: string }[] | null>(null)
  const [showDeck, setShowDeck] = useState(false)
  // The server's level after the answer that finished the lesson (5 = Mastered); used until the catalog lookup answers.
  const [levelAfter, setLevelAfter] = useState<number | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        await api.learner.startLesson(id)
        const lessonData = await api.learner.getLesson(id)
        if (active) {
          setData(lessonData)
          setDrafts(initialDrafts(lessonData))
          setPairDrafts(initialPairDrafts(lessonData))
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not open this lesson')
      } finally {
        if (active) setLoading(false)
      }
    }
    if (id) void load()
    else {
      setError('Lesson not found')
      setLoading(false)
    }
    return () => { active = false }
  }, [id])

  // When the lesson is finished, look up what to do next: the recommended lesson, else the next unfinished one in the same family.
  useEffect(() => {
    if (!celebrate) return
    let active = true
    api.learner
      .getLessonCatalog()
      .then((catalog) => {
        if (!active) return
        const others = catalog.lessons.filter((l) => l.lessonId !== id && !l.completed)
        const here = catalog.lessons.find((l) => l.lessonId === id)
        const pick =
          others.find((l) => l.lessonId === catalog.recommendedLessonId) ??
          others.filter((l) => here && l.familyId === here.familyId && l.lessonOrder > here.lessonOrder).sort((a, b) => a.lessonOrder - b.lessonOrder)[0]
        if (here) {
          setFamily(here.familyName)
          setMastered(!!here.mastered)
          // Deck complete = this lesson just reached Learned (server signal, see celebrate below) and every other lesson of the
          // family for this grade is already completed.
          const mates = catalog.lessons.filter((l) => l.familyId === here.familyId && l.grade === here.grade).sort((a, b) => a.lessonOrder - b.lessonOrder)
          if (mates.length >= 2 && mates.every((l) => l.lessonId === id || l.completed)) setDeck(mates.map((l) => ({ title: l.title })))
        }
        if (pick) setNextLesson({ id: pick.lessonId, title: pick.title, meta: pick.duration ? `About ${pick.duration} min` : pick.familyName })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [celebrate, id])

  const answerQuestion = async (questionId: string, response: AnswerResponse) => {
    if (!data) return
    try {
      setSubmitting(questionId)
      setError(null)
      const result = await api.learner.answerLessonQuestion(id, { questionId, response })
      const answeredAt = new Date().toISOString()
      setResults((current) => ({ ...current, [questionId]: result }))
      // The moment fires from the server's derived signal (the lesson just reached Learned), not from the client's own flag.
      if (result.justLearned) {
        setLevelAfter(result.levelAfter ?? null)
        setCelebrate(true)
      }
      setData((current) => current ? {
        ...current,
        state: {
          ...current.state,
          answers: {
            ...current.state.answers,
            [questionId]: { response, correct: result.correct, answeredAt },
          },
        },
        progress: { progress: result.progress, completed: result.completed },
      } : current)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not save your answer')
    } finally {
      setSubmitting(null)
    }
  }

  if (loading) return <div className="mx-auto max-w-3xl p-6 text-slate-600" role="status">Loading lesson…</div>
  if (error && !data) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-6">
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{error}</p>
        <Link to="/learner/lessons" className="font-semibold text-emerald-800 underline">Back to lessons</Link>
      </div>
    )
  }
  if (!data) return null

  return (
    <article className="mx-auto max-w-3xl space-y-6 p-4 pb-12 sm:p-6">
      {celebrate && !showDeck && (
        <BigWinStage
          kind={mastered || levelAfter === 5 ? 'mastered' : 'lesson'}
          detail={data.lesson.title}
          card={{ title: data.lesson.title, family, grade: data.lesson.grade, steps: data.lesson.keyConcepts }}
          // The card goes into the deck, then the Lessons tab opens (the whole deck first when it is now complete).
          onPrimary={() => (deck ? setShowDeck(true) : navigate('/learner/lessons', { state: { justLearned: id } }))}
          secondaryLabel={nextLesson ? 'Start the next lesson' : 'Stay here'}
          onSecondary={() => (nextLesson ? navigate(`/learner/lessons/${nextLesson.id}`) : setCelebrate(false))}
        />
      )}
      {celebrate && showDeck && deck && (
        <DeckCompleteStage family={family ?? 'maths'} grade={data.lesson.grade} lessons={deck} onDone={() => navigate('/learner/lessons', { state: { justLearned: id, deckComplete: true } })} />
      )}
      <Link to="/learner/lessons" className="inline-flex min-h-11 items-center font-semibold text-emerald-800 underline">
        ← All lessons
      </Link>
      <header className="space-y-3 rounded-2xl bg-emerald-50 p-5 sm:p-7">
        <p className="font-semibold text-emerald-800">Grade {data.lesson.grade}</p>
        <h1 className="text-3xl font-bold text-slate-950">{data.lesson.title}</h1>
        {data.lesson.description && <p className="text-slate-700">{data.lesson.description}</p>}
        <div className="h-2 overflow-hidden rounded-full bg-white" aria-label={`${data.progress.progress}% complete`}>
          <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${data.progress.progress}%` }} />
        </div>
        {data.progress.completed && <p className="font-semibold text-emerald-900">Lesson complete.</p>}
      </header>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{error}</p>}
      {data.lesson.summary && (
        <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold text-slate-900">What you’ll learn</h2>
          <p className="whitespace-pre-line text-slate-700">{data.lesson.summary}</p>
        </section>
      )}
      {data.lesson.content && (
        <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold text-slate-900">Lesson</h2>
          <div className="whitespace-pre-line text-slate-700">{data.lesson.content}</div>
        </section>
      )}
      {data.lesson.contentBlocks.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold text-slate-900">Explore</h2>
          {data.lesson.contentBlocks.map((block, index) => (
            <p key={index} className="whitespace-pre-line text-slate-700">{block.text}</p>
          ))}
        </section>
      )}
      {data.lesson.keyConcepts.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-xl font-bold text-slate-900">Key ideas</h2>
          <ul className="list-inside list-disc space-y-2 text-slate-700">
            {data.lesson.keyConcepts.map((concept, index) => <li key={`${index}-${concept}`}>{concept}</li>)}
          </ul>
        </section>
      )}
      {data.lesson.examples.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-xl font-bold text-slate-900">Examples</h2>
          <ul className="space-y-3 text-slate-700">
            {data.lesson.examples.map((example, index) => (
              <li key={index} className="rounded-xl bg-slate-50 p-3">
                {typeof example === 'string' ? example : JSON.stringify(example)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.lesson.questions.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Your turn</h2>
          {data.lesson.questions.map((question, index) => {
            const saved = data.state.answers[question.id]
            const result = results[question.id]
            const currentResult = result || (saved ? {
              correct: saved.correct,
              explanation: '',
              correctAnswer: '',
              completed: data.progress.completed,
              progress: data.progress.progress,
            } : null)
            const submit = () => {
              if (question.answerMode === 'choice-index') {
                const optionIndex = Number(drafts[question.id])
                if (!Number.isInteger(optionIndex) || drafts[question.id] === undefined) return
                void answerQuestion(question.id, { optionIndex })
              } else if (question.answerMode === 'pairs') {
                const pairs = question.left.flatMap((_, leftIndex) => {
                  const rightIndex = Number(pairDrafts[question.id]?.[leftIndex])
                  return Number.isInteger(rightIndex) ? [[leftIndex, rightIndex] as [number, number]] : []
                })
                if (pairs.length !== question.left.length) return
                void answerQuestion(question.id, { pairs })
              } else {
                const value = drafts[question.id]
                if (value === undefined || !value.trim()) return
                void answerQuestion(question.id, { value })
              }
            }
            return (
              <fieldset key={question.id} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
                <legend className="px-1 text-lg font-bold text-slate-900">Question {index + 1}</legend>
                <p className="text-slate-800">{question.question}</p>
                {question.answerMode === 'choice-index' && (
                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <label key={`${question.id}-${optionIndex}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3">
                        <input
                          type="radio"
                          name={`answer-${question.id}`}
                          checked={drafts[question.id] === String(optionIndex)}
                          onChange={() => setDrafts((current) => ({ ...current, [question.id]: String(optionIndex) }))}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                )}
                {question.answerMode === 'choice-value' && (
                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <label key={`${question.id}-${optionIndex}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3">
                        <input
                          type="radio"
                          name={`answer-${question.id}`}
                          checked={drafts[question.id] === option}
                          onChange={() => setDrafts((current) => ({ ...current, [question.id]: option }))}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                )}
                {question.answerMode === 'pairs' && question.left.map((leftItem, leftIndex) => (
                  <label key={`${question.id}-${leftIndex}`} className="flex flex-col gap-2 text-sm font-medium text-slate-700 sm:flex-row sm:items-center sm:justify-between">
                    <span>{leftItem}</span>
                    <select
                      value={pairDrafts[question.id]?.[leftIndex] ?? ''}
                      onChange={(event) => setPairDrafts((current) => ({
                        ...current,
                        [question.id]: { ...current[question.id], [leftIndex]: event.target.value },
                      }))}
                      className="min-h-11 rounded-lg border border-slate-300 px-3 text-base"
                    >
                      <option value="">Choose a match</option>
                      {question.right.map((rightItem, rightIndex) => <option key={rightIndex} value={rightIndex}>{rightItem}</option>)}
                    </select>
                  </label>
                ))}
                {question.answerMode === 'text' && (
                  <input
                    value={drafts[question.id] || ''}
                    onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: event.target.value }))}
                    className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-lg"
                    aria-label={`Answer to question ${index + 1}`}
                    maxLength={500}
                  />
                )}
                <button
                  type="button"
                  disabled={submitting === question.id}
                  onClick={submit}
                  className="min-h-11 rounded-xl bg-emerald-700 px-5 font-semibold text-white disabled:opacity-50"
                >
                  {submitting === question.id ? 'Saving…' : saved ? 'Try another answer' : 'Check answer'}
                </button>
                {currentResult && (
                  <div className={`space-y-1 rounded-xl p-3 ${currentResult.correct ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-950'}`} role="status">
                    <p className="font-semibold">{currentResult.correct ? 'That’s right!' : 'Not quite yet.'}</p>
                    {currentResult.explanation && <p>{currentResult.explanation}</p>}
                    {!currentResult.correct && currentResult.correctAnswer != null && currentResult.correctAnswer !== '' && (
                      <p>Answer: {Array.isArray(currentResult.correctAnswer) ? currentResult.correctAnswer.join(', ') : String(currentResult.correctAnswer)}</p>
                    )}
                  </div>
                )}
              </fieldset>
            )
          })}
        </section>
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-700">
          This lesson does not have supported practice questions yet.
        </p>
      )}
    </article>
  )
}
