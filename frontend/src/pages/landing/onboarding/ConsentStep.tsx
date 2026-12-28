import { Link } from 'react-router-dom'
import { ObError, OnbFrame } from './OnbFrame'

interface Props {
  progress: number
  onBack: () => void
  onNext: () => void
  name: string
  isAdult: boolean
  onAdult: (v: boolean) => void
  accepted: boolean
  onAccepted: (v: boolean) => void
  loading: boolean
  error: string
}

export function ConsentStep({ progress, onBack, onNext, name, isAdult, onAdult, accepted, onAccepted, loading, error }: Props) {
  return (
    <OnbFrame
      progress={progress}
      onBack={onBack}
      onSubmit={onNext}
      button={loading ? 'Creating your account...' : 'Agree and continue'}
      disabled={!isAdult || !accepted || loading}
    >
      <h1 className="ob-h">Before {name} starts</h1>
      <p className="ob-lead">
        Gradia Minds keeps a record of {name}'s answers so lessons adapt and you get reports. You can delete it any time in your parent area.
      </p>
      <label className="ob-tick">
        <input type="checkbox" checked={isAdult} onChange={(e) => onAdult(e.target.checked)} />
        <span>I am 18 or older, and I am {name}'s parent or guardian.</span>
      </label>
      <label className="ob-tick">
        <input type="checkbox" checked={accepted} onChange={(e) => onAccepted(e.target.checked)} />
        <span>
          I agree that Gradia Minds records {name}'s learning progress, as set out in the{' '}
          <Link to="/privacy" target="_blank" rel="noreferrer">
            Privacy &amp; Child Data Notice
          </Link>
          .
        </span>
      </label>
      <ObError message={error} />
    </OnbFrame>
  )
}
