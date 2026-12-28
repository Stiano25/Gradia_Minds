import { useEffect, useState } from 'react'
import { loadWalkthrough, type ChildHome, type Moment, type SampleWalkthrough } from './parentHomeData'
import { Marked, Maths } from './parentParts'
import { GoingWell, NeedsHelp, goingWellOf } from './subjectParts'

/** The only sample lessons the sample walk-through question belongs to. */
const SAMPLE_QUESTION_LESSONS = ['Order of steps', 'Combined operations on fractions with brackets']

/**
 * Right half of the parent home on wide screens: what a tap would open, without tapping.
 * The lesson the sentence is about first; in a calm week, what is going well.
 */
export const HomeDetail = ({ home, moment, sample }: { home: ChildHome; moment: Moment; sample: boolean }) => {
  const name = home.child.name
  const subject = home.subjects.find((item) => item.key === moment.subjectKey && item.gaps.length) || home.subjects.find((item) => item.gaps.length)
  const lesson = moment.lesson && subject?.gaps.includes(moment.lesson) ? moment.lesson : subject?.gaps[0]
  const [issue, setIssue] = useState(() => Math.max(0, subject?.gaps.indexOf(lesson || '') ?? 0))
  const [data, setData] = useState<SampleWalkthrough | null>(null)
  const shownLesson = subject?.gaps[issue] ?? lesson

  useEffect(() => {
    setData(null)
    if (!shownLesson || !SAMPLE_QUESTION_LESSONS.includes(shownLesson)) return
    let active = true
    // Returns null for real families: this panel shows their grouped mistakes instead.
    loadWalkthrough(name, shownLesson, sample).then((result) => { if (active) setData(result) })
    return () => { active = false }
  }, [name, shownLesson, sample])

  if (subject && shownLesson) {
    const nextButton = subject.gaps.length > 1 && (
      <button type="button" className="ph-more" onClick={() => setIssue((issue + 1) % subject.gaps.length)}>
        {issue + 1 < subject.gaps.length ? `Next: ${subject.gaps[issue + 1]}` : 'Back to the first'}
      </button>
    )
    return (
      <section className="ph-detail" aria-label={`Lesson ${name} needs help with`}>
        {data ? (
          <>
            <h2 className="ph-detailhead">{name} keeps getting this one wrong</h2>
            <div className="ph-paper">
              <p className="ph-cap">{subject.name} · {shownLesson}</p>
              <p className="ph-math ph-math-big"><Maths text={data.question} /></p>
              <hr className="ph-rule" />
              {data.wrongLines.map((line, i) => (
                <p key={line} className={`ph-math ph-math-lines ${i === data.wrongMark ? 'ph-math-noted' : ''}`}>
                  {i === data.wrongMark ? <Marked text={line} note={data.wrongNote} /> : <Maths text={line} />}
                </p>
              ))}
              <p className="ph-foot">Worked back from {name}&rsquo;s answer</p>
            </div>
            {data.tries && <p className="ph-sub ph-num"><b>{data.tries.wrong} of {name}&rsquo;s {data.tries.total} tries</b> went this way.</p>}
            <div className="ph-detailmore">{nextButton}</div>
          </>
        ) : (
          <>
            <h2 className="ph-detailhead">{subject.name}</h2>
            <NeedsHelp name={name} subject={subject} index={issue} onNext={() => setIssue((issue + 1) % subject.gaps.length)} />
            <GoingWell subject={subject} />
          </>
        )}
      </section>
    )
  }

  const well = home.subjects.filter((item) => goingWellOf(item).length)
  return (
    <section className="ph-detail" aria-label={`What ${name} is working on`}>
      {well.length ? (
        well.map((item) => (
          <div key={item.key} className="ph-detailsubject">
            <h2 className="ph-detailhead">{item.name}: what is going well</h2>
            <GoingWell subject={item} />
          </div>
        ))
      ) : (
        <p className="ph-sub">Lessons show here once {name} starts one.</p>
      )}
    </section>
  )
}
