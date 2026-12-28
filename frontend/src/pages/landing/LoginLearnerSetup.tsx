import { useCallback, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Avatar, getAvatarLabel, isPickerAvatar } from '@/components/avatars'
import { PinCreate } from '@/components/auth/PinCreate'
import { LgBack } from './LoginParts'
import '@/styles/login-flow.css'
import { MainButton } from '@/components/ui/MainButton'

/** One avatar per career, the 12 shown on the approved "pick your picture" screen. */
const PICKS = [
  'coder-f', 'engineer-m', 'doctor-f', 'pilot-m', 'astronaut-f', 'scientist-m',
  'ranger-f', 'architect-m', 'runner-f', 'musician-m', 'artist-f', 'marine-m',
].filter((id) => isPickerAvatar(id))

interface SetupState {
  setupToken?: string
  displayName?: string
  avatar?: string | null
  backTo?: string
}

/**
 * First login: the child picks their own picture, then types a PIN twice. Reached from the Gradia ID login
 * (child has no PIN yet) or from the profile picker. The server only allows this while no PIN exists.
 */
export const LoginLearnerSetup = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { completeChildSetup } = useAuthStore()
  const state = location.state as SetupState | null
  const [step, setStep] = useState<'avatar' | 'pin'>('avatar')
  const [avatar, setAvatar] = useState(PICKS[0] || 'coder-f')
  const setupToken = state?.setupToken
  const displayName = state?.displayName
  const backTo = state?.backTo || '/login/learner'

  const save = useCallback(
    async (pin: string): Promise<{ success: boolean; message?: string }> => {
      const res = await completeChildSetup(setupToken || '', pin, avatar)
      if (res.success) return { success: true }
      if (res.alreadySet) {
        // A PIN already exists: nothing changed. Send the child to the normal login.
        navigate('/login/learner', { replace: true })
        return { success: false, message: 'You already have a PIN. Log in with it.' }
      }
      return { success: false, message: res.message || 'Could not save your PIN. Try again.' }
    },
    [setupToken, avatar, completeChildSetup],
  )

  if (!setupToken || !displayName) return <Navigate to="/login/learner" replace />
  const firstName = displayName.trim().split(/\s+/)[0]

  if (step === 'pin') {
    return (
      <PinCreate
        title="Choose a secret PIN"
        lead="4 digits only you know."
        avatarId={avatar}
        name={displayName}
        backLabel="Change picture"
        onBack={() => setStep('avatar')}
        onSave={save}
        onDone={() => navigate('/login/learner/first-card', { replace: true })}
        progress={[0.66, 1]}
        dark
      />
    )
  }

  return (
    <div className="lg-root lg-dark">
      <main className="lg-ph">
        <div className="lg-prog" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={33}>
          <i style={{ width: '33%' }} />
        </div>
        <LgBack label={`Not ${firstName}?`} onClick={() => navigate(backTo, { replace: true })} />
        <div className="lg-first">
          <div className="lg-who">
            <h1 className="lg-h1">Hi {firstName}. Pick your picture</h1>
            <p className="lg-sub">You can change it later.</p>
          </div>
          <div className="lg-avbig" aria-live="polite">
            <Avatar id={avatar} size={104} />
            <span>{getAvatarLabel(avatar)}</span>
          </div>
          <div className="lg-avpick" role="group" aria-label="Pictures">
            {PICKS.map((id) => (
              <button key={id} type="button" aria-label={getAvatarLabel(id)} aria-pressed={avatar === id} onClick={() => setAvatar(id)}>
                <Avatar id={id} size={62} />
              </button>
            ))}
          </div>
          <MainButton className="lg-btn" onClick={() => setStep('pin')}>
            Next
          </MainButton>
        </div>
      </main>
    </div>
  )
}

export default LoginLearnerSetup
