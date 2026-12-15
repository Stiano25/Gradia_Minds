import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { AuthFrame, AxError, AxField, AxNote, AxPassword, AxTick, type AxNoteState } from '../auth-ui/AuthFrame'

const DRAFT_KEY = 'gradia-signup-draft'
// Only name, email, phone and the step are kept. Passwords and consent ticks are never stored.
const readDraft = (): { name: string; email: string; phone: string; step: number } => {
  try {
    const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}')
    return {
      name: typeof d.name === 'string' ? d.name : '',
      email: typeof d.email === 'string' ? d.email : '',
      phone: typeof d.phone === 'string' ? d.phone : '',
      // passwords are not stored, so never resume past the password step
      step: Math.min(Math.max(Number(d.step) || 0, 0), 3),
    }
  } catch {
    return { name: '', email: '', phone: '', step: 0 }
  }
}

export const Signup = () => {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)

  const [draft] = useState(readDraft)
  const [name, setName] = useState(draft.name)
  const [email, setEmail] = useState(draft.email)
  const [phone, setPhone] = useState(draft.phone)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isAdult, setIsAdult] = useState(false)
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [showPasswords, setShowPasswords] = useState(false)

  const [step, setStep] = useState(draft.step)
  const [reached, setReached] = useState(draft.step)

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ name, email, phone, step: reached }))
    } catch {
      /* storage unavailable: skip */
    }
  }, [name, email, phone, reached])

  const STEPS = [
    { key: 'name', label: 'Name', title: 'What should we call you?', lead: '' },
    { key: 'email', label: 'Email', title: 'And your email?', lead: 'You will log in with it.' },
    { key: 'phone', label: 'M-Pesa number', title: 'And your M-Pesa number?', lead: 'Only used for M-Pesa payments.' },
    { key: 'password', label: 'Password', title: 'Choose a password', lead: '' },
    { key: 'consent', label: '', title: 'Nearly there', lead: 'Two quick confirmations.' },
  ]
  const last = STEPS.length - 1

  // Live helper notes. The password rule matches the real check in check() below (6 or more).
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
  const emailNote: { text: string; state: AxNoteState } | null = !email.trim()
    ? null
    : emailOk
      ? { text: 'Looks right.', state: 'ok' }
      : { text: 'Add the @ and the ending, like mary@example.com.', state: 'bad' }
  const pwNote: { text: string; state: AxNoteState } = !password
    ? { text: 'At least 6 characters.', state: 'rule' }
    : password.length < 6
      ? { text: `${6 - password.length} more to go.`, state: 'rule' }
      : { text: 'Long enough.', state: 'ok' }
  const confirmNote: { text: string; state: AxNoteState } | null = !confirmPassword
    ? null
    : confirmPassword === password
      ? { text: 'They match.', state: 'ok' }
      : { text: 'Not the same yet.', state: 'bad' }

  const check = (i: number): string => {
    if (i === 0 && !name.trim()) return 'Please enter your full name.'
    if (i === 1 && !email.trim()) return 'Please enter your email address.'
    if (i === 2 && !phone.trim()) return 'Please enter your M-Pesa phone number.'
    if (i === 3) {
      if (!password) return 'Please create a password.'
      if (password.length < 6) return 'Password should be at least 6 characters.'
      if (password !== confirmPassword) return 'Passwords do not match.'
    }
    if (i === 4) {
      if (!isAdult) return 'You must confirm you are 18 years of age or older.'
      if (!acceptedPrivacy) return 'You must accept the Privacy Notice to create an account.'
    }
    return ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const problem = check(step)
    if (problem) return setError(problem)
    if (step < last) {
      const next = step < reached ? reached : step + 1
      setReached(next)
      setStep(next)
      return
    }
    for (let i = 0; i < last; i++) {
      const p = check(i)
      if (p) {
        setStep(i)
        return setError(p)
      }
    }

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

      try {
        sessionStorage.removeItem(DRAFT_KEY)
      } catch {
        /* ignore */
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
      heading={<span className="ax-sr">Create your account</span>}
      className="ax-signup"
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
      <form onSubmit={handleSubmit} className="ax-form ax-steps" noValidate>
        <div className="ax-line" aria-hidden="true">
          <i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
        {STEPS.slice(0, reached + 1).map((st, i) =>
          i === step || i === last ? null : (
            <button
              type="button"
              key={st.key}
              className="ax-row"
              aria-label={`Edit ${st.label}`}
              onClick={() => {
                setError('')
                setStep(i)
              }}
            >
              <span>
                <small>{st.label}</small>
                {st.key === 'name' ? name : st.key === 'email' ? email : st.key === 'phone' ? phone : '••••••••'}
              </span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 20h4L19 9l-4-4L4 16z" />
                <path d="M13.5 6.5l4 4" />
              </svg>
            </button>
          ),
        )}
        <div className="ax-q" key={step}>
          <h1 className="ax-h">{STEPS[step].title}</h1>
          {STEPS[step].lead && <p className="ax-lead">{STEPS[step].lead}</p>}
          {step === 0 && (
            <AxField id="name" label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mary Wanjiku" autoComplete="name" autoFocus />
          )}
          {step === 1 && (
            <AxField id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. mary@example.com" autoComplete="email" autoFocus />
          )}
          {step === 1 && emailNote && <AxNote {...emailNote} />}
          {step === 2 && (
            <AxField id="phone" label="M-Pesa phone number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 0712 345 678" autoComplete="tel" autoFocus />
          )}
          {step === 3 && (
            <div className="ax-grp">
              <AxPassword id="password" label="Password" shown={showPasswords} onToggle={() => setShowPasswords(!showPasswords)} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" autoComplete="new-password" autoFocus />
              <AxNote {...pwNote} />
              <AxPassword id="confirm" label="Confirm password" shown={showPasswords} onToggle={() => setShowPasswords(!showPasswords)} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat password" autoComplete="new-password" />
              {confirmNote && <AxNote {...confirmNote} />}
            </div>
          )}
          {step === 4 && (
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
          )}
        </div>
        <AxError message={error} />
        <div className="ax-btns">
          <button type="submit" className="ax-btn" disabled={loading || done}>
            {step < last ? 'Continue' : done ? 'Account ready' : loading ? 'Creating your account...' : 'Create account'}
          </button>
          {step > 0 && (
            <button type="button" className="ax-textbtn" onClick={() => { setError(''); setStep(step - 1) }}>
              Back
            </button>
          )}
        </div>
      </form>
    </AuthFrame>
  )
}

export default Signup
