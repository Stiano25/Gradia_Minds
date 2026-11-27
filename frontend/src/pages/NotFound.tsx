import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Compass, Home, ArrowLeft, BookOpen, LogIn, GraduationCap } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'

export const NotFound = () => {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()

  const dashboardPath = isAuthenticated
    ? user?.role === 'admin'
      ? '/admin'
      : '/learner'
    : '/'

  return (
    <div className="min-h-screen bg-gradient-to-b from-gradia-mint to-gradia-mint flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background blurs */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-gradia-mint-dark/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-gradia-mint-dark/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg h-72 bg-gradia-yellow/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-lg bg-white/90 backdrop-blur-xl border-2 border-gradia-grey-200 rounded-[32px] p-6 sm:p-10 shadow-2xl relative z-10 text-center"
      >
        {/* Floating Icon with badge */}
        <div className="relative inline-flex items-center justify-center mb-6">
          <motion.div
            animate={{
              rotate: [0, 8, -8, 0],
              y: [0, -6, 0],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradia-green p-0.5 shadow-xl flex items-center justify-center border-b-4 border-gradia-deep"
          >
            <div className="w-full h-full bg-white/10 rounded-[22px] flex items-center justify-center backdrop-blur-xs">
              <Compass className="w-12 h-12 sm:w-14 sm:h-14 text-gradia-ink" strokeWidth={1.75} />
            </div>
          </motion.div>

          {/* Badge */}
          <span className="absolute -bottom-2 px-3 py-1 bg-gradia-yellow text-gradia-ink text-xs font-black uppercase tracking-wider rounded-full shadow-md border-2 border-white">
            404 • Off the Map
          </span>
        </div>

        {/* Heading */}
        <h1
          className="text-2xl sm:text-3xl font-extrabold text-gradia-ink tracking-tight mb-2"
          style={{ fontFamily: 'Fredoka, sans-serif' }}
        >
          Learning Pathway Not Found
        </h1>

        <p
          className="text-sm sm:text-base text-gradia-grey-700 mb-8 max-w-sm mx-auto leading-relaxed"
          style={{ fontFamily: 'Manrope, sans-serif' }}
        >
          Looks like this lesson or path hasn&apos;t been added to the curriculum yet, or the link wandered off.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border-2 border-gradia-grey-200 bg-white hover:bg-gradia-grey-100 text-gradia-grey-700 font-semibold text-sm transition-all shadow-xs cursor-pointer active:scale-95"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            <ArrowLeft className="w-4 h-4 text-gradia-grey-700" />
            Go Back
          </button>

          <Link
            to={dashboardPath}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradia-green hover:bg-gradia-green-hover text-gradia-ink font-semibold text-sm transition-all shadow-md border-b-4 border-gradia-deep cursor-pointer active:scale-95"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            {isAuthenticated ? (
              <>
                <GraduationCap className="w-4 h-4" />
                Go to Dashboard
              </>
            ) : (
              <>
                <Home className="w-4 h-4" />
                Return Home
              </>
            )}
          </Link>
        </div>

        {/* Helpful quick links */}
        <div className="pt-6 border-t border-gradia-grey-200 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-gradia-grey-700">
          <span className="font-semibold text-gradia-grey-700">Popular Destinations:</span>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-1 text-gradia-deep hover:underline font-medium"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </Link>
            <span>•</span>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-gradia-deep hover:underline font-medium"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Curriculum Overview
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Footer watermark */}
      <p className="mt-8 text-xs text-gradia-grey-700 font-medium">
        Gradia Minds • Adaptive learning
      </p>
    </div>
  )
}
