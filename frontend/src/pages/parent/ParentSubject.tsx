import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { isSampleMode, withSample, type LessonState } from './home/parentHomeData'
import { BackLink, Dock, LoadError, Skeleton, Stage, useChildHome } from './home/parentParts'

const GROUPS: { state: LessonState; title: string }[] = [
  { state: 'help', title: 'Needs help' },
  { state: 'way', title: 'On its way' },
  { state: 'mastered', title: 'Mastered' },
]

/** One subject for one child: the sentence, the lessons in three plain groups, and the way to the walk-through or report. */
export const ParentSubject = () => {
  const { childId, subject: subjectKey } = useParams()
  const sample = isSampleMode(useLocation().search)
  const [state, retry] = useChildHome(childId)
  const [open, setOpen] = useState<Record<string, boolean>>({})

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
  const sentence = subject.gaps.length
    ? `${subject.gaps[0]} needs help.`
    : subject.started
      ? `${subject.started} lesson${subject.started === 1 ? '' : 's'} started, ${subject.mastered} mastered.`
      : `Nothing started in ${subject.name} yet.`
  const reportTo = withSample(`${base}/report`, sample)
  const reportLabel = `Download ${name}'s ${subject.name} report`

  return (
    <Stage>
      <BackLink to={back} label="Back to home" />
      <h1 className="ph-h" style={{ marginTop: 8 }}>{subject.name}</h1>
      <p className="ph-sub">{sentence}</p>

      {GROUPS.map((group) => {
        const lessons = subject.lessons.filter((lesson) => lesson.state === group.state)
        if (!lessons.length) return null
        const expanded = open[group.state]
        const shown = expanded ? lessons : lessons.slice(0, 5)
        return (
          <section key={group.state} className="ph-group" aria-label={group.title}>
            <h2 className="ph-grouphead">{group.title} · {lessons.length}</h2>
            {shown.map((lesson, index) =>
              group.state === 'help' ? (
                <Link key={lesson.title} to={withSample(`${base}/stuck?lesson=${subject.gaps.indexOf(lesson.title)}`, sample)} className="ph-lesson">
                  <span className="ph-yellow">{lesson.title}</span>
                  <ChevronRight className="ph-chev" aria-hidden="true" />
                </Link>
              ) : (
                <div key={`${lesson.title}-${index}`} className="ph-lesson" style={{ cursor: 'default' }}><span>{lesson.title}</span></div>
              ),
            )}
            {lessons.length > 5 && !expanded && (
              <button type="button" className="ph-more" onClick={() => setOpen((current) => ({ ...current, [group.state]: true }))}>
                Show {lessons.length - 5} more
              </button>
            )}
          </section>
        )
      })}

      {subject.gaps.length > 0 ? (
        <Dock
          label={`Walk through ${subject.gaps[0]}`}
          to={withSample(`${base}/stuck?lesson=0`, sample)}
          ghost={<Link to={reportTo} className="ph-ghost">{reportLabel}</Link>}
        />
      ) : (
        <Dock label={reportLabel} to={reportTo} arrow={false} />
      )}
    </Stage>
  )
}
