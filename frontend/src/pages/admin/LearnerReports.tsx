import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ClipboardText, DownloadSimple, UsersThree, MagnifyingGlass } from '@phosphor-icons/react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { LearnerReportCard } from '@/components/admin/LearnerReportCard'
import { Button, Dialog, EmptyState, Notice, Panel, Skel, StatusPill, motionTokens } from '@/components/admin/ui'
import { toast } from '@/store/useToastStore'
import { api } from '@/lib/api'
import type { User } from '@/types'
import type { ClassInsights, LearnerReport } from '@/lib/learnerReport'

const gradeOrder = (a: string, b: string) =>
  (a === 'K' ? -1 : b === 'K' ? 1 : 0) || a.localeCompare(b, undefined, { numeric: true })

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple focus-visible:ring-offset-2'

const CLASS_TAB = 'class'

const InsightList = ({ items, empty }: { items: { stepId: string; name: string; learnerCount: number }[]; empty: string }) =>
  items.length === 0 ? (
    <p className="text-[15px] text-adm-muted">{empty}</p>
  ) : (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.stepId} className="rounded-[12px] bg-white px-3.5 py-2.5 text-[15px] shadow-adm-card">
          <span className="font-semibold text-brand-ink">{item.name}</span>
          <span className="text-adm-muted">
            {' '}
            · {item.learnerCount} learner{item.learnerCount === 1 ? '' : 's'}
          </span>
        </li>
      ))}
    </ul>
  )

const ClassSnapshot = ({ insights }: { insights: ClassInsights }) => (
  <div className="space-y-6">
    <div>
      <p className="text-[13px] font-medium uppercase tracking-wide text-adm-muted">Whole class</p>
      <h2 className="mt-1 font-display text-[28px] font-bold leading-tight text-brand-ink">Class snapshot</h2>
    </div>
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <div className="rounded-[18px] bg-tint-sky/60 p-5">
        <h3 className="mb-4 font-display text-[17px] font-semibold text-deep-sky">Shared skills to practise</h3>
        <InsightList items={insights.commonWeaknesses} empty="No shared weak skills." />
      </div>
      <div className="rounded-[18px] bg-tint-mint/60 p-5">
        <h3 className="mb-4 font-display text-[17px] font-semibold text-deep-mint">Shared strengths</h3>
        <InsightList items={insights.commonStrengths} empty="No shared strong skills yet." />
      </div>
    </div>
    {insights.needsAttention.length > 0 && (
      <Panel>
        <h3 className="mb-3 font-display text-[17px] font-semibold text-brand-ink">Could use a check-in</h3>
        <ul className="flex flex-wrap gap-2">
          {insights.needsAttention.map((item) => (
            <li key={item.id}>
              <StatusPill tone="info">
                {item.name} · {item.weaknessesCount} skill{item.weaknessesCount === 1 ? '' : 's'} needing help
              </StatusPill>
            </li>
          ))}
        </ul>
      </Panel>
    )}
  </div>
)

export const AdminLearnerReports = () => {
  const [searchParams] = useSearchParams()
  const preselectedId = searchParams.get('learnerId') || ''
  const reduce = useReducedMotion()

  const [users, setUsers] = useState<User[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [usersError, setUsersError] = useState('')
  const [grade, setGrade] = useState('')
  const [query, setQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [generating, setGenerating] = useState(false)
  const [reports, setReports] = useState<LearnerReport[]>([])
  const [insights, setInsights] = useState<ClassInsights | null>(null)
  const [generatedAt, setGeneratedAt] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>(CLASS_TAB)
  const [pickerOpen, setPickerOpen] = useState(false)
  const autoStarted = useRef(false)
  const reportPane = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        setLoadingUsers(true)
        const data = (await api.admin.getUsers()) as User[]
        if (cancelled) return
        const learners = data.filter((user) => user.role === 'learner')
        setUsers(learners)
        if (preselectedId && learners.some((user) => user.id === preselectedId)) {
          setSelectedIds(new Set([preselectedId]))
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to load learners'
        if (!cancelled) {
          setUsersError(msg)
          toast.error(msg)
        }
      } finally {
        if (!cancelled) setLoadingUsers(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [preselectedId])

  const gradeChips = useMemo(
    () => [...new Set(users.map((u) => String(u.grade || '')).filter(Boolean))].sort(gradeOrder),
    [users],
  )

  const filteredLearners = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((user) => {
      if (grade && String(user.grade) !== grade) return false
      if (!q) return true
      return (
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        String(user.grade || '').includes(q)
      )
    })
  }, [users, grade, query])

  const allFilteredSelected =
    filteredLearners.length > 0 && filteredLearners.every((user) => selectedIds.has(user.id))

  const toggleLearner = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allFilteredSelected) {
        for (const user of filteredLearners) next.delete(user.id)
      } else {
        for (const user of filteredLearners) next.add(user.id)
      }
      return next
    })
  }

  const generate = async (ids = [...selectedIds]) => {
    if (!ids.length) {
      toast.error('Select at least one learner')
      return
    }
    try {
      setGenerating(true)
      setPickerOpen(false)
      reportPane.current?.scrollTo({ top: 0 })
      const data = (await api.admin.generateLearnerReports(ids)) as {
        generatedAt: string
        reports: LearnerReport[]
        classInsights: ClassInsights | null
      }
      const list = data.reports || []
      setReports(list)
      setInsights(data.classInsights || null)
      setGeneratedAt(data.generatedAt || new Date().toISOString())
      setActiveTab(list.length > 1 && data.classInsights ? CLASS_TAB : list[0]?.learner.id || CLASS_TAB)
      toast.success(`Report ready for ${list.length} learner${list.length === 1 ? '' : 's'}`)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate reports')
    } finally {
      setGenerating(false)
    }
  }

  useEffect(() => {
    if (autoStarted.current || !preselectedId || loadingUsers) return
    if (!users.some((user) => user.id === preselectedId)) return
    autoStarted.current = true
    generate([preselectedId])
    // One-shot when arriving from Users with a learner id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedId, loadingUsers, users])

  const glide = reduce ? { duration: 0 } : motionTokens.spring
  const multi = reports.length > 1
  const showClassTab = multi && !!insights
  const tabs = [
    ...(showClassTab ? [{ id: CLASS_TAB, label: 'Class snapshot' }] : []),
    ...reports.map((r) => ({ id: r.learner.id, label: r.learner.name || 'Learner' })),
  ]
  const currentTab = tabs.some((t) => t.id === activeTab) ? activeTab : tabs[0]?.id

  const chip = (active: boolean) =>
    `press h-9 shrink-0 rounded-full px-3.5 text-[14px] ${focusRing} ${
      active ? 'bg-brand-purple-10 font-medium text-brand-purple' : 'bg-white text-adm-muted shadow-adm-card hover:text-brand-ink'
    }`

  const picker: ReactNode = (
    <div className="flex min-h-0 flex-1 flex-col">
      <label className="relative block">
        <MagnifyingGlass size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-adm-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or email"
          aria-label="Search learners"
          className={`h-11 w-full rounded-xl bg-adm-surface pl-10 pr-3 text-[15px] ${focusRing}`}
        />
      </label>

      {gradeChips.length > 0 && (
        <div role="group" aria-label="Filter by grade" className="mt-3 flex flex-wrap gap-2">
          <button type="button" aria-pressed={grade === ''} onClick={() => setGrade('')} className={chip(grade === '')}>
            All
          </button>
          {gradeChips.map((g) => (
            <button key={g} type="button" aria-pressed={grade === g} onClick={() => setGrade(g)} className={chip(grade === g)}>
              {g === 'K' ? 'K' : `Grade ${g}`}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="tnum text-[14px] text-adm-muted">
          {selectedIds.size} selected
          {filteredLearners.length !== users.length ? ` · ${filteredLearners.length} shown` : ` of ${users.length}`}
        </p>
        <Button size="sm" variant="secondary" onClick={toggleAllFiltered} disabled={filteredLearners.length === 0} className={focusRing}>
          {allFilteredSelected ? 'Clear shown' : 'Select shown'}
        </Button>
      </div>

      <div className="-mx-1 mt-3 min-h-0 flex-1 overflow-y-auto px-1 pb-1">
        {loadingUsers ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skel key={i} className="h-14 w-full rounded-[14px]" />
            ))}
          </div>
        ) : usersError ? (
          <Notice tone="danger">{usersError}</Notice>
        ) : filteredLearners.length === 0 ? (
          <p className="py-6 text-center text-[14px] text-adm-muted">No learners match those filters.</p>
        ) : (
          <ul className="space-y-2">
            {filteredLearners.map((user) => {
              const checked = selectedIds.has(user.id)
              return (
                <li key={user.id}>
                  <label
                    className={`adm-lift flex cursor-pointer items-center gap-3 rounded-[14px] px-3.5 py-3 shadow-adm-card focus-within:ring-2 focus-within:ring-brand-purple ${
                      checked ? 'bg-brand-purple-10' : 'bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleLearner(user.id)}
                      className="h-5 w-5 shrink-0 rounded accent-[#5B3FA8] focus:outline-none"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-brand-ink">{user.name}</span>
                      <span className="block truncate text-[13px] text-adm-muted">
                        {user.email}
                        {user.grade ? ` · Grade ${user.grade}` : ''}
                      </span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <Button
        variant="primary"
        icon={ClipboardText}
        loading={generating}
        disabled={selectedIds.size === 0}
        onClick={() => generate()}
        className={`mt-4 !h-12 w-full !text-[15px] ${focusRing}`}
      >
        Generate report
      </Button>
    </div>
  )

  return (
    <div className="adm-rise">
      <div className="space-y-6">
        <div className="print:hidden">
          <AdminPageHeader
            title="Learner reports"
            subtitle="Generate strengths and weaknesses for one learner or a class"
            icon={ClipboardText}
            iconClassName="from-brand-purple-80 to-brand-purple"
            showWorkflow={false}
          />
        </div>

        {/* Mobile: one compact bar. The picker lives in a dialog. */}
        <div className="flex items-center justify-between gap-3 lg:hidden print:hidden">
          <Button variant="secondary" icon={UsersThree} onClick={() => setPickerOpen(true)} className={focusRing}>
            Pick learners{selectedIds.size > 0 ? ` (${selectedIds.size})` : ''}
          </Button>
          {reports.length > 0 && (
            <Button icon={DownloadSimple} onClick={() => window.print()} className={focusRing}>
              Save PDF
            </Button>
          )}
        </div>
        <Dialog
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          title="Pick learners"
          description="Choose who to include, then generate."
        >
          <div className="flex h-[60vh] flex-col">{picker}</div>
        </Dialog>

        <div className="lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-8">
          <aside className="hidden lg:block print:hidden" aria-label="Pick learners">
            <Panel className="flex h-[calc(100vh-11rem)] min-h-[420px] flex-col lg:sticky lg:top-4">{picker}</Panel>
          </aside>

          <section
            ref={reportPane}
            aria-label="Reports"
            aria-live="polite"
            className="min-w-0 lg:h-[calc(100vh-11rem)] lg:min-h-[420px] lg:overflow-y-auto lg:pr-2 print:h-auto print:overflow-visible"
          >
            {generating ? (
              <div className="space-y-5" aria-busy="true">
                <Skel className="h-10 w-2/3" />
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skel key={i} className="h-24 rounded-[16px]" />
                  ))}
                </div>
                <Skel className="h-64 w-full rounded-[18px]" />
                <Skel className="h-40 w-full rounded-[18px]" />
              </div>
            ) : reports.length === 0 ? (
              <Panel padded={false}>
                <EmptyState
                  icon={ClipboardText}
                  title="No report yet"
                  body="Pick one or more learners, then choose Generate report. Results show up here."
                  action={
                    <Button variant="secondary" icon={UsersThree} onClick={() => setPickerOpen(true)} className={`lg:hidden ${focusRing}`}>
                      Pick learners
                    </Button>
                  }
                />
              </Panel>
            ) : (
              <div id="admin-learner-reports" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {generatedAt && (
                    <p className="text-[14px] text-adm-muted print:text-brand-ink">
                      Generated {new Date(generatedAt).toLocaleString()} · {reports.length} learner
                      {reports.length === 1 ? '' : 's'}
                    </p>
                  )}
                  <Button icon={DownloadSimple} onClick={() => window.print()} className={`ml-auto hidden lg:inline-flex print:hidden ${focusRing}`}>
                    Save PDF
                  </Button>
                </div>

                {tabs.length > 1 && (
                  <div
                    role="tablist"
                    aria-label="Report view"
                    className="-mx-1 flex gap-1 overflow-x-auto border-b border-adm-line px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden print:hidden"
                  >
                    {tabs.map((t) => {
                      const active = currentTab === t.id
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(t.id)}
                          className={`press relative -mb-px h-11 shrink-0 whitespace-nowrap px-4 text-[15px] ${focusRing} ${
                            active ? 'font-medium text-brand-purple' : 'text-adm-muted hover:text-brand-ink'
                          }`}
                        >
                          {t.label}
                          {active && (
                            <motion.span
                              layoutId="adm-report-underline"
                              aria-hidden
                              transition={glide}
                              className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-purple"
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}

                {showClassTab && insights && (
                  <div role="tabpanel" className={currentTab === CLASS_TAB ? '' : 'hidden print:block'}>
                    <ClassSnapshot insights={insights} />
                  </div>
                )}
                {reports.map((report) => (
                  <div
                    key={report.learner.id}
                    role="tabpanel"
                    className={currentTab === report.learner.id ? '' : 'hidden print:block'}
                  >
                    <LearnerReportCard report={report} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
