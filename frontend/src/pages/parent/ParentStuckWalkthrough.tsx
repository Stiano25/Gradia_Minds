import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { isSampleMode, loadWalkthrough, setSelectedChildId, withSample, type SampleWalkthrough, type WalkthroughData } from './home/parentHomeData'
import { Dock, LoadError, Marked, Maths, Skeleton, Split, Stage, useChildHome, useWide } from './home/parentParts'
import { BackButton, GhostButton } from '@/components/ui/MainButton'

/** The question with the part to do first underlined. */
const Underlined = ({ text, part }: { text: string; part?: string }) => {
  const at = part ? text.indexOf(part) : -1
  if (!part || at < 0) return <Maths text={text} />
  return <><Maths text={text.slice(0, at).trim()} /><span className="ph-under"><Maths text={part} /></span><Maths text={text.slice(at + part.length).trim()} /></>
}

/** Long questions and step labels are set smaller so they read well on a phone. */
const Question = ({ text, big = false }: { text: string; big?: boolean }) => (
  // The span keeps words and sums in one line of text, so the sum layout does not space them apart.
  <p className={text.length > 24 ? 'ph-qtext' : `ph-math ${big ? 'ph-math-big' : ''}`}><span><Maths text={text} /></span></p>
)

const LABELS = ['The question', 'What {name} does', 'Why', 'The right way', 'How you can help']

const Head = ({ title, step, total, label, onBack }: { title: string; step: number; total: number; label: string; onBack: () => void }) => (
  <header className="ph-wk-head">
    <div className="ph-top ph-top-title">
      <BackButton className="ph-back" onClick={onBack} />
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
 * then what happens next). Real families see it built from the child's saved answer; when there is none
 * we can back up, they get the two-step version.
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
  const wide = useWide()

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
    loadWalkthrough(name, lessonTitle, sample, childId).then((result) => {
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

  // The approved ending: the next lesson that needs help, or the rest of the subject, then back to the child's home.
  const backHome = <GhostButton to={withSample('/parent', sample)} className="ph-ghost" onClick={() => setSelectedChildId(home.child.id)}>Back to {name}</GhostButton>
  const endDock = nextGap ? (
    <Dock
      label={`Next: ${nextGap}`}
      sub="Needs help"
      to={withSample(`/parent/child/${childId}/subject/${subjectKey}/stuck?lesson=${index + 1}`, sample)}
      ghost={backHome}
    />
  ) : (
    <Dock label={`See the rest of ${subject.name}`} to={subjectPath} ghost={backHome} />
  )

  const endHead = (onBack: () => void) => (
    <div className="ph-top ph-top-title">
      <BackButton className="ph-back" onClick={onBack} />
      <p className="ph-h ph-h-bar">{title}</p>
      <span className="ph-top-space" aria-hidden="true" />
    </div>
  )

  // Wide screens keep the question (or, for real families, the lesson) on the left while the steps change on the right.
  const real = data?.real
  const aside = (underline = false) => (
    <div className="ph-paper ph-wk-aside">
      <p className="ph-cap">{real?.gapTitle ? 'A question from ' : data ? (data.topic ? `${data.topic} · ` : '') : `${subject.name} · `}<Fx text={data ? data.lessonTitle : 'The lesson'} /></p>
      {real && data ? <Question text={data.question} big /> : (
        <p className={`ph-math ${data ? 'ph-math-big' : ''}`}>
          {!data ? <Fx text={lessonTitle} /> : underline ? <Underlined text={data.question} part={data.check?.options.find((option) => option.correct)?.label} /> : <Maths text={data.question} />}
        </p>
      )}
    </div>
  )
  const frame = (head: ReactNode, content: ReactNode, button: ReactNode, underline = false) => (
    wide ? (
      <Stage className="ph-w ph-w-walk">
        {head}
        <Split className="ph-split-walk" left={aside(underline)} right={<>{content}{button}</>} />
      </Stage>
    ) : (
      <Stage>
        {head}
        {content}
        {button}
      </Stage>
    )
  )

  // ---- Real parents: only what we can back up (no question or working yet) ----
  if (!data) {
    if (step >= 2) {
      return frame(
        endHead(() => setStep(1)),
        <div className="ph-center ph-fade">
          <span className="ph-end-avatar"><Avatar id={home.child.avatar || undefined} name={name} size={72} /></span>
          <h1 className="ph-h ph-h-step">Thank you. Tell {name} well done for trying.</h1>
          <p className="ph-sub">This screen changes as {name} practises.</p>
        </div>,
        endDock,
      )
    }
    return frame(
      <Head title={title} step={step} total={total} label={step === 0 ? 'The lesson' : 'How you can help'} onBack={goBack} />,
      <div className="ph-fade">
        {step === 0 ? (
          <>
            <h2 className="ph-h ph-h-step">{name} needs help with <Fx text={lessonTitle} /></h2>
            <p className="ph-sub">Gradia picked this from {name}&rsquo;s practice. A few minutes together helps.</p>
          </>
        ) : (
          <>
            <h2 className="ph-h ph-h-step">One thing you can do</h2>
            <p className="ph-sub">Ask {name} to say out loud how they work out a <Fx text={lessonTitle} /> question. Listen first. Don&rsquo;t correct yet.</p>
          </>
        )}
      </div>,
      <Dock label={step === 0 ? 'Next' : 'Do it now'} onClick={next} />,
    )
  }

  // ---- After step 5: "With {name}", then what happens next ----
  if (step === 5) {
    return frame(
      <div className="ph-top ph-top-title">
        <button type="button" className="mb-back ph-back" onClick={() => setStep(4)} aria-label="Close"><X size={24} aria-hidden="true" /></button>
        <p className="ph-with">With {name}</p>
        <span className="ph-top-space" aria-hidden="true" />
      </div>,
      <div className="ph-fade">
        <h2 className="ph-h ph-h-step ph-quote">&ldquo;{data.askLine}&rdquo;</h2>
        {!wide && (
          <div className="ph-paper">
            <p className="ph-cap">The question</p>
            {real ? <Question text={data.question} /> : <p className="ph-math"><Maths text={data.question} /></p>}
          </div>
        )}
        <p className="ph-cap ph-cap-dark">Listen for</p>
        <p className={`ph-listen ${real ? 'ph-listen-long' : ''}`}><Maths text={data.listenFor || ''} /></p>
        <p className="ph-sub">{real ? `If ${name} misses that, go through step 3 together.` : `If ${name} says the + part, go through step 3 together.`}</p>
        <button type="button" className="ph-link" onClick={() => setStep(2)}>Go to step 3</button>
      </div>,
      <Dock label="Done" onClick={() => setStep(6)} arrow={false} />,
    )
  }
  if (step >= 6) {
    return frame(
      endHead(() => setStep(5)),
      <div className="ph-center ph-fade">
        <span className="ph-end-avatar"><Avatar id={home.child.avatar || undefined} name={name} size={72} /></span>
        <h2 className="ph-h ph-h-step">{real ? `Thank you. Tell ${name} well done for trying.` : `${name} redoes it in the next lesson`}</h2>
        <p className="ph-sub">{real ? `This screen changes as ${name} practises.` : 'You\u2019ll see how it went here.'}</p>
      </div>,
      endDock,
    )
  }

  // ---- Steps 1 to 5 ----
  // The sample carries every field used below; real families take the `real` branches.
  const sampleData = data as SampleWalkthrough
  const solved = !real && picked !== null && sampleData.check.options[picked].correct
  const answerOf = (line: string) => line.split('=').pop()?.trim() || line
  let heading = ''
  let body: ReactNode = null
  let foot: ReactNode = null
  let dock: ReactNode = <Dock label="Next" onClick={next} />

  if (real) {
    if (step === 0) {
      const many = (data.tries?.wrong ?? 0) >= 2
      heading = many ? `${name} keeps getting questions like this wrong` : `${name} got this one wrong`
      body = !wide && (
        <div className="ph-paper">
          <p className="ph-cap">{real.gapTitle && 'A question from '}<Fx text={data.lessonTitle} /></p>
          <Question text={data.question} big />
        </div>
      )
      foot = (
        <>
          {real.gapTitle && <p className="ph-sub">{name} has not learned {real.gapTitle} yet. This lesson builds on it.</p>}
          {data.needFor && <p className="ph-sub">{data.needFor}</p>}
        </>
      )
    } else if (step === 1) {
      heading = real.did
      body = (
        <div className="ph-paper">
          {!wide && (
            <>
              <Question text={data.question} />
              <hr className="ph-rule" />
            </>
          )}
          <div className="ph-answer">
            <span className="ph-note-hand">{name}&rsquo;s answer</span>
            <svg viewBox="0 0 16 30" aria-hidden="true"><path d="M9 2 C4 10 5 18 8 27 M8 27 l-6 -7 M8 27 l5 -8" fill="none" stroke="#946800" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <p className="ph-math ph-answer-value"><Maths text={real.typedAnswer} /></p>
          </div>
        </div>
      )
      foot = data.tries && data.tries.total >= 2 && (
        <p className="ph-sub ph-num"><b>{data.tries.wrong} of {name}&rsquo;s {data.tries.total} tries</b> went this way.</p>
      )
    } else if (step === 2) {
      heading = real.typedAnswer.length > 12 ? 'Why this is wrong' : `Why ${real.typedAnswer} is wrong`
      body = (
        <div className="ph-paper">
          {!wide && (
            <>
              <Question text={data.question} />
              <hr className="ph-rule" />
            </>
          )}
          <p className="ph-why"><Maths text={`${name} answered ${real.typedAnswer}. The right answer is ${real.answer}.`} /></p>
          <p className="ph-why"><Maths text={real.reason} /></p>
        </div>
      )
    } else if (step === 3) {
      heading = 'The right way'
      body = (
        <div className="ph-paper">
          {!wide && (
            <>
              <Question text={data.question} />
              <hr className="ph-rule" />
            </>
          )}
          {real.why.map((line) => <p key={line} className="ph-why"><Maths text={line} /></p>)}
          <p className="ph-math ph-math-lines is-right"><Maths text={real.answer} /></p>
        </div>
      )
      foot = <p className="ph-sub">These are the lesson&rsquo;s steps for this question.</p>
    } else {
      heading = 'One thing you can do'
      body = (
        <div className="ph-paper">
          <p className="ph-cap">Read this to {name}</p>
          {!wide && <Question text={data.question} />}
          <p className="ph-hand-note ph-hand-green">&ldquo;{data.askLine}&rdquo;</p>
        </div>
      )
      dock = <Dock label="Do it now" onClick={() => setStep(5)} ghost={<GhostButton to={subjectPath} className="ph-ghost">Remind me later</GhostButton>} />
    }
  } else if (step === 0) {
    heading = `${name} keeps getting this one wrong`
    body = !wide && (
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
        {!wide && (
          <>
            <p className="ph-math"><Maths text={sampleData.question} /></p>
            <hr className="ph-rule" />
          </>
        )}
        {sampleData.wrongLines.map((line, i) => (
          <p key={line} className={`ph-math ph-math-lines ${i === sampleData.wrongMark ? 'ph-math-noted' : ''}`}>
            {i === sampleData.wrongMark ? <Marked text={line} note={sampleData.wrongNote} /> : <Maths text={line} />}
          </p>
        ))}
        <p className="ph-foot">Worked back from {name}&rsquo;s answer, {answerOf(sampleData.wrongLines[sampleData.wrongLines.length - 1])}</p>
      </div>
    )
    foot = sampleData.tries && <p className="ph-sub ph-num"><b>{sampleData.tries.wrong} of {name}&rsquo;s {sampleData.tries.total} tries</b> went this way.</p>
  } else if (step === 2) {
    heading = sampleData.rule
    body = (
      <div className="ph-paper">
        <p className="ph-cap ph-cap-big">Tap the part you do first.</p>
        <div className="ph-choices" role="group" aria-label="Tap the part you do first">
          {sampleData.check.options.map((option, i) => (
            <button key={option.label} type="button" className={`ph-choice ${picked === i ? (option.correct ? 'is-right' : 'is-wrong') : ''}`} onClick={() => setPicked(i)}>
              <Maths text={option.label} />
            </button>
          ))}
        </div>
        <p className={`ph-hand-note ${picked !== null && !solved ? 'is-miss' : ''}`} role="status">
          {picked === null ? '' : solved ? sampleData.rightWhy || 'Yes.' : 'Not that one. Try the other.'}
        </p>
      </div>
    )
    // No button until the parent has tapped the right part.
    dock = solved ? <Dock label="Next" onClick={next} /> : null
  } else if (step === 3) {
    heading = sampleData.fixTitle || 'The right way'
    body = (
      <div className="ph-paper">
        {!wide && (
          <>
            <p className="ph-math"><Underlined text={sampleData.question} part={sampleData.check.options.find((option) => option.correct)?.label} /></p>
            <hr className="ph-rule" />
          </>
        )}
        {sampleData.fixLines.map((line, i) => (
          <p key={line} className={`ph-math ph-math-lines ${i === sampleData.fixLines.length - 1 ? 'is-right' : ''}`}><Maths text={line} /></p>
        ))}
      </div>
    )
    foot = <p className="ph-sub">This is how the lesson shows it to {name}.</p>
  } else {
    heading = 'One thing you can do'
    body = (
      <div className="ph-paper">
        <p className="ph-cap">Read this to {name}</p>
        {!wide && <p className="ph-math"><Maths text={sampleData.question} /></p>}
        <p className="ph-hand-note ph-hand-green">&ldquo;{sampleData.askLine}&rdquo;</p>
      </div>
    )
    foot = <p className="ph-sub">{name} redoes this question in the next lesson. You&rsquo;ll see how it went here.</p>
    dock = <Dock label="Do it now" onClick={() => setStep(5)} ghost={<GhostButton to={subjectPath} className="ph-ghost">Remind me later</GhostButton>} />
  }

  return frame(
    <Head title={title} step={step} total={5} label={label(step)} onBack={goBack} />,
    <div className="ph-fade" key={step}>
      <h2 className={`ph-h ph-h-step ${real && heading.length > 40 ? 'ph-h-long' : ''}`}><Maths text={heading} /></h2>
      {body}
      {foot}
    </div>,
    dock,
    step === 3 && !real,
  )
}
