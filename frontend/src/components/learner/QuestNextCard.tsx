import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { LazyLottie } from '@/components/ui/LazyLottie'
import { animationKeyForSubjectName } from '@/lib/lottieAnimations'
import { QUEST_COPY, isGrade1to3 } from '@/lib/complexityBands'
import { greetingForNow, givenName } from '@/components/learner/WelcomeHeader'
import { useAuthStore } from '@/store/useAuthStore'
import { getPathNextCached } from '@/lib/learnerEngineCache'

export type NextTaskPayload = {
  lessonId: string
  title: string
  progress: number
  reason: 'continue' | 'next'
  subjectId: string
  subjectName: string
  strandId: string
  strandName: string
  subStrandId: string
  subStrandName: string
  unitId: string | null
  retake?: boolean
}

export type NextTaskResponse = {
  navigationMode: 'quest' | 'browse'
  grade: string | null
  complexityBand: string
  catalog: {
    subjectCount: number
    subjectNames: string[]
    crossSubjectAvailable: boolean
    limitation: string | null
  }
  task: NextTaskPayload | null
}

type QuestNextCardProps = {
  data: NextTaskResponse | null
  loading?: boolean
  showPickerLink?: boolean
  hasOpenLessons?: boolean
  /** Dashboard only — greeting lives in this hero, not a second card. */
  showGreeting?: boolean
}

const BANNER_BG =
  'radial-gradient(circle at 80% 125%, rgba(245,165,36,.55) 0%, rgba(245,165,36,0) 45%), radial-gradient(circle at 10% -20%, #7C65B9 0%, rgba(124,101,185,0) 55%), linear-gradient(120deg, #46308A 0%, #5B3FA8 55%, #7C65B9 100%)'

const Sparkle = ({ className, size, delay }: { className: string; size: number; delay: string }) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={`ev-twinkle pointer-events-none absolute ${className}`}
    style={{ animationDelay: delay }}
  >
    <path d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z" fill="#F9C97C" />
  </svg>
)

const sunButtonClass =
  `inline-flex max-md:w-full max-md:justify-center h-14 md:h-[max(56px,calc(52_*_var(--ev-s)))] text-[max(15px,calc(17_*_var(--ev-s)))] items-center gap-[calc(12_*_var(--ev-s))] rounded-[calc(20_*_var(--ev-s))] bg-[#F5A524] px-[calc(28_*_var(--ev-s))] font-lexend font-semibold text-[#1E1B2E] shadow-[0_5px_0_#D98A0E] transition-transform hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[0_2px_0_#D98A0E]`

const HeroShell = ({
  state,
  children,
  animationKey,
}: {
  state: 'loading' | 'done' | 'task'
  children: ReactNode
  animationKey: 'happyBoy' | ReturnType<typeof animationKeyForSubjectName>
}) => {
  return (
  <div
    className="relative w-full overflow-hidden rounded-[calc(16_*_var(--ev-s))]"
    style={{
      minHeight: 'calc(168 * var(--ev-s))',
      background: BANNER_BG,
      boxShadow: '0 1px 2px rgba(0,0,0,.04)',
    }}
    data-quest-hero={state}
  >
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,.14) 1.6px, transparent 1.6px)',
        backgroundSize: '22px 22px',
      }}
    />
    <div className="relative z-10 flex flex-col gap-3 px-4 py-4 md:min-h-[calc(168_*_var(--ev-s))] md:flex-row md:flex-wrap md:items-center md:gap-x-[calc(24_*_var(--ev-s))] md:gap-y-[calc(12_*_var(--ev-s))] md:px-[calc(36_*_var(--ev-s))] md:py-[calc(24_*_var(--ev-s))] md:pr-[calc(200_*_var(--ev-s))]">
      {children}
    </div>
    <div className="pointer-events-none absolute right-2 top-2 h-[72px] w-[72px] md:bottom-[calc(14_*_var(--ev-s))] md:right-[calc(32_*_var(--ev-s))] md:top-auto md:h-[calc(140_*_var(--ev-s))] md:w-[calc(140_*_var(--ev-s))]">
      <div className="ev-bob relative h-full w-full">
        <div className="absolute inset-0 rounded-full" style={{ background: 'rgba(255,255,255,.28)' }} />
        <div className="absolute inset-0 md:inset-auto md:bottom-0 md:left-[-10%] md:h-[120%] md:w-[120%]">
          <LazyLottie animationKey={animationKey} style={{ width: '100%', height: '100%' }} />
        </div>
      </div>
    </div>
    <Sparkle className="right-2 top-6 sm:right-6" size={22} delay="0s" />
    <Sparkle className="bottom-8 right-52 hidden sm:block" size={16} delay="0.9s" />
    <Sparkle className="left-[46%] top-5 hidden sm:block" size={14} delay="1.6s" />
    <svg
      aria-hidden
      viewBox="0 0 40 60"
      width={34}
      height={51}
      className="ev-balloon pointer-events-none absolute bottom-3 right-[26rem] hidden lg:block"
    >
      <ellipse cx="20" cy="20" rx="16" ry="19" fill="#F5A524" />
      <ellipse cx="14" cy="13" rx="4" ry="6" fill="#F9C97C" opacity=".8" />
      <path d="M20 39 L16 44 H24 Z" fill="#D98A0E" />
      <path d="M20 44 C15 50 25 54 20 60" stroke="#F9C97C" strokeWidth="1.5" fill="none" />
    </svg>
  </div>
  )
}

const Eyebrow = ({ grade }: { grade?: string | null }) => {
  return (
  <p className={`text-[12px] font-semibold uppercase tracking-[0.06em] text-[#F9C97C] md:text-[13px]`}>
    {greetingForNow()}
    {grade ? ` · Grade ${grade}` : ''}
  </p>
  )
}

const Title = ({ name }: { name: string }) => {
  return (
  <p
    className="mt-[calc(4_*_var(--ev-s))] break-words font-brand text-[26px] leading-[1.1] text-white md:text-[max(15px,calc(34_*_var(--ev-s)))]"
    style={{ fontWeight: 800 }}
  >
    {name ? `Hi, ${name}!` : 'Hi!'}
  </p>
  )
}

/**
 * One hero: compact identity + next-task / all-caught-up. Copy left, character right.
 * Grades 1-3 take the next step title from the engine (GET /learner/path/next, read-only).
 */
export const QuestNextCard = ({
  data,
  loading,
  showPickerLink = true,
  hasOpenLessons = false,
  showGreeting = false,
}: QuestNextCardProps) => {
  const user = useAuthStore((s) => s.user)
  const nextCls = 'text-[14px] max-md:line-clamp-2 md:text-[max(15px,calc(16_*_var(--ev-s)))]'
  const engine = isGrade1to3(user?.grade)
  const [engineTitle, setEngineTitle] = useState<string | null>(null)

  const [engineLoading, setEngineLoading] = useState(engine)

  useEffect(() => {
    if (!engine) {
      setEngineTitle(null)
      setEngineLoading(false)
      return
    }
    let cancelled = false
    setEngineLoading(true)
    getPathNextCached()
      .then((next: { type?: string; childTitle?: string; title?: string }) => {
        if (cancelled) return
        setEngineTitle(next && next.type !== 'none' ? next.childTitle || next.title || null : null)
      })
      .catch(() => {
        if (!cancelled) setEngineTitle(null)
      })
      .finally(() => {
        if (!cancelled) setEngineLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [engine])

  const intro = showGreeting ? (
    <div className="mb-[calc(4_*_var(--ev-s))]">
      <Eyebrow grade={user?.grade} />
      <Title name={givenName(user?.name)} />
    </div>
  ) : null

  if (engine) {
    // Continue always goes to /learner/learn, so it shows at once; only the "Next up" line waits.
    return (
      <HeroShell state={engineLoading ? 'loading' : engineTitle ? 'task' : 'done'} animationKey="happyBoy">
        <div className="min-w-0 flex-1 pr-20 md:pr-0">
        {intro}
        {engineLoading ? (
          <div
            aria-busy="true"
            aria-label="Finding your next step"
            className="h-[calc(26_*_var(--ev-s))] w-[calc(256_*_var(--ev-s))] max-w-full animate-pulse rounded-full bg-white/30"
          />
        ) : engineTitle ? (
          <p className={`${nextCls} leading-snug text-white`}>
            Next up: <b>{engineTitle}</b>
          </p>
        ) : (
          <p className={`${nextCls} text-white`}>{hasOpenLessons ? QUEST_COPY.chooseAny : QUEST_COPY.done}</p>
        )}
        </div>
        <div className="flex flex-col gap-3 md:shrink-0 md:flex-row md:flex-wrap md:items-center md:gap-[calc(16_*_var(--ev-s))]">
          <Link to="/learner/learn" className={sunButtonClass}>
            Continue
            <ArrowRight className="h-[calc(24_*_var(--ev-s))] w-[calc(24_*_var(--ev-s))]" aria-hidden />
          </Link>
          {showPickerLink ? (
            <Link
              to="/learner/lessons"
              className="text-[max(15px,calc(15_*_var(--ev-s)))] font-semibold text-white underline underline-offset-4 hover:text-[#F9C97C]"
            >
              {QUEST_COPY.pick}
            </Link>
          ) : null}
        </div>
      </HeroShell>
    )
  }

  if (loading) {
    return (
      <HeroShell state="loading" animationKey="happyBoy">
        {intro}
        <p className={`${nextCls} text-white`}>Loading…</p>
      </HeroShell>
    )
  }

  const task = data?.task
  if (!task && !engineTitle) {
    return (
      <HeroShell state="done" animationKey="happyBoy">
        {intro}
        <p className={`${nextCls} text-white`}>{hasOpenLessons ? QUEST_COPY.chooseAny : QUEST_COPY.done}</p>
        {showPickerLink ? (
          <Link to="/learner/lessons" className={`${sunButtonClass} mt-[calc(16_*_var(--ev-s))]`}>
            {QUEST_COPY.pick}
            <ArrowRight className="h-[calc(24_*_var(--ev-s))] w-[calc(24_*_var(--ev-s))]" aria-hidden />
          </Link>
        ) : null}
      </HeroShell>
    )
  }

  const useEngine = engine && !!engineTitle
  const href = useEngine
    ? '/learner/learn'
    : `/learner/lessons/${task!.lessonId}${task!.retake ? '?retake=1' : ''}`
  const nextTitle = useEngine ? engineTitle : task!.title
  const unit = !useEngine && task ? task.subStrandName : ''
  const label = useEngine || (task && task.progress > 0) ? 'Continue' : QUEST_COPY.start
  const animationKey = task ? animationKeyForSubjectName(task.subjectName) : 'happyBoy'
  const progress = useEngine || !task ? 0 : Math.max(0, Math.min(100, task.progress || 0))

  return (
    <HeroShell state="task" animationKey={animationKey}>
      <div className="min-w-0 flex-1 pr-24 md:pr-0">
      {intro}
      <p className={`${nextCls} leading-snug text-white`}>
        Next up: <b>{nextTitle}</b>
        {unit ? ` · ${unit}` : ''}
      </p>
      {progress > 0 ? (
        <div className="mt-[calc(12_*_var(--ev-s))] h-[calc(10_*_var(--ev-s))] w-[calc(144_*_var(--ev-s))] overflow-hidden rounded-full bg-white/30">
          <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
      </div>
      <div className="flex flex-col gap-3 md:shrink-0 md:flex-row md:flex-wrap md:items-center md:gap-[calc(16_*_var(--ev-s))]">
        <Link to={href} className={sunButtonClass}>
          {label}
          <ArrowRight className="h-[calc(24_*_var(--ev-s))] w-[calc(24_*_var(--ev-s))]" aria-hidden />
        </Link>
        {showPickerLink ? (
          <Link
            to="/learner/lessons"
            className="text-[max(15px,calc(15_*_var(--ev-s)))] font-semibold text-white underline underline-offset-4 hover:text-[#F9C97C]"
          >
            {QUEST_COPY.pick}
          </Link>
        ) : null}
      </div>
    </HeroShell>
  )
}
