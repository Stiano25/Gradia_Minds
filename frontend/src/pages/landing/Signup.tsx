import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'

export const Signup = () => {
  const navigate = useNavigate()
  const setSession = useAuthStore((s) => s.setSession)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [grade, setGrade] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
    <div className="font-lexend min-h-screen bg-white text-[#14111F] flex flex-col md:flex-row">
      {/* Brand panel */}
      <aside className="relative overflow-hidden bg-[#05BE55] text-white px-6 py-6 md:w-[45.4545%] md:shrink-0 md:px-12 md:py-11 md:min-h-screen">
        <Link to="/" aria-label="Gradia home" className="inline-block">
          <img src="/brand/gradia-horizontal-white.svg" alt="Gradia" className="h-8 md:h-[34px]" />
        </Link>
        <div className="hidden md:block" aria-hidden="true">
          <div className="absolute w-[210px] h-[210px] rounded-[28px] bg-[#038A43] -right-[50px] bottom-[60px] -rotate-[14deg]" />
          <div className="absolute w-16 h-16 rounded-full bg-[#FFC81E] right-24 bottom-[300px]" />
        </div>
        <div className="hidden md:block mt-36 relative">
          <h2 className="font-encode font-semibold text-[46px] leading-[1.02] tracking-[-0.025em] max-w-[340px]">
            Learning that fits your child.
          </h2>
          <p className="text-lg leading-relaxed mt-4 max-w-[330px]">
            Make a parent account. Add your child next.
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex-1 flex items-center justify-center px-6 py-10 md:px-16">
        <div className="w-full max-w-[480px]">
          <h1 className="font-encode font-semibold text-[40px] leading-[1.05] tracking-[-0.025em]">
            Create your account
          </h1>
          <p className="text-lg text-[#4b4658] mt-2.5 mb-4">
            Takes less than 30 seconds.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-[15px] font-semibold mb-1.5">Full name</label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mary Wanjiku"
                className="w-full h-14 px-4 rounded-[14px] border-2 border-[#C9C6D6] bg-white text-lg text-[#14111F] placeholder:text-[#8a8697] focus:outline-none focus:border-[#05BE55] focus:ring-4 focus:ring-[#D2F0DF] transition-colors"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-[15px] font-semibold mb-1.5">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. mary@example.com"
                className="w-full h-14 px-4 rounded-[14px] border-2 border-[#C9C6D6] bg-white text-lg text-[#14111F] placeholder:text-[#8a8697] focus:outline-none focus:border-[#05BE55] focus:ring-4 focus:ring-[#D2F0DF] transition-colors"
                required
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="password" className="block text-[15px] font-semibold mb-1.5">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full h-14 px-4 rounded-[14px] border-2 border-[#C9C6D6] bg-white text-lg text-[#14111F] placeholder:text-[#8a8697] focus:outline-none focus:border-[#05BE55] focus:ring-4 focus:ring-[#D2F0DF] transition-colors"
                  required
                />
              </div>
              <div>
                <label htmlFor="confirm" className="block text-[15px] font-semibold mb-1.5">Confirm</label>
                <input
                  id="confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full h-14 px-4 rounded-[14px] border-2 border-[#C9C6D6] bg-white text-lg text-[#14111F] placeholder:text-[#8a8697] focus:outline-none focus:border-[#05BE55] focus:ring-4 focus:ring-[#D2F0DF] transition-colors"
                  required
                />
              </div>
            </div>

            {/* Role Switcher */}
            <label className="flex items-center gap-3 rounded-[14px] bg-[#E7F9EE] px-4 py-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isParentRole}
                onChange={(e) => setIsParentRole(e.target.checked)}
                className="w-[26px] h-[26px] shrink-0 rounded-lg accent-[#05BE55] cursor-pointer"
              />
              <span className="text-base">
                <span className="block font-encode font-semibold text-[17px]">Register as a Parent / Guardian</span>
                See your child’s progress and tips.
              </span>
            </label>

            <div>
              <label htmlFor="grade" className="block text-[15px] font-semibold mb-1.5">
                {isParentRole ? "Child's Primary Grade (Optional)" : 'Grade *'}
              </label>
              <select
                id="grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full h-14 px-4 rounded-[14px] border-2 border-[#C9C6D6] bg-white text-lg text-[#14111F] placeholder:text-[#8a8697] focus:outline-none focus:border-[#05BE55] focus:ring-4 focus:ring-[#D2F0DF] transition-colors"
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
              <div className="p-4 rounded-[14px] border-2 border-red-200 bg-red-50 text-red-700 text-base">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[60px] mt-2 rounded-2xl bg-[#05BE55] text-[#14111F] font-encode font-semibold text-xl shadow-[0_5px_0_#038A43] active:translate-y-[3px] active:shadow-[0_2px_0_#038A43] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-base text-[#4b4658]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#038A43] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
          <p className="mt-3 text-base">
            <Link to="/" className="text-[#038A43] font-semibold hover:underline">
              Back to home
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
