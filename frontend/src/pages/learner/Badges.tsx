import { BadgeCheck } from 'lucide-react'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { unitBadgeKey, useLearnerPath } from '@/hooks/useLearnerPath'
import { useAuthStore } from '@/store/useAuthStore'
import { useLearnerPathMap } from '@/hooks/useLearnerPathMap'
import { isGrade1to3 } from '@/lib/complexityBands'
import { StateEmpty, StateError } from '@/components/learner/catalog/PageStates'
import { BadgeCard, BadgesSkeleton, BadgeSummary } from '@/components/learner/catalog/BadgeParts'
import type { PathMapSection } from '@/types'
import '@/styles/learner-pages.css'

/* ---------- Grade 4 and up: unit badges ---------- */

const LegacyBadges = () => {
  // the path request can be slow; after 20 seconds show the retry state instead of the skeleton
  const { path, loading, error, refetch } = useLearnerPath({ timeoutMs: 20000 })

  // every unit that has lessons can be earned; earned ones come first
  const earned: { key: string; unitName: string; subjectName: string }[] = []
  const locked: { key: string; unitName: string; subjectName: string }[] = []
  for (const subject of path.subjects) {
    for (const strand of subject.strands) {
      for (const unit of strand.units) {
        const row = { key: unitBadgeKey(unit), unitName: unit.unitName, subjectName: subject.subjectName }
        if (unit.badgeEarned) earned.push(row)
        else if (unit.lessons.length > 0) locked.push(row)
      }
    }
  }
  const total = earned.length + locked.length

  return (
    <LearnerPage>
      {loading ? (
        <BadgesSkeleton label="Loading your badges" />
      ) : error && total === 0 ? (
        <div className="lp">
          <StateError title="We couldn't load your badges." onRetry={refetch} />
        </div>
      ) : total === 0 ? (
        <div className="lp">
          <StateEmpty
            icon={BadgeCheck}
            title="No badges yet."
            text="Finish every lesson in a unit to earn one."
            action={{ label: 'Start a lesson', to: '/learner' }}
          />
        </div>
      ) : (
        <div className="lp">
          <BadgeSummary
            won={earned.length}
            total={total}
            line={
              earned.length === 0
                ? 'Finish every lesson in a unit to earn one.'
                : earned.length === total
                  ? 'You earned every badge. Well done.'
                  : 'Finish a whole unit to earn the next one.'
            }
          />
          <ul data-badge-collection="true" className="lp-bgrid">
            {earned.map((b, i) => (
              <BadgeCard key={b.key} id={b.key} title={b.unitName} sub={b.subjectName} state="on" index={i} />
            ))}
            {locked.map((b, i) => (
              <BadgeCard key={b.key} id={b.key} title={b.unitName} sub={b.subjectName} state="off" index={earned.length + i} />
            ))}
          </ul>
        </div>
      )}
    </LearnerPage>
  )
}

/* ---------- Grades 1 to 3: engine map ---------- */

const isDone = (s: PathMapSection) => s.total > 0 && s.done === s.total

const EngineBadgesView = ({ sections, currentId }: { sections: PathMapSection[]; currentId: string | null }) => {
  const won = sections.filter(isDone).length
  const total = sections.length
  const byCur = currentId ? sections.findIndex((s) => s.steps.some((st) => st.id === currentId)) : -1
  const curIdx = byCur >= 0 && !isDone(sections[byCur]) ? byCur : sections.findIndex((s) => s.done < s.total)
  const current = curIdx >= 0 ? sections[curIdx] : null

  return (
    <div className="lp">
      <BadgeSummary won={won} total={total} line={current ? `Finish ${current.title} to win the next one.` : 'You won every badge. Well done.'} />
      <ul data-badge-collection="true" className="lp-bgrid">
        {sections.map((s, i) => {
          if (isDone(s)) return <BadgeCard key={s.key} id={s.key} title={s.title} state="on" index={i} />
          if (i === curIdx) return <BadgeCard key={s.key} id={s.key} title={s.title} state="now" index={i} progress={{ done: s.done, total: s.total }} />
          return <BadgeCard key={s.key} id={s.key} title={s.title} state="off" index={i} />
        })}
      </ul>
    </div>
  )
}

const EngineBadges = () => {
  const { data, loading, error, outOfScope, refetch } = useLearnerPathMap()
  if (outOfScope) return <LegacyBadges />
  return (
    <LearnerPage>
      {loading && !data ? (
        <BadgesSkeleton label="Loading your badges" />
      ) : error || !data ? (
        <div className="lp">
          <StateError title="We couldn't load your badges." onRetry={refetch} />
        </div>
      ) : (
        <EngineBadgesView sections={data.sections} currentId={data.currentStepId} />
      )}
    </LearnerPage>
  )
}

export const LearnerBadges = () => {
  const grade = useAuthStore((s) => s.user)?.grade
  return isGrade1to3(grade) ? <EngineBadges /> : <LegacyBadges />
}
