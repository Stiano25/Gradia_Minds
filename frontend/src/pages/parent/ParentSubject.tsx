import { useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { isSampleMode, withSample } from './home/parentHomeData'
import { BackLink, Dock, LoadError, Skeleton, Split, Stage, useChildHome, useWide } from './home/parentParts'
import { GoingWell, NeedsHelp, goingWellOf, subjectSentence } from './home/subjectParts'
import { GhostButton } from '@/components/ui/MainButton'

/** One subject for one child: the most urgent lesson and its mistakes, Next to the one after, then what is going well. */
export const ParentSubject = () => {
  const { childId, subject: subjectKey } = useParams()
  const sample = isSampleMode(useLocation().search)
  const [state, retry] = useChildHome(childId)
  const [issue, setIssue] = useState(0)
  const wide = useWide()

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
  const sentence = subjectSentence(home, subject)
  const reportTo = withSample(`${base}/report`, sample)
  const reportLabel = `Download ${name}'s ${subject.name} report`

  const issueView = (
    <>
      <BackLink to={back} label="Back to home" />
      <h1 className="ph-h" style={{ marginTop: 8 }}>{subject.name}</h1>
      <p className="ph-sub">{sentence}</p>
      <NeedsHelp name={name} subject={subject} index={index} onNext={() => setIssue((index + 1) % count)} />
    </>
  )
  const going = <GoingWell subject={subject} />
  const dock = count > 0 ? (
    <Dock
      label="See how to help"
      sub={lesson}
      to={withSample(`${base}/stuck?lesson=${index}`, sample)}
      ghost={<GhostButton to={reportTo} className="ph-ghost">{reportLabel}</GhostButton>}
    />
  ) : (
    <Dock label={reportLabel} to={reportTo} arrow={false} />
  )

  if (wide && goingWellOf(subject).length > 0) {
    return (
      <Stage className="ph-w">
        <Split className="ph-split-subject" left={<>{issueView}{dock}</>} right={going} />
      </Stage>
    )
  }
  return (
    <Stage>
      {issueView}
      {going}
      {dock}
    </Stage>
  )
}
