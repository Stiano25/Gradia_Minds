import { useState } from 'react'
import {
  Heart,
  Star,
  Clock,
  Sparkles,
  CheckCircle2,
  Printer,
  ChevronDown,
  TrendingUp,
  MessageCircle,
  Lightbulb,
  Award,
  Calendar,
  ShieldCheck,
} from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts'

interface ChildProfile {
  id: string
  name: string
  grade: string
  school: string
  teacherName: string
  weeklyStars: number
  streakDays: number
  studyHours: number
  masteryRate: number
  recentHighlights: string[]
  teacherNote: string
  homeActivityTip: string
  subjectScores: { subject: string; score: number; level: string; color: string }[]
}

const SAMPLE_CHILDREN: ChildProfile[] = [
  {
    id: 'child-1',
    name: 'Sarah Wanjiku',
    grade: 'Grade 4',
    school: 'Nairobi Primary Academy',
    teacherName: 'Ms. Wanjiku',
    weeklyStars: 28,
    streakDays: 4,
    studyHours: 3.5,
    masteryRate: 91,
    recentHighlights: [
      'Mastered adding fractions with common denominators',
      'Earned the "Quick Thinker" badge in Mathematics',
      'Completed the Science experiment on states of matter',
    ],
    teacherNote:
      'Sarah was exceptionally active this week during our Mathematics group exercises. She showed strong peer leadership in explaining fraction models to classmates.',
    homeActivityTip:
      'Involve Sarah in kitchen measurements this weekend (cups, grams, fractions of ingredients) to reinforce practical units!',
    subjectScores: [
      { subject: 'Mathematics', score: 94, level: 'Exceeding Expectations', color: '#6366F1' },
      { subject: 'Science & Tech', score: 88, level: 'Meeting Expectations', color: '#10B981' },
      { subject: 'English Language', score: 92, level: 'Exceeding Expectations', color: '#EC4899' },
      { subject: 'Kiswahili', score: 85, level: 'Meeting Expectations', color: '#F59E0B' },
      { subject: 'Creative Arts', score: 96, level: 'Exceeding Expectations', color: '#8B5CF6' },
    ],
  },
  {
    id: 'child-2',
    name: 'Kevin Otieno',
    grade: 'Grade 6',
    school: 'Nairobi Primary Academy',
    teacherName: 'Mr. Kamau',
    weeklyStars: 22,
    streakDays: 3,
    studyHours: 4.1,
    masteryRate: 85,
    recentHighlights: [
      'Completed Grade 6 Geometry challenge',
      'Consistently practiced Science revision past papers',
      '3-day continuous study streak maintained',
    ],
    teacherNote:
      'Kevin is making steady progress in algebra. Encouraging him to spend 15 minutes reviewing word problems each evening has boosted his test scores significantly.',
    homeActivityTip:
      'Ask Kevin to track and graph weekly electricity or water meter readings to practice real-life data collection and interpretation!',
    subjectScores: [
      { subject: 'Mathematics', score: 84, level: 'Meeting Expectations', color: '#6366F1' },
      { subject: 'Science & Tech', score: 90, level: 'Exceeding Expectations', color: '#10B981' },
      { subject: 'Social Studies', score: 86, level: 'Meeting Expectations', color: '#F59E0B' },
      { subject: 'English Language', score: 82, level: 'Meeting Expectations', color: '#EC4899' },
      { subject: 'Agriculture', score: 89, level: 'Meeting Expectations', color: '#10B981' },
    ],
  },
]

export const ParentDashboard = () => {
  const { user } = useAuthStore()
  const [selectedChildId, setSelectedChildId] = useState<string>(SAMPLE_CHILDREN[0].id)

  const activeChild =
    SAMPLE_CHILDREN.find((c) => c.id === selectedChildId) || SAMPLE_CHILDREN[0]

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Welcome & Child Selector Bar */}
      <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 flex items-center justify-center text-white shadow-md border-b-4 border-rose-700">
            <Heart className="w-7 h-7 fill-white text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1
                className="text-xl sm:text-2xl font-extrabold text-[#0F172A]"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                Welcome back, {user?.name || 'Parent'}!
              </h1>
              <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-100 text-pink-700">
                Parent & Guardian Portal
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Weekly progress snapshot and teacher recommendations for your children
            </p>
          </div>
        </div>

        {/* Child Selector & Print */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-56">
            <label htmlFor="child-select" className="sr-only">
              Select child
            </label>
            <select
              id="child-select"
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="w-full appearance-none px-4 py-2.5 rounded-2xl bg-slate-50 border-2 border-slate-200 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer pr-10"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              {SAMPLE_CHILDREN.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.name} ({child.grade})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-all shadow-xs cursor-pointer active:scale-95 shrink-0 print:hidden"
            title="Print weekly parent report"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Print Digest</span>
          </button>
        </div>
      </div>

      {/* Highlights & Child Overview */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        {/* Decorative background stars */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-amber-100">
              <Sparkles className="w-3.5 h-3.5" />
              Weekly Learning Highlight
            </div>
            <h2
              className="text-2xl sm:text-3xl font-extrabold tracking-tight"
              style={{ fontFamily: 'Fredoka, sans-serif' }}
            >
              {activeChild.name} is on fire this week! 🔥
            </h2>
            <p className="text-xs sm:text-sm text-amber-50 leading-relaxed font-medium">
              Completed 5 lessons with an overall mastery score of{' '}
              <strong className="text-white underline">{activeChild.masteryRate}%</strong>.
              Demonstrating great enthusiasm in Science and Creative Arts!
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-center px-4 py-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
              <p className="text-xs text-amber-100 font-semibold">Weekly Stars</p>
              <p className="text-2xl font-black mt-0.5">{activeChild.weeklyStars} ⭐</p>
            </div>
            <div className="text-center px-4 py-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
              <p className="text-xs text-amber-100 font-semibold">Study Streak</p>
              <p className="text-2xl font-black mt-0.5">{activeChild.streakDays} Days</p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-indigo-200 p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">Competency Rate</p>
            <h3 className="text-xl sm:text-2xl font-black text-indigo-950">
              {activeChild.masteryRate}%
            </h3>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-emerald-200 p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">Time on Platform</p>
            <h3 className="text-xl sm:text-2xl font-black text-emerald-950">
              {activeChild.studyHours}h
            </h3>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-amber-200 p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 fill-amber-400" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">Total Star Awards</p>
            <h3 className="text-xl sm:text-2xl font-black text-amber-950">
              {activeChild.weeklyStars}
            </h3>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-purple-200 p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">CBC Curriculum</p>
            <h3 className="text-sm sm:text-base font-black text-purple-950 truncate">
              {activeChild.grade} Standard
            </h3>
          </div>
        </div>
      </div>

      {/* Main Content: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Teacher Notes & Home Support Tip (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Teacher Observation Card */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-amber-200 p-5 sm:p-6 shadow-xs relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h3
                  className="text-base font-bold text-slate-800"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  Teacher Note from {activeChild.teacherName}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeChild.school} • Updated this week
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 mb-4">
              <p
                className="text-xs sm:text-sm text-amber-900 leading-relaxed font-medium italic"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                &ldquo;{activeChild.teacherNote}&rdquo;
              </p>
            </div>

            {/* Actionable Tip for Home */}
            <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-indigo-950">
                  How you can support at home this week:
                </h4>
                <p className="text-xs text-indigo-800 leading-relaxed font-medium">
                  {activeChild.homeActivityTip}
                </p>
              </div>
            </div>
          </div>

          {/* Subject Performance Breakdown */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3
                  className="text-base font-bold text-slate-800"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  Subject Competency Overview
                </h3>
                <p className="text-xs text-slate-500">
                  CBC evaluation bands across core learning areas
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                KICD CBC Compliant
              </span>
            </div>

            {/* Performance Bar Chart */}
            <div className="h-56 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeChild.subjectScores}>
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '16px',
                      border: '2px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                    {activeChild.subjectScores.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Subject Level Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {activeChild.subjectScores.map((s, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
                >
                  <span className="text-xs font-bold text-slate-700">{s.subject}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{s.score}%</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        s.score >= 90
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {s.level.split(' ')[0]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Milestones & Upcoming Schedule (1 Col) */}
        <div className="space-y-6">
          {/* Milestones Card */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <h3
                className="text-base font-bold text-slate-800"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Recent Milestones
              </h3>
            </div>

            <div className="space-y-2.5">
              {activeChild.recentHighlights.map((highlight, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-emerald-950 font-medium leading-relaxed">
                    {highlight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* School Term Calendar */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <h3
                className="text-base font-bold text-slate-800"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                School Schedule & Milestones
              </h3>
            </div>

            <div className="space-y-3">
              {[
                { date: 'Next Tuesday', title: 'Mid-term CBC Mathematics Quiz', type: 'Assessment' },
                { date: 'Friday, Oct 17', title: 'Science Project Showcase', type: 'Class Activity' },
                { date: 'End of Month', title: 'Teacher-Parent Virtual Check-in', type: 'Meeting' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-800">{item.title}</p>
                    <p className="text-[11px] text-slate-400">{item.date}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {item.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
