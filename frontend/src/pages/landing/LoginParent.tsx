import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { LgBack, LgBrand, LgPhone, useSignedInRedirect } from './LoginParts'

/** Screen 4: parent email + password (same login call as before). */
export const LoginParent = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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
    <LgPhone>
      <LgBack onClick={() => navigate('/login')} />
      <LgBrand />
      <h1 className="lg-h1" style={{ marginTop: 14 }}>Welcome back</h1>
      <p className="lg-sub">Sign in to see how your children are doing.</p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <label className="lg-label" htmlFor="lg-email">Email</label>
        <input
          id="lg-email"
          className="lg-in"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          autoComplete="email"
          required
        />
        <label className="lg-label" htmlFor="lg-password">Password</label>
        <div className="lg-in-wrap">
          <input
            id="lg-password"
            className="lg-in"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
          <button type="button" className="lg-show" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {error && <div role="alert" className="lg-err">{error}</div>}
        <div className="lg-sp" />
        <button type="submit" className="lg-btn" disabled={loading} style={{ marginTop: 20 }}>
          {loading ? 'Signing you in...' : 'Sign in'}
        </button>
      </form>
      <Link to="/signup" className="lg-ghost mut" style={{ marginTop: 4 }}>
        New to Gradia? <b>Create an account</b>
      </Link>
    </LgPhone>
  )
}
