import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@/lib/api'
import { LgBack, LgBrand, LgPhone, useSignedInRedirect } from './LoginParts'

/** Screen 2: the child types their Gradia ID; we look it up and go to the PIN. */
export const LoginLearnerId = () => {
  const [gradiaId, setGradiaId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [ghost, setGhost] = useState(false)
  const navigate = useNavigate()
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
      navigate('/login/learner/pin', { state: { gradiaId: id, displayName: res.displayName } })
    } catch (err: any) {
      if (err?.status === 404) setError("We can't find that ID. Check it and try again, or ask your parent.")
      else if (err?.status === 429) setError('Too many tries. Wait a little, then try again.')
      else setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <LgPhone>
      <LgBack onClick={() => navigate('/login')} />
      <LgBrand />
      <h1 className="lg-h1" style={{ marginTop: 14 }}>Your Gradia ID</h1>
      <p className="lg-sub">It's the short name your parent made for you.</p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <label className="lg-label" htmlFor="lg-gid">Type it here</label>
        <input
          id="lg-gid"
          className="lg-in"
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
        {error ? (
          <div role="alert" className="lg-err">{error}</div>
        ) : (
          <div className="lg-hand" style={{ marginTop: 12, textAlign: 'left', transform: 'rotate(-1.5deg)' }}>
            like amani7, no spaces
          </div>
        )}
        <div className="lg-sp" />
        <button type="submit" className="lg-btn" disabled={loading || !gradiaId.trim()}>
          {loading ? 'Looking...' : 'Next'}
        </button>
      </form>
      <button type="button" className="lg-ghost" style={{ marginTop: 4 }} onClick={() => setGhost(true)}>
        {ghost ? 'Your parent can see your ID in their app.' : 'Forgot my ID? Ask your parent'}
      </button>
    </LgPhone>
  )
}
