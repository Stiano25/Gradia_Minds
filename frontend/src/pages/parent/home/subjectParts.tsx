import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { useState } from 'react'
import type { ChildHome, LessonState, SubjectSummary } from './parentHomeData'

const GOING_WELL: { state: LessonState; title: string }[] = [
  { state: 'way', title: 'On its way' },
  { state: 'mastered', title: 'Mastered' },
]

export const goingWellOf = (subject: SubjectSummary) =>
  subject.lessons.filter((item) => item.state !== 'help' && !subject.gaps.includes(item.title))

export const subjectSentence = (home: ChildHome, subject: SubjectSummary) => {
  const name = home.child.name
  const count = subject.gaps.length
  if (count) {
    return count === 1
      ? `${name} needs your help with one lesson.`
      : `${name} needs your help with ${count} lessons. Take one at a time.`
  }
  if (!subject.started) return `${name} has not started ${subject.name} yet.`
  return home.report?.practiceDays === 0
    ? `${name} has not practised this week, so nothing new shows here.`
    : `Nothing from this week's practice needs your help. ${name} can carry on.`
}

/** The lesson that needs help now, its grouped mistakes, and Next to the one after. */
export const NeedsHelp = ({ name, subject, index, onNext }: { name: string; subject: SubjectSummary; index: number; onNext: () => void }) => {
  const count = subject.gaps.length
  if (!count) return null
  const lesson = subject.gaps[index]
  const mistakes = [...(subject.mistakes?.[lesson] || [])].sort((a, b) => b.count - a.count)
  return (
    <section className="ph-group" aria-live="polite">
      <h2 className="ph-grouphead">Needs help{count > 1 ? ` · ${index + 1} of ${count}` : ''}</h2>
      <h3 className="ph-h ph-h-issue ph-yellow"><Fx text={lesson} /></h3>
      {mistakes.length > 0 && (
        <ul className="ph-mistakes" aria-label={`Mistakes ${name} keeps making`}>
          {mistakes.map((mistake) => (
            <li key={mistake.label} className="ph-lesson">
              <span>{mistake.label}</span>
              <b className="ph-num">×{mistake.count}</b>
            </li>
          ))}
        </ul>
      )}
      {mistakes.length > 0 && subject.mistakesFrom?.[lesson] && (
        <p className="ph-seen">Seen in {name}&rsquo;s answers on <Fx text={subject.mistakesFrom[lesson]} />.</p>
      )}
      {count > 1 && (
        <button type="button" className="ph-more" onClick={onNext}>
          {index + 1 < count ? `Next: ${subject.gaps[index + 1]}` : 'Back to the first'}
        </button>
      )}
    </section>
  )
}

export const GoingWell = ({ subject }: { subject: SubjectSummary }) => {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  return (
    <>
      {GOING_WELL.map((group) => {
        const lessons = goingWellOf(subject).filter((item) => item.state === group.state)
        if (!lessons.length) return null
        const expanded = open[group.state]
        const shown = expanded ? lessons : lessons.slice(0, 5)
        return (
          <section key={group.state} className="ph-group" aria-label={group.title}>
            <h2 className="ph-grouphead">{group.title} · {lessons.length}</h2>
            {shown.map((item, i) => (
              <div key={`${item.title}-${i}`} className="ph-lesson" style={{ cursor: 'default' }}><span><Fx text={item.title} /></span></div>
            ))}
            {lessons.length > 5 && !expanded && (
              <button type="button" className="ph-more" onClick={() => setOpen((current) => ({ ...current, [group.state]: true }))}>
                Show {lessons.length - 5} more
              </button>
            )}
          </section>
        )
      })}
    </>
  )
}
