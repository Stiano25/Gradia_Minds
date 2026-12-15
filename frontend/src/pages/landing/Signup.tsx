import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { AuthFrame, AxError, AxField, AxPassword, AxTick } from '../auth-ui/AuthFrame'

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

  return (
    <AuthFrame
      title="Create your account"
      className="ax-signup"
      lead="You can add your learners straight after."
      back={{ label: 'Log in', to: '/login' }}
      side={{
        head: 'Set up Gradia for',
        green: 'your family',
        text: 'You make the account, then set your PIN and add your learner. You choose the learner’s Gradia ID and PIN.',
        steps: [
          { label: 'Create your account', state: 'now' },
          { label: 'Set your PIN', state: 'next' },
          { label: 'Add your first learner', state: 'next' },
        ],
      }}
    >
      <form onSubmit={handleSubmit} className="ax-form">
        <div className="ax-grp">
        <AxField
          id="name"
          label="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Mary Wanjiku"
          autoComplete="name"
          required
        />
        <AxField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="e.g. mary@example.com"
          autoComplete="email"
          required
        />
        <AxField
          id="phone"
          label="M-Pesa phone number"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g. 0712 345 678"
          autoComplete="tel"
          required
        />
        </div>
        <div className="ax-grp">
        <AxPassword
          id="password"
          label="Password"
          shown={showPasswords}
          onToggle={() => setShowPasswords(!showPasswords)}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a password"
          autoComplete="new-password"
          required
        />
        <AxField
          id="confirm"
          label="Confirm password"
          type={showPasswords ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repeat password"
          autoComplete="new-password"
          required
        />
        </div>
        <div className="ax-consent">
        <AxTick checked={isAdult} onChange={setIsAdult}>
          I am 18 or older, and I am the parent or guardian of the learners.
        </AxTick>
        <AxTick checked={acceptedPrivacy} onChange={setAcceptedPrivacy}>
          I accept the{' '}
          <Link to="/privacy" target="_blank" rel="noreferrer">
            Privacy &amp; Child Data Notice
          </Link>
          .
        </AxTick>
        </div>
        <AxError message={error} />
        <div className="ax-btns">
          <button type="submit" className="ax-btn" disabled={loading || done}>
            {done ? 'Account ready' : loading ? 'Creating your account...' : 'Create account'}
          </button>
        </div>
      </form>
    </AuthFrame>
  )
}

export default Signup
