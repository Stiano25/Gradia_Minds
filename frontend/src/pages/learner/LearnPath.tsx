import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EngineLessonBlock, registry, type EngineLessonItem, type EngineLessonPlan, type ItemResult } from '@/engine'
import { FocusShell, ModePill, ProgressDots, PurpleButton, SunButton, focusText } from '@/components/learner/FocusShell'
import { VibeCelebration } from '@/engine/vibe/Celebration'
import { SectionCelebrationCard } from '@/components/learner/journey/SectionCelebration'
import { markSectionCelebrated, newlyCompletedSection, readCelebrated } from '@/lib/sectionCelebrated'
import type { PathMap, PathMapSection, TeachingWay } from '@/types'
import { BrainBreak } from '@/engine/templates/BrainBreak'
import { Corrections, type CorrectionResult } from '@/engine/templates/Corrections'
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

type WhyPicture = { id: string; label: string; picture: string }
type Why = { pictures?: WhyPicture[]; decision?: string; text?: string; childPrompt?: string; explanation?: string; correct?: string; reasons?: Record<string, string> }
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
type NextResponse = { type: 'none' | 'step' | 'review'; stepId?: string; showMe?: boolean; title?: string; childTitle?: string; summary?: string; showReason?: 'new' | 'struggle' | null; teachingWay?: TeachingWay; activity?: Activity | null; sitting?: { count: number; lastAt: number | null } }
type Phase = 'loading' | 'error' | 'none' | 'playing' | 'saving' | 'why' | 'corrections' | 'result' | 'break'
type Result = { done?: boolean; tone?: 'soft' | 'praise'; headline: string; detail: string; title?: string; nextUp?: string; section?: PathMapSection }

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
  header,
  total,
}: {
  why: Why
  onDone: () => void
  busy: boolean
  young: boolean
  header: string
  total: number
}) => {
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
        setFeedback(why.reasons?.[picked] || 'Not quite. Have another think.')
        setPicked(null)
      } else {
        setPicked(why.correct)
        setFeedback(`Here is the answer. ${why.reasons?.[why.correct] || decision.rule}`)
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
      title={header}
      center={<ProgressDots index={Math.max(1, total)} total={Math.max(1, total)} />}
      right={<ModePill label="Think why" tone="purple" />}
      footer={
        <>
          <span />
          <SunButton young={young} onClick={onContinue} disabled={busy || !answered}>
            Continue
          </SunButton>
        </>
      }
    >
      <div className="flex w-full flex-1 flex-col justify-center gap-[calc(24_*_var(--ev-s))] py-[calc(8_*_var(--ev-s))] md:min-h-0 md:overflow-y-auto [@media(min-height:800px)]:gap-[calc(32_*_var(--ev-s))]">
        <p className="font-lexend text-[max(15px,calc(32_*_var(--ev-s)))] font-semibold leading-tight text-[#1E1B2E]">
          {why.childPrompt || (decision ? decision.prompt : why.text || 'Think about how you solved it. Why did it work?')}
        </p>
        {decision ? (
          <>
            <div className="grid gap-[calc(24_*_var(--ev-s))] [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]" data-why-placeholder-options={placeholderOptions ? 'true' : undefined}>
              {decision.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setPicked(o.id)}
                  aria-pressed={picked === o.id}
                  className={`flex min-h-[calc(180_*_var(--ev-s))] items-center justify-center rounded-[calc(28_*_var(--ev-s))] p-[calc(24_*_var(--ev-s))] text-center font-lexend text-[max(15px,calc(24_*_var(--ev-s)))] font-semibold text-[#1E1B2E] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5B3FA8]/40 ${
                    picked === o.id ? 'border-[3px] border-[#5B3FA8] bg-[#F7F5FB] shadow-[0_5px_0_#5B3FA8]' : 'border-2 border-[#DED9EE] bg-white shadow-[0_5px_0_#DED9EE]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {feedback ? <VibeBubble className="w-full" tone="soft" text={feedback} /> : null}
            {answered && !why.explanation ? <p className={`font-lexend font-semibold text-[#5B3FA8] ${text}`}>{decision.rule}</p> : null}
          </>
        ) : !thought ? (
          <div>
            <button
              type="button"
              onClick={() => setThought(true)}
              className="min-h-[calc(64_*_var(--ev-s))] w-full rounded-[calc(28_*_var(--ev-s))] border-2 border-[#DED9EE] bg-white px-[calc(24_*_var(--ev-s))] font-lexend text-[max(15px,calc(24_*_var(--ev-s)))] font-semibold text-[#1E1B2E] shadow-[0_5px_0_#DED9EE] sm:w-auto"
            >
              I thought about it
            </button>
          </div>
        ) : (
          <p className={`font-lexend font-semibold text-[#5B3FA8] ${text}`}>Great thinking!</p>
        )}
        {answered && why.explanation ? <p className={`font-lexend font-semibold text-[#5B3FA8] ${text}`}>{why.explanation}</p> : null}
      </div>
    </FocusShell>
  )
}

/** Small inline drawings for the picture "why" choices. */
const WhyArt = ({ kind }: { kind: string }) => (
  <svg viewBox="0 0 96 64" className="h-16 w-24" aria-hidden="true" focusable="false">
    {kind === 'colour' ? (
      <>
        <circle cx="26" cy="32" r="18" fill="#2F6FDB" />
        <circle cx="70" cy="32" r="18" fill="#2F6FDB" />
      </>
    ) : kind === 'size' ? (
      <>
        <circle cx="30" cy="34" r="26" fill="#5B3FA8" />
        <circle cx="76" cy="46" r="11" fill="#5B3FA8" />
      </>
    ) : (
      <>
        <circle cx="24" cy="32" r="18" fill="#3E8E5A" />
        <rect x="52" y="14" width="36" height="36" rx="4" fill="#3E8E5A" />
      </>
    )}
  </svg>
)

/**
 * The picture "why" card: 3 pictures with very short labels. Never a failure: a wrong pick is not marked, the right picture
 * glows softly (pale sun, no red) and play moves on. The answer is saved with the Continue tap.
 */
const PictureWhy = ({
  why,
  onDone,
  busy,
  young,
  header,
  total,
}: {
  why: Why
  onDone: (correct: boolean, ms: number) => void
  busy: boolean
  young: boolean
  header: string
  total: number
}) => {
  const [picked, setPicked] = useState<string | null>(null)
  const shown = useRef(Date.now())
  const ms = useRef(0)
  const pictures = why.pictures ?? []
  const right = picked !== null && picked === why.correct
  const pick = (id: string) => {
    if (picked !== null) return
    ms.current = Date.now() - shown.current
    setPicked(id)
  }
  return (
    <FocusShell
      title={header}
      center={<ProgressDots index={Math.max(1, total)} total={Math.max(1, total)} />}
      right={<ModePill label="Think why" tone="purple" />}
      footer={
        <>
          <span />
          <SunButton young={young} onClick={() => onDone(right, ms.current)} disabled={busy || picked === null}>
            Continue
          </SunButton>
        </>
      }
    >
      <div className="flex w-full flex-1 flex-col justify-center gap-[calc(24_*_var(--ev-s))] py-[calc(8_*_var(--ev-s))] md:min-h-0 md:overflow-y-auto">
        <p className="font-lexend text-[max(15px,calc(32_*_var(--ev-s)))] font-semibold leading-tight text-[#1E1B2E]">{why.childPrompt || 'Why did they go together?'}</p>
        <div className="grid grid-cols-3 gap-[calc(16_*_var(--ev-s))]" role="group" aria-label="Pick a picture">
          {pictures.map((o) => {
            const glow = picked !== null && o.id === why.correct
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => pick(o.id)}
                aria-pressed={picked === o.id}
                disabled={picked !== null && picked !== o.id && !glow}
                className={`flex min-h-[max(44px,calc(150_*_var(--ev-s)))] min-w-[44px] flex-col items-center justify-center gap-2 rounded-[calc(24_*_var(--ev-s))] p-2 text-center font-lexend text-[max(14px,calc(22_*_var(--ev-s)))] font-semibold text-[#1E1B2E] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5B3FA8]/40 ${
                  glow ? 'border-[3px] border-[#F5A524] bg-[#FFF4DC] shadow-[0_0_24px_6px_rgba(245,165,36,0.55)] motion-safe:animate-pulse' : picked === o.id ? 'border-[3px] border-[#5B3FA8] bg-[#F7F5FB]' : 'border-2 border-[#DED9EE] bg-white shadow-[0_5px_0_#DED9EE]'
                }`}
              >
                <WhyArt kind={o.picture} />
                {o.label}
              </button>
            )
          })}
        </div>
        {picked !== null ? <VibeBubble className="w-full" tone={right ? 'praise' : 'soft'} text={why.reasons?.[picked] || (right ? 'Yes!' : 'Look at the glowing picture.')} /> : null}
      </div>
    </FocusShell>
  )
}

export const LearnPath = () => {
  const userGrade = useAuthStore((s) => s.user?.grade)
  const gradeNum = parseGradeNumber(userGrade)
  const young = !(gradeNum >= 3)
  const [phase, setPhase] = useState<Phase>('loading')
  const [error, setError] = useState('')
  const [activity, setActivity] = useState<Activity | null>(null)
  const [round, setRound] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [retrying, setRetrying] = useState(false)
  const [teachingWay, setTeachingWay] = useState<TeachingWay | null>(null)
  const results = useRef<ItemResult[]>([])
  const itemMeta = useRef<{ mode?: string; way?: 'A' | 'B' | 'C'; tool?: string; probe?: boolean; fromStep?: string }[]>([])
  const lastMissed = useRef<string | null>(null)
  // B7: the questions missed in this round (full item payload, once each) and how the corrections went; sent with the round, never scored
  const wrongItems = useRef<EngineLessonItem[]>([])
  const corrections = useRef<CorrectionResult[]>([])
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
      itemMeta.current = []
      wrongItems.current = []
      corrections.current = []
      const saved = next.sitting?.count
      if (typeof saved === 'number' && Number.isInteger(saved) && saved >= 0) sitting.current = saved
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
    const all = results.current
    // Probes (questions from earlier steps) are saved for their own step and never count in this round's result.
    const rs = all.filter((_, i) => !itemMeta.current[i]?.probe)
    // Whether the step is finished is decided by the server (BKT state, res.finished). This only marks the round clean for stage
    // progress: a 10-question activity is clean with at most 1 miss and fewer than 3 hinted questions; a short activity (a review) needs every question right.
    const missed = rs.filter((r) => !r.correct).length
    const correct = rs.length > 0 && (all.length >= 8 && !activity.review ? missed <= 1 : missed === 0)
    // "Nice trying" only when most of the round was wrong; one slip in an otherwise good round is still "Well done"
    const mostlyRight = rs.length > 0 && rs.filter((r) => r.correct).length / rs.length >= 0.6
    const hinted = all.length >= 8 && !activity.review ? rs.filter((r) => r.hinted).length >= 3 : rs.some((r) => r.hinted)
    const ms = rs.reduce((n, r) => n + (r.ms || 0), 0)
    const mistakes = rs.flatMap((r) => r.mistakes || [])
    const way = activity.items.find((i) => i.way)?.way
    setSaveFailed(false)
    let served: unknown
    try {
      if (activity.review) {
        const reviewItems = rs.map((r, i) => {
          const it = itemMeta.current[i]
          return {
            mode: 'review' as const,
            correct: r.correct,
            hinted: r.hinted,
            ...(it?.tool ? { interactionType: it.tool } : {}),
            ...(r.ms !== undefined ? { ms: r.ms } : {}),
          }
        })
        const rev = await api.learner.postPathReview({ stepId: activity.stepId, correct, hinted, ms, mistakes, items: reviewItems })
        served = rev?.sitting?.count
        invalidateEngine()
        setResult(
          correct
            ? { tone: 'praise', headline: 'You remembered it!', detail: 'Well done.' }
            : mostlyRight
              ? { tone: 'praise', headline: 'Well done!', detail: "We'll practise the tricky part again soon." }
              : { tone: 'soft', headline: 'Good try!', detail: "We'll practise this again soon." }
        )
      } else {
        const roundItems = all.map((r, i) => {
          const it = itemMeta.current[i]
          if (it?.probe && it.fromStep) {
            return {
              mode: 'review' as const,
              probe: true,
              fromStep: it.fromStep,
              correct: r.correct,
              hinted: r.hinted,
              ...(it.tool ? { interactionType: it.tool } : {}),
              ...(r.ms !== undefined ? { ms: r.ms } : {}),
            }
          }
          return {
            mode: (it?.mode === 'alone' ? 'youDo' : 'weDo') as 'youDo' | 'weDo',
            ...(it?.way ? { way: it.way } : {}),
            correct: r.correct,
            hinted: r.hinted,
            ...(it?.tool ? { interactionType: it.tool } : {}),
            ...(r.ms !== undefined ? { ms: r.ms } : {}),
          }
        })
        const correctionItems = corrections.current.map(({ item, result: c }) => ({
          mode: 'correction' as const,
          ...(item.way ? { way: item.way } : {}),
          correct: c.correct,
          hinted: c.hinted,
          ...(item.tool ? { interactionType: item.tool } : {}),
          ...(c.ms !== undefined ? { ms: c.ms } : {}),
        }))
        const items = [...roundItems, ...correctionItems]
        const res = await api.learner.postPathRound({ stepId: activity.stepId, ...(way ? { way } : {}), correct, hinted, ms, mistakes, items })
        served = res?.sitting?.count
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
            detail: 'You have learned this one. Well done!',
            title: activity.childTitle || activity.title,
            nextUp: res?.next?.type && res.next.type !== 'none' ? res.next.childTitle || res.next.title : undefined,
            section,
          })
        } else if (correct && !hinted) {
          setResult({ tone: 'praise', headline: 'Great job!', detail: 'You got them all right.' })
        } else if (mostlyRight) {
          setResult({ tone: 'praise', headline: 'Well done!', detail: "Nearly all right. Let's keep going." })
        } else {
          setResult({ tone: 'soft', headline: 'Nice trying!', detail: "Let's keep going, you are getting there." })
        }
      }
      // the server keeps the count so a reload does not lose it; the old local counter is the fallback
      sitting.current = typeof served === 'number' && Number.isInteger(served) ? served : sitting.current + 1
      setPhase(activity.why && !activity.review ? 'why' : 'result')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your answers.')
      setSaveFailed(true)
      setPhase('error')
    }
  }

  const finishWhy = async (answer?: { correct: boolean; ms: number }) => {
    if (!activity) return
    setPhase('saving')
    try {
      await api.learner.postPathWhy(activity.stepId, answer)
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

  if (phase === 'playing' && activity && plan) {
    return (
      <EngineLessonBlock
        key={`${activity.stepId}-${round}`}
        plan={plan}
        systemDriven
        focus={{ title: header, young }}
        support={!!teachingWay?.support}
        breakAtEnd={false}
        onItemResult={(item, r) => {
          itemMeta.current.push({ mode: item.mode, way: item.way, tool: item.tool, probe: item.probe, fromStep: item.fromStep })
          results.current.push(r)
          // keep the missed question as it was asked (once, even when a game reports it more than once); the game wrapper is dropped
          if (!r.correct && !activity.review && !item.probe && item.mode !== 'show' && !wrongItems.current.some((w) => w.id === item.id)) {
            const { game: _game, ...asked } = item
            wrongItems.current.push(asked)
          }
        }}
        onDone={() => (wrongItems.current.length ? setPhase('corrections') : void finishItems())}
      />
    )
  }

  if (phase === 'corrections' && wrongItems.current.length) {
    return (
      <Corrections
        items={wrongItems.current}
        young={young}
        onDone={(done) => {
          corrections.current = done
          void finishItems()
        }}
      />
    )
  }

  if (phase === 'why' && activity?.why?.pictures?.length) {
    return <PictureWhy why={activity.why} onDone={(correct, ms) => void finishWhy({ correct, ms })} busy={false} young={young} header={header} total={activity.items.length} />
  }
  if (phase === 'why' && activity?.why) {
    return <WhyQuestion why={activity.why} onDone={() => void finishWhy()} busy={false} young={young} header={header} total={activity.items.length} />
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
            {phase === 'loading' ? 'Getting your next activity...' : 'Saving...'}
          </p>
        ) : null}

        {phase === 'error' ? (
          <div className="w-full space-y-[calc(20_*_var(--ev-s))] rounded-[calc(28_*_var(--ev-s))] border-[1.5px] border-[#EFECF6] bg-white p-[calc(32_*_var(--ev-s))] text-center" role="alert">
            <p className="font-brand text-[max(15px,calc(32_*_var(--ev-s)))] font-extrabold text-[#1E1B2E]">Oops, let's try that again.</p>
            <p className="font-lexend text-[max(15px,calc(20_*_var(--ev-s)))] text-[#5F5C6E]">{error}</p>
            <PurpleButton onClick={() => void (saveFailed ? finishItems() : load())}>Try again</PurpleButton>
          </div>
        ) : null}

        {phase === 'none' ? (
          <div className="w-full space-y-[calc(12_*_var(--ev-s))] rounded-[calc(28_*_var(--ev-s))] bg-[#F7F5FB] p-[calc(40_*_var(--ev-s))] text-center">
            <p className="font-brand text-[max(15px,calc(44_*_var(--ev-s)))] font-extrabold leading-tight text-[#1E1B2E]">You've finished everything for now</p>
            <p className="font-lexend text-[max(15px,calc(22_*_var(--ev-s)))] text-[#5F5C6E]">Great work! Come back soon for more.</p>
          </div>
        ) : null}

        {phase === 'result' && result?.done && result.section ? (
          <SectionCelebrationCard section={result.section} onNext={goNext} />
        ) : null}

        {phase === 'result' && result?.done && !result.section ? (
          <div className="relative flex w-full flex-col items-center space-y-[calc(16_*_var(--ev-s))] text-center" role="status">
            <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[calc(360_*_var(--ev-s))] w-[calc(360_*_var(--ev-s))] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F7F5FB]" />
            <div className="relative aspect-square" style={{ width: 'min(200px, 28vh)' }}>
              <VibeCelebration big />
            </div>
            <p className="sc-pop relative font-brand text-[max(15px,calc(40_*_var(--ev-s)))] font-extrabold leading-tight text-[#1E1B2E] sm:text-[max(15px,calc(56_*_var(--ev-s)))]">{result.headline}</p>
            <p className="relative font-lexend text-[max(15px,calc(22_*_var(--ev-s)))] text-[#5F5C6E]">{result.title || result.detail}</p>
            {result.nextUp ? <p className="relative font-lexend text-[max(15px,calc(16_*_var(--ev-s)))] text-[#5F5C6E]">Next up: {result.nextUp}</p> : null}
            <div className="relative pt-[calc(16_*_var(--ev-s))]">
              <SunButton young={false} onClick={goNext}>
                Next
              </SunButton>
            </div>
          </div>
        ) : null}

        {phase === 'result' && result && !result.done ? (
          <div className="flex w-full flex-col items-center gap-[calc(24_*_var(--ev-s))] text-center" role="status">
            <VibeBubble className="w-full" tone={result.tone ?? 'soft'} text={`${result.headline} ${result.detail}`} />
            <SunButton young={false} onClick={goNext}>
              Next
            </SunButton>
          </div>
        ) : null}
      </div>
    </FocusShell>
  )
}
