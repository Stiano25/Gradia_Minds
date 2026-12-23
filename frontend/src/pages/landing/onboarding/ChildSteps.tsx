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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEARS = [2010, 2011, 2012, 2013, 2014, 2015]

export function BirthdayStep({
  progress,
  onBack,
  onNext,
  onSkip,
  name,
  month,
  year,
  onMonth,
  onYear,
  error,
}: Common & { onSkip: () => void; name: string; month: number | ''; year: number | ''; onMonth: (v: number | '') => void; onYear: (v: number | '') => void; error: string }) {
  return (
    <OnbFrame progress={progress} onBack={onBack} onSubmit={onNext} button="Next" ghost={{ label: 'Skip', onClick: onSkip }} pic={<NameCard name={name} />}>
      <h1 className="ob-h">When was {name} born?</h1>
      <div className="ob-two">
        <label className="ob-field">
          <span>Birth month</span>
          <select className="ob-in" value={month} onChange={(e) => onMonth(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Month</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="ob-field">
          <span>Birth year</span>
          <select className="ob-in" value={year} onChange={(e) => onYear(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Year</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ObError message={error} />
    </OnbFrame>
  )
}

export function GradeStep({ progress, onBack, onNext, onSkip, name, grade, onChange }: Common & { onSkip: () => void; name: string; grade: number | null; onChange: (g: number) => void }) {
  return (
    <OnbFrame
      progress={progress}
      onBack={onBack}
      onSubmit={onNext}
      button={`Try ${name}'s first step`}
      disabled={!grade}
      ghost={grade ? { label: 'Skip the short lesson', onClick: onSkip } : undefined}
      pic={<NameCard name={name} grade={grade} />}
    >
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
