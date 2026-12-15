import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { useSignedInRedirect } from './LoginParts'
import { AuthFrame, AxError, AxField, AxPassword } from '../auth-ui/AuthFrame'

/** Screen 4: parent email + password (same login call as before). */
export const LoginParent = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const holding = useRef(false)
  const { login } = useAuthStore()
  const navigate = useNavigate()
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
          navigate('/profiles', { replace: true })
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
    <AuthFrame
      title="Welcome back"
      lead="Log in to see how your learners are doing."
      icon={5}
      cluster={[5, 4, 6]}
      back={{ label: 'Back', onClick: () => navigate('/login') }}
      side={{
        head: 'Log in as a',
        green: 'parent',
        text: 'See how each learner is doing, add learners and manage settings.',
        pile: [4, 6, 5, 8, 12],
        note: 'good to see you',
      }}
    >
      <form onSubmit={handleSubmit} className="ax-form">
        <AxField
          id="lg-email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          autoComplete="email"
          required
        />
        <AxPassword
          id="lg-password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />
        <AxError message={error} />
        <div className="ax-btns">
          <button type="submit" className="ax-btn" disabled={loading}>
            {loading ? 'Signing you in...' : 'Log in'}
          </button>
        </div>
        <div className="ax-links">
          <span>
            New to Gradia Minds? <Link to="/signup" className="ax-link">Create an account</Link>
          </span>
        </div>
      </form>
    </AuthFrame>
  )
}
