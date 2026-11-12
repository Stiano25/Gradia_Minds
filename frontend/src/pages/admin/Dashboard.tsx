import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { api } from '@/lib/api'
import type { Lesson, Subject } from '@/types'
import { LinkButton, Notice, Panel, Skel, StatTile, StatusPill } from '@/components/admin/ui'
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

type Sort = 'grade' | 'name' | 'lessons'
const sorts: { id: Sort; label: string }[] = [
  { id: 'grade', label: 'Grade' },
  { id: 'name', label: 'A to Z' },
  { id: 'lessons', label: 'Most lessons' },
]

/** Kindergarten first, then numeric. */
const gradeCompare = (a: string, b: string) =>
  (a === 'K' ? -1 : b === 'K' ? 1 : 0) || a.localeCompare(b, undefined, { numeric: true })

const shortGrade = (g: string) => (g === 'K' ? 'K' : `G${g}`)

const bandClass = (n: number) =>
  n >= 6 ? 'bg-brand-purple-40' : n >= 3 ? 'bg-brand-purple-20' : 'bg-brand-purple-10'

const glide = { duration: 0.2, ease: 'easeOut' } as const

export const AdminDashboard = () => {
  const [data, setData] = useState<AnalyticsPayload | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [designGrades, setDesignGrades] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('grade')
  const [gradeFilter, setGradeFilter] = useState<string>('all')
  const reduce = useReducedMotion()

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [a, s, l, d] = await Promise.all([
          api.admin.getAnalytics() as Promise<AnalyticsPayload>,
          api.admin.getSubjects(),
          api.admin.getLessons(),
          // Curriculum designs carry a grade each; used only to list extra grades. Optional.
          api.admin.getCurriculumDesigns().catch(() => []),
        ])
        if (!alive) return
        setData(a)
        setSubjects(s ?? [])
        setLessons(l ?? [])
        setDesignGrades((d ?? []).map((x) => String(x.grade)))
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
        gradeCompare(String(a.subject.grade), String(b.subject.grade)) ||
        a.subject.name.localeCompare(b.subject.name),
      name: (a, b) => a.subject.name.localeCompare(b.subject.name),
      lessons: (a, b) => b.approved - a.approved,
    }
    return [...list].sort(by[sort])
  }, [subjects, lessons, sort])

  /** Every grade seen in subjects or curriculum designs. The API has no separate grade list. */
  const gradeIds = useMemo(() => {
    const set = new Set<string>(designGrades)
    subjects.forEach((s) => set.add(String(s.grade)))
    return [...set].sort(gradeCompare)
  }, [subjects, designGrades])

  const subjectCountByGrade = useMemo(() => {
    const m = new Map<string, number>()
    subjects.forEach((s) => m.set(String(s.grade), (m.get(String(s.grade)) ?? 0) + 1))
    return m
  }, [subjects])

  const visibleRows = useMemo(
    () => (gradeFilter === 'all' ? rows : rows.filter((r) => String(r.subject.grade) === gradeFilter)),
    [rows, gradeFilter],
  )

  /** Coverage grid: subject name x grade -> approved lessons (null = not offered). */
  const coverage = useMemo(() => {
    const names = [...new Set(subjects.map((s) => s.name))].sort((a, b) => a.localeCompare(b))
    const cell = new Map<string, number>()
    rows.forEach((r) => {
      const k = `${r.subject.name}|${r.subject.grade}`
      cell.set(k, (cell.get(k) ?? 0) + r.approved)
    })
    return { names, cell }
  }, [subjects, rows])

  const noLessonSubjects = rows.filter((r) => r.approved === 0).length
  const pending = data?.lessons.pending ?? 0

  const tabs = [{ id: 'all', label: 'All grades', dim: false }].concat(
    gradeIds.map((g) => ({ id: g, label: gradeLabel(g), dim: !subjectCountByGrade.get(g) })),
  )

  return (
    <div className="adm-rise">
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

      {/* 2. Key numbers: three linked tiles */}
      <section aria-label="Key numbers" className="mt-6">
        {loading || !data ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skel key={i} className="h-[104px] rounded-[14px]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <StatTile to="/admin/users" label="Learners" value={data.users.learners} />
            <StatTile
              to="/admin/lessons"
              label="Approved lessons"
              value={data.lessons.approved}
              note={`of ${data.lessons.total} lessons`}
            />
            <StatTile
              to="/admin/subjects"
              label="Subjects with no approved lessons"
              value={noLessonSubjects}
              warn={noLessonSubjects > 0}
            />
          </div>
        )}
      </section>

      {/* 3. Grades as tabs: filter the subjects list */}
      <section aria-label="Grades" className="mt-10">
        {loading ? (
          <Skel className="h-9 w-full max-w-md" />
        ) : (
          gradeIds.length > 0 && (
            <div
              role="tablist"
              aria-label="Filter subjects by grade"
              className="-mx-1 flex gap-1 overflow-x-auto border-b border-adm-line px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {tabs.map((t) => {
                const active = gradeFilter === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setGradeFilter(t.id)}
                    className={`press relative -mb-px h-10 shrink-0 whitespace-nowrap px-3 text-[14px] ${
                      active
                        ? 'font-medium text-brand-purple'
                        : t.dim
                          ? 'text-adm-muted/60 hover:text-adm-muted'
                          : 'text-adm-muted hover:text-brand-ink'
                    }`}
                  >
                    {t.label}
                    {active && (
                      <motion.span
                        layoutId="adm-grade-underline"
                        aria-hidden
                        transition={reduce ? { duration: 0 } : glide}
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-purple"
                      />
                    )}
                  </button>
                )
              })}
            </div>
          )
        )}
      </section>

      {/* 4. Subjects list and coverage grid */}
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
                  <motion.li
                    key={r.subject.id}
                    layout={reduce ? false : 'position'}
                    transition={glide}
                    className="border-t border-adm-line"
                  >
                    <Link
                      to="/admin/subjects"
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 hover:bg-white/60 sm:grid-cols-[minmax(0,1fr)_150px_104px] sm:gap-4"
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
                      <span className="hidden items-center gap-2 sm:flex">
                        {total > 0 && (
                          <>
                            <span
                              className="h-1.5 flex-1 rounded-full bg-adm-line"
                              role="img"
                              aria-label={`${r.approved} of ${total} lessons approved`}
                            >
                              <span
                                className="block h-1.5 rounded-full"
                                style={{ width: `${pct}%`, background: r.theme.solid }}
                              />
                            </span>
                            <span aria-hidden className="tnum w-9 text-right text-[12px] text-adm-muted">
                              {r.approved}/{total}
                            </span>
                          </>
                        )}
                      </span>
                      <span className="justify-self-end">
                        {r.pending > 0 ? (
                          <StatusPill tone="warning">{r.pending} to review</StatusPill>
                        ) : r.approved > 0 ? (
                          <StatusPill tone="success">Live</StatusPill>
                        ) : (
                          <StatusPill tone="muted">No lessons</StatusPill>
                        )}
                      </span>
                    </Link>
                  </motion.li>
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

        <section aria-label="Coverage" className="min-w-0">
          <h2 className="font-display text-[18px] font-semibold">Coverage</h2>
          <p className="mt-0.5 text-[13px] text-adm-muted">Where lessons are missing</p>
          {loading ? (
            <Skel className="mt-3 h-48 w-full rounded-[14px]" />
          ) : coverage.names.length === 0 ? (
            <p className="py-6 text-[13px] text-adm-muted">Subjects and their lessons will show up here.</p>
          ) : (
            <div className="mt-3 rounded-[14px] border border-[#ECEAF2] bg-white p-4">
              <div className="overflow-x-auto">
                <div
                  role="table"
                  aria-label="Approved lessons by subject and grade"
                  className="grid w-max items-center gap-1"
                  style={{ gridTemplateColumns: `100px repeat(${gradeIds.length}, 32px)` }}
                >
                  <span role="columnheader" className="sticky left-0 bg-white text-[12px] text-adm-muted">
                    <span className="sr-only">Subject</span>
                  </span>
                  {gradeIds.map((g) => (
                    <span
                      key={g}
                      role="columnheader"
                      aria-label={gradeLabel(g)}
                      className="text-center text-[12px] text-adm-muted"
                    >
                      {shortGrade(g)}
                    </span>
                  ))}
                  {coverage.names.map((name) => (
                    <div key={name} role="row" className="contents">
                      <span
                        role="rowheader"
                        title={name}
                        className="sticky left-0 truncate bg-white pr-1 text-[13px]"
                      >
                        {name}
                      </span>
                      {gradeIds.map((g) => {
                        const n = coverage.cell.get(`${name}|${g}`)
                        if (n === undefined) {
                          return (
                            <span
                              key={g}
                              role="cell"
                              aria-label={`${name}, ${gradeLabel(g)}: not offered`}
                              className="grid h-8 place-items-center text-[13px] text-[#CFCBDA]"
                            >
                              –
                            </span>
                          )
                        }
                        return (
                          <Link
                            key={g}
                            role="cell"
                            to="/admin/lessons"
                            aria-label={`${name}, ${gradeLabel(g)}: ${n} approved ${n === 1 ? 'lesson' : 'lessons'}`}
                            className={`tnum grid h-8 place-items-center rounded-lg text-[13px] transition-[scale] duration-150 ease-out hover:ring-2 hover:ring-brand-purple/30 active:scale-95 ${
                              n === 0 ? 'bg-brand-sun-10 font-medium text-deep-sun' : `${bandClass(n)} text-brand-ink`
                            }`}
                          >
                            {n}
                          </Link>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-adm-muted">
                <span aria-hidden className="flex gap-0.5">
                  <span className="h-3 w-3 rounded-[4px] bg-brand-purple-10" />
                  <span className="h-3 w-3 rounded-[4px] bg-brand-purple-20" />
                  <span className="h-3 w-3 rounded-[4px] bg-brand-purple-40" />
                </span>
                Approved lessons
                <span aria-hidden>·</span>
                <span aria-hidden className="h-3 w-3 rounded-[4px] bg-brand-sun-10 ring-1 ring-brand-sun/40" />
                gap
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
