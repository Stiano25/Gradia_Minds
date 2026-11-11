import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChartLineUp } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { adminWorkflowSteps } from '@/config/adminNav'
import { LinkButton, Notice, PageHeader, Panel, SectionTitle, Skel } from '@/components/admin/ui'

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

const Stat = ({ label, value, note }: { label: string; value: string | number; note: string }) => (
  <div className="px-6 py-5">
    <p className="text-[13px] text-adm-muted">{label}</p>
    <p className="tnum mt-1 font-display text-[36px] font-semibold leading-none">{value}</p>
    <p className="tnum mt-2 text-[13px] text-adm-muted">{note}</p>
  </div>
)

export const AdminDashboard = () => {
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<AnalyticsPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = (await api.admin.getAnalytics()) as AnalyticsPayload
        if (alive) setData(res)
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
        <div className="mb-6">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}

      <Panel padded={false} className="overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-adm-line lg:grid-cols-4 [&>*]:bg-white">
          {loading || !data ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="px-6 py-5">
                <Skel className="h-3 w-20" />
                <Skel className="mt-3 h-9 w-16" />
                <Skel className="mt-3 h-3 w-28" />
              </div>
            ))
          ) : (
            <>
              <Stat
                label="Learners"
                value={data.users.learners}
                note={`${data.users.total} users in total`}
              />
              <Stat
                label="Approved lessons"
                value={data.lessons.approved}
                note={`of ${data.lessons.total} lessons`}
              />
              <Stat
                label="Waiting for review"
                value={data.lessons.pending}
                note={`${data.lessons.aiGenerated} made by AI`}
              />
              <Stat
                label="Approval rate"
                value={`${approvalRate}%`}
                note={`${data.quizzes.total} quizzes, ${data.notes.total} notes`}
              />
            </>
          )}
        </div>
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <SectionTitle>Building content</SectionTitle>
          <ol className="divide-y divide-adm-line">
            {adminWorkflowSteps.map((s) => (
              <li key={s.path}>
                <Link
                  to={s.path}
                  className="press group -mx-3 flex items-center gap-4 rounded-lg px-3 py-4 hover:bg-adm-surface"
                >
                  <span className="tnum flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-purple-10 font-display text-[14px] font-semibold text-brand-purple">
                    {s.step}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{s.title}</span>
                    <span className="block text-[13px] text-adm-muted">{s.detail}</span>
                  </span>
                  <ArrowRight
                    size={18}
                    className="shrink-0 text-adm-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand-purple"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel className="lg:col-span-2">
          <SectionTitle>Needs your attention</SectionTitle>
          {loading || !data ? (
            <Skel className="h-16 w-full" />
          ) : data.lessons.pending > 0 ? (
            <div>
              <p className="tnum font-display text-[40px] font-semibold leading-none text-brand-purple">
                {data.lessons.pending}
              </p>
              <p className="mt-2 text-[14px] text-adm-muted">
                {data.lessons.pending === 1 ? 'lesson is' : 'lessons are'} waiting for you to read and approve before
                learners can see {data.lessons.pending === 1 ? 'it' : 'them'}.
              </p>
              <LinkButton to="/admin/lessons" className="mt-5" icon={ArrowRight}>
                Review lessons
              </LinkButton>
            </div>
          ) : (
            <p className="text-[14px] text-adm-muted">
              Nothing is waiting for review. New lessons will appear here when they are ready.
            </p>
          )}
        </Panel>
      </div>
    </div>
  )
}
