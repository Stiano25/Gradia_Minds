import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { BookOpenText, CheckCircle, UsersThree, Warning } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { LinkButton, Notice, RollingNumber, Skel, StatTile, StatusPill, motionTokens } from '@/components/admin/ui'
import { gradeLabel } from '@/config/subjectTheme'

type AnalyticsPayload = {
  users?: { total?: number; learners?: number; admins?: number }
  steps?: {
    total?: number
    withApprovedContent?: number
    byGrade?: Record<string, { steps?: number; approved?: number }>
  }
  content?: { approved?: number; draft?: number; rejected?: number }
  learning?: {
    learnersWithEvidence?: number
    stepsTracked?: number
    independentAnswers?: number
    averagePKnow?: number | null
    stepsStarted?: number
    stepsFinished?: number
    stepsParked?: number
    needsHelp?: number
  }
}

/** Kindergarten first, then numeric. */
const gradeCompare = (a: string, b: string) =>
  (a === 'K' ? -1 : b === 'K' ? 1 : 0) || a.localeCompare(b, undefined, { numeric: true })

/** Sections arrive once per session, 40ms apart (rise 8px, spring settle). */
const SEEN_KEY = 'adm-overview-seen'
const wasSeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

export const AdminDashboard = () => {
  const [data, setData] = useState<AnalyticsPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const reduce = useReducedMotion()
  const [arrive] = useState(() => !wasSeen() && !reduce)
  /** Progress bars fill from 0 on first view only. Turned off shortly after the data has rendered once. */
  const [fillIn, setFillIn] = useState(arrive)
  const section = (i: number) =>
    arrive
      ? {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { ...motionTokens.spring, delay: i * 0.04 },
        }
      : {}

  useEffect(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* ignore */
    }
  }, [])
  useEffect(() => {
    if (loading) return
    const t = window.setTimeout(() => setFillIn(false), 1500)
    return () => window.clearTimeout(t)
  }, [loading])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const a = (await api.admin.getAnalytics()) as AnalyticsPayload
        if (!alive) return
        setData(a)
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : 'Could not load the overview.')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const gradeRows = useMemo(
    () =>
      Object.entries(data?.steps?.byGrade ?? {})
        .map(([grade, v]) => ({ grade, steps: v?.steps ?? 0, approved: v?.approved ?? 0 }))
        .sort((x, y) => gradeCompare(x.grade, y.grade)),
    [data],
  )

  const pending = data?.content?.draft ?? 0
  const stepsTotal = data?.steps?.total ?? 0
  const stepsWithContent = data?.steps?.withApprovedContent ?? 0
  const stepsWithout = Math.max(0, stepsTotal - stepsWithContent)
  const learning = data?.learning
  const progressItems = [
    { label: 'Learners with answers', value: learning?.learnersWithEvidence ?? 0 },
    { label: 'Steps finished', value: learning?.stepsFinished ?? 0 },
    { label: 'Steps needing help', value: learning?.needsHelp ?? 0 },
    { label: 'Independent answers', value: learning?.independentAnswers ?? 0 },
  ]

  return (
    <div>
      {error && !data && (
        <div className="mb-10">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}

      {/* 1. Hero: the brand moment. Purple when something needs review, calm mint when nothing does. */}
      <motion.section aria-label="Needs you today" {...section(0)}>
        {loading || !data ? (
          <Skel className="h-[148px] rounded-[22px]" />
        ) : pending > 0 ? (
          <div
            className="relative flex flex-col gap-6 overflow-hidden rounded-[22px] p-6 text-white shadow-[0_18px_36px_-18px_rgba(62,42,128,.75),inset_0_1px_0_rgba(255,255,255,.2)] sm:flex-row sm:items-center sm:justify-between sm:p-7"
            style={{ background: 'linear-gradient(135deg, #5B3FA8 0%, #3E2A80 100%)' }}
          >
            <span aria-hidden className="adm-orb-a pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-white/10" />
            <span aria-hidden className="adm-orb-b pointer-events-none absolute -bottom-32 right-52 h-64 w-64 rounded-full bg-brand-sun/20" />
            <div className="relative min-w-0">
              <p className="flex items-center gap-2 text-[13px] text-white/80">
                <span aria-hidden className="h-2 w-2 rounded-full bg-brand-sun" />
                Needs you today
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <RollingNumber value={pending} className="tnum font-display text-[56px] font-bold leading-none text-white" />
                <span className="text-[16px]">{pending === 1 ? 'step text' : 'step texts'} waiting for review</span>
              </div>
              <p className="mt-2 text-[14px] text-white/80">Approve before learners see them.</p>
            </div>
            <LinkButton to="/admin/step-content" variant="sun" className="relative self-start !h-12 !px-6 !text-[15px] sm:self-center">
              Start reviewing
            </LinkButton>
          </div>
        ) : (
          <div
            className="relative flex flex-col gap-6 overflow-hidden rounded-[22px] p-6 shadow-adm-card sm:flex-row sm:items-center sm:justify-between sm:p-7"
            style={{ background: 'linear-gradient(135deg, #DDF3F0 0%, #ECF9F6 100%)' }}
          >
            <span aria-hidden className="adm-orb-a pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/60" />
            <div className="relative flex min-w-0 items-center gap-4">
              <img src="/illustrations/fluent/party-popper.png" alt="" className="h-12 w-12 shrink-0 object-contain" />
              <div>
                <p className="text-[13px] text-brand-ink/70">Needs you today</p>
                <p className="mt-1 text-[20px] font-semibold text-brand-ink">Nothing waiting for review</p>
                <p className="mt-1 text-[14px] text-brand-ink/70">New step texts appear here when they are ready.</p>
              </div>
            </div>
            <LinkButton to="/admin/step-content" variant="secondary" className="relative self-start sm:self-center">
              View step content
            </LinkButton>
          </div>
        )}
      </motion.section>

      {/* 2. Key numbers: three linked tiles, each with its own tint */}
      <motion.section aria-label="Key numbers" className="mt-6" {...section(1)}>
        {loading || !data ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skel key={i} className="h-[124px] rounded-[16px]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <StatTile to="/admin/users" label="Learners" value={data.users?.learners ?? 0} icon={UsersThree} tone="sky" />
            <StatTile
              to="/admin/step-content"
              label="Steps with approved content"
              value={stepsWithContent}
              note={`of ${stepsTotal} steps`}
              icon={CheckCircle}
              tone="mint"
            />
            <StatTile
              to="/admin/step-content"
              label="Steps with no approved content"
              value={stepsWithout}
              icon={Warning}
              tone={stepsWithout > 0 ? 'sun' : 'neutral'}
            />
          </div>
        )}
      </motion.section>

      {/* 3. Content by grade and learner progress, from steps */}
      <div className="mt-10 grid gap-10 xl:grid-cols-3">
        <motion.section aria-label="Step content by grade" className="xl:col-span-2" {...section(2)}>
          <h2 className="font-display text-[18px] font-semibold">Step content by grade</h2>
          <p className="mt-0.5 text-[13px] text-adm-muted">Steps that have approved wording</p>
          {loading ? (
            <div className="mt-3 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skel key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : gradeRows.length === 0 ? (
            <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-purple-10 text-brand-purple">
                <BookOpenText size={28} weight="fill" aria-hidden />
              </span>
              <p className="mt-3 font-display text-[16px] font-semibold">No steps yet</p>
              <p className="mt-1 max-w-[40ch] text-[13px] text-adm-muted">Steps from the skill map will show here.</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {gradeRows.map((r) => {
                const pct = r.steps ? Math.round((r.approved / r.steps) * 100) : 0
                return (
                  <li key={r.grade} className="adm-lift rounded-[14px] bg-white px-4 py-3 shadow-adm-card">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium">{gradeLabel(r.grade)}</p>
                        <p className="tnum text-[12px] text-adm-muted">
                          {r.approved} of {r.steps} steps approved
                        </p>
                      </div>
                      {r.approved >= r.steps && r.steps > 0 ? (
                        <StatusPill tone="success">Complete</StatusPill>
                      ) : r.approved > 0 ? (
                        <StatusPill tone="info">{r.steps - r.approved} to go</StatusPill>
                      ) : (
                        <StatusPill tone="muted">No content yet</StatusPill>
                      )}
                    </div>
                    <span
                      className="mt-2 block h-1.5 overflow-hidden rounded-full bg-adm-line"
                      role="img"
                      aria-label={`${r.approved} of ${r.steps} steps approved`}
                    >
                      <motion.span
                        className="block h-1.5 w-full rounded-full bg-brand-purple"
                        style={{ originX: 0 }}
                        initial={fillIn ? { scaleX: 0 } : false}
                        animate={{ scaleX: pct / 100 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: motionTokens.ease.enter, delay: 0.15 }}
                      />
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </motion.section>

        <motion.section aria-label="Learner progress" className="min-w-0" {...section(3)}>
          <h2 className="font-display text-[18px] font-semibold">Learner progress</h2>
          <p className="mt-0.5 text-[13px] text-adm-muted">Across all learners</p>
          {loading ? (
            <Skel className="mt-3 h-48 w-full rounded-[14px]" />
          ) : (
            <dl className="mt-3 grid grid-cols-2 gap-3">
              {progressItems.map((k) => (
                <div key={k.label} className="rounded-[14px] bg-white p-4 shadow-adm-card">
                  <dt className="text-[13px] text-adm-muted">{k.label}</dt>
                  <dd className="tnum mt-1 font-display text-[24px] font-semibold leading-tight">
                    <RollingNumber value={k.value} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </motion.section>
      </div>
    </div>
  )
}
