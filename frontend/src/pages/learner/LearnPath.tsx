import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EngineLessonBlock, registry, type EngineLessonItem, type EngineLessonPlan } from '@/engine'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { LEARNER_CARD, learnerButton } from '@/lib/learnerUi'
import { api } from '@/lib/api'

/**
 * The lesson player where the system decides everything: it fetches one activity at a time from the step path,
 * plays it, reports how it went and moves on. The child never picks a mode.
 */

type Why = { decision?: string; text?: string; childPrompt?: string; explanation?: string }
type Activity = {
  stepId: string
  stageIndex: number
  showMe: boolean
  review?: boolean
  items: EngineLessonItem[]
  why?: Why
  title?: string
  childTitle?: string
}
type NextResponse = { type: 'none' | 'step' | 'review'; stepId?: string; showMe?: boolean; title?: string; childTitle?: string; showReason?: 'new' | 'struggle' | null; activity?: Activity | null }
type Phase = 'loading' | 'error' | 'none' | 'playing' | 'saving' | 'why' | 'result'
type Result = { headline: string; detail: string }

const decisionFor = (id?: string) => {
  if (!id) return null
  const found = registry.catalog().decisions.find((d) => d.id === id)
  return found ? { prompt: found.prompt, options: found.options ?? [], rule: found.rule } : null
}

const WhyQuestion = ({ why, onDone, busy }: { why: Why; onDone: () => void; busy: boolean }) => {
  const decision = useMemo(() => decisionFor(why.decision), [why.decision])
  const [picked, setPicked] = useState<string | null>(null)
  const [thought, setThought] = useState(false)
  const answered = decision ? picked !== null : thought
  return (
    <div className={`${LEARNER_CARD} space-y-4 p-5 sm:p-6`}>
      <p className="font-brand text-xl font-bold text-ev-ink sm:text-2xl">Let's think about why.</p>
      {decision ? (
        <>
          <p className="text-lg font-semibold text-slate-800">{why.childPrompt || decision.prompt}</p>
          <div className="flex flex-wrap gap-3">
            {decision.options.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setPicked(o.id)}
                aria-pressed={picked === o.id}
                className={learnerButton(picked === o.id ? 'blue' : 'secondary', 'lg')}
              >
                {o.label}
              </button>
            ))}
          </div>
          {answered && !why.explanation ? <p className="text-lg font-semibold text-violet-700">{decision.rule}</p> : null}
        </>
      ) : (
        <>
          <p className="text-lg font-semibold text-slate-800">{why.childPrompt || why.text || 'Think about how you solved it. Why did it work?'}</p>
          {!thought ? (
            <button type="button" onClick={() => setThought(true)} className={learnerButton('secondary', 'lg')}>
              I thought about it
            </button>
          ) : (
            <p className="text-lg font-semibold text-violet-700">Great thinking!</p>
          )}
        </>
      )}
      {answered && why.explanation ? <p className="text-lg font-semibold text-violet-700">{why.explanation}</p> : null}
      {answered ? (
        <button type="button" onClick={onDone} disabled={busy} className={learnerButton('green', 'lg')}>
          Continue
        </button>
      ) : null}
    </div>
  )
}

export const LearnPath = () => {
  const [phase, setPhase] = useState<Phase>('loading')
  const [error, setError] = useState('')
  const [activity, setActivity] = useState<Activity | null>(null)
  const [round, setRound] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [retrying, setRetrying] = useState(false)
  const results = useRef<{ correct: boolean; hinted: boolean }[]>([])
  const lastMissed = useRef<string | null>(null)
  // set when saving a round failed, so "Try again" re-sends it instead of skipping it
  const [saveFailed, setSaveFailed] = useState(false)

  const load = useCallback(async () => {
    setPhase('loading')
    setError('')
    try {
      const next = (await api.learner.getPathNext()) as NextResponse
      if (next.type === 'none' || !next.activity) {
        setActivity(null)
        setPhase('none')
        return
      }
      results.current = []
      setActivity({ ...next.activity, title: next.title ?? next.activity.title, childTitle: next.childTitle ?? next.activity.childTitle })
      setRetrying(next.showReason ? next.showReason === 'struggle' : !!next.activity.showMe && lastMissed.current === next.activity.stepId)
      setRound((r) => r + 1)
      setPhase('playing')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
      setPhase('error')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // a new card (activity, why question or result) always starts at the top
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [phase])

  const plan = useMemo<EngineLessonPlan | null>(() => {
    if (!activity) return null
    return {
      version: 1,
      items: activity.items.map((i) => ({ ...i, outcomeIndex: 0, outcome: activity.title || '' })),
      notEngine: [],
    }
    // a new activity always comes with a new round number
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const finishItems = async () => {
    if (!activity) return
    setPhase('saving')
    const rs = results.current
    const correct = rs.length > 0 && rs.every((r) => r.correct)
    const hinted = rs.some((r) => r.hinted)
    setSaveFailed(false)
    try {
      if (activity.review) {
        await api.learner.postPathReview({ stepId: activity.stepId, correct, hinted })
        setResult(
          correct
            ? { headline: 'You remembered it!', detail: 'Well done.' }
            : { headline: 'Good try!', detail: "We'll practise this again soon." }
        )
      } else {
        const res = await api.learner.postPathRound({ stepId: activity.stepId, correct, hinted })
        lastMissed.current = correct && !hinted ? null : activity.stepId
        if (res?.steppedBackTo) {
          setResult({ headline: "Let's practise something that helps first", detail: 'Then we will come back to this.' })
        } else if (res?.finished) {
          setResult({ headline: 'You did it!', detail: 'You have learned this one. Well done!' })
        } else if (correct && !hinted) {
          setResult({ headline: 'Great job!', detail: 'You got them all right.' })
        } else {
          setResult({ headline: 'Nice trying!', detail: "Let's keep going, you are getting there." })
        }
      }
      setPhase(activity.why && !activity.review ? 'why' : 'result')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your answers.')
      setSaveFailed(true)
      setPhase('error')
    }
  }

  const finishWhy = async () => {
    if (!activity) return
    setPhase('saving')
    try {
      await api.learner.postPathWhy(activity.stepId)
    } catch (err) {
      console.warn('Could not save the why question:', err)
    }
    setPhase('result')
  }

  const headTitle = activity?.childTitle || activity?.title
  const header = !activity
    ? ''
    : activity.review
      ? 'Quick check'
      : activity.showMe
        ? retrying
          ? "Let's try again together"
          : headTitle
            ? `Let's learn: ${headTitle}`
            : "Let's learn something new"
        : headTitle
          ? `Let's practise: ${headTitle}`
          : "Let's practise"

  return (
    <LearnerPage>
      <div className="mx-auto max-w-2xl space-y-5 py-2">
        {phase === 'loading' || phase === 'saving' ? (
          <p className="py-16 text-center text-xl font-semibold text-slate-600" role="status">
            {phase === 'loading' ? 'Getting your next activity...' : 'Saving...'}
          </p>
        ) : null}

        {phase === 'error' ? (
          <div className={`${LEARNER_CARD} space-y-4 p-6 text-center`} role="alert">
            <p className="text-xl font-bold text-ev-ink">Oops, something went wrong.</p>
            <p className="text-base text-slate-600">{error}</p>
            <button type="button" onClick={() => void (saveFailed ? finishItems() : load())} className={learnerButton('blue', 'lg')}>
              Try again
            </button>
          </div>
        ) : null}

        {phase === 'none' ? (
          <div className={`${LEARNER_CARD} space-y-3 p-8 text-center`}>
            <p className="font-brand text-2xl font-bold text-ev-ink">You've finished everything for now</p>
            <p className="text-lg text-slate-600">Great work! Come back soon for more.</p>
          </div>
        ) : null}

        {phase === 'playing' && activity && plan ? (
          <>
            <h1 className="font-brand text-2xl font-bold text-ev-ink sm:text-3xl">{header}</h1>
            <div className={`${LEARNER_CARD} p-4 sm:p-6`}>
              <EngineLessonBlock
                key={`${activity.stepId}-${round}`}
                plan={plan}
                systemDriven
                onItemResult={(_item, r) => results.current.push(r)}
                onDone={() => void finishItems()}
              />
            </div>
          </>
        ) : null}

        {phase === 'why' && activity?.why ? <WhyQuestion why={activity.why} onDone={() => void finishWhy()} busy={false} /> : null}

        {phase === 'result' && result ? (
          <div className={`${LEARNER_CARD} space-y-3 p-8 text-center`} role="status">
            <p className="font-brand text-2xl font-bold text-ev-ink">{result.headline}</p>
            <p className="text-lg text-slate-600">{result.detail}</p>
            <button type="button" onClick={() => void load()} className={learnerButton('green', 'lg')}>
              Next
            </button>
          </div>
        ) : null}
      </div>
    </LearnerPage>
  )
}
