import { useEffect, useMemo, useState } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { api } from '@/lib/api'
import { Brain, ChartLineUp, CheckCircle, FilePdf, Timer, UsersThree } from '@phosphor-icons/react'
import { Button, Notice, PageHeader, Panel, SelectInput, Skel, StatCard, TextInput } from '@/components/admin/ui'
import { ChartCard } from '@/components/admin/analytics/ChartCard'
import { printReport } from '@/components/admin/analytics/exporters'

type StepRow = { stepId: string; name: string; grade: number | null; learners: number; finished: number; masteryRate: number | null; stuck: number; stuckRate: number | null; accuracy: number | null; medianAnswersToFinish: number | null; medianDaysToFinish: number | null }
type Insights = {
  demo: boolean
  generatedAt: string
  filters: { grade: string | null; days: number | null }
  availableGrades: string[]
  totals: { children: number; answers: number; independentAnswers: number; stepsTracked: number }
  learning: { stateCounts: Record<string, number>; steps: StepRow[]; hotspots: StepRow[]; medianDaysToFinish: number | null; medianAnswersToFinish: number | null }
  bkt: {
    histogram: { bin: string; pairs: number }[]
    learners: { child: string; avgPKnow: number | null; stepsStarted: number; stepsFinished: number; activeSpanDays: number }[]
    forecast: { grade: number; subStrand: string; steps: number; children: number; avgStepsFinished: number; stepsPerWeek: number; weeksToFinish: number | null; probFinishIn4Weeks: number | null; confidence: string }[]
  }
  understanding: { quadrants: { doesAndWhy: number; doesNoWhy: number; whyNotDoes: number; neither: number }; byStep: { stepId: string; name: string; canDoPct: number | null; knowsWhyPct: number | null }[] }
  retention: { name: string; answers: number; children: number; accuracy: number | null }[]
  engagement: { activeByDay: { day: string; activeChildren: number; answers: number }[]; hours: { hour: string; answers: number }[]; sessions: number; medianSessionMinutes: number | null; childrenWithActivity: number; childrenTotal: number; childrenFinishedAStep: number; completionPct: number | null }
  parentHelp: { pairsWithHelp: number; assistedAnswers: number; before: { answers: number; accuracy: number | null }; after: { answers: number; accuracy: number | null } }
  trend: { week: string; activeChildren: number; accuracy: number | null }[]
  missingFields: { field: string; note: string }[]
}

// Brand palette. Colour is never the only cue: every chart has labelled axes, tooltips and a CSV of the numbers.
const PURPLE = '#5B3FA8', SUN = '#F5A524', SKY = '#3D8BDB', MINT = '#1FA79A', BERRY = '#C23A7B', SOFT = '#E3DEF1'
const STATE_COLOUR: Record<string, string> = { Building: SUN, Almost: SKY, Mastered: MINT, Secure: PURPLE, Struggling: BERRY, Stuck: '#8A2A5C' }
const AXIS = { fill: '#6B6780', fontSize: 12, fontFamily: 'Lexend, sans-serif' }
const tip = { borderRadius: 12, border: 'none', background: '#1E1B2E', color: '#FFF', fontFamily: 'Lexend, sans-serif', fontSize: 13 }
const pc = (n: number | null | undefined) => (n === null || n === undefined ? 'n/a' : `${n}%`)

const Th = ({ children }: { children: string }) => <th className="px-2 py-2 text-left text-[12px] font-medium text-adm-muted">{children}</th>
const Td = ({ children }: { children: React.ReactNode }) => <td className="tnum px-2 py-2 text-[13px]">{children}</td>

export const AdminAnalytics = () => {
  const [data, setData] = useState<Insights | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [grade, setGrade] = useState('')
  const [days, setDays] = useState('')
  const [demo, setDemo] = useState(false)
  const [org, setOrg] = useState('Your school or organisation')

  useEffect(() => {
    let live = true
    setLoading(true)
    setError(null)
    api.admin
      .getAnalyticsInsights({ grade, days, demo })
      .then((d) => live && setData(d as unknown as Insights))
      .catch((e) => live && setError(e instanceof Error ? e.message : 'Could not load analytics.'))
      .finally(() => live && setLoading(false))
    return () => { live = false }
  }, [grade, days, demo])

  const footer = useMemo(
    () => `${org} · ${grade ? `Grade ${grade}` : 'All grades'} · ${days ? `last ${days} days` : 'all time'}${demo ? ' · DEMO DATA' : ''}`,
    [org, grade, days, demo]
  )

  const stateBars = useMemo(() => Object.entries(data?.learning.stateCounts ?? {}).map(([state, children]) => ({ state, count: children })), [data])
  const quad = data?.understanding.quadrants
  const quadBars = quad ? [
    { name: 'Can do it and knows why', count: quad.doesAndWhy, fill: MINT },
    { name: 'Can do it, why not shown yet', count: quad.doesNoWhy, fill: SUN },
    { name: 'Knows why, not yet doing it', count: quad.whyNotDoes, fill: SKY },
    { name: 'Neither yet', count: quad.neither, fill: SOFT },
  ] : []
  const helpBars = data ? [
    { name: 'Before parent help', accuracy: data.parentHelp.before.accuracy ?? 0 },
    { name: 'After parent help', accuracy: data.parentHelp.after.accuracy ?? 0 },
  ] : []

  const makeReport = () => {
    if (!data) return
    const top = data.learning.steps.filter((s) => s.masteryRate !== null).slice(0, 6)
    printReport({
      org, demo: data.demo, filterText: footer.split(' · ').slice(1, 3).join(' · '),
      kpis: [
        { label: 'Children', value: String(data.totals.children) },
        { label: 'Answers recorded', value: String(data.totals.answers) },
        { label: 'Skills mastered', value: pc(data.engagement.completionPct) },
        { label: 'Median session', value: data.engagement.medianSessionMinutes ? `${data.engagement.medianSessionMinutes} min` : 'n/a' },
      ],
      bars: [
        { title: 'Skill states', items: stateBars.map((s) => ({ label: s.state, value: data.totals.stepsTracked ? (s.count / data.totals.stepsTracked) * 100 : 0, text: String(s.count) })) },
        { title: 'Mastery by skill', items: top.map((s) => ({ label: s.name, value: s.masteryRate ?? 0, text: pc(s.masteryRate) })) },
        { title: 'Remembered later (accuracy)', items: data.retention.map((r) => ({ label: r.name, value: r.accuracy ?? 0, text: pc(r.accuracy) })) },
        { title: 'Parent help (accuracy)', items: [
          { label: 'Before help', value: data.parentHelp.before.accuracy ?? 0, text: pc(data.parentHelp.before.accuracy) },
          { label: 'After help', value: data.parentHelp.after.accuracy ?? 0, text: pc(data.parentHelp.after.accuracy) },
        ] },
      ],
      notes: [
        `${data.totals.stepsTracked} child-and-skill pairs tracked from ${data.totals.independentAnswers} independent answers.`,
        ...data.missingFields.slice(0, 3).map((m) => m.note),
      ],
    }) || window.alert('Allow pop-ups to open the report.')
  }

  return (
    <div className="adm-rise">
      <PageHeader
        title="Analytics"
        description="How children learn, what they remember, and where they get stuck. Every chart downloads as PNG and CSV; the report prints to one page."
        actions={<Button icon={FilePdf} onClick={makeReport} disabled={!data}>One-page PDF report</Button>}
      />

      <Panel className="mb-[18px]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <label className="text-[13px] text-adm-muted">Grade
            <SelectInput value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option value="">All grades</option>
              {(data?.availableGrades ?? ['1', '2', '3']).filter((g) => /^\d+$/.test(g)).map((g) => <option key={g} value={g}>Grade {g}</option>)}
            </SelectInput>
          </label>
          <label className="text-[13px] text-adm-muted">Period
            <SelectInput value={days} onChange={(e) => setDays(e.target.value)}>
              <option value="">All time</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </SelectInput>
          </label>
          <label className="text-[13px] text-adm-muted lg:col-span-2">Name on exports and report
            <TextInput value={org} onChange={(e) => setOrg(e.target.value)} />
          </label>
          <label className="flex h-10 items-center gap-2 text-[14px]">
            <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} className="h-4 w-4 accent-[#5B3FA8]" />
            Show demo data
          </label>
        </div>
        {data && data.missingFields.slice(0, 3).length > 0 && (
          <p className="mt-3 text-[12px] text-adm-muted">Not filterable yet (no data stored): school, class, county.</p>
        )}
      </Panel>

      {data?.demo && <div className="mb-[18px]"><Notice>DEMO DATA: generated sample children so you can see how the charts work. Nothing is saved, and none of it is real. Untick "Show demo data" for the real numbers.</Notice></div>}
      {error && <Notice tone="danger">{error}</Notice>}

      {loading || !data ? (
        <div className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skel key={i} className="h-[94px] rounded-[18px]" />)}</div>
      ) : (
        <div className="space-y-[18px]">
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Children" value={data.totals.children} note={`${data.engagement.childrenWithActivity} active in this period`} icon={UsersThree} tint="#E3EFFB" deep="#2B6CB0" />
            <StatCard label="Answers recorded" value={data.totals.answers} note={`${data.totals.independentAnswers} independent`} icon={ChartLineUp} tint="#EFECF6" deep="#5B3FA8" />
            <StatCard label="Skills mastered" value={pc(data.engagement.completionPct)} note={`${data.engagement.childrenFinishedAStep} children finished a skill`} icon={CheckCircle} tint="#DDF3F0" deep="#0F6B5E" />
            <StatCard label="Median session" value={data.engagement.medianSessionMinutes ? `${data.engagement.medianSessionMinutes} min` : 'n/a'} note={`${data.engagement.sessions} sessions`} icon={Timer} tint="#FEF1D9" deep="#8A5208" />
          </div>

          {/* 1 learning */}
          <div className="grid gap-[18px] lg:grid-cols-2">
            <ChartCard title="Where children are on each skill" help="Each child and skill pair is in one state. Mastered and Secure are the goal; Stuck needs a person's help." csv={stateBars} footer={footer} empty={data.totals.stepsTracked === 0}>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stateBars} margin={{ top: 16, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#F0EEF5" />
                    <XAxis dataKey="state" axisLine={false} tickLine={false} tick={AXIS} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={AXIS} />
                    <Tooltip cursor={{ fill: '#F4F1FB' }} contentStyle={tip} />
                    <Bar dataKey="count" name="Child-skill pairs" radius={[8, 8, 0, 0]} maxBarSize={48} label={{ position: 'top', fill: '#1E1B2E', fontSize: 12 }}>
                      {stateBars.map((s) => <Cell key={s.state} fill={STATE_COLOUR[s.state]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
            <ChartCard title="Mastery rate by skill" help={`Share of children who reached Almost or better. Median ${data.learning.medianDaysToFinish ?? 'n/a'} days and ${data.learning.medianAnswersToFinish ?? 'n/a'} answers to finish a skill.`} csv={data.learning.steps} footer={footer} empty={data.learning.steps.length === 0}>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.learning.steps.slice(0, 10)} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 0 }}>
                    <CartesianGrid horizontal={false} stroke="#F0EEF5" />
                    <XAxis type="number" domain={[0, 100]} unit="%" axisLine={false} tickLine={false} tick={AXIS} />
                    <YAxis type="category" dataKey="name" width={130} axisLine={false} tickLine={false} tick={{ ...AXIS, fontSize: 11 }} />
                    <Tooltip cursor={{ fill: '#F4F1FB' }} contentStyle={tip} />
                    <Bar dataKey="masteryRate" name="Mastery rate %" fill={PURPLE} radius={[0, 8, 8, 0]} maxBarSize={18} label={{ position: 'right', fill: '#1E1B2E', fontSize: 11 }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <ChartCard title="Stuck hotspots" help="Skills where several children are Stuck or Struggling, or answer under 60% right. Look at these first." csv={data.learning.hotspots} footer={footer} empty={data.learning.hotspots.length === 0}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead><tr><Th>Skill</Th><Th>Grade</Th><Th>Children</Th><Th>Stuck</Th><Th>Stuck rate</Th><Th>Accuracy</Th></tr></thead>
                <tbody>{data.learning.hotspots.map((s) => (
                  <tr key={s.stepId} className="border-t border-[#F0EEF5]"><Td>{s.name}</Td><Td>{s.grade}</Td><Td>{s.learners}</Td><Td>{s.stuck}</Td><Td>{pc(s.stuckRate)}</Td><Td>{pc(s.accuracy)}</Td></tr>
                ))}</tbody>
              </table>
            </div>
          </ChartCard>

          {/* 2 BKT */}
          <div className="grid gap-[18px] lg:grid-cols-2">
            <ChartCard title="Chance each skill is known (BKT)" help="Every bar counts child-skill pairs by the model's probability that the child knows the skill. 95% and above counts as mastered." csv={data.bkt.histogram} footer={footer} empty={data.bkt.histogram.every((b) => b.pairs === 0)}>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.bkt.histogram} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#F0EEF5" />
                    <XAxis dataKey="bin" axisLine={false} tickLine={false} tick={{ ...AXIS, fontSize: 10 }} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={AXIS} />
                    <Tooltip cursor={{ fill: '#F4F1FB' }} contentStyle={tip} />
                    <Bar dataKey="pairs" name="Child-skill pairs" fill={PURPLE} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
            <ChartCard title="Finish forecast by strand" help="Estimated weeks until the average child finishes, from the class's own pace, and the chance of finishing within 4 weeks. Low confidence means few children." csv={data.bkt.forecast} footer={footer} empty={data.bkt.forecast.length === 0}>
              <div className="max-h-[260px] overflow-auto">
                <table className="w-full min-w-[480px]">
                  <thead><tr><Th>Grade · strand</Th><Th>Children</Th><Th>Weeks left</Th><Th>Done in 4 wks</Th><Th>Confidence</Th></tr></thead>
                  <tbody>{data.bkt.forecast.map((f) => (
                    <tr key={`${f.grade}${f.subStrand}`} className="border-t border-[#F0EEF5]"><Td>G{f.grade} · {f.subStrand.replace(/_/g, ' ')}</Td><Td>{f.children}</Td><Td>{f.weeksToFinish ?? 'n/a'}</Td><Td>{f.probFinishIn4Weeks === null ? 'n/a' : `${Math.round(f.probFinishIn4Weeks * 100)}%`}</Td><Td>{f.confidence}</Td></tr>
                  ))}</tbody>
                </table>
              </div>
            </ChartCard>
          </div>

          <ChartCard title="Each child's chance of knowing their skills" help="Anonymous labels only. Average BKT probability across the skills each child has tried." csv={data.bkt.learners} footer={footer} empty={data.bkt.learners.length === 0}>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.bkt.learners.slice(0, 25)} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#F0EEF5" />
                  <XAxis dataKey="child" axisLine={false} tickLine={false} tick={{ ...AXIS, fontSize: 10 }} interval={0} angle={-45} textAnchor="end" height={54} />
                  <YAxis domain={[0, 1]} axisLine={false} tickLine={false} tick={AXIS} />
                  <Tooltip cursor={{ fill: '#F4F1FB' }} contentStyle={tip} />
                  <Bar dataKey="avgPKnow" name="Average p(Know)" fill={SKY} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* 3 + 4 */}
          <div className="grid gap-[18px] lg:grid-cols-2">
            <ChartCard title="Can do it vs knows why" help="Compares skills a child finished with the picture 'why' card. Wrong why answers are not stored, so this shows who has answered the why card correctly, not accuracy." csv={quadBars} footer={footer} empty={quadBars.every((q) => q.count === 0)}>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={quadBars} layout="vertical" margin={{ top: 4, right: 28, left: 8, bottom: 0 }}>
                    <CartesianGrid horizontal={false} stroke="#F0EEF5" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={AXIS} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={170} axisLine={false} tickLine={false} tick={{ ...AXIS, fontSize: 11 }} />
                    <Tooltip cursor={{ fill: '#F4F1FB' }} contentStyle={tip} />
                    <Bar dataKey="count" name="Child-skill pairs" radius={[0, 8, 8, 0]} maxBarSize={26} label={{ position: 'right', fill: '#1E1B2E', fontSize: 11 }}>
                      {quadBars.map((q) => <Cell key={q.name} fill={q.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
            <ChartCard title="Do children remember?" help="Accuracy on a skill they had finished, when they came back the same day, after a day, a week and a month." csv={data.retention} footer={footer} empty={data.retention.every((r) => r.answers === 0)}>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.retention} margin={{ top: 16, right: 16, left: -8, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#F0EEF5" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ ...AXIS, fontSize: 11 }} />
                    <YAxis domain={[0, 100]} unit="%" axisLine={false} tickLine={false} tick={AXIS} />
                    <Tooltip contentStyle={tip} />
                    <Line type="monotone" dataKey="accuracy" name="Accuracy %" stroke={PURPLE} strokeWidth={3} dot={{ r: 5, fill: PURPLE }} label={{ position: 'top', fill: '#1E1B2E', fontSize: 11 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          {/* 5 engagement */}
          <ChartCard title="Active children per day" help={`${data.engagement.childrenWithActivity} of ${data.engagement.childrenTotal} children were active. Each day counts children who answered at least one question.`} csv={data.engagement.activeByDay} footer={footer} empty={data.engagement.activeByDay.length === 0}>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.engagement.activeByDay} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#F0EEF5" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ ...AXIS, fontSize: 10 }} minTickGap={32} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={AXIS} />
                  <Tooltip contentStyle={tip} />
                  <Area type="monotone" dataKey="activeChildren" name="Active children" stroke={PURPLE} fill="#E3DEF1" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <div className="grid gap-[18px] lg:grid-cols-2">
            <ChartCard title="When in the day children learn" help="Answers by hour, East Africa Time." csv={data.engagement.hours} footer={footer} empty={data.engagement.hours.every((h) => h.answers === 0)}>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.engagement.hours} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#F0EEF5" />
                    <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ ...AXIS, fontSize: 10 }} interval={2} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={AXIS} />
                    <Tooltip cursor={{ fill: '#F4F1FB' }} contentStyle={tip} />
                    <Bar dataKey="answers" name="Answers" fill={SUN} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
            {/* 6 parent help */}
            <ChartCard title="Parent help: before and after" help={`Accuracy on the child's own answers before a parent stepped in, and after. ${data.parentHelp.pairsWithHelp} skills had both.`} csv={helpBars} footer={footer} empty={data.parentHelp.pairsWithHelp === 0}>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={helpBars} margin={{ top: 20, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#F0EEF5" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={AXIS} />
                    <YAxis domain={[0, 100]} unit="%" axisLine={false} tickLine={false} tick={AXIS} />
                    <Tooltip cursor={{ fill: '#F4F1FB' }} contentStyle={tip} />
                    <Bar dataKey="accuracy" name="Accuracy %" radius={[8, 8, 0, 0]} maxBarSize={80} label={{ position: 'top', fill: '#1E1B2E', fontSize: 12 }}>
                      <Cell fill={SUN} /><Cell fill={MINT} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          {/* 7 trend */}
          <ChartCard title="Trend over time" help="Weekly accuracy on independent answers (line) and active children (dashed)." csv={data.trend} footer={footer} empty={data.trend.length === 0}>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trend} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#F0EEF5" />
                  <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ ...AXIS, fontSize: 10 }} minTickGap={24} />
                  <YAxis yAxisId="a" domain={[0, 100]} unit="%" axisLine={false} tickLine={false} tick={AXIS} />
                  <YAxis yAxisId="c" orientation="right" allowDecimals={false} axisLine={false} tickLine={false} tick={AXIS} />
                  <Tooltip contentStyle={tip} />
                  <Line yAxisId="a" type="monotone" dataKey="accuracy" name="Accuracy %" stroke={PURPLE} strokeWidth={3} dot={false} />
                  <Line yAxisId="c" type="monotone" dataKey="activeChildren" name="Active children" stroke={SUN} strokeWidth={2} strokeDasharray="6 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <Panel>
            <h2 className="mb-2 flex items-center gap-2 text-[17px] font-semibold"><Brain size={20} aria-hidden /> What is not measured yet</h2>
            <ul className="list-disc space-y-1 pl-5 text-[13px] text-adm-muted">{data.missingFields.map((m) => <li key={m.field}>{m.note}</li>)}</ul>
          </Panel>
        </div>
      )}
    </div>
  )
}
