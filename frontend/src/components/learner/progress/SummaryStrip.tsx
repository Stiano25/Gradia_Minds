import { Check, Star, Target } from 'lucide-react'
import '@/styles/learner-states.css'

interface SummaryStripProps {
  stars: number
  mastered: number
  weekDone: number
  weekGoal: number
}

/** Three big numbers: stars, lessons mastered, lessons this week. */
export const SummaryStrip = ({ stars, mastered, weekDone, weekGoal }: SummaryStripProps) => (
  <div className="ls-stats">
    <div className="ls-stat y">
      <span className="ls-stat-ic">
        <Star fill="currentColor" strokeWidth={1.5} aria-hidden />
      </span>
      <div>
        <div className="ls-stat-n">{stars}</div>
        <div className="ls-stat-l">Stars</div>
      </div>
    </div>
    <div className="ls-stat g">
      <span className="ls-stat-ic">
        <Check strokeWidth={3} aria-hidden />
      </span>
      <div>
        <div className="ls-stat-n">{mastered}</div>
        <div className="ls-stat-l">Lessons mastered</div>
      </div>
    </div>
    <div className="ls-stat k">
      <span className="ls-stat-ic">
        <Target strokeWidth={2.25} aria-hidden />
      </span>
      <div>
        <div className="ls-stat-n">
          {Math.min(weekDone, weekGoal)}
          <small>/{weekGoal}</small>
        </div>
        <div className="ls-stat-l">Lessons this week</div>
      </div>
    </div>
  </div>
)
