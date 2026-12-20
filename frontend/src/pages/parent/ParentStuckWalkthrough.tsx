import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { isSampleMode, loadWalkthrough, withSample, type WalkthroughData } from './home/parentHomeData'
import { Dock, LoadError, Skeleton, Stage, useChildHome } from './home/parentParts'

const StepsBar = ({ step, total, onBack }: { step: number; total: number; onBack: () => void }) => (
  <div className="ph-top">
    <button type="button" className="ph-back" onClick={onBack} aria-label="Back"><ArrowLeft size={24} aria-hidden="true" /></button>
    <div className="ph-steps">
      <p className="ph-steps-label ph-num">Step {step + 1} of {total}</p>
      <div className="ph-steps-bar" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => <i key={i} className={i <= step ? 'is-on' : ''} />)}
      </div>
    </div>
  </div>
)

/** The last number in a working line, e.g. "7/6 × 3/4 = 7/8" gives "7/8". */
const answerOf = (line: string) => line.split('=').pop()?.trim() || line

/**
 * The five-step walk-through that replaces the stuck-lesson card
 * (stuck-lesson-walkthrough-plan-v1.md). Without the dev sample there is no data for the
 * question, working and fix yet, so a real parent gets the two screens we can back up.
 */
export const ParentStuckWalkthrough = () => {
  const { childId, subject: subjectKey } = useParams()
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const sample = isSampleMode(location.search)
  const [state, retry] = useChildHome(childId)
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [data, setData] = useState<WalkthroughData | null>(null)
  const [dataReady, setDataReady] = useState(false)

  const home = state.status === 'ready' ? state.home : null
  const subject = home?.subjects.find((item) => item.key === subjectKey)
  const index = Math.max(0, Number(params.get('lesson')) || 0)
  const lessonTitle = subject?.gaps[index]
  const name = home?.child.name || ''

  useEffect(() => {
    setStep(0)
    setPicked(null)
    setDataReady(false)
    if (!lessonTitle || !name) return
    let active = true
    loadWalkthrough(name, lessonTitle, sample).then((result) => {
      if (!active) return
      setData(result)
      setDataReady(true)
    })
    return () => { active = false }
  }, [lessonTitle, name, sample])

  const subjectPath = withSample(`/parent/child/${childId}/subject/${subjectKey}`, sample)
  if (state.status === 'loading' || (home && lessonTitle && !dataReady)) return <Stage><Skeleton /></Stage>
  if (state.status === 'error') return <Stage><LoadError message="We couldn't load this lesson." onRetry={retry} /></Stage>
  if (!home || !subject || !lessonTitle) {
    return (
      <Stage>
        <div className="ph-center"><h1 className="ph-h">Nothing to walk through</h1><p className="ph-sub">This lesson is no longer marked as needing help.</p></div>
        <Dock label={`Back to ${name || 'home'}`} to={home ? subjectPath : withSample('/parent', sample)} arrow={false} />
      </Stage>
    )
  }

  const total = data ? 5 : 2
  const atEnd = step >= total
  const nextGap = subject.gaps[index + 1]
  const goBack = () => (step > 0 ? setStep(step - 1) : navigate(subjectPath))
  const next = () => { setPicked(null); setStep(step + 1) }

  let content
  let dock

  if (atEnd) {
    content = (
      <div className="ph-center ph-fade">
        <h1 className="ph-h">Thank you. Tell {name} well done for trying.</h1>
        <p className="ph-sub">Gradia keeps {lessonTitle} in {name}&rsquo;s lessons until it clicks.</p>
      </div>
    )
    dock = nextGap ? (
      <Dock
        label={`Next: ${nextGap}`}
        to={withSample(`/parent/child/${childId}/subject/${subjectKey}/stuck?lesson=${index + 1}`, sample)}
        ghost={<Link to={subjectPath} className="ph-ghost">Back to {name}</Link>}
      />
    ) : (
      <Dock label={`Back to ${name}`} to={subjectPath} arrow={false} />
    )
  } else if (!data) {
    // No question, working or fix is available for real families yet. Show only what we can back up.
    if (step === 0) {
      content = (
        <div className="ph-fade">
          <h1 className="ph-h" style={{ marginTop: 40 }}>{name} is stuck on {lessonTitle}.</h1>
          <p className="ph-sub">Stuck means three misses in a row, or twelve answers without getting it.</p>
        </div>
      )
      dock = <Dock label="Next" onClick={next} />
    } else {
      content = (
        <div className="ph-fade">
          <h1 className="ph-h" style={{ marginTop: 40 }}>One thing to do together</h1>
          <p className="ph-body" style={{ marginTop: 24, textAlign: 'center' }}>
            Ask {name} to say out loud how they work out a {lessonTitle} question, one step at a time. Listen first. Don&rsquo;t correct yet.
          </p>
        </div>
      )
      dock = <Dock label="Do it now" onClick={next} />
    }
  } else if (step === 0) {
    content = (
      <div className="ph-fade">
        <h1 className="ph-h" style={{ marginTop: 24 }}>{name} keeps getting this one wrong</h1>
        <div className="ph-paper"><p className="ph-math">{data.question}</p></div>
        {data.needFor && <p className="ph-sub">{data.needFor}</p>}
      </div>
    )
    dock = <Dock label="Next" onClick={next} />
  } else if (step === 1) {
    content = (
      <div className="ph-fade">
        <h1 className="ph-h" style={{ marginTop: 24 }}>How {name}&rsquo;s answer comes about</h1>
        <div className="ph-paper">
          <p className="ph-math">{data.question}</p>
          {data.wrongLines.map((line, i) => (
            <p key={line} className="ph-math">{i === data.wrongMark ? <mark>{line}</mark> : line}</p>
          ))}
          <p className="ph-hand" style={{ textAlign: 'center', marginTop: 12, color: '#946800' }}>&uarr; {data.wrongNote}</p>
          <p className="ph-papernote ph-num">So the answer comes out as {answerOf(data.wrongLines[data.wrongLines.length - 1])}.</p>
        </div>
        {data.tries && <p className="ph-sub ph-num">{data.tries.wrong} of {name}&rsquo;s {data.tries.total} tries went this way.</p>}
        <p className="ph-note" style={{ textAlign: 'center', marginTop: 8 }}>Rebuilt from the answer, not {name}&rsquo;s own writing.</p>
      </div>
    )
    dock = <Dock label="Next" onClick={next} />
  } else if (step === 2) {
    const solved = picked !== null && data.check.options[picked].correct
    content = (
      <div className="ph-fade">
        <h1 className="ph-h" style={{ marginTop: 24 }}>{data.rule}</h1>
        <p className="ph-sub">{data.check.prompt}</p>
        <div className="ph-choices" role="group" aria-label={data.check.prompt}>
          {data.check.options.map((option, i) => (
            <button
              key={option.label}
              type="button"
              className={`ph-choice ${picked === i ? (option.correct ? 'is-right' : 'is-wrong') : ''}`}
              onClick={() => setPicked(i)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className={`ph-note ${solved ? '' : 'ph-yellow'}`} style={{ textAlign: 'center', marginTop: 16, minHeight: 21 }} role="status">
          {picked === null ? '' : solved ? 'Yes. That part comes first.' : 'Not that one. Try the other.'}
        </p>
      </div>
    )
    dock = <Dock label={solved ? 'Next' : 'Tap the part that comes first'} onClick={next} disabled={!solved} />
  } else if (step === 3) {
    content = (
      <div className="ph-fade">
        <h1 className="ph-h" style={{ marginTop: 24 }}>The right way</h1>
        <div className="ph-paper">
          <p className="ph-math">{data.question}</p>
          {data.fixLines.map((line, i) => (
            <p key={line} className={`ph-math ${i === data.fixLines.length - 1 ? 'is-right' : ''}`}>{line}</p>
          ))}
        </div>
        <p className="ph-sub">Taken from the lesson&rsquo;s own worked steps.</p>
      </div>
    )
    dock = <Dock label="Next" onClick={next} />
  } else {
    content = (
      <div className="ph-fade">
        <h1 className="ph-h" style={{ marginTop: 24 }}>One thing to do together</h1>
        <p className="ph-body" style={{ marginTop: 24, textAlign: 'center' }}>{data.ask}</p>
        <div className="ph-paper"><p className="ph-math">{data.question}</p></div>
      </div>
    )
    dock = <Dock label="Do it now" onClick={next} />
  }

  return (
    <Stage>
      {!atEnd && <StepsBar step={step} total={total} onBack={goBack} />}
      {content}
      {dock}
    </Stage>
  )
}
