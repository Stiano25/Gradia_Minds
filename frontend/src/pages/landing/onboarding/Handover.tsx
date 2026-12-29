import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { SAMPLE_AVATAR } from './SampleLesson'
import { GhostButton, MainButton } from '@/components/ui/MainButton'
import { ObError, OnbFrame } from './OnbFrame'

const VALID = /^[a-z][a-z0-9]{2,19}$/
const RULE = 'Gradia ID must be 3 to 20 letters or numbers, starting with a letter.'

interface Props {
  name: string
  gradiaId: string
  /** Left out when the child's record id is not known: then the ID cannot be changed here. */
  onRename?: (gradiaId: string) => Promise<void>
  onLater: () => void
}

/** After the learner is added: the parent gives the phone to the child, who sets a picture and PIN. */
export function Handover({ name, gradiaId: initialId, onRename, onLater }: Props) {
  const navigate = useNavigate()
  const loginWithGradiaId = useAuthStore((s) => s.loginWithGradiaId)
  const [busy, setBusy] = useState(false)
  const [gradiaId, setGradiaId] = useState(initialId)
  // The ID being typed; null when not editing.
  const [draft, setDraft] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  // What the server said about one particular ID. 'unknown': the check failed; saving checks again.
  const [result, setResult] = useState<{ id: string; state: 'free' | 'taken' | 'unknown' } | null>(null)
  const [error, setError] = useState('')
  const [trialPending, setTrialPending] = useState(false)
  const value = draft ?? ''
  const changed = value !== gradiaId
  const valid = VALID.test(value)
  const state = valid && changed && result?.id === value ? result.state : null

  useEffect(() => {
    let live = true
    api.profiles
      .getProfiles()
      .then((data) => live && setTrialPending(data.access?.reason === 'trial_pending'))
      .catch(() => {
        // Only an extra line in the note
      })
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (!VALID.test(value) || value === gradiaId) return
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
  }, [value, gradiaId])

  const closeEdit = () => {
    setDraft(null)
    setError('')
  }

  const save = async () => {
    if (!onRename || saving) return
    if (!changed) return closeEdit()
    if (!valid) return setError(RULE)
    if (!state || state === 'taken') return
    setSaving(true)
    setError('')
    try {
      await onRename(value)
      setGradiaId(value)
      setDraft(null)
    } catch (e) {
      const status = (e as { status?: number }).status
      if (status === 409) setResult({ id: value, state: 'taken' })
      else if (status === 400) setError(RULE)
      else if (status === 401 || status === 403) setError('Your PIN has timed out. You can change the ID later in your parent area.')
      else setError("We couldn't save the new ID just now. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  // The same first-login steps as typing the Gradia ID on the login screen.
  const handOver = async () => {
    if (!gradiaId) return onLater()
    setBusy(true)
    const first = await loginWithGradiaId(gradiaId, '')
    if (first.subscriptionRequired) return navigate('/subscription-required', { replace: true })
    if (first.needsSetup && first.setupToken) {
      return navigate('/login/learner/setup', { state: { setupToken: first.setupToken, displayName: name, backTo: '/profiles' } })
    }
    onLater()
  }

  return (
    <OnbFrame
      onSubmit={() => void handOver()}
      button="I've handed it over"
      disabled={busy || draft !== null}
      ghost={{ label: `${name} will set up later`, onClick: onLater }}
      pic={
        <div className="ob-who">
          <span>
            <Avatar id={SAMPLE_AVATAR} size={96} />
          </span>
          {gradiaId && draft === null && (
            <>
              <div className="ob-idrow">
                <b>{gradiaId}</b>
                {onRename && (
                  <button type="button" className="ob-link" disabled={busy} onClick={() => setDraft(gradiaId)}>
                    Change
                  </button>
                )}
              </div>
              <p className="ob-hint">{name} types this to log in.</p>
            </>
          )}
          {draft !== null && (
            <div className="ob-idedit">
              <div className="ob-idbox">
                <input
                  className="ob-in id"
                  aria-label={`${name}'s Gradia ID`}
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toLowerCase())
                    setError('')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      void save()
                    }
                  }}
                  readOnly={saving}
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
              <p className="ob-hint">No full surname, for {name}'s privacy.</p>
              <div className="ob-idacts">
                <MainButton className="ob-save" small arrow={false} disabled={saving} onClick={() => void save()}>
                  {saving ? 'Saving...' : 'Save'}
                </MainButton>
                <GhostButton disabled={saving} onClick={closeEdit}>
                  Cancel
                </GhostButton>
              </div>
            </div>
          )}
        </div>
      }
    >
      <h1 className="ob-h">Now hand the phone to {name}</h1>
      <p className="ob-lead">
        {name} picks a picture and a secret 4-digit PIN. It takes about a minute. You won't see the PIN, but you can reset it from your parent area.
      </p>
      {draft === null && (
        <div className="ob-note plain">
          <p>
            Your account is ready. Reports start after {name}'s first lesson.
            {trialPending && (
              <>
                <br />
                Your 3 free days start when {name} answers the first question. No money is taken.
              </>
            )}
          </p>
        </div>
      )}
    </OnbFrame>
  )
}
