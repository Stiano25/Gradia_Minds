import { ReactNode, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { ChartNoAxesColumn, House, Lightbulb, LogOut, Settings2, type LucideIcon } from 'lucide-react'
import { LearnerFrame } from './LearnerFrame'
import { Logo } from '@/components/brand/Logo'
import { BandActionsSlot, BandTitleSlot, ParentBandProvider } from '@/components/parent/BandSlots'
import { ParentModal } from '@/components/parent/ParentModal'
import { SubscriptionBanner } from '@/components/parent/SubscriptionBanner'
import { useReportLanguage, type ReportLanguage } from '@/components/parent/useReportLanguage'
import '@/styles/parent.css'

interface ShellProps {
  children: ReactNode
}

const firstName = (name?: string | null) => (name || '').trim().split(/\s+/)[0] || ''

interface ParentNavItem {
  label: string
  /** Short name for the phone menu. */
  short: string
  path: string
  icon: LucideIcon
  exact: boolean
  /** Other paths that also count as this page. */
  also?: string[]
}

const parentNavItems: ParentNavItem[] = [
  { label: 'Dashboard', short: 'Home', path: '/parent', icon: House, exact: true },
  { label: 'Child performance', short: 'Progress', path: '/learner/progress', icon: ChartNoAxesColumn, exact: true },
  { label: 'Recommendations', short: 'Tips', path: '/learner/recommendations', icon: Lightbulb, exact: false },
  { label: 'Settings', short: 'Settings', path: '/parent/settings', icon: Settings2, exact: false, also: ['/parent/plans'] },
]

const NAV_SW: Record<string, { label: string; short: string }> = {
  '/parent': { label: 'Nyumbani', short: 'Nyumbani' },
  '/learner/progress': { label: 'Maendeleo ya mtoto', short: 'Maendeleo' },
  '/learner/recommendations': { label: 'Mapendekezo', short: 'Vidokezo' },
  '/parent/settings': { label: 'Mipangilio', short: 'Mipangilio' },
}

const SHELL_COPY: Record<ReportLanguage, { logout: string; logoutTitle: string; logoutAsk: string; cancel: string }> = {
  en: { logout: 'Log out', logoutTitle: 'Log out?', logoutAsk: 'Log out of Gradia on this phone?', cancel: 'Cancel' },
  sw: { logout: 'Toka', logoutTitle: 'Kutoka?', logoutAsk: 'Toka kwenye Gradia kwenye simu hii?', cancel: 'Ghairi' },
}

/** Pages that fill the band title themselves (with <BandTitle>). */
const pagesWithOwnTitle = ['/parent', '/parent/settings', '/parent/plans']

const isActive = (item: ParentNavItem, pathname: string) => {
  const hit = (path: string) => (item.exact ? pathname === path : pathname === path || pathname.startsWith(`${path}/`))
  return hit(item.path) || (item.also || []).some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

/** Learners get the full-height learner frame; admin and parent keep the original frame. */
export const Shell = ({ children }: ShellProps) => {
  const role = useAuthStore((s) => s.user?.role)
  if (role !== 'admin' && role !== 'parent') return <LearnerFrame>{children}</LearnerFrame>
  return <StaffShell>{children}</StaffShell>
}

const StaffShell = ({ children }: ShellProps) => {
  const role = useAuthStore((s) => s.user?.role)
  const location = useLocation()
  // Admins use AdminShell (see App.tsx); this frame is only for parents.
  if (role !== 'parent') return <>{children}</>
  // The redesigned parent home, subject, walk-through and report screens draw their own dark full-screen page.
  if (/^\/parent\/?$/.test(location.pathname) || location.pathname.startsWith('/parent/child/')) return <>{children}</>
  return (
    <ParentBandProvider>
      <ParentFrame>{children}</ParentFrame>
    </ParentBandProvider>
  )
}

const ParentFrame = ({ children }: ShellProps) => {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()

  const [language] = useReportLanguage()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const shellCopy = SHELL_COPY[language]
  const navLabel = (item: ParentNavItem) => (language === 'sw' ? NAV_SW[item.path]?.label : null) || item.label
  const navShort = (item: ParentNavItem) => (language === 'sw' ? NAV_SW[item.path]?.short : null) || item.short

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const pathname = location.pathname
  const fallbackTitle = pagesWithOwnTitle.includes(pathname)
    ? null
    : (() => {
        const active = parentNavItems.find((item) => isActive(item, pathname))
        return active ? navLabel(active) : null
      })()

  return (
    <div className="gp-root gp-dark">
      <header className="gp-band print:hidden">
        <div className="gp-band-inner">
          <div className="gp-row1">
            <Link to="/parent" className="flex shrink-0 items-center rounded-lg" aria-label="Gradia Minds home">
              <Logo variant="mark" tone="white" alt="" className="h-8 w-auto lg:h-9" />
            </Link>
            <div className="gp-who">
              <div className="min-w-0">
                <p className="gp-who-name">{firstName(user?.name) || 'Parent'}</p>
                <p className="gp-who-role">Parent</p>
              </div>
            </div>

            <nav aria-label="Main" className="gp-topnav">
              {parentNavItems.map((item) => {
                const active = isActive(item, pathname)
                const Icon = item.icon
                return (
                  <Link key={item.path} to={item.path} className="gp-navlink" aria-current={active ? 'page' : undefined}>
                    <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
                    {navLabel(item)}
                  </Link>
                )
              })}
            </nav>
            <button type="button" onClick={() => setConfirmLogout(true)} className="gp-iconbtn" title={shellCopy.logout} aria-label={shellCopy.logout}>
              <LogOut className="h-5 w-5" strokeWidth={2} aria-hidden />
            </button>
          </div>

          <div className="gp-row2">
            <div className="min-w-0">
              <BandTitleSlot />
              {fallbackTitle && <h1 className="gp-title">{fallbackTitle}</h1>}
            </div>
            <BandActionsSlot />
          </div>
        </div>
      </header>

      <main className="gp-sheet">
        <SubscriptionBanner />
        {children}
      </main>

      <footer className="gp-foot print:hidden">
        © {new Date().getFullYear()} Gradia Minds
        <span aria-hidden="true"> · </span>
        <Link to="/privacy">Privacy notice</Link>
      </footer>

      <nav aria-label="Main" className="gp-dock print:hidden">
        {parentNavItems.map((item) => {
          const active = isActive(item, pathname)
          const Icon = item.icon
          return (
            <Link key={item.path} to={item.path} className="gp-dockitem" aria-current={active ? 'page' : undefined}>
              <Icon className="h-6 w-6" strokeWidth={2} aria-hidden />
              {navShort(item)}
            </Link>
          )
        })}
        <span className="gp-dockdiv" aria-hidden="true" />
        <button type="button" onClick={() => setConfirmLogout(true)} className="gp-dockitem">
          <LogOut className="h-6 w-6" strokeWidth={2} aria-hidden />
          {shellCopy.logout}
        </button>
      </nav>

      <AnimatePresence>
        {confirmLogout && (
          <ParentModal key="confirm-logout" title={shellCopy.logoutTitle} onClose={() => setConfirmLogout(false)}>
            <p className="mb-5 text-[15px] text-[#4A465C]">{shellCopy.logoutAsk}</p>
            <div className="gp-modal-actions">
              <button type="button" onClick={() => setConfirmLogout(false)} className="gp-btn gp-btn-quiet">
                {shellCopy.cancel}
              </button>
              <button type="button" onClick={handleLogout} className="gp-btn gp-btn-ink">
                {shellCopy.logout}
              </button>
            </div>
          </ParentModal>
        )}
      </AnimatePresence>
    </div>
  )
}
