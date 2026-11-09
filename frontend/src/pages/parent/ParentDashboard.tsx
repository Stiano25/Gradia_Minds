import { useEffect, useState } from 'react'
import { BookOpen, CalendarDays, CheckCircle2, HeartHandshake, Sprout, Star } from 'lucide-react'
import { api, type ParentChildSummary, type ParentSkillLabel } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'

/**
 * Parent view: each linked child's progress in plain words.
 * Data comes from /api/parent/children; an admin links children with
 * backend/scripts/link-parent.js.
 */

const LABEL_STYLE: Record<ParentSkillLabel, { chip: string; icon: typeof Star; hint: string }> = {
  'Needs help': {
    chip: 'bg-brand-sun-soft text-brand-ink',
    icon: HeartHandshake,
    hint: 'A little practice together at home helps most here.',
  },
  'Getting there': {
    chip: 'bg-brand-purple-soft text-brand-purple',
    icon: Sprout,
    hint: 'Learning it now. Keep going.',
  },
  'Knows it': {
    chip: 'bg-brand-purple text-white',
    icon: Star,
    hint: 'Shown it again and again.',
  },
}

const LABELS: ParentSkillLabel[] = ['Needs help', 'Getting there', 'Knows it']

const formatDay = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

const ChildCard = ({ child }: { child: ParentChildSummary }) => (
  <section className="rounded-ev-lg bg-white p-5 sm:p-6 shadow-ev-card space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-brand text-2xl font-bold text-brand-ink">{child.name}</h2>
        {child.grade != null ? (
          <p className="text-sm text-brand-ink/60">Grade {child.grade}</p>
        ) : null}
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple-soft px-3 py-1 text-sm font-semibold text-brand-purple">
        <CalendarDays className="w-4 h-4" aria-hidden />
        {child.activeDaysThisWeek} of 7 days this week
      </span>
    </header>

    <p className="text-lg leading-relaxed text-brand-ink">{child.headline}</p>

    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {LABELS.map((label) => {
        const Icon = LABEL_STYLE[label].icon
        return (
          <div key={label} className={`rounded-ev-md p-3 sm:p-4 ${LABEL_STYLE[label].chip}`}>
            <Icon className="w-5 h-5" aria-hidden />
            <p className="mt-2 font-brand text-3xl font-bold">{child.counts[label]}</p>
            <p className="text-sm font-semibold">{label}</p>
          </div>
        )
      })}
    </div>

    {child.skills.length ? (
      <div className="space-y-4">
        {LABELS.map((label) => {
          const skills = child.skills.filter((s) => s.label === label)
          if (!skills.length) return null
          return (
            <div key={label}>
              <h3 className="font-brand text-lg font-bold text-brand-ink">{label}</h3>
              <p className="text-sm text-brand-ink/60">{LABEL_STYLE[label].hint}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {skills.map((s) => (
                  <li
                    key={`${label}-${s.skill}`}
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${LABEL_STYLE[label].chip}`}
                  >
                    {s.skill}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    ) : null}

    {child.recentLessons.length ? (
      <div>
        <h3 className="font-brand text-lg font-bold text-brand-ink">Recent lessons</h3>
        <ul className="mt-2 divide-y divide-brand-purple-soft">
          {child.recentLessons.map((l, i) => (
            <li key={`${l.title}-${i}`} className="flex items-center gap-3 py-2.5">
              {l.done ? (
                <CheckCircle2 className="w-5 h-5 text-brand-purple shrink-0" aria-label="Finished" />
              ) : (
                <BookOpen className="w-5 h-5 text-brand-ink/40 shrink-0" aria-label="Not finished yet" />
              )}
              <span className="flex-1 font-semibold text-brand-ink">{l.title}</span>
              <span className="text-sm text-brand-ink/60 text-right">
                {l.bestScore != null ? `Best ${l.bestScore}%` : ''}
                {l.lastPlayed ? <span className="block text-xs">{formatDay(l.lastPlayed)}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
    ) : null}
  </section>
)

export const ParentDashboard = () => {
  const { user } = useAuthStore()
  const [children, setChildren] = useState<ParentChildSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api.parent
      .getChildren()
      .then((res) => {
        if (!cancelled) setChildren(res.children || [])
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load progress')
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="bg-brand-purple-soft/60 font-brand-body text-brand-ink">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10 space-y-6">
        <div>
          <h1 className="font-brand text-3xl sm:text-4xl font-bold text-brand-purple">
            Hello{user?.name ? `, ${user.name.replace(/\s*\(parent\)\s*/i, '')}` : ''}
          </h1>
          <p className="mt-1 text-base text-brand-ink/70">
            How your child is doing, in plain words.
          </p>
        </div>

        {error ? (
          <p role="alert" className="rounded-ev-md bg-white p-5 shadow-ev-sm font-semibold">
            {error}
          </p>
        ) : children === null ? (
          <p className="rounded-ev-md bg-white p-5 shadow-ev-sm text-brand-ink/60">Loading…</p>
        ) : children.length === 0 ? (
          <div className="rounded-ev-lg bg-white p-6 shadow-ev-card">
            <h2 className="font-brand text-xl font-bold">No child linked yet</h2>
            <p className="mt-2 text-brand-ink/70">
              Ask your child&apos;s teacher or the EduVibe team to link your child&apos;s account to yours.
              Their progress will show here as soon as they do.
            </p>
          </div>
        ) : (
          children.map((child) => <ChildCard key={child.id} child={child} />)
        )}

        <p className="text-xs text-brand-ink/50">
          “Knows it” means your child has shown the skill several times in a row. “Needs help” means
          they found it hard recently, so EduVibe is giving easier practice first.
        </p>
      </div>
    </div>
  )
}

export default ParentDashboard
