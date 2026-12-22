import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { isSampleMode, withSample, type LessonState } from './home/parentHomeData'
import { BackLink, Dock, LoadError, Skeleton, Stage, useChildHome } from './home/parentParts'

const GOING_WELL: { state: LessonState; title: string }[] = [
  { state: 'way', title: 'On its way' },
  { state: 'mastered', title: 'Mastered' },
]

/** One subject for one child: the most urgent lesson and its mistakes, Next to the one after, then what is going well. */
export const ParentSubject = () => {
  const { childId, subject: subjectKey } = useParams()
  const sample = isSampleMode(useLocation().search)
  const [state, retry] = useChildHome(childId)
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [issue, setIssue] = useState(0)

  if (state.status === 'loading') return <Stage><Skeleton /></Stage>
  if (state.status === 'error') return <Stage><LoadError message="We couldn't load this subject." onRetry={retry} /></Stage>
  const home = state.status === 'ready' ? state.home : null
  const subject = home?.subjects.find((item) => item.key === subjectKey)
  const back = withSample('/parent', sample)
  if (!home || !subject) {
    return (
      <Stage>
        <BackLink to={back} label="Back" />
        <div className="ph-center"><h1 className="ph-h">Nothing here yet</h1><p className="ph-sub">This subject has no lessons started.</p></div>
        <Dock label="Back to home" to={back} arrow={false} />
      </Stage>
    )
  }

  const name = home.child.name
  const base = `/parent/child/${childId}/subject/${subject.key}`
  // The report lists gaps from the most recently practised topic first; it carries no other measure of urgency.
  const count = subject.gaps.length
  const index = issue < count ? issue : 0
  const lesson = subject.gaps[index]
  const mistakes = [...(subject.mistakes?.[lesson] || [])].sort((a, b) => b.count - a.count)
  const sentence = count
    ? count === 1
      ? `${name} needs your help with one lesson.`
      : `${name} needs your help with ${count} lessons. Take one at a time.`
    : !subject.started
      ? `${name} has not started ${subject.name} yet.`
      : home.report?.practiceDays === 0
        ? `${name} has not practised this week, so nothing new shows here.`
        : `Nothing from this week's practice needs your help. ${name} can carry on.`
  const reportTo = withSample(`${base}/report`, sample)
  const reportLabel = `Download ${name}'s ${subject.name} report`

  return (
    <Stage>
      <BackLink to={back} label="Back to home" />
      <h1 className="ph-h" style={{ marginTop: 8 }}>{subject.name}</h1>
      <p className="ph-sub">{sentence}</p>

      {count > 0 && (
        <section className="ph-group" aria-live="polite">
          <h2 className="ph-grouphead">Needs help{count > 1 ? ` · ${index + 1} of ${count}` : ''}</h2>
          <h3 className="ph-h ph-h-issue ph-yellow">{lesson}</h3>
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
          {count > 1 && (
            <button type="button" className="ph-more" onClick={() => setIssue((index + 1) % count)}>
              {index + 1 < count ? `Next: ${subject.gaps[index + 1]}` : 'Back to the first'}
            </button>
          )}
        </section>
      )}

      {GOING_WELL.map((group) => {
        const lessons = subject.lessons.filter((item) => item.state === group.state && !subject.gaps.includes(item.title))
        if (!lessons.length) return null
        const expanded = open[group.state]
        const shown = expanded ? lessons : lessons.slice(0, 5)
        return (
          <section key={group.state} className="ph-group" aria-label={group.title}>
            <h2 className="ph-grouphead">{group.title} · {lessons.length}</h2>
            {shown.map((item, i) => (
              <div key={`${item.title}-${i}`} className="ph-lesson" style={{ cursor: 'default' }}><span>{item.title}</span></div>
            ))}
            {lessons.length > 5 && !expanded && (
              <button type="button" className="ph-more" onClick={() => setOpen((current) => ({ ...current, [group.state]: true }))}>
                Show {lessons.length - 5} more
              </button>
            )}
          </section>
        )
      })}

      {count > 0 ? (
        <Dock
          label="See how to help"
          sub={lesson}
          to={withSample(`${base}/stuck?lesson=${index}`, sample)}
          ghost={<Link to={reportTo} className="ph-ghost">{reportLabel}</Link>}
        />
      ) : (
        <Dock label={reportLabel} to={reportTo} arrow={false} />
      )}
    </Stage>
  )
}
