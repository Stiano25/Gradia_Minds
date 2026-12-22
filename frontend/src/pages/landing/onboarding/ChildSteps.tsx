import { Check } from 'lucide-react'
import { ObError, OnbFrame } from './OnbFrame'

interface Common {
  progress: number
  onBack: () => void
  onNext: () => void
}

const NameCard = ({ name, grade }: { name: string; grade?: number | null }) => (
  <div className="ob-namecard" aria-hidden="true">
    <b>{name}</b>
    {grade ? <span>Grade {grade}</span> : null}
  </div>
)

export function NameStep({ progress, onBack, onNext, value, onChange, error }: Common & { value: string; onChange: (v: string) => void; error: string }) {
  return (
    <OnbFrame progress={progress} onBack={onBack} onSubmit={onNext} button="Next" pic={<NameCard name={value.trim()} />}>
      <h1 className="ob-h">What's your child's first name?</h1>
      <input
        className="ob-in"
        aria-label="Child's first name"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        autoCapitalize="words"
        maxLength={30}
        autoFocus
      />
      <ObError message={error} />
    </OnbFrame>
  )
}

export function GradeStep({ progress, onBack, onNext, name, grade, onChange }: Common & { name: string; grade: number | null; onChange: (g: number) => void }) {
  return (
    <OnbFrame progress={progress} onBack={onBack} onSubmit={onNext} button="Next" disabled={!grade} pic={<NameCard name={name} grade={grade} />}>
      <h1 className="ob-h">Which grade is {name} in?</h1>
      <div className="ob-grades" role="radiogroup" aria-label="Grade">
        {[7, 8, 9].map((g) => (
          <label key={g}>
            <input type="radio" name="grade" checked={grade === g} onChange={() => onChange(g)} />
            <span>{g}</span>
          </label>
        ))}
      </div>
    </OnbFrame>
  )
}

export function SubjectStep({
  progress,
  onBack,
  onNext,
  onSkip,
  name,
  grade,
  count,
  error,
}: Common & { onSkip: () => void; name: string; grade: number; count: number | null; error: string }) {
  return (
    <OnbFrame
      progress={progress}
      onBack={onBack}
      onSubmit={onNext}
      button={`See Grade ${grade} lessons`}
      ghost={{ label: 'Skip and set up first', onClick: onSkip }}
    >
      <h1 className="ob-h">Try a lesson the way {name} will</h1>
      <p className="ob-lead">Pick a subject. You'll play one whole lesson, in {name}'s place.</p>
      <div className="ob-subjects" role="radiogroup" aria-label="Subject">
        <label>
          <input type="radio" name="subject" checked readOnly />
          <span>
            <b>Mathematics</b>
            <small>{count === null ? `Grade ${grade}` : `${count} Grade ${grade} lessons`}</small>
          </span>
          <i aria-hidden="true">
            <Check size={16} strokeWidth={3.4} />
          </i>
        </label>
        {['English', 'Science'].map((s) => (
          <label key={s} className="later">
            <input type="radio" name="subject" disabled />
            <span>
              <b>{s}</b>
              <small>Coming later</small>
            </span>
            <i aria-hidden="true" />
          </label>
        ))}
      </div>
      <ObError message={error} />
    </OnbFrame>
  )
}
