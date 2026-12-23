import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { useSignedInRedirect } from './LoginParts'
import { AuthFrame, AxError, AxField } from '../auth-ui/AuthFrame'
import { MainButton } from '@/components/ui/MainButton'

/** Screen 2: the child types their Gradia ID; we look it up and go to the PIN. */
export const LoginLearnerId = () => {
  const [gradiaId, setGradiaId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [ghost, setGhost] = useState(false)
  const navigate = useNavigate()
  const { loginWithGradiaId } = useAuthStore()
  const redirecting = useSignedInRedirect()
  if (redirecting) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const id = gradiaId.trim().toLowerCase()
    if (!id) return
    setError('')
    setLoading(true)
    try {
      const res = await api.profiles.gradiaLookup(id)
      if (res.needsSetup) {
        // First login: no PIN yet. The server hands back a short-lived setup token; the child picks a picture and PIN.
        const first = await loginWithGradiaId(id, '')
        if (first.subscriptionRequired) {
          navigate('/subscription-required', { replace: true })
          return
        }
        if (first.needsSetup && first.setupToken) {
          navigate('/login/learner/setup', { state: { setupToken: first.setupToken, displayName: res.displayName, backTo: '/login/learner' } })
          return
        }
        setError('Something went wrong. Please try again.')
        setLoading(false)
        return
      }
      navigate('/login/learner/pin', { state: { gradiaId: id, displayName: res.displayName } })
    } catch (err: any) {
      if (err?.status === 404) setError("We can't find that ID. Check it and try again, or ask your parent.")
      else if (err?.status === 429) setError('Too many tries. Wait a little, then try again.')
      else setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <AuthFrame
      forceDark
      title="Your Gradia ID"
      lead="Your parent chose it when they added you."
      back={{ label: 'Back', onClick: () => navigate('/login') }}
      side={{
        head: 'Log in as a',
        green: 'learner',
        text: 'Your parent gives you your Gradia ID. You choose your own PIN. If you forgot either, ask them.',
        note: 'ID first, then PIN',
      }}
    >
      <form onSubmit={handleSubmit} className="ax-form">
        <AxField
          id="lg-gid"
          label="Gradia ID"
          size="txt"
          value={gradiaId}
          onChange={(e) => {
            setGradiaId(e.target.value.replace(/\s/g, '').toLowerCase())
            setError('')
          }}
          placeholder="amani7"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="username"
          spellCheck={false}
          autoFocus
        />
        {error ? <AxError message={error} /> : <p className="ax-note">like amani7, no spaces</p>}
        <div className="ax-btns">
          <MainButton className="ax-btn" type="submit" disabled={loading || !gradiaId.trim()}>
            {loading ? 'Looking...' : 'Next'}
          </MainButton>
        </div>
        <div className="ax-links">
          <button type="button" className="ax-link" onClick={() => setGhost(true)}>
            {ghost ? 'Your parent can see your ID in their app.' : 'Forgot my ID? Ask your parent'}
          </button>
        </div>
      </form>
    </AuthFrame>
  )
}
