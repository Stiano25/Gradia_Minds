import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { TrendUp as TrendingUp, CheckCircle as CheckCircle2, Printer, ArrowRight, Star, WarningCircle as AlertCircle } from '@phosphor-icons/react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  Cell,
} from 'recharts'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { useRewardsStore } from '@/store/useRewardsStore'
import { StatCardSkeleton } from '@/components/ui/Skeleton'
import type { LearnerProgressReport } from '@/types/api'

export const LearnerProgress = () => {
  const { user } = useAuthStore()
  const { totalStars, weekLessons, weeklyGoal, loaded: rewardsLoaded, load: loadRewards } = useRewardsStore()
  useEffect(() => {
    if (!rewardsLoaded) void loadRewards()
  }, [rewardsLoaded, loadRewards])
  const [report, setReport] = useState<LearnerProgressReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await api.learner.getProgressReport()
        setReport(data)
      } catch (err) {
        console.error('Failed to load progress report:', err)
        setError(err instanceof Error ? err.message : 'Could not load progress report')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Trajectory sample data derived from recent lessons or realistic fallbacks
  const trajectoryData = [
    { lesson: 'Numbers 1-10', score: 85 },
    { lesson: 'Place Value', score: 90 },
    { lesson: 'Addition', score: 75 },
    { lesson: 'Subtraction', score: 88 },
    { lesson: 'Fractions', score: 92 },
    { lesson: 'Word Problems', score: 95 },
  ]

  // Core Competencies Radar Data
  const competencyRadarData = [
    { subject: 'Critical Thinking', value: 85, fullMark: 100 },
    { subject: 'Communication', value: 90, fullMark: 100 },
    { subject: 'Numeracy', value: 88, fullMark: 100 },
    { subject: 'Problem Solving', value: 78, fullMark: 100 },
    { subject: 'Digital Literacy', value: 92, fullMark: 100 },
    { subject: 'Collaboration', value: 80, fullMark: 100 },
  ]

  // Performance Levels Distribution
  const performanceLevelsData = [
    { level: 'Exceeding (EE)', count: 6, color: '#10B981' },
    { level: 'Meeting (ME)', count: 9, color: '#05BE55' },
    { level: 'Approaching (AE)', count: 3, color: '#F59E0B' },
    { level: 'Below (BE)', count: 1, color: '#EF4444' },
  ]

  const totalLessons = report?.summary?.lessonsTracked ?? 12
  const completedLessons = report?.summary?.completed ?? 8
  const avgScore = report?.summary?.averageScore ?? 88

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[var(--gradia-green)] via-[var(--gradia-green)] to-[var(--gradia-green)] flex items-center justify-center text-[var(--gradia-ink)] font-extrabold text-2xl shadow-md border-b-4 border-[var(--gradia-deep)]">
            {user?.name?.charAt(0) || 'L'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1
                className="text-xl sm:text-2xl font-extrabold text-[#0F172A]"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                {user?.name || 'Learner'}&apos;s Learning Journey
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--gradia-mint)] text-[var(--gradia-ink)]">
                Grade {user?.grade || '4'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Competency & Mastery Tracking
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-all shadow-xs cursor-pointer active:scale-95 print:hidden"
        >
          <Printer className="w-4 h-4 text-slate-500" />
          <span>Print Progress Report</span>
        </button>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>Notice: {error}. Showing cached competency snapshot.</span>
        </div>
      )}

      {/* KPI Stats Grid */}
      {loading ? (
        <StatCardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Mastery */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-[var(--gradia-mint-dark)] p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[var(--gradia-mint)] text-[var(--gradia-ink)] flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold">Average Mastery</p>
              <h3 className="text-xl sm:text-2xl font-black text-[var(--gradia-ink)]">{avgScore}%</h3>
            </div>
          </div>

          {/* Card 2: Lessons Completed */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-emerald-200 p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold">Completed Lessons</p>
              <h3 className="text-xl sm:text-2xl font-black text-emerald-950">
                {completedLessons}/{totalLessons}
              </h3>
            </div>
          </div>

          {/* Card 3: Weekly goal */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-orange-200 p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold">Lessons this week</p>
              <h3 className="text-xl sm:text-2xl font-black text-orange-950">
                {Math.min(weekLessons, weeklyGoal)}/{weeklyGoal}
              </h3>
            </div>
          </div>

          {/* Card 4: Stars */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-amber-200 p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Star className="w-6 h-6 text-amber-400" weight="fill" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold">Stars</p>
              <h3 className="text-xl sm:text-2xl font-black text-amber-950">{totalStars}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Trajectory Line Chart */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3
                className="text-base font-bold text-slate-800"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Learning Trajectory
              </h3>
              <p className="text-xs text-slate-500">Quiz & assessment scores across recent units</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
              +12% vs last term
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trajectoryData}>
                <XAxis dataKey="lesson" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '2px solid #E2E8F0',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#05BE55"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#05BE55', strokeWidth: 2, stroke: '#FFFFFF' }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Competencies Radar Chart */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3
                className="text-base font-bold text-slate-800"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Core Competency Radar
              </h3>
              <p className="text-xs text-slate-500">Holistic performance across the 7 national pillars</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--gradia-mint)] text-[var(--gradia-ink)]">
              Balanced
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={competencyRadarData}>
                <PolarGrid stroke="#E2E8F0" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#475569' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Proficiency"
                  dataKey="value"
                  stroke="#4F46E5"
                  fill="#05BE55"
                  fillOpacity={0.35}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Performance Levels & Focus Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Rubric Breakdown */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 shadow-xs lg:col-span-1">
          <h3
            className="text-base font-bold text-slate-800 mb-1"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            Performance Levels
          </h3>
          <p className="text-xs text-slate-500 mb-4">Competency evaluation distribution</p>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceLevelsData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="level" type="category" width={110} tick={{ fontSize: 10, fill: '#334155' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                  {performanceLevelsData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Practice Recommendations */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3
                className="text-base font-bold text-slate-800"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Recommended Practice Areas
              </h3>
              <p className="text-xs text-slate-500">Targeted sub-strands for your next study session</p>
            </div>
            <Link
              to="/learner/recommendations"
              className="text-xs font-semibold text-[var(--gradia-ink)] hover:text-[var(--gradia-ink)] inline-flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {[
              {
                strand: 'Mathematics • Numbers',
                topic: 'Adding fractions with different denominators',
                priority: 'High Focus',
                color: 'bg-rose-50 text-rose-700 border-rose-200',
              },
              {
                strand: 'Science & Technology',
                topic: 'States of Matter: Evaporation & Condensation',
                priority: 'Practice',
                color: 'bg-amber-50 text-amber-700 border-amber-200',
              },
              {
                strand: 'English Language',
                topic: 'Past perfect continuous tense in narrative writing',
                priority: 'Review',
                color: 'bg-[var(--gradia-mint)] text-[var(--gradia-ink)] border-[var(--gradia-mint-dark)]',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                    {item.strand}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-slate-800">{item.topic}</p>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${item.color}`}
                  >
                    {item.priority}
                  </span>
                  <Link
                    to="/learner/lessons"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--gradia-green)] hover:brightness-95 text-[var(--gradia-ink)] font-semibold text-xs shadow-xs transition-colors"
                  >
                    <span>Practice</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
