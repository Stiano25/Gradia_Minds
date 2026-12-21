import { useLocation, useParams } from 'react-router-dom'
import { isSampleMode, withSample } from './home/parentHomeData'
import { BackLink, LoadError, Skeleton, Stage, SubjectRow, useChildHome } from './home/parentParts'

/** "Amani's subjects": every subject in one tray, with what the strip colours mean. */
export const ParentSubjects = () => {
  const { childId } = useParams()
  const sample = isSampleMode(useLocation().search)
  const [state, retry] = useChildHome(childId)

  if (state.status === 'loading') return <Stage><Skeleton /></Stage>
  if (state.status !== 'ready') return <Stage><LoadError message="We couldn't load the subjects." onRetry={retry} /></Stage>
  const { child, subjects } = state.home
  return (
    <Stage>
      <div className="ph-top ph-top-title">
        <BackLink to={withSample('/parent', sample)} label="Back" />
        <h1 className="ph-h ph-h-bar">{child.name}&rsquo;s subjects</h1>
        <span className="ph-top-space" aria-hidden="true" />
      </div>
      <div className="ph-tray">
        {subjects.map((subject) => (
          <SubjectRow key={subject.key} subject={subject} to={withSample(`/parent/child/${childId}/subject/${subject.key}`, sample)} />
        ))}
        <p className="ph-legend" aria-label="What the colours mean">
          <span><i className="ph-pip is-mastered" /> Mastered</span>
          <span><i className="ph-pip is-learned" /> Learned, settling in</span>
          <span><i className="ph-pip is-help" /> Needs help</span>
        </p>
      </div>
    </Stage>
  )
}
