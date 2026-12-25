import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { Avatar } from '@/components/avatars'
import { Logo } from '@/components/brand/Logo'
import { isSampleMode, loadWalkthrough, withSample, type SubjectSummary, type SampleWalkthrough } from './home/parentHomeData'
import { BackLink, Dock, LoadError, Marked, Maths, Skeleton, Stage, useChildHome } from './home/parentParts'
import { GhostButton } from '@/components/ui/MainButton'

/** Longest a step-by-step section can be: never more than two stuck lessons get their own pages. */
const MAX_STEP_LESSONS = 2

const formatDay = (iso: string) =>
  new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))
const formatMonth = (iso: string) => new Intl.DateTimeFormat('en-KE', { month: 'long', year: 'numeric' }).format(new Date(iso))

const joinNames = (items: string[]) =>
  items.length < 2 ? items[0] || '' : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

interface Page {
  key: string
  /** Small line at the top of the page, after "n of N". */
  label: string
  /** Heading and line in the contents list on the first page. */
  group: string
  entry: string
  note?: string
  body: ReactNode
}

/**
 * Per-subject report in design B: white A4 pages, one idea per page, printed or saved with
 * the browser's Print > Save as PDF. A page or section whose data does not exist is left out;
 * nothing is invented for real families.
 */
export const ParentSubjectReport = () => {
  const { childId, subject: subjectKey } = useParams()
  const sample = isSampleMode(useLocation().search)
  const [state, retry] = useChildHome(childId)
  const [steps, setSteps] = useState<(SampleWalkthrough | null)[] | null>(null)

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
  const gapLessons = subject.gaps.slice(0, MAX_STEP_LESSONS)
  const byState = (wanted: 'help' | 'way' | 'mastered') => subject.lessons.filter((lesson) => lesson.state === wanted)
  const mastered = byState('mastered')

  // Page order is fixed first, so that the topic page can point at the pages that help.
  const keys = [
    'cover',
    ...(subject.topics.length ? ['topics'] : []),
    ...(mastered.length ? ['clicked'] : []),
    ...gapLessons.flatMap((_, i) => [...(steps?.[i] ? [`step-${i}`] : []), `together-${i}`]),
    ...(subject.lessons.length ? ['covered', 'teacher'] : []),
  ]
  const pageOf = (key: string) => keys.indexOf(key) + 1
  const helpPages = (lessons: string[]) => {
    const found = gapLessons.flatMap((lesson, i) =>
      lessons.includes(lesson) ? [`step-${i}`, `together-${i}`].map(pageOf).filter(Boolean) : [])
    return found.length ? ` ${found.length === 1 ? 'Page' : 'Pages'} ${joinNames(found.map(String))}.` : ''
  }

  const pages: Page[] = []

  if (subject.topics.length) {
    const needing = subject.topics.filter((topic) => topic.status === 'likely_gap').map((topic) => topic.name)
    const going = subject.topics.filter((topic) => topic.status === 'on_track').map((topic) => topic.name)
    pages.push({
      key: 'topics',
      label: 'Topic by topic, this week',
      group: `${subject.name} this week`,
      entry: 'Topic by topic',
      body: (
        <>
          <h2 className="rp-h1">
            {needing.length
              ? `${joinNames(needing.slice(0, 2))} ${needing.length > 1 ? 'need' : 'needs'} help.`
              : going.length ? `${joinNames(going.slice(0, 2))} ${going.length > 1 ? 'are' : 'is'} going well.` : 'Too early to tell.'}
          </h2>
          <p className="rp-lead">
            {needing.length
              ? 'A few minutes together here is the best use of your time.'
              : going.length ? `${name} is keeping up there. A little practice on most days keeps it that way.` : `A few more lessons will show how ${name} is doing.`}
          </p>
          <dl className="rp-topics">
            {subject.topics.map((topic) => (
              <div key={topic.name} className="rp-topic">
                <dt>{topic.name}</dt>
                <dd>
                  {topic.status === 'likely_gap'
                    ? <><span className="rp-hl">{joinNames(topic.gaps.length ? topic.gaps : [topic.name])}</span> {topic.gaps.length > 1 ? 'need' : 'needs'} help.{helpPages(topic.gaps)}</>
                    : topic.status === 'on_track'
                      ? `Going well. ${name} is keeping up here.`
                      : 'Too early to tell. A few more lessons will show.'}
                </dd>
              </div>
            ))}
          </dl>
        </>
      ),
    })
  }

  if (mastered.length) {
    pages.push({
      key: 'clicked',
      label: 'What clicked',
      group: 'What went well',
      entry: 'What clicked',
      body: (
        <>
          <h2 className="rp-h1"><Fx text={mastered[0].title} /> is mastered.</h2>
          <p className="rp-lead">Right on every check, spread over weeks. Worth a well done.</p>
          {mastered.length > 1 && (
            <>
              <p className="rp-cap">Also mastered</p>
              <ul className="rp-list">{mastered.slice(1).map((lesson) => <li key={lesson.title}><Fx text={lesson.title} /></li>)}</ul>
            </>
          )}
        </>
      ),
    })
  }

  gapLessons.forEach((lesson, i) => {
    const data = steps?.[i] || null
    if (data) {
      const answer = data.wrongLines[data.wrongLines.length - 1].split('=').pop()?.trim() || ''
      pages.push({
        key: `step-${i}`,
        label: `Needs help · ${lesson}`,
        group: 'Needs help',
        entry: `${lesson}: step by step`,
        body: (
          <>
            <h2 className="rp-h1">{data.fixTitle || data.rule}.</h2>
            <p className="rp-question"><Maths text={data.question} /></p>
            <div className="rp-cols">
              <div>
                <p className="rp-colhead">How {name} gets {answer}</p>
                {data.wrongLines.map((line, k) => (
                  <p key={line} className={`rp-math ${k === data.wrongMark ? 'rp-noted' : ''}`}>
                    {k === data.wrongMark ? <Marked text={line} note={data.wrongNote} /> : <Maths text={line} />}
                  </p>
                ))}
              </div>
              <div>
                <p className="rp-colhead">The right way</p>
                {data.fixLines.map((line) => <p key={line} className="rp-math rp-green"><Maths text={line} /></p>)}
              </div>
            </div>
            <p className="rp-small">
              Worked back from {name}&rsquo;s answer, {answer}.
              {data.tries && ` ${data.tries.wrong} of ${name}’s ${data.tries.total} tries went this way.`}
            </p>
          </>
        ),
      })
    }
    pages.push({
      key: `together-${i}`,
      label: `Do this together · ${lesson}`,
      group: 'Needs help',
      entry: `${lesson}: do this together`,
      note: data?.practice.length ? `${name} writes here` : undefined,
      body: data ? (
        <>
          <p className="rp-lead">Ask {name}</p>
          <h2 className="rp-ask">&ldquo;{data.askLine}&rdquo;</h2>
          {data.listenFor && (
            <p className="rp-lead rp-muted">
              Listen for {data.listenFor}.{pageOf(`step-${i}`) > 0 && ` If not, go through page ${pageOf(`step-${i}`)} together.`}
            </p>
          )}
          <div className="rp-practice">
            {data.practice.map((item, k) => (
              <div key={item.q}>
                <p className="rp-math">{k + 1}.&nbsp; <Maths text={item.q} /></p>
                <div className="rp-space" />
              </div>
            ))}
          </div>
          <p className="rp-upside">Answers: {data.practice.map((item, k) => <span key={item.q}>{k + 1}. <Maths text={item.a} /> </span>)}</p>
        </>
      ) : (
        <>
          <h2 className="rp-h1">Ask {name} to say out loud how they work out a <Fx text={lesson} /> question.</h2>
          <p className="rp-lead">Listen first. Don&rsquo;t correct yet.</p>
        </>
      ),
    })
  })

  if (subject.lessons.length) {
    const words = { help: 'Needs help', way: 'On its way', mastered: 'Mastered' } as const
    const teacherWords = { help: 'Working on it now', way: 'On its way', mastered: 'Still right weeks later' } as const
    pages.push({
      key: 'covered',
      label: 'Everything covered',
      group: 'Everything covered',
      entry: 'Every lesson so far',
      body: (
        <>
          <h2 className="rp-h1">Every lesson so far</h2>
          <p className="rp-lead">What {name} has worked on, and where each lesson stands.</p>
          <ul className="rp-list rp-gap">
            {subject.lessons.map((lesson) => (
              <li key={`${lesson.state}-${lesson.title}`} className="rp-row">
                <span><Fx text={lesson.title} /></span>
                <span className={`rp-pill is-${lesson.state}`}>{words[lesson.state]}</span>
              </li>
            ))}
          </ul>
        </>
      ),
    })
    pages.push({
      key: 'teacher',
      label: `For ${name}’s ${subject.name} teacher`,
      group: 'For the teacher',
      entry: `For ${name}’s ${subject.name} teacher`,
      note: 'Give this page to the teacher',
      body: (
        <>
          <h2 className="rp-h1">For {name}&rsquo;s {subject.name} teacher</h2>
          <p className="rp-lead">{name} practises {subject.name} at home on Gradia Minds. These are the lessons {name} has worked on.</p>
          <table className="rp-table">
            <thead><tr><th>Lesson</th><th>How {name} is doing</th></tr></thead>
            <tbody>
              {subject.lessons.map((lesson) => (
                <tr key={`${lesson.state}-${lesson.title}`}><td><Fx text={lesson.title} /></td><td>{teacherWords[lesson.state]}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="rp-small rp-legend">
            {byState('mastered').length > 0 && <span><b>Still right weeks later:</b> kept answering correctly on checks spread over weeks.</span>}
            {byState('help').length > 0 && <span><b>Working on it now:</b> practising this lesson, and it needs help at the moment.</span>}
            {byState('way').length > 0 && <span><b>On its way:</b> started, and still being practised.</span>}
          </p>
        </>
      ),
    })
  }

  // The first page says what the report means for the child, then lists what is inside.
  const headline = gapLessons.length
    ? `${name} needs your help with ${gapLessons.length === 1 ? `one ${subject.name} lesson` : `two ${subject.name} lessons`}.`
    : mastered.length
      ? `What ${name} mastered in ${subject.name} is staying learned.`
      : subject.started
        ? `${name} is still settling into ${subject.name}.`
        : `${name} has not started ${subject.name} yet.`
  const lead: ReactNode = gapLessons.length
    ? <>A few minutes together on {gapLessons.map((lesson, i) => <span key={lesson}>{i > 0 && ' and '}<span className="rp-hl"><Fx text={lesson} /></span></span>)} will help most.</>
    : subject.started
      ? 'Nothing needs your help right now. A little practice on most days keeps lessons fresh.'
      : 'One short lesson gets it going.'
  const groups = pages.reduce<{ group: string; items: Page[] }[]>((list, page) => {
    const last = list[list.length - 1]
    if (last?.group === page.group) last.items.push(page)
    else list.push({ group: page.group, items: [page] })
    return list
  }, [])
  pages.unshift({
    key: 'cover',
    label: subject.name,
    group: '',
    entry: '',
    body: (
      <>
        <div className="rp-hero">
          <span className="rp-avatar"><Avatar id={home.child.avatar || undefined} name={name} size={76} /></span>
          <h1 className="rp-h1">{headline}</h1>
        </div>
        <p className="rp-lead rp-left">{lead}</p>
        {report && <p className="rp-small rp-left">Week of {formatDay(report.weekStart)}</p>}
        {groups.map((group) => (
          <div key={group.group} className="rp-toc">
            <p className="rp-cap">{group.group}</p>
            {group.items.map((page) => (
              <p key={page.key} className="rp-toc-line">
                <b>{pageOf(page.key)}</b>
                <span><Fx text={page.entry} /></span>
                {page.note && <small>{page.note}</small>}
              </p>
            ))}
          </div>
        ))}
      </>
    ),
  })

  const footer = [name, subject.name, report && formatMonth(report.weekEnd)].filter(Boolean).join(' · ')

  return (
    <Stage wide>
      <div className="ph-noprint ph-top"><BackLink to={subjectPath} label={`Back to ${subject.name}`} /></div>

      {pages.map((page, i) => (
        <section key={page.key} className="rp-page" aria-label={page.label}>
          <div className="rp-progress" aria-hidden="true">{pages.map((item, k) => <i key={item.key} className={k === i ? 'is-on' : ''} />)}</div>
          <p className="rp-kicker ph-num">{i + 1} of {pages.length} · <Fx text={page.label} /></p>
          {page.body}
          <footer className="rp-foot">
            <Logo variant="horizontal" tone="light" alt="Gradia Minds" />
            <span>{footer}</span>
          </footer>
        </section>
      ))}

      <p className="ph-note ph-noprint" style={{ textAlign: 'center', marginTop: 20 }}>In the print window, choose Save as PDF.</p>
      <Dock
        label={`Download ${name}'s ${subject.name} report`}
        onClick={() => window.print()}
        arrow={false}
        ghost={<GhostButton to={subjectPath} className="ph-ghost">Back</GhostButton>}
      />
    </Stage>
  )
}
