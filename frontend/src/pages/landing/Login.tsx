import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Eye, EyeOff } from 'lucide-react'

export const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, isAuthenticated, user, initializeAuth } = useAuthStore()
  const navigate = useNavigate()

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const targetPath = user.role === 'admin' ? '/admin' : user.role === 'parent' ? '/parent' : '/learner'
      navigate(targetPath, { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  // Don't show login form if already authenticated
  if (isAuthenticated && user) {
    return null // Will redirect via useEffect
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const success = await login(email, password)
      
      if (success) {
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
        setError('Invalid email or password. Please check your credentials and try again.')
        setLoading(false)
      }
    } catch (err: any) {
      console.error('Login error:', err)
      const errorMessage = err.message || err.error || 'Failed to login. Please check your credentials and try again.'
      setError(errorMessage)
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
            Climb one step at a time.
          </h2>
          <p className="text-lg leading-relaxed mt-4 max-w-[330px]">
            Sign in to see today’s lessons and progress.
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex-1 flex items-center justify-center px-6 py-10 md:px-16">
        <div className="w-full max-w-[440px]">
          <h1 className="font-encode font-semibold text-[40px] leading-[1.05] tracking-[-0.025em]">
            Welcome back
          </h1>
          <p className="text-lg text-[#4b4658] mt-2.5 mb-6">
            Sign in to your Gradia account.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-[15px] font-semibold mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full h-14 px-4 rounded-[14px] border-2 border-[#C9C6D6] bg-white text-lg text-[#14111F] placeholder:text-[#8a8697] focus:outline-none focus:border-[#05BE55] focus:ring-4 focus:ring-[#D2F0DF] transition-colors"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-[15px] font-semibold mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-14 px-4 rounded-[14px] border-2 border-[#C9C6D6] bg-white text-lg text-[#14111F] placeholder:text-[#8a8697] focus:outline-none focus:border-[#05BE55] focus:ring-4 focus:ring-[#D2F0DF] transition-colors pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4b4658] hover:text-[#14111F] p-1.5 rounded-lg transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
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
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-6 pt-5 border-t-2 border-[#E7F9EE]">
            <p className="text-sm font-semibold text-[#4b4658] mb-2.5 text-center">
              Quick demo accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@eduvibe.com')
                  setPassword('Admin@123456')
                }}
                className="px-3 py-3 rounded-[14px] bg-[#E7F9EE] hover:bg-[#D2F0DF] text-base font-semibold text-[#038A43] transition-colors cursor-pointer text-center"
              >
                Admin Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('parent@eduvibe.com')
                  setPassword('Parent@123456')
                }}
                className="px-3 py-3 rounded-[14px] bg-[#E7F9EE] hover:bg-[#D2F0DF] text-base font-semibold text-[#038A43] transition-colors cursor-pointer text-center"
              >
                Parent Account
              </button>
            </div>
          </div>

          <p className="mt-6 text-base text-[#4b4658]">
            New to Gradia?{' '}
            <Link to="/signup" className="text-[#038A43] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
