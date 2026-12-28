import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import type { CSSProperties } from 'react'
import '@/styles/learner-states.css'

export interface ScorePoint {
  title: string
  score: number
}

const colourFor = (score: number) => (score >= 80 ? '#05BE55' : score >= 60 ? '#FFC81E' : '#14111F')

const KEY = [
  { score: 80, label: 'Green: 80% or more' },
  { score: 60, label: 'Yellow: 60% to 79%' },
  { score: 0, label: 'Black: below 60%' },
]

/** Recent lesson scores: rounded bars in brand colours, no grid lines. Columns, or rows when the card is narrow. */
export const ScoresChart = ({ points }: { points: ScorePoint[] }) => (
  <div className="ls-chart">
    <p className="ls-chart-h">Scores from your latest lessons</p>
    <ul className="ls-chart-key">
      {KEY.map((k) => (
        <li key={k.score}>
          <i style={{ background: colourFor(k.score) }} aria-hidden />
          {k.label}
        </li>
      ))}
    </ul>
    <ol className="ls-bars">
      {points.map((p, i) => (
        <li key={i} style={{ '--score': p.score, '--bar': colourFor(p.score) } as CSSProperties}>
          <span className="ls-bar-t"><Fx text={p.title} /></span>
          <span className="ls-bar-plot">
            <b>{p.score}%</b>
            <i aria-hidden />
          </span>
        </li>
      ))}
    </ol>
  </div>
)
