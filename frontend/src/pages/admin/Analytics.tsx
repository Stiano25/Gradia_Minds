import { useEffect, useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { api } from '@/lib/api'
import { Books, CheckCircle, Exam, UsersThree } from '@phosphor-icons/react'
import { Notice, PageHeader, Panel, SectionTitle, Skel, StatCard } from '@/components/admin/ui'

type AnalyticsPayload = {
  users: { total: number; learners: number; admins: number }
  steps: { total: number; withApprovedContent: number; byGrade: Record<string, { steps: number; approved: number }> }
  content: { approved: number; draft: number; rejected: number }
  learning: {
    learnersWithEvidence: number
    stepsTracked: number
    independentAnswers: number
    averagePKnow: number | null
    byState: Record<string, number>
    stepsStarted: number
    stepsFinished: number
    stepsParked: number
    needsHelp: number
  }
}

/** Brand palette for charts: purple leads, sun warms, accents follow. */
const CHART = ['#5B3FA8', '#F5A524', '#3D8BDB', '#1FA79A', '#C23A7B']
const AXIS = { fill: '#6B6780', fontSize: 12, fontFamily: 'Lexend, sans-serif' }
const tooltipStyle = {
  borderRadius: 12,
  border: 'none',
  background: '#1E1B2E',
  color: '#FFFFFF',
  boxShadow: '0 16px 40px -12px rgba(30,27,46,0.4)',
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
      Object.entries(data?.steps.byGrade ?? {})
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([g, v]) => ({ grade: `G${g}`, steps: v.steps, approved: v.approved })),
    [data]
  )
  const STATE_BAR: Record<string, string> = {
    Building: 'bg-brand-sun',
    Struggling: 'bg-brand-berry',
    Almost: 'bg-brand-mint',
    Mastered: 'bg-brand-mint',
    Secure: 'bg-brand-mint',
    Stuck: 'bg-brand-berry',
  }
  const states = Object.entries(data?.learning.byState ?? {})
  const tracked = data?.learning.stepsTracked ?? 0

  return (
    <div className="adm-rise">
      <PageHeader title="Analytics" description="Live counts from the skill-map steps, their content and how learners are doing." />

      {error && !data && <Notice tone="danger">{error}</Notice>}

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        {loading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <Skel key={i} className="h-[94px] rounded-[18px]" />)
        ) : (
          <>
            <StatCard label="Learners" value={data.users.learners} note={`${data.learning.learnersWithEvidence} have answers saved`} icon={UsersThree} tint="#E3EFFB" deep="#2B6CB0" />
            <StatCard label="Steps" value={data.steps.total} note={`${data.steps.withApprovedContent} with approved content`} icon={Books} tint="#EFECF6" deep="#5B3FA8" />
            <StatCard label="Steps finished" value={data.learning.stepsFinished} note={`of ${data.learning.stepsStarted} started`} icon={CheckCircle} tint="#DDF3F0" deep="#0F6B5E" />
            <StatCard label="Average p(Know)" value={data.learning.averagePKnow === null ? '-' : data.learning.averagePKnow.toFixed(2)} note={`${data.learning.independentAnswers} independent answers`} icon={Exam} tint="#FEF1D9" deep="#8A5208" />
          </>
        )}
      </div>

      {data && (
        <>
          <div className="mt-[18px] grid gap-[18px] lg:grid-cols-5">
            <Panel className="lg:col-span-3">
              <SectionTitle>Steps by grade (approved content in colour)</SectionTitle>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byGrade} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#F0EEF5" />
                    <XAxis dataKey="grade" axisLine={false} tickLine={false} tick={AXIS} dy={8} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={AXIS} />
                    <Tooltip cursor={{ fill: '#F4F1FB' }} contentStyle={tooltipStyle} />
                    <Bar dataKey="steps" name="Steps" fill="#E3DEF1" radius={[8, 8, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="approved" name="Approved content" fill={CHART[0]} radius={[8, 8, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel className="lg:col-span-2">
              <SectionTitle>Step content</SectionTitle>
              <ul className="space-y-2.5 text-[14px]">
                <li className="flex justify-between"><span>Approved</span><span className="tnum text-adm-muted">{data.content.approved}</span></li>
                <li className="flex justify-between"><span>Needs review (draft)</span><span className="tnum text-adm-muted">{data.content.draft}</span></li>
                <li className="flex justify-between"><span>Rejected</span><span className="tnum text-adm-muted">{data.content.rejected}</span></li>
                <li className="flex justify-between"><span>Parked steps</span><span className="tnum text-adm-muted">{data.learning.stepsParked}</span></li>
                <li className="flex justify-between"><span>Steps flagged for a parent</span><span className="tnum text-adm-muted">{data.learning.needsHelp}</span></li>
              </ul>
            </Panel>
          </div>

          <Panel className="mt-[18px]">
            <SectionTitle>Step states (learner and step pairs with answers)</SectionTitle>
            <ul className="space-y-4">
              {states.map(([name, n]) => (
                <li key={name}>
                  <div className="mb-1.5 flex items-baseline justify-between text-[14px]">
                    <span>{name}</span>
                    <span className="tnum text-adm-muted">
                      {n} <span className="text-[12px]">of {tracked}</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-brand-purple-10">
                    <div
                      className={`h-full rounded-full ${STATE_BAR[name] ?? 'bg-brand-sun'} transition-[width] duration-500 ease-out`}
                      style={{ width: `${tracked ? (n / tracked) * 100 : 0}%` }}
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
