import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Lock, Mail } from 'lucide-react'
import { AuthShell, AuthField, AuthEye, AuthError, AuthSubmit, AuthLinks } from './ui/AuthShell'

export const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const holding = useRef(false)
  const {
    login,
    isAuthenticated,
    user,
    hasAccountSession,
    accountUser,
    initializeAuth,
  } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  useEffect(() => {
    if (isAuthenticated && user && !holding.current) {
      const targetPath = user.role === 'admin' ? '/admin' : user.role === 'parent' ? '/parent' : '/learner'
      navigate(targetPath, { replace: true })
    } else if (hasAccountSession && accountUser && !holding.current) {
      navigate(accountUser.role === 'admin' ? '/admin' : '/profiles', { replace: true })
    }
  }, [isAuthenticated, user, hasAccountSession, accountUser, navigate])

  if (
    (isAuthenticated && user && !holding.current) ||
    (hasAccountSession && accountUser && !holding.current)
  ) {
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    holding.current = true

    try {
      const result = await login(email, password)
      if (result.success) {
        setDone(true)
        await new Promise((resolve) => setTimeout(resolve, 650))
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
    <AuthShell line="Welcome back." note="good to see you" title="Log in">
      <form onSubmit={handleSubmit} className="au-form">
        <AuthField
          id="email"
          label="Email"
          icon={Mail}
          index={1}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          autoComplete="email"
          required
        />

        <AuthField
          id="password"
          label="Password"
          icon={Lock}
          index={2}
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          trailing={<AuthEye shown={showPassword} onToggle={() => setShowPassword(!showPassword)} />}
        />

        <AuthError message={error} />

        <AuthSubmit loading={loading} done={done} index={3} label="Log in" loadingLabel="Signing you in..." doneLabel="Welcome back" />
      </form>

      <AuthLinks index={4}>
        New to Gradia?{' '}
        <Link to="/signup">Create an account</Link>
      </AuthLinks>
    </AuthShell>
  )
}
