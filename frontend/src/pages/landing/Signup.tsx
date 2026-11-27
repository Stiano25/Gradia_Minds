import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { AuthShell } from './ui/AuthShell'
import { GoSubmit } from './ui/GoButton'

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

  return (
    <AuthShell line="Make your account.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className="g-label">Full name</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mary Wanjiku"
            className="g-input"
            autoComplete="name"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="g-label">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. mary@example.com"
            className="g-input"
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label htmlFor="phone" className="g-label">M-Pesa phone number</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 0712 345 678"
            className="g-input"
            autoComplete="tel"
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="g-label">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="g-input"
              autoComplete="new-password"
              required
            />
          </div>
          <div>
            <label htmlFor="confirm" className="g-label">Confirm password</label>
            <input
              id="confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="g-input"
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3">
            <input
              type="checkbox"
              checked={isAdult}
              onChange={(e) => setIsAdult(e.target.checked)}
              className="mt-0.5 h-4 w-4 cursor-pointer rounded text-indigo-600 focus:ring-indigo-500"
              required
            />
            <span className="text-xs leading-snug text-slate-700">
              <strong className="text-slate-900">I am 18 years of age or older</strong> and register as the parent or legal guardian of the learner(s).
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3">
            <input
              type="checkbox"
              checked={acceptedPrivacy}
              onChange={(e) => setAcceptedPrivacy(e.target.checked)}
              className="mt-0.5 h-4 w-4 cursor-pointer rounded text-indigo-600 focus:ring-indigo-500"
              required
            />
            <span className="text-xs leading-snug text-slate-700">
              I have read and accept the{' '}
              <Link to="/privacy" target="_blank" rel="noreferrer" className="font-bold text-indigo-600 hover:underline">
                Privacy &amp; Child Data Notice
              </Link>{' '}
              regarding mathematics learning data processing.
            </span>
          </label>
        </div>

        {error && (
          <div key={error} role="alert" className="g-error rounded-2xl border-2 border-gradia-error bg-gradia-error-soft p-4 text-base text-gradia-error-text">
            {error}
          </div>
        )}

        <GoSubmit loading={loading} done={done}>Continue to Family Profiles</GoSubmit>
      </form>

      <p className="mt-6 text-base">
        <Link to="/login" className="text-gradia-deep font-semibold underline-offset-4 hover:underline">
          I have an account
        </Link>
      </p>
    </AuthShell>
  )
}

export default Signup
