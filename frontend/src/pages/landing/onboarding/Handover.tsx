import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import { SAMPLE_AVATAR } from './SampleLesson'
import { NoteArrow, OnbFrame } from './OnbFrame'

/** After the learner is added: the parent gives the phone to the child, who sets a picture and PIN. */
export function Handover({ name, gradiaId, onLater }: { name: string; gradiaId: string; onLater: () => void }) {
  const navigate = useNavigate()
  const loginWithGradiaId = useAuthStore((s) => s.loginWithGradiaId)
  const [busy, setBusy] = useState(false)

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
      disabled={busy}
      ghost={{ label: `${name} will set up later`, onClick: onLater }}
      pic={
        <div className="ob-who">
          <span>
            <Avatar id={SAMPLE_AVATAR} size={96} />
          </span>
          {gradiaId && <b>{gradiaId}</b>}
        </div>
      }
    >
      <h1 className="ob-h">Now hand the phone to {name}</h1>
      <p className="ob-lead">
        {name} picks a picture and a secret 4-digit PIN. It takes about a minute. You won't see the PIN, but you can reset it from your parent area.
      </p>
      <div className="ob-note">
        <NoteArrow />
        <p>Your account is ready. Reports start after {name}'s first lesson.</p>
      </div>
    </OnbFrame>
  )
}
