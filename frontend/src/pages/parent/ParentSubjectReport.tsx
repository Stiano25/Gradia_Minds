import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { isSampleMode, loadWalkthrough, withSample, type SubjectSummary, type WalkthroughData } from './home/parentHomeData'
import { BackLink, Dock, LoadError, Skeleton, Stage, useChildHome } from './home/parentParts'

/** Longest a step-by-step section can be: never more than two stuck lessons get their own pages. */
const MAX_STEP_LESSONS = 2

const formatDay = (iso: string) =>
  new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))

const Brand = ({ name, subject, page, pages }: { name: string; subject: string; page: number; pages: number }) => (
  <div className="rp-brand">
    <Logo variant="horizontal" tone="light" alt="Gradia Minds" />
    <span className="ph-num">{name} · {subject} · {page} of {pages}</span>
  </div>
)

const Stub = ({ children }: { children: string }) => <p className="rp-stub">{children}</p>

/**
 * Per-subject report in design B: white A4 pages, one idea per page, printed or saved with
 * the browser's Print > Save as PDF. Sections whose data does not exist yet are dashed boxes
 * (see the build log); nothing is invented for real families.
 */
export const ParentSubjectReport = () => {
  const { childId, subject: subjectKey } = useParams()
  const sample = isSampleMode(useLocation().search)
  const [state, retry] = useChildHome(childId)
  const [steps, setSteps] = useState<(WalkthroughData | null)[] | null>(null)

  const home = state.status === 'ready' ? state.home : null
  const subject: SubjectSummary | undefined = home?.subjects.find((item) => item.key === subjectKey)
  const name = home?.child.name || ''

  useEffect(() => {
    if (!subject || !name) return
    let active = true
    Promise.all(subject.gaps.slice(0, MAX_STEP_LESSONS).map((lesson) => loadWalkthrough(name, lesson, sample)))
      .then((result) => { if (active) setSteps(result) })
    return () => { active = false }
  }, [subject, name, sample])

  const subjectPath = withSample(`/parent/child/${childId}/subject/${subjectKey}`, sample)
  if (state.status === 'loading' || (subject && !steps)) return <Stage wide><Skeleton /></Stage>
  if (state.status === 'error') return <Stage wide><LoadError message="We couldn't build this report." onRetry={retry} /></Stage>
  if (!home || !subject) {
    return (
      <Stage wide>
        <div className="ph-center"><h1 className="ph-h">No report yet</h1><p className="ph-sub">There are no lessons in this subject to report on.</p></div>
        <Dock label="Back to home" to={withSample('/parent', sample)} arrow={false} />
      </Stage>
    )
  }

  const report = home.report
  const period = report ? `${formatDay(report.weekStart)} to ${formatDay(report.weekEnd)}` : ''
  const gapLessons = subject.gaps.slice(0, MAX_STEP_LESSONS)
  const byState = (state: 'help' | 'way' | 'mastered') => subject.lessons.filter((lesson) => lesson.state === state)
  const sentence = subject.gaps.length
    ? `In ${subject.name}, ${name} is working hard on ${subject.gaps.slice(0, 2).join(' and ')}.`
    : subject.started
      ? `${name} has started ${subject.started} ${subject.name} lesson${subject.started === 1 ? '' : 's'} and mastered ${subject.mastered}.`
      : `${name} has not started ${subject.name} yet.`

  // One page each: cover, topics, clicked, step-by-step + together per lesson, covered, teacher.
  const pages = 5 + gapLessons.length * 2
  let n = 0
  const brand = () => <Brand name={name} subject={subject.name} page={++n} pages={pages} />

  return (
    <Stage wide>
      <div className="ph-noprint ph-top"><BackLink to={subjectPath} label={`Back to ${subject.name}`} /></div>

      <section className="rp-page" aria-label="The report in one sentence">
        {brand()}
        <p className="rp-small">{period}</p>
        <h1 className="rp-h1">{name}&rsquo;s {subject.name} report</h1>
        <p className="rp-lead">{sentence}</p>
        <p className="rp-small" style={{ marginTop: 24 }}>Inside: by topic, what clicked, {gapLessons.length ? 'step-by-step help and a page to do together, ' : ''}everything covered, and a page for the teacher.</p>
      </section>

      <section className="rp-page" aria-label="By topic">
        {brand()}
        <h2 className="rp-h2">{subject.name} by topic</h2>
        {subject.topics.length ? (
          <ul className="rp-list">
            {subject.topics.map((topic) => (
              <li key={topic.name}>
                <b>{topic.name}</b>
                <br />
                {topic.status === 'likely_gap'
                  ? <span className="rp-hl">Needs help: {topic.gaps.join(', ') || topic.name}</span>
                  : topic.status === 'on_track'
                    ? <span className="rp-green">Going well</span>
                    : <span>Not enough practice yet to tell</span>}
              </li>
            ))}
          </ul>
        ) : (
          <Stub>No topic has been practised this week, so there is nothing to say by topic yet.</Stub>
        )}
      </section>

      <section className="rp-page" aria-label="What clicked">
        {brand()}
        <h2 className="rp-h2">What clicked</h2>
        {byState('mastered').length ? (
          <>
            <p className="rp-small" style={{ marginTop: 0 }}>Mastered so far:</p>
            <ul className="rp-list">{byState('mastered').map((lesson) => <li key={lesson.title}>{lesson.title}</li>)}</ul>
          </>
        ) : (
          <p className="rp-lead" style={{ marginTop: 0 }}>Nothing is mastered yet. Mastered means right on every check, spread over weeks.</p>
        )}
        <Stub>STUB: wins by date (Unstuck, newly learned) and one real question for each win are not in the report yet.</Stub>
      </section>

      {gapLessons.map((lesson, i) => {
        const data = steps?.[i] || null
        return (
          <div key={lesson} style={{ display: 'contents' }}>
            <section className="rp-page" aria-label={`Step by step: ${lesson}`}>
              {brand()}
              <h2 className="rp-h2">Step by step: {lesson}</h2>
              {data ? (
                <>
                  <p className="rp-small" style={{ marginTop: 0 }}>The question</p>
                  <p className="rp-math">{data.question}</p>
                  <p className="rp-small">How {name}&rsquo;s answer comes about (rebuilt from the answer, not {name}&rsquo;s own writing)</p>
                  {data.wrongLines.map((line, k) => <p key={line} className="rp-math">{k === data.wrongMark ? <span className="rp-hl">{line}</span> : line}</p>)}
                  <p className="rp-small">Why: {data.rule}</p>
                  <p className="rp-small">The right way</p>
                  {data.fixLines.map((line, k) => <p key={line} className={`rp-math ${k === data.fixLines.length - 1 ? 'rp-green' : ''}`}>{line}</p>)}
                </>
              ) : (
                <Stub>STUB: the question, the working and the worked fix for this lesson are not available to parents yet.</Stub>
              )}
            </section>
            <section className="rp-page" aria-label={`Do this together: ${lesson}`}>
              {brand()}
              <h2 className="rp-h2">Do this together</h2>
              {data ? (
                <>
                  <p className="rp-lead" style={{ marginTop: 0 }}>{data.ask}</p>
                  {data.practice.map((item, k) => (
                    <div key={item.q}>
                      <p className="rp-math">{k + 1}. {item.q}</p>
                      <div className="rp-line" />
                    </div>
                  ))}
                  <p className="rp-upside">Answers: {data.practice.map((item) => item.a).join(' · ')}</p>
                </>
              ) : (
                <>
                  <p className="rp-lead" style={{ marginTop: 0 }}>Ask {name} to say out loud how they work out a {lesson} question, one step at a time. Listen first. Don&rsquo;t correct yet.</p>
                  <Stub>STUB: practice questions on this step, with space to write, are not available yet.</Stub>
                </>
              )}
            </section>
          </div>
        )
      })}

      <section className="rp-page" aria-label="Everything covered">
        {brand()}
        <h2 className="rp-h2">Everything covered</h2>
        {subject.lessons.length ? (
          <ul className="rp-list">
            {subject.lessons.map((lesson) => (
              <li key={`${lesson.state}-${lesson.title}`} className="rp-row" style={{ border: 0 }}>
                <span>{lesson.title}</span>
                <b className={lesson.state === 'mastered' ? 'rp-green' : ''}>
                  {lesson.state === 'help' ? 'Needs help' : lesson.state === 'mastered' ? 'Mastered' : 'On its way'}
                </b>
              </li>
            ))}
          </ul>
        ) : (
          <Stub>No lessons have been started in this subject yet.</Stub>
        )}
        <Stub>STUB: one real question per lesson and how it went are not available yet.</Stub>
      </section>

      <section className="rp-page" aria-label="For the teacher">
        {brand()}
        <h2 className="rp-h2">For the teacher</h2>
        <p className="rp-small" style={{ marginTop: 0 }}>What {name} practised on Gradia. It stands beside school work and does not compare with a class.</p>
        <dl className="rp-def">
          <dt>Gets it right on their own</dt>
          <dd>Answers correctly without help. STUB: Gradia cannot tell this apart from the next one yet, so no lessons are listed here.</dd>
          <dt>Still right weeks later</dt>
          <dd>Stayed correct on checks spread over weeks.</dd>
        </dl>
        <ul className="rp-list">{byState('mastered').map((lesson) => <li key={lesson.title}>{lesson.title}</li>)}</ul>
        <dl className="rp-def"><dt>Working on it now</dt><dd>Started, and still being practised.</dd></dl>
        <ul className="rp-list">{byState('way').map((lesson) => <li key={lesson.title}>{lesson.title}</li>)}</ul>
        <dl className="rp-def"><dt>Revising</dt><dd>Went wrong more than once, so it is being taught again.</dd></dl>
        <ul className="rp-list">{byState('help').map((lesson) => <li key={lesson.title}>{lesson.title}</li>)}</ul>
      </section>

      <p className="ph-note ph-noprint" style={{ textAlign: 'center', marginTop: 20 }}>In the print window, choose Save as PDF.</p>
      <Dock
        label={`Download ${name}'s ${subject.name} report`}
        onClick={() => window.print()}
        arrow={false}
        ghost={<Link to={subjectPath} className="ph-ghost">Back</Link>}
      />
    </Stage>
  )
}
