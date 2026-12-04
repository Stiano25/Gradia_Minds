import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Lock, Mail, Phone, User } from 'lucide-react'
import { AuthShell, AuthField, AuthEye, AuthTick, AuthError, AuthSubmit, AuthLinks } from './ui/AuthShell'

export const Signup = () => {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isAdult, setIsAdult] = useState(false)
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [showPasswords, setShowPasswords] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) return setError('Please enter your full name.')
    if (!email.trim()) return setError('Please enter your email address.')
    if (!phone.trim()) return setError('Please enter your M-Pesa phone number.')
    if (!password) return setError('Please create a password.')
    if (password.length < 6) return setError('Password should be at least 6 characters.')
    if (password !== confirmPassword) return setError('Passwords do not match.')
    if (!isAdult) return setError('You must confirm you are 18 years of age or older.')
    if (!acceptedPrivacy) return setError('You must accept the Privacy Notice to create an account.')

    setLoading(true)
    try {
      const result = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim(),
        is_adult: true,
        privacy_accepted: true,
        privacy_version: '2026-11-27',
      })

      if (!result.success) {
        setError('Registration failed. Please try again.')
        setLoading(false)
        return
      }

      setDone(true)
      await new Promise((resolve) => setTimeout(resolve, 650))
      navigate('/profiles', { replace: true })
    } catch (err: any) {
      console.error('Registration error:', err)
      setError(err.message || 'Failed to create account. Please check your details.')
      setLoading(false)
    }
  }

  const eye = <AuthEye shown={showPasswords} onToggle={() => setShowPasswords(!showPasswords)} />
  const passwordType = showPasswords ? 'text' : 'password'

  return (
    <AuthShell line="Let's set up your family." note="it takes two minutes" title="Create your account" wide>
      <form onSubmit={handleSubmit} className="au-form">
        <div className="au-grid">
          <AuthField
            id="name"
            label="Full name"
            icon={User}
            index={1}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mary Wanjiku"
            autoComplete="name"
            required
          />
          <AuthField
            id="email"
            label="Email"
            icon={Mail}
            index={2}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. mary@example.com"
            autoComplete="email"
            required
          />
          <AuthField
            id="phone"
            label="M-Pesa phone number"
            icon={Phone}
            index={3}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 0712 345 678"
            autoComplete="tel"
            required
          />
          <AuthField
            id="password"
            label="Password"
            icon={Lock}
            index={4}
            type={passwordType}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            autoComplete="new-password"
            trailing={eye}
            required
          />
          <AuthField
            id="confirm"
            label="Confirm password"
            icon={Lock}
            index={5}
            wide
            type={passwordType}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat password"
            autoComplete="new-password"
            required
          />
        </div>

        <div className="au-ticks">
          <AuthTick checked={isAdult} onChange={setIsAdult} index={6}>
            I am 18 or older, and I am the parent or guardian of the learners.
          </AuthTick>
          <AuthTick checked={acceptedPrivacy} onChange={setAcceptedPrivacy} index={7}>
            I accept the{' '}
            <Link to="/privacy" target="_blank" rel="noreferrer">
              Privacy &amp; Child Data Notice
            </Link>
            .
          </AuthTick>
        </div>

        <AuthError message={error} />

        <AuthSubmit
          loading={loading}
          done={done}
          index={8}
          label="Create account"
          loadingLabel="Creating your account..."
          doneLabel="Account ready"
        />
      </form>

      <AuthLinks index={9}>
        Already have an account?{' '}
        <Link to="/login">Back to log in</Link>
      </AuthLinks>
    </AuthShell>
  )
}

export default Signup
