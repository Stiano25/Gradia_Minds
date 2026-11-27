import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'
import { AuthShell } from './ui/AuthShell'
import { GoSubmit } from './ui/GoButton'

export const Signup = () => {
  const navigate = useNavigate()
  const setSession = useAuthStore((s) => s.setSession)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [grade, setGrade] = useState(() => new URLSearchParams(window.location.search).get('grade') ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const [isParentRole, setIsParentRole] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) return setError('Please enter your name.')
    if (!email.trim()) return setError('Please enter your email.')
    if (!password) return setError('Please create a password.')
    if (password.length < 6) return setError('Password should be at least 6 characters.')
    if (password !== confirmPassword) return setError('Passwords do not match.')
    if (!isParentRole && !grade) return setError('Please select your grade.')

    setLoading(true)

    try {
      const response = await api.learner.register({
        name: name.trim(),
        email: email.trim(),
        password: password,
        grade: grade || '4',
        role: isParentRole ? 'parent' : 'learner',
      })

      if (!response?.user || !response?.token) {
        throw new Error('Registration succeeded but session token was missing')
      }

      setSession(
        {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          role: response.user.role,
          grade: response.user.grade,
        },
        response.token
      )

      const targetPath = response.user.role === 'admin' ? '/admin' : response.user.role === 'parent' ? '/parent' : '/learner'
      setDone(true)
      await new Promise((r) => setTimeout(r, 650))
      navigate(targetPath)
    } catch (err: any) {
      console.error('Registration error:', err)
      // Show more detailed error message
      const errorMessage = err.message || 'Failed to create account. Please try again.'
      const errorDetails = err.details || err.hint || ''
      setError(errorDetails ? `${errorMessage}: ${errorDetails}` : errorMessage)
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
                required
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="password" className="g-label">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="g-input"
                  required
                />
              </div>
              <div>
                <label htmlFor="confirm" className="g-label">Confirm</label>
                <input
                  id="confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="g-input"
                  required
                />
              </div>
            </div>

            {/* Role Switcher */}
            <label className="flex items-center gap-3 min-h-14 rounded-2xl bg-gradia-mint px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isParentRole}
                onChange={(e) => setIsParentRole(e.target.checked)}
                className="w-[26px] h-[26px] shrink-0 rounded-lg accent-gradia-green cursor-pointer"
              />
              <span className="text-base">
                <span className="block font-encode font-semibold text-[17px]">Register as a Parent / Guardian</span>
                See your child’s progress and tips.
              </span>
            </label>

            <div>
              <label htmlFor="grade" className="g-label">
                {isParentRole ? "Child's Primary Grade (Optional)" : 'Grade *'}
              </label>
              <select
                id="grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="g-input"
                required={!isParentRole}
              >
                <option value="">{isParentRole ? "Select your child's grade (optional)" : 'Select your grade'}</option>
                <option value="K">Kindergarten</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                  <option key={g} value={String(g)}>
                    Grade {g}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div key={error} role="alert" className="g-error p-4 rounded-2xl border-2 border-gradia-error bg-gradia-error-soft text-gradia-error-text text-base">
                {error}
              </div>
            )}

            <GoSubmit loading={loading} done={done}>Make my account</GoSubmit>
          </form>

      <p className="mt-6 text-base">
        <Link to="/login" className="text-gradia-deep font-semibold underline-offset-4 hover:underline">I have an account</Link>
      </p>
    </AuthShell>
  )
}
