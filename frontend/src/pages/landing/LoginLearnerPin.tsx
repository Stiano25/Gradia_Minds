import { useCallback } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { LoginPinPad, type LoginPinResult } from '@/components/auth/LoginPinPad'
import { LgBack, LgPhone, useSignedInRedirect } from './LoginParts'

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
      if (res.cooldown) return { success: false, retryAfterSeconds: res.retryAfterSeconds ?? 30 }
      // Wrong PIN (401): the pad shows its default text, clears and shakes
      return { success: false }
    },
    [gradiaId, loginWithGradiaId],
  )

  const done = useCallback(() => navigate('/learner', { replace: true }), [navigate])

  if (redirecting) return null
  if (!gradiaId || !displayName) return <Navigate to="/login/learner" replace />

  return (
    <LgPhone>
      <LgBack label={`Not ${displayName}?`} onClick={() => navigate('/login/learner')} />
      <div className="lg-who">
        <div className="lg-av" style={{ width: 84, height: 84 }} aria-hidden="true">
          {displayName.charAt(0).toUpperCase()}
        </div>
        <h1 className="lg-h1">Hi {displayName}</h1>
        <p className="lg-sub">Type your 4-digit PIN</p>
      </div>
      <LoginPinPad onSubmit={submit} onSuccess={done} showForgot />
    </LgPhone>
  )
}
