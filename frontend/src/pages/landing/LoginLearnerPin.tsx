import { useCallback } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { LoginPinPad, type LoginPinResult } from '@/components/auth/LoginPinPad'
import { useSignedInRedirect } from './LoginParts'
import { AuthFrame } from '../auth-ui/AuthFrame'

/** Screen 3: "Hi {name}", dots and the PIN pad. Signs in with Gradia ID + PIN. */
export const LoginLearnerPin = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { loginWithGradiaId } = useAuthStore()
  const state = location.state as { gradiaId?: string; displayName?: string } | null
  const gradiaId = state?.gradiaId
  const displayName = state?.displayName
  const redirecting = useSignedInRedirect()

  const submit = useCallback(
    async (pin: string): Promise<LoginPinResult> => {
      const res = await loginWithGradiaId(gradiaId || '', pin)
      if (res.success) return { success: true }
      if (res.subscriptionRequired) {
        navigate('/subscription-required', { replace: true })
        return { success: false }
      }
      if (res.cooldown) return { success: false, retryAfterSeconds: res.retryAfterSeconds ?? 30 }
      // Wrong PIN (401): the pad clears, shakes and says how many tries are left
      return { success: false, remainingAttempts: res.remainingAttempts }
    },
    [gradiaId, loginWithGradiaId, navigate],
  )

  const done = useCallback(() => navigate('/learner', { replace: true }), [navigate])

  if (redirecting) return null
  if (!gradiaId || !displayName) return <Navigate to="/login/learner" replace />

  return (
    <AuthFrame
      forceDark
      title={`Hi ${displayName}`}
      back={{ label: `Not ${displayName}?`, onClick: () => navigate('/login/learner') }}
      side={{
        head: 'Hi',
        green: displayName,
        text: 'Type your 4-digit PIN. If you forgot it, ask your parent.',
        note: 'almost in',
      }}
      heading={
        <div className="ax-who">
          <div className="ax-av" aria-hidden="true">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <h1 className="ax-h">{displayName}'s PIN</h1>
          <p className="ax-lead">Type your 4-digit PIN.</p>
        </div>
      }
    >
      <LoginPinPad onSubmit={submit} onSuccess={done} showForgot />
    </AuthFrame>
  )
}
