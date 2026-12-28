// Not in the sign-up flow at present; kept so the screen can come back.
import { useEffect, useState } from 'react'
import { Check, IdCard, Lock } from 'lucide-react'
import { api } from '@/lib/api'
import { ObError, OnbFrame } from './OnbFrame'

const VALID = /^[a-z][a-z0-9]{2,19}$/
const RULE = 'Gradia ID must be 3 to 20 letters or numbers, starting with a letter.'

interface Props {
  progress: number
  onBack: () => void
  onNext: () => void
  name: string
  value: string
  onChange: (v: string) => void
}

export function GidStep({ progress, onBack, onNext, name, value, onChange }: Props) {
  // What the server said about one particular ID. 'unknown': the check failed; creating the learner checks again.
  const [result, setResult] = useState<{ id: string; state: 'free' | 'taken' | 'unknown' } | null>(null)
  const [error, setError] = useState('')
  const valid = VALID.test(value)
  const state = valid && result?.id === value ? result.state : null

  useEffect(() => {
    if (!VALID.test(value)) return
    let live = true
    const t = window.setTimeout(() => {
      // The lookup finds an existing learner, so a found ID is taken. 404 means it is free.
      api.profiles
        .gradiaLookup(value)
        .then(() => live && setResult({ id: value, state: 'taken' }))
        .catch((e: { status?: number }) => live && setResult({ id: value, state: e?.status === 404 ? 'free' : 'unknown' }))
    }, 450)
    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [value])

  return (
    <OnbFrame
      progress={progress}
      onBack={onBack}
      onSubmit={() => (!valid ? setError(RULE) : state && state !== 'taken' ? onNext() : undefined)}
      picAfter
      button="Next"
      pic={
        <ul className="ob-facts">
          <li>
            <i aria-hidden="true">
              <Lock size={20} />
            </i>
            <div>
              <b>It keeps {name}'s work separate</b>
              <p>Brothers, sisters and friends can't use each other's lessons.</p>
            </div>
          </li>
          <li>
            <i aria-hidden="true">
              <IdCard size={20} />
            </i>
            <div>
              <b>You can always see it</b>
              <p>It's in your parent area.</p>
            </div>
          </li>
        </ul>
      }
    >
      <h1 className="ob-h">Choose {name}'s Gradia ID</h1>
      <p className="ob-lead">
        It's {name}'s own username. {name} types it to log in on any phone, at home or at a friend's.
      </p>
      <div className="ob-idbox">
        <input
          className="ob-in id"
          aria-label={`${name}'s Gradia ID`}
          value={value}
          onChange={(e) => {
            onChange(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toLowerCase())
            setError('')
          }}
          maxLength={20}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoComplete="off"
          autoFocus
        />
        <span role="status" className={state === 'taken' ? 'taken' : 'free'}>
          {state === 'free' && (
            <>
              <Check size={16} strokeWidth={3} aria-hidden /> Free
            </>
          )}
          {state === 'taken' && 'Taken'}
        </span>
      </div>
      <ObError message={state === 'taken' ? 'That Gradia ID is already taken. Please choose another.' : error} />
      <p className="ob-hint">3 to 20 letters or numbers, starting with a letter. No full surname, for {name}'s privacy.</p>
    </OnbFrame>
  )
}
