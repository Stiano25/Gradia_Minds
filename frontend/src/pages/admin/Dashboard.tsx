import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import {
  ArrowRight,
  ArrowUpRight,
  ChartLineUp,
  CheckCircle,
  FileText,
  Percent,
  UsersThree,
} from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import type { Lesson, Subject } from '@/types'
import { LinkButton, Notice, PageHeader, Panel, Skel, StatusPill } from '@/components/admin/ui'
import { gradeHeroes, gradeLabel, subjectTheme } from '@/config/subjectTheme'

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

const StatCard = ({
  label,
  value,
  note,
  icon: I,
  tint,
  deep,
}: {
  label: string
  value: string | number
  note: string
  icon: typeof UsersThree
  tint: string
  deep: string
}) => (
  <Panel className="flex items-center gap-4">
    <span
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
      style={{ background: tint, color: deep }}
    >
      <I size={22} weight="fill" aria-hidden />
    </span>
    <div className="min-w-0">
      <p className="text-[13px] text-adm-muted">{label}</p>
      <p className="tnum font-display text-[28px] font-bold leading-[1.1]">{value}</p>
      <p className="tnum truncate text-[12px] text-adm-muted">{note}</p>
    </div>
  </Panel>
)

export const AdminDashboard = () => {
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<AnalyticsPayload | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('grade')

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
      .slice(0, 3)
  }, [rows])

  const slices = rows.filter((r) => r.approved > 0).map((r) => ({
    name: `${r.subject.name} (${gradeLabel(String(r.subject.grade)).replace('Grade ', 'G')})`,
    value: r.approved,
    color: r.theme.solid,
  }))

  const approvalRate =
    data && data.lessons.total > 0 ? Math.round((data.lessons.approved / data.lessons.total) * 100) : 0
  const first = (user?.name || '').trim().split(/\s+/)[0]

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
        <div className="mb-5">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}

      {/* 1. Grade hero cards */}
      <section aria-label="Grades" className="mb-5 grid gap-[18px] sm:grid-cols-2 xl:grid-cols-3">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <Skel key={i} className="h-[188px] rounded-[20px]" />)
          : grades.map(([grade, g], i) => {
              const hero = gradeHeroes[i % gradeHeroes.length]
              return (
                <Link
                  key={grade}
                  to="/admin/subjects"
                  className="press group relative flex min-h-[200px] flex-col justify-between gap-3 overflow-hidden rounded-[20px] p-5 shadow-adm-hero"
                  style={{ background: hero.bg, color: hero.ink }}
                >
                  <img
                    src={hero.image}
                    alt=""
                    className="pointer-events-none absolute -bottom-3 -right-2 h-28 w-28 object-contain transition-transform duration-200 ease-[var(--ease-out-strong)] group-hover:-translate-y-1"
                  />
                  <div className="relative">
                    <p className="font-display text-[22px] font-bold leading-tight">{gradeLabel(grade)}</p>
                    <p className="text-[12px] opacity-90">
                      {g.subjects.length} {g.subjects.length === 1 ? 'subject' : 'subjects'}
                    </p>
                  </div>
                  <div className="relative flex flex-wrap gap-1.5 pr-24">
                    {g.subjects.slice(0, 3).map((s) => (
                      <span
                        key={s.subject.id}
                        className="rounded-full bg-white/25 px-2.5 py-1 text-[12px]"
                      >
                        {s.subject.name}
                      </span>
                    ))}
                    {g.subjects.length > 3 && (
                      <span className="rounded-full bg-white/25 px-2.5 py-1 text-[12px]">
                        +{g.subjects.length - 3}
                      </span>
                    )}
                  </div>
                  <div className="relative flex items-end justify-between">
                    <div>
                      <p className="text-[12px] opacity-90">Approved lessons</p>
                      <p className="tnum font-display text-[30px] font-bold leading-[1.1]">{g.approved}</p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/25">
                      <ArrowUpRight size={18} aria-hidden />
                    </span>
                  </div>
                </Link>
              )
            })}
      </section>

      {/* 2. Key numbers */}
      <section aria-label="Key numbers" className="mb-5 grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        {loading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <Skel key={i} className="h-[94px] rounded-[18px]" />)
        ) : (
          <>
            <StatCard
              label="Learners"
              value={data.users.learners}
              note={`${data.users.total} users in total`}
              icon={UsersThree}
              tint="#E3EFFB"
              deep="#2B6CB0"
            />
            <StatCard
              label="Approved lessons"
              value={data.lessons.approved}
              note={`of ${data.lessons.total} lessons`}
              icon={CheckCircle}
              tint="#DDF3F0"
              deep="#0F6B5E"
            />
            <StatCard
              label="Waiting for review"
              value={data.lessons.pending}
              note={`${data.lessons.aiGenerated} made by AI`}
              icon={FileText}
              tint="#FEF1D9"
              deep="#8A5208"
            />
            <StatCard
              label="Approval rate"
              value={`${approvalRate}%`}
              note={`${data.quizzes.total} quizzes, ${data.notes.total} notes`}
              icon={Percent}
              tint="#F7E1EC"
              deep="#A52C66"
            />
          </>
        )}
      </section>

      {/* 3. Subjects and attention */}
      <div className="grid gap-[18px] xl:grid-cols-3">
        <Panel padded={false} className="overflow-hidden xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-[18px] sm:px-[22px]">
            <h2 className="font-display text-[18px] font-semibold">
              Subjects <span className="font-lexend text-[13px] font-normal text-adm-muted">{rows.length}</span>
            </h2>
            <div role="group" aria-label="Sort subjects" className="flex gap-1 rounded-xl bg-adm-surface p-1 text-[12px]">
              {sorts.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={sort === s.id}
                  onClick={() => setSort(s.id)}
                  className={`press h-8 rounded-[9px] px-3 ${
                    sort === s.id ? 'bg-white font-medium text-brand-purple shadow-sm' : 'text-[#5E5A70]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <div className="space-y-3 px-5 pb-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skel key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center px-6 pb-10 pt-4 text-center">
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
            <ul>
              {rows.slice(0, 8).map((r) => {
                const T = r.theme.icon
                const total = r.approved + r.pending
                const pct = total ? Math.round((r.approved / total) * 100) : 0
                return (
                  <li key={r.subject.id} className="border-t border-[#F0EEF5]">
                    <Link
                      to="/admin/subjects"
                      className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 px-5 py-2.5 hover:bg-[#FAF9FC] sm:grid-cols-[40px_minmax(0,1fr)_120px_104px] sm:gap-3.5 sm:px-[22px]"
                    >
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl"
                        style={{ background: r.theme.tint, color: r.theme.deep }}
                      >
                        <T size={20} weight="fill" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium">{r.subject.name}</span>
                        <span className="tnum block text-[12px] text-adm-muted">
                          {gradeLabel(String(r.subject.grade))} · {r.approved} approved
                        </span>
                      </span>
                      <span
                        className="hidden h-1.5 rounded-full bg-[#F0EEF5] sm:block"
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
              {rows.length > 8 && (
                <li className="border-t border-[#F0EEF5] px-5 py-3 text-[13px] sm:px-[22px]">
                  <Link to="/admin/subjects" className="font-medium text-brand-purple">
                    View all {rows.length} subjects
                  </Link>
                </li>
              )}
            </ul>
          )}
        </Panel>

        <div className="flex flex-col gap-[18px]">
          {/* Needs attention: first item is the one dark card */}
          {loading || !data ? (
            <Skel className="h-[84px] rounded-[18px]" />
          ) : data.lessons.pending > 0 ? (
            <Link
              to="/admin/lessons"
              className="press flex items-center gap-3 rounded-[18px] bg-brand-ink p-4 text-white shadow-adm-hero"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-sun text-brand-ink">
                <FileText size={20} weight="fill" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium">
                  {data.lessons.pending} {data.lessons.pending === 1 ? 'lesson' : 'lessons'} to review
                </span>
                <span className="block text-[12px] text-brand-purple-40">Approve before learners see them</span>
              </span>
              <ArrowRight size={18} aria-hidden />
            </Link>
          ) : (
            <Panel className="flex items-center gap-3">
              <img src="/illustrations/fluent/party-popper.png" alt="" className="h-12 w-12 object-contain" />
              <div>
                <p className="text-[14px] font-medium">Nothing waiting for review</p>
                <p className="text-[12px] text-adm-muted">New lessons appear here when they are ready.</p>
              </div>
            </Panel>
          )}

          <Panel>
            <h2 className="mb-1 font-display text-[18px] font-semibold">Lessons by subject</h2>
            {loading ? (
              <Skel className="mx-auto mt-3 h-40 w-40 rounded-full" />
            ) : slices.length === 0 ? (
              <p className="py-6 text-[13px] text-adm-muted">Approved lessons will show up here by subject.</p>
            ) : (
              <>
                <div className="relative mx-auto my-2 h-40 w-40">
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
                      <span className="tnum block font-display text-[24px] font-bold leading-none">
                        {data?.lessons.approved ?? 0}
                      </span>
                      <span className="block text-[11px] text-adm-muted">approved</span>
                    </span>
                  </div>
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[12px]">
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
          </Panel>
        </div>
      </div>
    </div>
  )
}
