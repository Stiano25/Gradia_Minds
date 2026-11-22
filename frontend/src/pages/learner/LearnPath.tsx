import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EngineLessonBlock, registry, type EngineLessonItem, type EngineLessonPlan, type ItemResult } from '@/engine'
import { Check, Play, Star } from 'lucide-react'
import { FocusShell, ProgressDots, PurpleButton, SunButton, focusText } from '@/components/learner/FocusShell'
import { SectionCelebrationCard } from '@/components/learner/journey/SectionCelebration'
import { markSectionCelebrated, newlyCompletedSection, readCelebrated } from '@/lib/sectionCelebrated'
import type { PathMap, PathMapSection, TeachingWay } from '@/types'
import { BrainBreak } from '@/engine/templates/BrainBreak'
import { ChildGradeContext } from '@/engine/core/childText'
import { shortLine } from '@/engine/core/shortLine'
import { VibeBubble } from '@/components/learner/player/VibeBubble'
import { parseGradeNumber } from '@/lib/complexityBands'
import { useAuthStore } from '@/store/useAuthStore'
import { useRewardsStore } from '@/store/useRewardsStore'
import { api } from '@/lib/api'
import { getPathNextCached, getPathMapCached, invalidateEngine } from '@/lib/learnerEngineCache'

/**
 * The lesson player where the system decides everything: it fetches one activity at a time from the step path,
 * plays it, reports how it went and moves on. The child never picks a mode.
 */

type Why = { decision?: string; text?: string; childPrompt?: string; explanation?: string; correct?: string; reasons?: Record<string, string> }
type Activity = {
  stepId: string
  stageIndex: number
  showMe: boolean
  review?: boolean
  items: EngineLessonItem[]
  why?: Why
  title?: string
  childTitle?: string
  summary?: string
}
type NextResponse = { type: 'none' | 'step' | 'review'; stepId?: string; showMe?: boolean; title?: string; childTitle?: string; summary?: string; showReason?: 'new' | 'struggle' | null; teachingWay?: TeachingWay; activity?: Activity | null }
type Phase = 'loading' | 'error' | 'none' | 'playing' | 'saving' | 'why' | 'result' | 'break'
type Result = { done?: boolean; tone?: 'soft' | 'praise'; headline: string; detail: string; title?: string; nextUp?: string; section?: PathMapSection }

/** The grade the child sees text for: 1 (no reading, bubbles of 5 words), or 2 and up (8 words). Unknown grade is treated as 1, the strictest. */
const childGradeOf = (g?: string | null) => {
  const n = parseGradeNumber(g)
  return Number.isFinite(n) ? Math.max(1, Math.round(n)) : 1
}

/** Cuts a line to a fixed number of words (for lines that carry a prefix such as "Next up:"). */
const limitWords = (text: string, max: number) => text.trim().split(/\s+/).slice(0, max).join(' ')

const decisionFor = (id?: string) => {
  if (!id) return null
  const found = registry.catalog().decisions.find((d) => d.id === id)
  return found ? { prompt: found.prompt, options: found.options ?? [], rule: found.rule } : null
}

const WhyQuestion = ({
  why,
  onDone,
  busy,
  young,
  grade,
  header,
  total,
}: {
  why: Why
  onDone: () => void
  busy: boolean
  young: boolean
  grade: number
  header: string
  total: number
}) => {
  // Grade 1 does not read: the question and the feedback come only through Vibe's short bubble, the buttons are icons
  const grade1 = grade <= 1
  const decision = useMemo(() => decisionFor(why.decision), [why.decision])
  const [picked, setPicked] = useState<string | null>(null)
  const [thought, setThought] = useState(false)
  // a wrong pick gets one gentle try again; after a second wrong pick the right answer is shown and the child moves on
  const [attempts, setAttempts] = useState(0)
  const [feedback, setFeedback] = useState('')
  const answered = decision ? picked !== null : thought
  const text = focusText(young)
  const onContinue = () => {
    if (decision && why.correct && picked !== null && picked !== why.correct) {
      const tries = attempts + 1
      setAttempts(tries)
      if (tries < 2) {
        setFeedback(why.reasons?.[picked] || 'Have another think.')
        setPicked(null)
      } else {
        setPicked(why.correct)
        setFeedback(why.reasons?.[why.correct] || decision.rule)
      }
      return
    }
    onDone()
  }
  // Engine "tap the picture" decisions carry placeholder options (ids right/other) that mean nothing as cards.
  // Detected only so it can be reported; the cards are shown exactly as the engine sent them.
  const placeholderOptions = !!decision && decision.options.length === 2 && decision.options[0].id === 'right' && decision.options[1].id === 'other'
  return (
    <FocusShell
      title={grade1 ? undefined : limitWords(header, 8)}
      center={grade1 ? undefined : <ProgressDots index={Math.max(1, total)} total={Math.max(1, total)} />}
      footer={
        <>
          <span />
          <SunButton young={young} onClick={onContinue} disabled={busy || !answered}>
            {grade1 ? <span className="sr-only">Continue</span> : 'Continue'}
          </SunButton>
        </>
      }
    >
      <div className="flex w-full flex-1 flex-col justify-center gap-[calc(24_*_var(--ev-s))] py-[calc(8_*_var(--ev-s))] md:min-h-0 md:overflow-y-auto [@media(min-height:800px)]:gap-[calc(32_*_var(--ev-s))]">
        {grade1 ? (
          <VibeBubble className="w-full" tone="ask" text={why.childPrompt || (decision ? decision.prompt : why.text || 'Why did it work?')} />
        ) : (
          <p className="font-lexend text-[max(15px,calc(32_*_var(--ev-s)))] font-semibold leading-tight text-[#14111F]">
            {shortLine(why.childPrompt || (decision ? decision.prompt : why.text || 'How did you solve it? Why?'), grade)}
          </p>
        )}
        {decision ? (
          <>
            <div className="grid gap-[calc(24_*_var(--ev-s))] [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]" data-why-placeholder-options={placeholderOptions ? 'true' : undefined}>
              {decision.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setPicked(o.id)}
                  aria-pressed={picked === o.id}
                  className={`flex min-h-[calc(180_*_var(--ev-s))] items-center justify-center rounded-[calc(28_*_var(--ev-s))] p-[calc(24_*_var(--ev-s))] text-center font-lexend text-[max(15px,calc(24_*_var(--ev-s)))] font-semibold text-[#14111F] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-green)]/40 ${
                    picked === o.id ? 'border-[3px] border-[var(--gradia-green)] bg-[#E7F9EE] shadow-[0_5px_0_#05BE55]' : 'border-2 border-[#D2F0DF] bg-white shadow-[0_5px_0_#D2F0DF]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {feedback ? <VibeBubble className="w-full" tone="soft" text={feedback} /> : null}
            {answered && !why.explanation ? (
              grade1 ? <VibeBubble className="w-full" tone="praise" text={decision.rule} /> : <p className={`font-lexend font-semibold text-[var(--gradia-ink)] ${text}`}>{shortLine(decision.rule, grade)}</p>
            ) : null}
          </>
        ) : !thought ? (
          <div>
            <button
              type="button"
              onClick={() => setThought(true)}
              aria-label={grade1 ? 'I thought about it' : undefined}
              className="inline-flex min-h-[calc(64_*_var(--ev-s))] min-w-14 w-full items-center justify-center rounded-[calc(28_*_var(--ev-s))] border-2 border-[#D2F0DF] bg-white px-[calc(24_*_var(--ev-s))] font-lexend text-[max(15px,calc(24_*_var(--ev-s)))] font-semibold text-[#14111F] shadow-[0_5px_0_#D2F0DF] sm:w-auto"
            >
              {grade1 ? <Check className="h-8 w-8 text-[var(--gradia-ink)]" aria-hidden /> : 'I thought about it'}
            </button>
          </div>
        ) : (
          grade1 ? <VibeBubble className="w-full" tone="praise" text="Great thinking!" /> : <p className={`font-lexend font-semibold text-[var(--gradia-ink)] ${text}`}>Great thinking!</p>
        )}
        {answered && why.explanation ? (
          grade1 ? <VibeBubble className="w-full" tone="praise" text={why.explanation} /> : <p className={`font-lexend font-semibold text-[var(--gradia-ink)] ${text}`}>{shortLine(why.explanation, grade)}</p>
        ) : null}
      </div>
    </FocusShell>
  )
}

/** Every text the child sees on this page is capped for their grade (Grade 1: 5 words in a bubble, Grades 2-3: 8). */
export const LearnPath = () => {
  const userGrade = useAuthStore((s) => s.user?.grade)
  return (
    <ChildGradeContext.Provider value={childGradeOf(userGrade)}>
      <LearnPathPlayer />
    </ChildGradeContext.Provider>
  )
}

const LearnPathPlayer = () => {
  const userGrade = useAuthStore((s) => s.user?.grade)
  const gradeNum = parseGradeNumber(userGrade)
  const young = !(gradeNum >= 3)
  const grade = childGradeOf(userGrade)
  const grade1 = grade <= 1
  const [phase, setPhase] = useState<Phase>('loading')
  const [error, setError] = useState('')
  const [activity, setActivity] = useState<Activity | null>(null)
  const [round, setRound] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [retrying, setRetrying] = useState(false)
  const [teachingWay, setTeachingWay] = useState<TeachingWay | null>(null)
  const results = useRef<ItemResult[]>([])
  const lastMissed = useRef<string | null>(null)
  // activities done since the last brain break: after 2 in a row the next one waits for a break
  const sitting = useRef(0)
  // the journey map as it was before the round, to spot a section that has just been finished
  const prevMap = useRef<PathMap | null>(null)
  const userId = useAuthStore((s) => s.user?.id)
  // set when saving a round failed, so "Try again" re-sends it instead of skipping it
  const [saveFailed, setSaveFailed] = useState(false)

  const load = useCallback(async () => {
    setPhase('loading')
    setError('')
    try {
      const next = (await getPathNextCached()) as NextResponse
      if (next.type === 'none' || !next.activity) {
        setActivity(null)
        setPhase('none')
        return
      }
      results.current = []
      if (!prevMap.current) {
        getPathMapCached()
          .then((m) => {
            if (!prevMap.current) prevMap.current = m
          })
          .catch(() => {})
      }
      setActivity({ ...next.activity, title: next.title ?? next.activity.title, childTitle: next.childTitle ?? next.activity.childTitle, summary: next.summary ?? next.activity.summary })
      setRetrying(next.showReason ? next.showReason === 'struggle' : !!next.activity.showMe && lastMissed.current === next.activity.stepId)
      setTeachingWay(next.teachingWay ?? null)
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
    // "Nice trying" only when most of the round was wrong; one slip in an otherwise good round is still "Well done"
    const mostlyRight = rs.length > 0 && rs.filter((r) => r.correct).length / rs.length >= 0.6
    const hinted = rs.some((r) => r.hinted)
    const ms = rs.reduce((n, r) => n + (r.ms || 0), 0)
    const mistakes = rs.flatMap((r) => r.mistakes || [])
    const way = activity.items.find((i) => i.way)?.way
    setSaveFailed(false)
    try {
      if (activity.review) {
        await api.learner.postPathReview({ stepId: activity.stepId, correct, hinted, ms, mistakes })
        invalidateEngine()
        setResult(
          correct
            ? { tone: 'praise', headline: 'You remembered it!', detail: 'Good remembering.' }
            : mostlyRight
              ? { tone: 'praise', headline: 'Nearly there!', detail: "We'll practise the tricky part again soon." }
              : { tone: 'soft', headline: 'Good try!', detail: "We'll practise this again soon." }
        )
      } else {
        const res = await api.learner.postPathRound({ stepId: activity.stepId, ...(way ? { way } : {}), correct, hinted, ms, mistakes })
        invalidateEngine()
        void useRewardsStore.getState().load()
        lastMissed.current = correct && !hinted ? null : activity.stepId
        if (res?.steppedBackTo) {
          setResult({ tone: 'soft', headline: "Let's practise something that helps first", detail: 'Then we will come back to this.' })
        } else if (res?.finished) {
          let section: PathMapSection | undefined
          try {
            const after = await getPathMapCached(true)
            const done = newlyCompletedSection(prevMap.current, after)
            prevMap.current = after
            if (done && !readCelebrated(userId).includes(done.key)) section = done
          } catch {
            // the map is only needed for the section celebration; the normal result still shows
          }
          setResult({
            done: true,
            headline: 'You did it!',
            detail: 'You learned this one.',
            title: activity.childTitle || activity.title,
            nextUp: res?.next?.type && res.next.type !== 'none' ? res.next.childTitle || res.next.title : undefined,
            section,
          })
        } else if (correct && !hinted) {
          setResult({ tone: 'praise', headline: 'Great job!', detail: 'You got them all right.' })
        } else if (mostlyRight) {
          setResult({ tone: 'praise', headline: 'Nearly there!', detail: "Let's keep going." })
        } else {
          setResult({ tone: 'soft', headline: 'Nice trying!', detail: "Let's keep going, you are getting there." })
        }
      }
      sitting.current += 1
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
      invalidateEngine()
    } catch (err) {
      console.warn('Could not save the why question:', err)
    }
    setPhase('result')
  }

  // Next: after 2 activities in one sitting a short brain break comes first
  const goNext = () => {
    if (sitting.current >= 2) {
      sitting.current = 0
      setPhase('break')
    } else void load()
  }

  // a finished section is celebrated once, wherever it is seen first
  useEffect(() => {
    if (phase === 'result' && result?.section) markSectionCelebrated(userId, result.section.key)
  }, [phase, result, userId])

  const header = !activity
    ? ''
    : activity.review
      ? 'Quick check'
      : activity.showMe && retrying
        ? "Let's try again together"
        : activity.summary || "Let's play"

  // nothing to draw (no items): never show an empty screen, the retry card (Grade 1: only the round Play button) loads the next activity
  const nothingToPlay = phase === 'playing' && (!plan || plan.items.length === 0)
  useEffect(() => {
    if (nothingToPlay) {
      setError('There is nothing to play right now.')
      setPhase('error')
    }
  }, [nothingToPlay])

  if (phase === 'playing' && activity && plan) {
    return (
      <EngineLessonBlock
        key={`${activity.stepId}-${round}`}
        plan={plan}
        systemDriven
        focus={{ title: limitWords(header, 8), young, grade }}
        support={!!teachingWay?.support}
        breakAtEnd={false}
        onItemResult={(_item, r) => results.current.push(r)}
        onDone={() => void finishItems()}
      />
    )
  }

  if (phase === 'why' && activity?.why) {
    return <WhyQuestion why={activity.why} onDone={() => void finishWhy()} busy={false} young={young} grade={grade} header={header} total={activity.items.length} />
  }

  if (phase === 'break') {
    return (
      <div className="fixed inset-0 z-50">
        <BrainBreak onDone={() => void load()} />
      </div>
    )
  }

  return (
    <FocusShell>
      <div className="flex w-full flex-1 flex-col items-center justify-center gap-[calc(24_*_var(--ev-s))] py-[calc(24_*_var(--ev-s))] md:min-h-0 md:overflow-y-auto">
        {phase === 'loading' || phase === 'saving' ? (
          <p className="py-[calc(64_*_var(--ev-s))] text-center font-lexend text-[max(15px,calc(24_*_var(--ev-s)))] font-semibold text-[#5F5C6E]" role="status">
            {grade1 ? (
              <>
                <Star className="mx-auto h-16 w-16 animate-pulse fill-[#FFC81E] text-[#FFC81E]" aria-hidden />
                <span className="sr-only">{phase === 'loading' ? 'Getting your next activity' : 'Saving'}</span>
              </>
            ) : phase === 'loading' ? (
              'Getting your next activity...'
            ) : (
              'Saving...'
            )}
          </p>
        ) : null}

        {phase === 'error' ? (
          <div className="w-full space-y-[calc(20_*_var(--ev-s))] rounded-[calc(28_*_var(--ev-s))] border-[1.5px] border-[#E7F9EE] bg-white p-[calc(32_*_var(--ev-s))] text-center" role="alert">
            {grade1 ? null : (
              <>
                <p className="font-encode text-[max(15px,calc(32_*_var(--ev-s)))] font-extrabold text-[#14111F]">Oops, let's try that again.</p>
                <p className="font-lexend text-[max(15px,calc(20_*_var(--ev-s)))] text-[#5F5C6E]">{shortLine(error, grade)}</p>
              </>
            )}
            <PurpleButton onClick={() => void (saveFailed ? finishItems() : load())}>
              {grade1 ? (
                <>
                  <Play className="h-8 w-8" aria-hidden />
                  <span className="sr-only">Try again</span>
                </>
              ) : (
                'Try again'
              )}
            </PurpleButton>
          </div>
        ) : null}

        {phase === 'none' ? (
          <div className="w-full space-y-[calc(12_*_var(--ev-s))] rounded-[calc(28_*_var(--ev-s))] bg-[#E7F9EE] p-[calc(40_*_var(--ev-s))] text-center">
            {grade1 ? (
              <>
                <Star className="mx-auto h-24 w-24 fill-[#FFC81E] text-[#FFC81E]" aria-hidden />
                <p className="sr-only">All done for now. Come back soon.</p>
              </>
            ) : (
              <>
                <p className="font-encode text-[max(15px,calc(44_*_var(--ev-s)))] font-extrabold leading-tight text-[#14111F]">You've finished everything for now</p>
                <p className="font-lexend text-[max(15px,calc(22_*_var(--ev-s)))] text-[#5F5C6E]">Come back soon for more.</p>
              </>
            )}
          </div>
        ) : null}

        {phase === 'result' && result?.done && result.section ? (
          <SectionCelebrationCard section={result.section} onNext={goNext} />
        ) : null}

        {phase === 'result' && result?.done && !result.section ? (
          <div className="relative flex w-full flex-col items-center space-y-[calc(16_*_var(--ev-s))] text-center" role="status">
            <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[calc(360_*_var(--ev-s))] w-[calc(360_*_var(--ev-s))] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E7F9EE]" />
            {grade1 ? (
              <>
                <Star className="sc-pop relative h-28 w-28 fill-[#FFC81E] text-[#FFC81E]" aria-hidden />
                <p className="sr-only">{result.headline}</p>
              </>
            ) : (
              <>
                <p className="sc-pop relative font-encode text-[max(15px,calc(40_*_var(--ev-s)))] font-extrabold leading-tight text-[#14111F] sm:text-[max(15px,calc(56_*_var(--ev-s)))]">{result.headline}</p>
                <p className="relative font-lexend text-[max(15px,calc(22_*_var(--ev-s)))] text-[#5F5C6E]">{limitWords(result.title || result.detail, 8)}</p>
                {result.nextUp ? <p className="relative font-lexend text-[max(15px,calc(16_*_var(--ev-s)))] text-[#5F5C6E]">Next up: {limitWords(result.nextUp, 6)}</p> : null}
              </>
            )}
            <div className="relative pt-[calc(16_*_var(--ev-s))]">
              <SunButton young={false} onClick={goNext}>
                {grade1 ? <span className="sr-only">Next</span> : 'Next'}
              </SunButton>
            </div>
          </div>
        ) : null}

        {phase === 'result' && result && !result.done ? (
          <div className="flex w-full flex-col items-center gap-[calc(24_*_var(--ev-s))] text-center" role="status">
            <VibeBubble className="w-full" tone={result.tone ?? 'soft'} text={`${result.headline} ${result.detail}`} />
            <SunButton young={false} onClick={goNext}>
              {grade1 ? <span className="sr-only">Next</span> : 'Next'}
            </SunButton>
          </div>
        ) : null}
      </div>
    </FocusShell>
  )
}
