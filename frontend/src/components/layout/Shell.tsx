import { ReactNode, useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import {
  GraduationCap,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  BookOpen,
  Sparkles,
  Award,
  TrendingUp,
  Search,
  Heart,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { adminNavItems, isAdminNavActive } from '@/config/adminNav'
import { usesQuestNavigation } from '@/lib/complexityBands'
import { NotificationBell } from './NotificationBell'
import { GamificationBadge } from './GamificationBadge'
import { GlobalSearchModal } from './GlobalSearchModal'

interface ShellProps {
  children: ReactNode
}

const firstName = (name?: string | null) => (name || '').trim().split(/\s+/)[0] || ''

const parentNavItems = [
  { label: 'Parent Dashboard', path: '/parent', icon: Heart, exact: true },
  { label: 'Child Performance', path: '/learner/progress', icon: TrendingUp, exact: true },
  { label: 'Recommendations', path: '/learner/recommendations', icon: Sparkles, exact: false },
]

const learnerNavItems = [
  { label: 'Dashboard', path: '/learner', icon: LayoutDashboard, exact: true },
  { label: 'Lessons', path: '/learner/lessons', icon: BookOpen, exact: false },
  { label: 'Analytics', path: '/learner/progress', icon: TrendingUp, exact: true },
  { label: 'Badges', path: '/learner/badges', icon: Award, exact: true },
  { label: 'Recommendations', path: '/learner/recommendations', icon: Sparkles, exact: false },
]

export const Shell = ({ children }: ShellProps) => {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  // Global search keyboard shortcut (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const isAdmin = user?.role === 'admin'
  const isParent = user?.role === 'parent'
  const questNav = !isAdmin && !isParent && usesQuestNavigation(user?.grade)
  const visibleLearnerNav = questNav
    ? learnerNavItems.filter(
        (item) =>
          item.path === '/learner' || item.path === '/learner/lessons' || item.path === '/learner/badges'
      )
    : learnerNavItems

  const currentNavItems = isParent ? parentNavItems : visibleLearnerNav

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const closeMobile = () => setIsMobileMenuOpen(false)

  return (
    <div className="min-h-screen bg-[#F0F7FF] text-text-primary flex flex-col">
      <header className="w-full sticky top-0 z-20 bg-white border-b-2 border-ev-line print:hidden">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-3 flex items-center justify-between gap-3">
          <Link
            to={isAdmin ? '/admin' : isParent ? '/parent' : '/learner'}
            className="flex items-center gap-2 sm:gap-3 shrink-0"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl border-2 border-ev-blue-edge bg-ev-blue flex items-center justify-center"
            >
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </motion.div>
            <div className="hidden xs:block sm:block">
              <p className="text-sm font-bold tracking-tight text-[#0F172A]">EduVibe</p>
              <p className="hidden sm:block text-[11px] text-text-secondary">
                {isAdmin ? 'Admin' : isParent ? 'Parent' : 'Learner'}
              </p>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center max-w-3xl mx-2">
            {isAdmin
              ? adminNavItems.map((item) => {
                  const active = isAdminNavActive(location.pathname, item)
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      title={item.description}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-semibold transition-colors ${
                        active
                          ? 'bg-ev-blue-soft text-ev-blue-edge'
                          : 'text-ev-muted hover:bg-ev-line/50 hover:text-ev-ink'
                      }`}
                      style={{ fontFamily: 'Manrope, sans-serif' }}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.shortLabel || item.label}</span>
                    </Link>
                  )
                })
              : currentNavItems.map((item) => {
                  const active = item.exact
                    ? location.pathname === item.path
                    : location.pathname === item.path ||
                      location.pathname.startsWith(`${item.path}/`)
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-semibold transition-colors ${
                        active
                          ? 'bg-ev-blue-soft text-ev-blue-edge'
                          : 'text-ev-muted hover:bg-ev-line/50 hover:text-ev-ink'
                      }`}
                      style={{ fontFamily: 'Manrope, sans-serif' }}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  )
                })}
          </nav>

          {/* Tablet: scrollable chip nav */}
          <nav className="hidden md:flex lg:hidden items-center gap-1 flex-1 overflow-x-auto no-scrollbar mx-1">
            {(isAdmin ? adminNavItems : currentNavItems).map((item) => {
              const active = isAdmin
                ? isAdminNavActive(location.pathname, item as (typeof adminNavItems)[0])
                : (item as (typeof learnerNavItems)[0]).exact
                  ? location.pathname === item.path
                  : location.pathname.startsWith(item.path)
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`shrink-0 px-2.5 py-1.5 rounded-full text-xs font-semibold ${
                    active ? 'bg-ev-blue-soft text-ev-blue-edge' : 'text-ev-muted hover:bg-ev-line/50'
                  }`}
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  {'shortLabel' in item && item.shortLabel ? item.shortLabel : item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Global Search trigger */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-600 text-xs font-semibold transition-all cursor-pointer active:scale-95"
              title="Search (Ctrl+K)"
            >
              <Search className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline text-slate-500">Search</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] font-mono rounded bg-white border border-slate-200 text-slate-400">
                ⌘K
              </kbd>
            </button>

            {/* Gamification Badge (Learner view) */}
            {!isAdmin && <GamificationBadge />}

            <NotificationBell isAdmin={isAdmin} />

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
              {isAdmin ? (
                <div className="text-right hidden md:block">
                  <p className="text-sm font-semibold text-text-primary truncate max-w-[100px]">
                    {user?.name}
                  </p>
                  <p className="text-[11px] font-medium text-text-secondary capitalize">
                    {user?.role}
                  </p>
                </div>
              ) : (
                <p className="hidden md:block text-sm font-semibold text-text-primary">
                  {firstName(user?.name)}
                </p>
              )}
              <div className="w-9 h-9 rounded-2xl border-2 border-ev-blue-edge bg-ev-blue flex items-center justify-center text-white font-bold text-sm">
                {user?.name?.charAt(0)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-2xl hover:bg-ev-line/50 transition-all"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-text-primary" />
              ) : (
                <Menu className="w-5 h-5 text-text-primary" />
              )}
            </button>

            <motion.button
              whileHover={{ y: 1 }}
              whileTap={{ y: 2 }}
              onClick={handleLogout}
              className="hidden md:inline-flex items-center gap-1.5 text-ev-blue-edge hover:bg-ev-blue-soft font-semibold rounded-2xl px-3 py-2 text-[13px] transition-all"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </motion.button>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[55] md:hidden animate-fade-in">
          <div className="absolute inset-0 bg-black/40" onClick={closeMobile} />
          <div className="absolute right-0 top-0 bottom-0 w-[min(100%,20rem)] bg-white border-l border-slate-200 p-5 flex flex-col shadow-xl">
            <div className="flex items-center gap-3 mb-5 pb-5 border-b border-slate-200">
              <div className="w-11 h-11 rounded-2xl border-2 border-ev-blue-edge bg-ev-blue flex items-center justify-center text-white font-bold text-lg">
                {user?.name?.charAt(0)}
              </div>
              <div>
                <p className="text-text-primary font-semibold truncate max-w-[160px]">{user?.name}</p>
                <p className="text-[11px] text-text-secondary capitalize">{user?.role}</p>
              </div>
            </div>

            {isAdmin && (
              <p
                className="text-[10px] font-bold uppercase tracking-wider text-ev-muted mb-2 px-1"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Navigate
              </p>
            )}

            <nav className="flex flex-col gap-1.5 mb-6 overflow-y-auto">
              {isAdmin
                ? adminNavItems.map((item) => {
                    const active = isAdminNavActive(location.pathname, item)
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={closeMobile}
                        className={`flex items-start gap-3 px-3 py-3 rounded-2xl transition-all ${
                          active
                            ? 'bg-ev-blue-soft text-ev-blue-edge border-2 border-ev-blue'
                            : 'text-slate-700 hover:bg-white border-2 border-transparent'
                        }`}
                      >
                        <Icon className="w-5 h-5 mt-0.5 shrink-0" />
                        <span>
                          <span
                            className="block text-sm font-semibold"
                            style={{ fontFamily: 'Manrope, sans-serif' }}
                          >
                            {item.label}
                          </span>
                          <span
                            className="block text-[11px] text-ev-muted mt-0.5"
                            style={{ fontFamily: 'Manrope, sans-serif' }}
                          >
                            {item.description}
                          </span>
                        </span>
                      </Link>
                    )
                  })
                : currentNavItems.map((item) => {
                    const active = item.exact
                      ? location.pathname === item.path
                      : location.pathname.startsWith(item.path)
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={closeMobile}
                        className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold ${
                          active
                            ? 'bg-ev-blue-soft text-ev-blue-edge border-2 border-ev-blue'
                            : 'text-text-secondary hover:bg-white'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        {item.label}
                      </Link>
                    )
                  })}
            </nav>

            <button
              type="button"
              onClick={() => {
                handleLogout()
                closeMobile()
              }}
              className="mt-auto px-4 py-3 rounded-2xl bg-ev-line/50 hover:bg-slate-200 text-text-primary font-semibold text-sm transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="w-full bg-white/80 backdrop-blur-md border-t border-slate-200 py-4 px-4 sm:px-6 print:hidden mt-auto">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              EduVibe Kenya
            </span>
            <span className="text-slate-300">•</span>
            <span className="hidden sm:inline">CBC Interactive Learning Platform</span>
          </div>

          <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-semibold text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>KICD Curriculum Compliant</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span>© {new Date().getFullYear()} EduVibe</span>
            <span>•</span>
            <Link to="/privacy" className="hover:text-indigo-600 transition-colors">
              Privacy Notice
            </Link>
            <span>•</span>
            <Link
              to={isAdmin ? '/admin/curriculum' : isParent ? '/parent' : '/learner/lessons'}
              className="hover:text-indigo-600 transition-colors"
            >
              {isAdmin ? 'Curriculum Designs' : isParent ? 'Parent Portal' : 'Browse Lessons'}
            </Link>
          </div>
        </div>
      </footer>
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  )
}
