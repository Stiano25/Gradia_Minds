import { useEffect, useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { api } from '@/lib/api'
import { Books, CheckCircle, Exam, UsersThree } from '@phosphor-icons/react'
import { Notice, PageHeader, Panel, SectionTitle, Skel, StatCard } from '@/components/admin/ui'

type AnalyticsPayload = {
  users: { total: number; learners: number; admins: number }
  lessons: {
    total: number
    approved: number
    pending: number
    rejected: number
    aiGenerated: number
    manual: number
    byGrade: Record<string, number>
    byDifficulty: Record<string, number>
    byContentType: Record<string, number>
  }
  notes: { total: number }
  quizzes: { total: number }
}

/** Brand palette for charts: green leads, yellow warms, ink and greys follow. */
const CHART = ['#05BE55', '#FFC81E', '#14111F', '#B5B1C7', '#038A43']
const AXIS = { fill: '#4A465C', fontSize: 12, fontFamily: 'Lexend, sans-serif' }
const tooltipStyle = {
  borderRadius: 12,
  border: 'none',
  background: '#14111F',
  color: '#FFFFFF',
  boxShadow: '0 16px 40px -12px rgba(20,17,31,0.4)',
  fontFamily: 'Lexend, sans-serif',
  fontSize: 13,
}

export const AdminAnalytics = () => {
  const [data, setData] = useState<AnalyticsPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        setData((await api.admin.getAnalytics()) as AnalyticsPayload)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load analytics.')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const byGrade = useMemo(
    () =>
      Object.entries(data?.lessons.byGrade ?? {})
        .sort(([a], [b]) => (a === 'K' ? -1 : b === 'K' ? 1 : Number(a) - Number(b)))
        .map(([g, count]) => ({ grade: g === 'K' ? 'K' : `G${g}`, count })),
    [data]
  )
  const mix = useMemo(
    () =>
      Object.entries(data?.lessons.byContentType ?? {}).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      })),
    [data]
  )
  const total = data?.lessons.total ?? 0
  const status = data
    ? [
        { name: 'Approved', n: data.lessons.approved, bar: 'bg-brand-mint' },
        { name: 'Needs review', n: data.lessons.pending, bar: 'bg-gradia-yellow' },
        { name: 'Rejected', n: data.lessons.rejected, bar: 'bg-brand-berry' },
      ]
    : []

  return (
    <div className="adm-rise">
      <PageHeader title="Analytics" description="Live counts from your curriculum and users." />

      {error && !data && <Notice tone="danger">{error}</Notice>}

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        {loading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <Skel key={i} className="h-[94px] rounded-[18px]" />)
        ) : (
          <>
            <StatCard label="Learners" value={data.users.learners} note={`${data.users.total} users in total`} icon={UsersThree} tint="#F2F1F6" deep="#14111F" />
            <StatCard label="Lessons" value={data.lessons.total} note={`${data.lessons.aiGenerated} made by AI, ${data.lessons.manual} by hand`} icon={Books} tint="#E7F9EE" deep="#038A43" />
            <StatCard label="Approved lessons" value={data.lessons.approved} note={`of ${data.lessons.total}`} icon={CheckCircle} tint="#D2F0DF" deep="#026B34" />
            <StatCard label="Quizzes" value={data.quizzes.total} note={`${data.notes.total} notes`} icon={Exam} tint="#FFF4CF" deep="#7A5C07" />
          </>
        )}
      </div>

      {data && (
        <>
          <div className="mt-[18px] grid gap-[18px] lg:grid-cols-5">
            <Panel className="lg:col-span-3">
              <SectionTitle>Lessons by grade</SectionTitle>
              <div className="h-[300px] w-full">
                {byGrade.length === 0 ? (
                  <p className="flex h-full items-center justify-center text-[14px] text-adm-muted">No lessons yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byGrade} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#F2F1F6" />
                      <XAxis dataKey="grade" axisLine={false} tickLine={false} tick={AXIS} dy={8} />
                      <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={AXIS} />
                      <Tooltip cursor={{ fill: '#E7F9EE' }} contentStyle={tooltipStyle} />
                      <Bar dataKey="count" name="Lessons" radius={[8, 8, 0, 0]} maxBarSize={40}>
                        {byGrade.map((_, i) => (
                          <Cell key={i} fill={CHART[i % CHART.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Panel>

            <Panel className="lg:col-span-2">
              <SectionTitle>Lesson types</SectionTitle>
              {mix.length === 0 ? (
                <p className="py-16 text-center text-[14px] text-adm-muted">No lessons yet.</p>
              ) : (
                <>
                  <div className="relative mx-auto h-[190px] w-[190px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={mix} innerRadius={62} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">
                          {mix.map((_, i) => (
                            <Cell key={i} fill={CHART[i % CHART.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <p className="tnum font-display text-[28px] font-semibold leading-none">{total}</p>
                      <p className="mt-1 text-[12px] text-adm-muted">lessons</p>
                    </div>
                  </div>
                  <ul className="mt-5 space-y-2.5">
                    {mix.map((m, i) => (
                      <li key={m.name} className="flex items-center gap-3 text-[14px]">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: CHART[i % CHART.length] }} />
                        <span>{m.name}</span>
                        <span className="tnum ml-auto text-adm-muted">
                          {total ? Math.round((m.value / total) * 100) : 0}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Panel>
          </div>

          <Panel className="mt-[18px]">
            <SectionTitle>Lesson status</SectionTitle>
            <ul className="space-y-4">
              {status.map((s) => (
                <li key={s.name}>
                  <div className="mb-1.5 flex items-baseline justify-between text-[14px]">
                    <span>{s.name}</span>
                    <span className="tnum text-adm-muted">
                      {s.n} <span className="text-[12px]">of {total}</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gradia-mint">
                    <div
                      className={`h-full rounded-full ${s.bar} transition-[width] duration-500 ease-out`}
                      style={{ width: `${total ? (s.n / total) * 100 : 0}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      )}
    </div>
  )
}
