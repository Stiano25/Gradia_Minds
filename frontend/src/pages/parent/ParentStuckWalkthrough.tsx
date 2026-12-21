import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, X } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { isSampleMode, loadWalkthrough, withSample, type WalkthroughData } from './home/parentHomeData'
import { Dock, LoadError, Skeleton, Stage, useChildHome } from './home/parentParts'

/** Writes "2/3 + 1 1/2" with the fractions stacked, the way the lesson draws them. */
const Maths = ({ text }: { text: string }) => {
  const parts: ReactNode[] = []
  const re = /(\d+)\/(\d+)/g
  let last = 0
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    parts.push(<span key={match.index} className="ph-frac"><span>{match[1]}</span><span>{match[2]}</span></span>)
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

const LABELS = ['The question', 'What {name} does', 'Why', 'The right way', 'How you can help']

const Head = ({ title, step, total, label, onBack }: { title: string; step: number; total: number; label: string; onBack: () => void }) => (
  <header className="ph-wk-head">
    <div className="ph-top ph-top-title">
      <button type="button" className="ph-back" onClick={onBack} aria-label="Back"><ArrowLeft size={24} aria-hidden="true" /></button>
      <h1 className="ph-h ph-h-bar">{title}</h1>
      <span className="ph-top-space" aria-hidden="true" />
    </div>
    <div className="ph-steps-bar ph-steps-center" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => <i key={i} className={i <= step ? 'is-on' : ''} />)}
    </div>
    <p className="ph-steps-label ph-num">Step {step + 1} of {total} · {label}</p>
  </header>
)

/**
 * The walk-through that replaces the stuck-lesson card (approved Dec 20: five steps, then "With {name}",
 * then what happens next). Without the dev sample there is no data for the question, working and fix yet,
 * so a real parent gets the two screens we can back up.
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
    setStep(Math.max(0, Number(params.get('step')) || 0))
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const title = `${name} in ${subject.name}`
  const total = data ? 5 : 2
  const nextGap = subject.gaps[index + 1]
  const goBack = () => (step > 0 ? setStep(step - 1) : navigate(subjectPath))
  const next = () => { setPicked(null); setStep(step + 1) }
  const label = (i: number) => LABELS[i].replace('{name}', name)

  // ---- Real parents: only what we can back up (no question or working yet) ----
  if (!data) {
    if (step >= 2) {
      return (
        <Stage>
          <div className="ph-center ph-fade">
            <h1 className="ph-h">Thank you. Tell {name} well done for trying.</h1>
            <p className="ph-sub">Gradia keeps {lessonTitle} in {name}&rsquo;s lessons until it clicks.</p>
          </div>
          <Dock label={`Back to ${name}`} to={subjectPath} arrow={false} />
        </Stage>
      )
    }
    return (
      <Stage>
        <Head title={title} step={step} total={total} label={step === 0 ? 'The question' : 'How you can help'} onBack={goBack} />
        <div className="ph-fade">
          {step === 0 ? (
            <>
              <h2 className="ph-h ph-h-step">{name} is stuck on {lessonTitle}</h2>
              <p className="ph-sub">Stuck means three misses in a row, or twelve answers without getting it.</p>
            </>
          ) : (
            <>
              <h2 className="ph-h ph-h-step">One thing you can do</h2>
              <p className="ph-sub">Ask {name} to say out loud how they work out a {lessonTitle} question, one step at a time. Listen first. Don&rsquo;t correct yet.</p>
            </>
          )}
        </div>
        <Dock label={step === 0 ? 'Next' : 'Do it now'} onClick={next} />
      </Stage>
    )
  }

  // ---- After step 5: "With {name}", then what happens next ----
  if (step === 5) {
    return (
      <Stage>
        <div className="ph-top ph-top-title">
          <button type="button" className="ph-back" onClick={() => setStep(4)} aria-label="Close"><X size={24} aria-hidden="true" /></button>
          <p className="ph-with">With {name}</p>
          <span className="ph-top-space" aria-hidden="true" />
        </div>
        <div className="ph-fade">
          <h2 className="ph-h ph-h-step ph-quote">&ldquo;{data.askLine}&rdquo;</h2>
          <div className="ph-paper">
            <p className="ph-cap">The question</p>
            <p className="ph-math"><Maths text={data.question} /></p>
          </div>
          <p className="ph-cap ph-cap-dark">Listen for</p>
          <p className="ph-listen"><Maths text={data.listenFor || ''} /></p>
          <p className="ph-sub">If {name} says the + part, go through step 3 together.</p>
          <button type="button" className="ph-link" onClick={() => setStep(2)}>Go to step 3</button>
        </div>
        <Dock label="Done" onClick={() => setStep(6)} arrow={false} />
      </Stage>
    )
  }
  if (step >= 6) {
    return (
      <Stage>
        <div className="ph-top"><button type="button" className="ph-back" onClick={() => setStep(5)} aria-label="Back"><ArrowLeft size={24} aria-hidden="true" /></button></div>
        <div className="ph-center ph-fade">
          <span className="ph-end-avatar"><Avatar id={home.child.avatar || undefined} name={name} size={72} /></span>
          <h2 className="ph-h ph-h-step">{name} redoes it in the next lesson</h2>
          <p className="ph-sub">You&rsquo;ll see how it went here.</p>
        </div>
        {nextGap ? (
          <Dock
            label={`Next: ${nextGap}`}
            sub="Needs help"
            to={withSample(`/parent/child/${childId}/subject/${subjectKey}/stuck?lesson=${index + 1}`, sample)}
            ghost={<Link to={subjectPath} className="ph-ghost">Back to {name}</Link>}
          />
        ) : (
          <Dock label={`Back to ${name}`} to={subjectPath} arrow={false} />
        )}
      </Stage>
    )
  }

  // ---- Steps 1 to 5 ----
  const solved = picked !== null && data.check.options[picked].correct
  const answerOf = (line: string) => line.split('=').pop()?.trim() || line
  let heading = ''
  let body: ReactNode = null
  let foot: ReactNode = null
  let dock: ReactNode = <Dock label="Next" onClick={next} />

  if (step === 0) {
    heading = `${name} keeps getting this one wrong`
    body = (
      <div className="ph-paper">
        <p className="ph-cap">{data.topic ? `${data.topic} · ` : ''}{subject.gaps[index]}</p>
        <p className="ph-math ph-math-big"><Maths text={data.question} /></p>
      </div>
    )
    foot = data.needFor && <p className="ph-sub">{data.needFor}</p>
  } else if (step === 1) {
    heading = `${name} adds first`
    body = (
      <div className="ph-paper">
        <p className="ph-math"><Maths text={data.question} /></p>
        <hr className="ph-rule" />
        {data.wrongLines.map((line, i) => (
          <p key={line} className="ph-math ph-math-lines">
            {i === data.wrongMark && <span className="ph-note-hand"><span>{data.wrongNote}</span><svg viewBox="0 0 24 30" aria-hidden="true"><path d="M2 4 C16 2 18 12 16 24 M16 24 l-5 -6 M16 24 l5 -6" fill="none" stroke="#946800" strokeWidth="2" strokeLinecap="round" /></svg></span>}
            <Maths text={line} />
          </p>
        ))}
        <p className="ph-foot">Worked back from {name}&rsquo;s answer, <Maths text={answerOf(data.wrongLines[data.wrongLines.length - 1])} /></p>
      </div>
    )
    foot = data.tries && <p className="ph-sub ph-num"><b>{data.tries.wrong} of {name}&rsquo;s {data.tries.total} tries</b> went this way.</p>
  } else if (step === 2) {
    heading = data.rule
    body = (
      <div className="ph-paper">
        <p className="ph-cap ph-cap-big">Tap the part you do first.</p>
        <div className="ph-choices" role="group" aria-label="Tap the part you do first">
          {data.check.options.map((option, i) => (
            <button key={option.label} type="button" className={`ph-choice ${picked === i ? (option.correct ? 'is-right' : 'is-wrong') : ''}`} onClick={() => setPicked(i)}>
              <Maths text={option.label} />
            </button>
          ))}
        </div>
        <p className={`ph-hand-note ${picked !== null && !solved ? 'is-miss' : ''}`} role="status">
          {picked === null ? '' : solved ? data.rightWhy || 'Yes.' : 'Not that one. Try the other.'}
        </p>
      </div>
    )
    dock = <Dock label={solved ? 'Next' : 'Next'} onClick={next} disabled={!solved} />
  } else if (step === 3) {
    heading = data.fixTitle || 'The right way'
    body = (
      <div className="ph-paper">
        <p className="ph-math"><Maths text={data.question} /></p>
        <hr className="ph-rule" />
        {data.fixLines.map((line, i) => (
          <p key={line} className={`ph-math ph-math-lines ${i === data.fixLines.length - 1 ? 'is-right' : ''}`}><Maths text={line} /></p>
        ))}
      </div>
    )
    foot = <p className="ph-sub">This is how the lesson shows it to {name}.</p>
  } else {
    heading = 'One thing you can do'
    body = (
      <div className="ph-paper">
        <p className="ph-cap">Read this to {name}</p>
        <p className="ph-math"><Maths text={data.question} /></p>
        <p className="ph-hand-note ph-hand-green">&ldquo;{data.askLine}&rdquo;</p>
      </div>
    )
    foot = <p className="ph-sub">{name} redoes this question in the next lesson. You&rsquo;ll see how it went here.</p>
    dock = <Dock label="Do it now" onClick={() => setStep(5)} ghost={<Link to={subjectPath} className="ph-ghost">Remind me later</Link>} />
  }

  return (
    <Stage>
      <Head title={title} step={step} total={5} label={label(step)} onBack={goBack} />
      <div className="ph-fade" key={step}>
        <h2 className="ph-h ph-h-step">{heading}</h2>
        {body}
        {foot}
      </div>
      {dock}
    </Stage>
  )
}
