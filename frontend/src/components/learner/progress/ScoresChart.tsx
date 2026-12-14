import { useEffect, useState } from 'react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import '@/styles/learner-states.css'

export interface ScorePoint {
  title: string
  score: number
}

const colourFor = (score: number) => (score >= 80 ? '#05BE55' : score >= 60 ? '#FFC81E' : '#14111F')
const short = (title: string) => (title.length > 12 ? `${title.slice(0, 11)}…` : title)

/** Recent lesson scores: rounded bars in brand colours, no grid lines. */
const useNarrow = () => {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 560)
  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 560)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return narrow
}

export const ScoresChart = ({ points }: { points: ScorePoint[] }) => {
  const narrow = useNarrow()
  return (
  <div className="ls-chart">
    <p className="ls-chart-h">Scores from your latest lessons</p>
    <div className="ls-chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 8, left: narrow ? 22 : 8, bottom: 0 }} barCategoryGap="22%">
          <XAxis dataKey="title" tickFormatter={short} {...(narrow ? { angle: -40, textAnchor: 'end' as const, height: 56 } : {})} tick={{ fontSize: 11, fill: '#4A465C' }} axisLine={false} tickLine={false} interval={0} />
          <YAxis domain={[0, 100]} hide />
          <Tooltip
            cursor={{ fill: 'rgba(20,17,31,0.04)' }}
            formatter={(value) => [`${value}%`, 'Score']}
            contentStyle={{ background: '#14111F', border: 0, borderRadius: 12, color: '#fff', fontSize: 12 }}
            labelStyle={{ color: '#fff', fontWeight: 600 }}
            itemStyle={{ color: '#fff' }}
          />
          <Bar dataKey="score" radius={[8, 8, 8, 8]} maxBarSize={44}>
            {points.map((p, i) => (
              <Cell key={i} fill={colourFor(p.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
  )
}
