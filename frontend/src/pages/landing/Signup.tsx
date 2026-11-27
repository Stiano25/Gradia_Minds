import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { StaggeredEntry } from '@/components/animations/StaggeredEntry'
import { BackgroundBeams } from '@/components/aceternity/BackgroundBeams'
import { Spotlight } from '@/components/aceternity/Spotlight'
import { InfiniteMovingCards, type MovingCard } from '@/components/aceternity/InfiniteMovingCards'
import { GraduationCap, ShieldCheck, Sparkles, Phone, UserCheck } from 'lucide-react'

export const Signup = () => {
  const navigate = useNavigate()
  const register = useAuthStore((s) => s.register)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isAdult, setIsAdult] = useState(false)
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const testimonials = useMemo<MovingCard[]>(
    () => [
      {
        quote: 'It’s the first time parents actually understand the progress report without a meeting.',
        name: 'Head of Academics',
        role: 'Private School • Nairobi',
      },
      {
        quote: 'The family profile setup with PINs is brilliant. My teenagers take real ownership of their work.',
        name: 'Parent of 2',
        role: 'Westlands • Nairobi',
      },
      {
        quote: 'Weekly highlights changed how we support at home. It’s simple, actionable, and calm.',
        name: 'Parent',
        role: 'Junior Secondary (Grade 7)',
      },
    ],
    []
  )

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
    if (!acceptedPrivacy) return setError('You must accept the Privacy Policy to create an account.')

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

      if (result.success) {
        navigate('/profiles', { replace: true })
      } else {
        setError('Registration failed. Please try again.')
        setLoading(false)
      }
    } catch (err: any) {
      console.error('Registration error:', err)
      const errorMessage = err.message || 'Failed to create account. Please check your details.'
      setError(errorMessage)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen premium-mesh text-text-primary relative overflow-hidden">
      <BackgroundBeams />
      <Spotlight />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center shadow-glow">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-gradient leading-none">EduVibe</p>
              <p className="text-[11px] text-text-tertiary">Family Mathematics Pilot</p>
            </div>
          </Link>

          <Link to="/login" className="text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors">
            Already have an account? <span className="text-primary-600 font-bold">Sign in</span>
          </Link>
        </div>

        {/* Content grid */}
        <div className="mt-8 grid lg:grid-cols-2 gap-6 lg:gap-10 items-start">
          {/* Left: Info & Trust */}
          <StaggeredEntry className="space-y-4">
            <div className="glassmorphic-card p-5 sm:p-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary-100 bg-white/70 px-3 py-1 text-[11px] font-semibold text-text-secondary">
                <Sparkles className="w-3.5 h-3.5 text-primary-500" />
                Parent & Family Account
              </div>
              <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
                One family account. Personal PIN profiles for your children.
              </h1>
              <p className="mt-2 text-sm text-text-secondary max-w-md">
                Register as a parent or guardian once. You can add up to 6 children with their own 4-digit PINs in Grades 7, 8, or 9.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-[12px] text-text-secondary">
                <div className="rounded-2xl border border-white/60 bg-white/70 px-4 py-3">
                  <p className="font-semibold text-text-primary">Free Pilot Week</p>
                  <p className="text-[11px] text-text-tertiary mt-0.5">1 to 7 Dec is 100% free</p>
                </div>
                <div className="rounded-2xl border border-white/60 bg-white/70 px-4 py-3">
                  <p className="font-semibold text-text-primary">KDPA Compliant</p>
                  <p className="text-[11px] text-text-tertiary mt-0.5">Strict child data safety</p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-[11px] text-text-tertiary">
                <ShieldCheck className="w-4 h-4 text-success-600" />
                Parents keep full control: view reports, reset PINs, or delete data at any time.
              </div>
            </div>

            <div className="hidden lg:block">
              <InfiniteMovingCards items={testimonials} />
            </div>
          </StaggeredEntry>

          {/* Right: Registration Form */}
          <StaggeredEntry>
            <div className="glassmorphic-card p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs font-semibold text-text-tertiary uppercase tracking-[0.18em]">Family Registration</p>
                  <p className="mt-1 text-lg font-bold text-text-primary">Create Parent Account</p>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <UserCheck className="w-5 h-5 text-indigo-600" />
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3.5 rounded-2xl border border-red-200 bg-red-50 text-red-700 text-xs font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Parent / Guardian Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Grace Cherono"
                  className="px-4 py-3 text-sm"
                  required
                />

                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. grace@example.com"
                  className="px-4 py-3 text-sm"
                  required
                />

                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    M-Pesa Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0712 345 678"
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none text-sm"
                    required
                  />
                  <p className="text-[11px] text-text-tertiary mt-1">
                    Used for M-Pesa billing alerts and family verification.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="px-4 py-3 text-sm"
                    required
                  />
                  <Input
                    label="Confirm Password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="px-4 py-3 text-sm"
                    required
                  />
                </div>

                {/* Consent & Age Checkboxes */}
                <div className="pt-2 space-y-3">
                  <label className="flex items-start gap-3 p-3 rounded-2xl bg-indigo-50/60 border border-indigo-100 cursor-pointer hover:bg-indigo-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={isAdult}
                      onChange={(e) => setIsAdult(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      required
                    />
                    <span className="text-xs text-slate-700 leading-snug">
                      <strong className="text-slate-900">I am 18 years of age or older</strong> and register as the parent or legal guardian of the learner(s).
                    </span>
                  </label>

                  <label className="flex items-start gap-3 p-3 rounded-2xl bg-indigo-50/60 border border-indigo-100 cursor-pointer hover:bg-indigo-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      required
                    />
                    <span className="text-xs text-slate-700 leading-snug">
                      I have read and accept the{' '}
                      <Link to="/privacy" target="_blank" className="font-bold text-indigo-600 hover:underline">
                        Privacy & Child Data Notice
                      </Link>{' '}
                      regarding mathematics learning data processing.
                    </span>
                  </label>
                </div>

                <Button
                  type="submit"
                  disabled={loading || !isAdult || !acceptedPrivacy}
                  className="w-full mt-2 py-3.5 text-sm font-bold shadow-md rounded-2xl"
                >
                  {loading ? 'Creating Family Account...' : 'Continue to Family Profiles'}
                </Button>
              </form>
            </div>
          </StaggeredEntry>
        </div>
      </div>
    </div>
  )
}

export default Signup
