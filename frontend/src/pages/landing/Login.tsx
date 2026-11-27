import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Eye, EyeOff } from 'lucide-react'
import { AuthShell } from './ui/AuthShell'
import { GoSubmit } from './ui/GoButton'

export const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const holding = useRef(false) // keeps the form on screen while the success check draws
  const { login, isAuthenticated, user, initializeAuth } = useAuthStore()
  const navigate = useNavigate()

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user && !holding.current) {
      const targetPath = user.role === 'admin' ? '/admin' : user.role === 'parent' ? '/parent' : '/learner'
      navigate(targetPath, { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  // Don't show login form if already authenticated
  if (isAuthenticated && user && !holding.current) {
    return null // Will redirect via useEffect
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    holding.current = true

    try {
      const success = await login(email, password)
      
      if (success) {
        setDone(true)
        await new Promise((r) => setTimeout(r, 650))
        holding.current = false
        // Get the user from store after login
        const currentUser = useAuthStore.getState().user
        if (currentUser) {
          // Use replace to prevent back button issues
          const targetPath = currentUser.role === 'admin' ? '/admin' : currentUser.role === 'parent' ? '/parent' : '/learner'
          navigate(targetPath, { replace: true })
        } else {
          setError('Login successful but user data not found. Please try again.')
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
      const errorMessage = err.message || err.error || 'Failed to login. Please check your credentials and try again.'
      setError(errorMessage)
      setLoading(false)
    }
  }

  return (
    <AuthShell line="Welcome back.">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
        <div>
          <label htmlFor="email" className="g-label">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="g-input" required />
        </div>

        <div>
          <label htmlFor="password" className="g-label">Password</label>
          <div className="relative">
            <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="g-input !pr-14" required />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="g-eye absolute right-2 top-1/2 -translate-y-1/2 rounded-full text-gradia-grey-700 hover:text-gradia-ink cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              <Eye size={22} strokeWidth={2} style={{ opacity: showPassword ? 0 : 1 }} />
              <EyeOff size={22} strokeWidth={2} style={{ opacity: showPassword ? 1 : 0 }} />
            </button>
          </div>
        </div>

        {error && (
          <div key={error} role="alert" className="g-error p-4 rounded-2xl border-2 border-gradia-error bg-gradia-error-soft text-gradia-error-text text-base">{error}</div>
        )}

        <GoSubmit loading={loading} done={done}>Continue</GoSubmit>
      </form>

      {/* Quick demo accounts (kept for testing) */}
      <div className="mt-8 pt-6 border-t-2 border-gradia-mint">
        <p className="text-base font-semibold text-gradia-grey-700 mb-3 text-center">Quick demo accounts</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setEmail('admin@eduvibe.com'); setPassword('Admin@123456') }}
            className="min-h-14 px-3 rounded-full bg-gradia-mint hover:bg-gradia-mint-dark text-base font-semibold text-gradia-deep transition-colors cursor-pointer text-center">
            Admin Account
          </button>
          <button type="button" onClick={() => { setEmail('parent@eduvibe.com'); setPassword('Parent@123456') }}
            className="min-h-14 px-3 rounded-full bg-gradia-mint hover:bg-gradia-mint-dark text-base font-semibold text-gradia-deep transition-colors cursor-pointer text-center">
            Parent Account
          </button>
        </div>
      </div>

      <p className="mt-6 text-base text-gradia-grey-700">
        New to Gradia?{' '}
        <Link to="/signup" className="text-gradia-deep font-semibold underline-offset-4 hover:underline">Get started</Link>
      </p>
    </AuthShell>
  )
}
