import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { useSignedInRedirect } from './LoginParts'
import { Logo } from '@/components/brand/Logo'
import '@/styles/stage.css'
import { BackButton, GhostButton, MainButton } from '@/components/ui/MainButton'

/** Screen 4: parent email + password (same login call as before). */
export const LoginParent = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const holding = useRef(false)
  const { login } = useAuthStore()
  const navigate = useNavigate()
  // Set by the "plan ended" screen, so the profile picker goes on to the plans
  const { state: nextState } = useLocation()
  const redirecting = useSignedInRedirect(holding)

  if (redirecting) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    holding.current = true

    try {
      const result = await login(email, password)
      if (result.success) {
        holding.current = false
        const currentUser = result.user || useAuthStore.getState().accountUser
        if (currentUser?.role === 'admin') {
          navigate('/admin', { replace: true })
        } else if (currentUser) {
          navigate('/profiles', { replace: true, state: nextState })
        } else {
          setError('Login succeeded, but account information was not found. Please try again.')
          setLoading(false)
        }
      } else {
        holding.current = false
        setError('Invalid email or password. Please check your credentials and try again.')
        setLoading(false)
      }
    } catch (err: any) {
      console.error('Login error:', err)
      holding.current = false
      setError(err.message || err.error || 'Failed to login. Please check your credentials and try again.')
      setLoading(false)
    }
  }

  return (
    <div className="gs">
      <form onSubmit={handleSubmit} className="gs-main gs-form">
        <div className="gs-bar mid">
          <BackButton className="gs-back" onClick={() => navigate('/login')} />
          <Logo tone="dark" alt="Gradia Minds" />
        </div>
        <div className="gs-body">
          <h1 className="gs-h">Welcome back</h1>
          <p className="gs-p">Log in to see how your learners are doing.</p>
          <div className="gs-fields">
            <div>
              <label className="gs-lbl" htmlFor="lg-email">Email</label>
              <input
                id="lg-email"
                className="gs-in"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                autoComplete="email"
                required
              />
            </div>
            <div>
              <label className="gs-lbl" htmlFor="lg-password">Password</label>
              <div className="gs-inw">
                <input
                  id="lg-password"
                  className="gs-in pw"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button type="button" className="gs-show" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
              {error && (
                <p className="gs-redline" role="alert" style={{ marginTop: 8, textAlign: 'left' }}>
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="gs-foot">
          <MainButton className="gs-btn" type="submit" disabled={loading}>
            {loading ? 'Signing you in...' : 'Sign in'}
          </MainButton>
          <GhostButton to="/signup" className="gs-ghost">
            New to Gradia Minds? <b>Create an account</b>
          </GhostButton>
        </div>
      </form>
    </div>
  )
}
