import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { ChartLineUp } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import type { Lesson, Subject } from '@/types'
import { LinkButton, Notice, PageHeader, Panel, Skel, StatusPill } from '@/components/admin/ui'
import { gradeLabel, subjectTheme } from '@/config/subjectTheme'

type AnalyticsPayload = {
  users: { total: number; learners: number; admins: number }
  lessons: {
    total: number
    approved: number
    pending: number
    rejected: number
    aiGenerated: number
    manual: number
  }
  notes: { total: number }
  quizzes: { total: number }
}

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

type Sort = 'grade' | 'name' | 'lessons'
const sorts: { id: Sort; label: string }[] = [
  { id: 'grade', label: 'Grade' },
  { id: 'name', label: 'A to Z' },
  { id: 'lessons', label: 'Most lessons' },
]

export const AdminDashboard = () => {
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<AnalyticsPayload | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('grade')
  const [gradeFilter, setGradeFilter] = useState<string>('all')

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [a, s, l] = await Promise.all([
          api.admin.getAnalytics() as Promise<AnalyticsPayload>,
          api.admin.getSubjects(),
          api.admin.getLessons(),
        ])
        if (!alive) return
        setData(a)
        setSubjects(s ?? [])
        setLessons(l ?? [])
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

  const rows = useMemo(() => {
    const list = subjects.map((s, i) => {
      const mine = lessons.filter((l) => l.subjectId === s.id)
      return {
        subject: s,
        theme: subjectTheme(s.name, i),
        approved: mine.filter((l) => l.status === 'approved').length,
        pending: mine.filter((l) => l.status === 'pending').length,
      }
    })
    const by: Record<Sort, (a: (typeof list)[number], b: (typeof list)[number]) => number> = {
      grade: (a, b) =>
        String(a.subject.grade).localeCompare(String(b.subject.grade), undefined, { numeric: true }) ||
        a.subject.name.localeCompare(b.subject.name),
      name: (a, b) => a.subject.name.localeCompare(b.subject.name),
      lessons: (a, b) => b.approved - a.approved,
    }
    return [...list].sort(by[sort])
  }, [subjects, lessons, sort])

  const grades = useMemo(() => {
    const map = new Map<string, { subjects: typeof rows; approved: number }>()
    rows.forEach((r) => {
      const g = String(r.subject.grade)
      const cur = map.get(g) ?? { subjects: [], approved: 0 }
      cur.subjects.push(r)
      cur.approved += r.approved
      map.set(g, cur)
    })
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
  }, [rows])

  const visibleRows = useMemo(
    () => (gradeFilter === 'all' ? rows : rows.filter((r) => String(r.subject.grade) === gradeFilter)),
    [rows, gradeFilter],
  )

  const slices = rows.filter((r) => r.approved > 0).map((r) => ({
    name: `${r.subject.name} (${gradeLabel(String(r.subject.grade)).replace('Grade ', 'G')})`,
    value: r.approved,
    color: r.theme.solid,
  }))

  const approvalRate =
    data && data.lessons.total > 0 ? Math.round((data.lessons.approved / data.lessons.total) * 100) : 0
  const first = (user?.name || '').trim().split(/\s+/)[0]

  const pending = data?.lessons.pending ?? 0

  return (
    <div className="adm-rise">
      <PageHeader
        title={`${greeting()}${first ? `, ${first}` : ''}`}
        description="Here is where content and learners stand today."
        actions={
          <LinkButton to="/admin/analytics" variant="secondary" icon={ChartLineUp}>
            Full analytics
          </LinkButton>
        }
      />

      {error && !data && (
        <div className="mb-10">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}

      {/* 1. Hero: what needs the admin today (the only raised card) */}
      <section aria-label="Needs you today">
        {loading || !data ? (
          <Skel className="h-[148px] rounded-[18px]" />
        ) : (
          <Panel className="relative flex flex-col gap-6 overflow-hidden sm:flex-row sm:items-center sm:justify-between">
            {pending > 0 && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-brand-sun" />}
            {pending > 0 ? (
              <>
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[13px] text-adm-muted">
                    <span aria-hidden className="h-2 w-2 rounded-full bg-brand-sun" />
                    Needs you today
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="tnum font-display text-[48px] font-bold leading-none">{pending}</span>
                    <span className="text-[16px]">
                      {pending === 1 ? 'lesson' : 'lessons'} waiting for review
                    </span>
                  </div>
                  <p className="mt-2 text-[14px] text-adm-muted">
                    Approve before learners see them. {data.lessons.aiGenerated} made by AI.
                  </p>
                </div>
                <LinkButton to="/admin/lessons" variant="primary" className="self-start sm:self-center">
                  Start reviewing
                </LinkButton>
              </>
            ) : (
              <>
                <div className="flex min-w-0 items-center gap-4">
                  <img src="/illustrations/fluent/party-popper.png" alt="" className="h-12 w-12 shrink-0 object-contain" />
                  <div>
                    <p className="text-[13px] text-adm-muted">Needs you today</p>
                    <p className="mt-1 text-[20px] font-semibold">Nothing waiting for review</p>
                    <p className="mt-1 text-[14px] text-adm-muted">New lessons appear here when they are ready.</p>
                  </div>
                </div>
                <LinkButton to="/admin/lessons" variant="secondary" className="self-start sm:self-center">
                  View lessons
                </LinkButton>
              </>
            )}
          </Panel>
        )}
      </section>

      {/* 2. Key numbers: a quiet row */}
      <section aria-label="Key numbers" className="mt-10 border-t border-adm-line pt-6">
        {loading || !data ? (
          <div className="flex flex-wrap gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skel key={i} className="h-[52px] w-32" />
            ))}
          </div>
        ) : (
          <dl className="flex flex-wrap gap-x-8 gap-y-4">
            {[
              { label: 'Learners', value: data.users.learners, note: `${data.users.total} users in total` },
              { label: 'Approved lessons', value: data.lessons.approved, note: `of ${data.lessons.total} lessons` },
              {
                label: 'Approval rate',
                value: `${approvalRate}%`,
                note: `${data.quizzes.total} quizzes, ${data.notes.total} notes`,
              },
            ].map((k) => (
              <div key={k.label}>
                <dt className="text-[13px] text-adm-muted">{k.label}</dt>
                <dd className="tnum mt-1 font-display text-[20px] font-semibold leading-tight">{k.value}</dd>
                <dd className="text-[12px] text-adm-muted">{k.note}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* 3. Grades as tabs: filter the subjects list */}
      <section aria-label="Grades" className="mt-10">
        {loading ? (
          <Skel className="h-9 w-full max-w-md" />
        ) : (
          grades.length > 0 && (
            <div
              role="tablist"
              aria-label="Filter subjects by grade"
              className="-mx-1 flex gap-1 overflow-x-auto border-b border-adm-line px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {[
                { id: 'all', label: 'All grades', count: rows.length },
                ...grades.map(([g, v]) => ({ id: g, label: gradeLabel(g), count: v.subjects.length })),
              ].map((t) => {
                const active = gradeFilter === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setGradeFilter(t.id)}
                    className={`press -mb-px h-10 shrink-0 whitespace-nowrap border-b-2 px-3 text-[14px] ${
                      active
                        ? 'border-brand-purple font-medium text-brand-purple'
                        : 'border-transparent text-adm-muted hover:text-brand-ink'
                    }`}
                  >
                    {t.label} <span className={`tnum ml-1 text-[13px] ${active ? '' : 'text-adm-muted'}`}>{t.count}</span>
                  </button>
                )
              })}
            </div>
          )
        )}
      </section>

      {/* 4. Subjects and donut, straight on the page */}
      <div className="mt-10 grid gap-10 xl:grid-cols-3">
        <section aria-label="Subjects" className="xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-[18px] font-semibold">
              Subjects <span className="font-lexend text-[13px] font-normal text-adm-muted">{visibleRows.length}</span>
            </h2>
            <div role="group" aria-label="Sort subjects" className="flex gap-1 rounded-xl bg-white p-1 text-[12px]">
              {sorts.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={sort === s.id}
                  onClick={() => setSort(s.id)}
                  className={`press h-8 rounded-[9px] px-3 ${
                    sort === s.id ? 'bg-brand-purple-10 font-medium text-brand-purple' : 'text-adm-muted'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <div className="mt-3 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skel key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : visibleRows.length === 0 ? (
            <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center">
              <img src="/illustrations/fluent/books.png" alt="" className="h-20 w-20 object-contain" />
              <p className="mt-3 font-display text-[16px] font-semibold">No subjects yet</p>
              <p className="mt-1 max-w-[40ch] text-[13px] text-adm-muted">
                Add a subject and upload its curriculum PDF to start building lessons.
              </p>
              <LinkButton to="/admin/subjects" className="mt-4">
                Add a subject
              </LinkButton>
            </div>
          ) : (
            <ul className="mt-3">
              {visibleRows.slice(0, 8).map((r) => {
                const total = r.approved + r.pending
                const pct = total ? Math.round((r.approved / total) * 100) : 0
                return (
                  <li key={r.subject.id} className="border-t border-adm-line">
                    <Link
                      to="/admin/subjects"
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 hover:bg-white/60 sm:grid-cols-[minmax(0,1fr)_120px_104px] sm:gap-4"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ background: r.theme.solid }}
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-[14px] font-medium">{r.subject.name}</span>
                          <span className="tnum block text-[12px] text-adm-muted">
                            {gradeLabel(String(r.subject.grade))} · {r.approved} approved
                          </span>
                        </span>
                      </span>
                      <span
                        className="hidden h-1.5 rounded-full bg-adm-line sm:block"
                        role="img"
                        aria-label={`${pct}% of lessons approved`}
                      >
                        <span
                          className="block h-1.5 rounded-full"
                          style={{ width: `${pct}%`, background: r.theme.solid }}
                        />
                      </span>
                      <span className="justify-self-end">
                        {r.pending > 0 ? (
                          <StatusPill tone="warning">{r.pending} to review</StatusPill>
                        ) : (
                          <StatusPill tone="success">Live</StatusPill>
                        )}
                      </span>
                    </Link>
                  </li>
                )
              })}
              {visibleRows.length > 8 && (
                <li className="border-t border-adm-line py-3 text-[13px]">
                  <Link to="/admin/subjects" className="font-medium text-brand-purple">
                    View all {visibleRows.length} subjects
                  </Link>
                </li>
              )}
            </ul>
          )}
        </section>

        <section aria-label="Lessons by subject">
          <h2 className="font-display text-[18px] font-semibold">Lessons by subject</h2>
          {loading ? (
            <Skel className="mx-auto mt-3 h-40 w-40 rounded-full" />
          ) : slices.length === 0 ? (
            <p className="py-6 text-[13px] text-adm-muted">Approved lessons will show up here by subject.</p>
          ) : (
            <>
              <div className="relative mx-auto my-4 h-40 w-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slices}
                      dataKey="value"
                      innerRadius={52}
                      outerRadius={76}
                      paddingAngle={2}
                      cornerRadius={4}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {slices.map((s) => (
                        <Cell key={s.name} fill={s.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <span>
                    <span className="tnum block font-display text-[20px] font-semibold leading-none">
                      {data?.lessons.approved ?? 0}
                    </span>
                    <span className="block text-[12px] text-adm-muted">approved</span>
                  </span>
                </div>
              </div>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-[12px]">
                {slices.slice(0, 6).map((s) => (
                  <li key={s.name} className="flex items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: s.color }} />
                    <span className="truncate">{s.name}</span>
                    <span className="tnum ml-auto font-medium">{s.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
