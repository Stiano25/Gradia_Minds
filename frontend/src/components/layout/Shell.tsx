import { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { ChartNoAxesColumn, House, Lightbulb, LogOut, Settings2, type LucideIcon } from 'lucide-react'
import { LearnerFrame } from './LearnerFrame'
import { Logo } from '@/components/brand/Logo'
import { Avatar } from '@/components/avatars'
import { BandActionsSlot, BandTitleSlot, ParentBandProvider } from '@/components/parent/BandSlots'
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
  // Admins use AdminShell (see App.tsx); this frame is only for parents.
  if (role !== 'parent') return <>{children}</>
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

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const pathname = location.pathname
  const fallbackTitle = pagesWithOwnTitle.includes(pathname)
    ? null
    : parentNavItems.find((item) => isActive(item, pathname))?.label || null

  return (
    <div className="gp-root">
      <header className="gp-band print:hidden">
        <div className="gp-band-inner">
          <div className="gp-row1">
            <Link to="/parent" className="flex shrink-0 items-center rounded-lg" aria-label="Gradia Minds home">
              <Logo variant="mark" tone="white" alt="" className="h-8 w-auto lg:h-9" />
            </Link>
            <div className="gp-who">
              <span className="gp-avatar">
                <Avatar id={user?.avatar || 'parent-m'} name={user?.name} size={44} />
              </span>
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
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <button type="button" onClick={handleLogout} className="gp-iconbtn" title="Log out" aria-label="Log out">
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

      <main className="gp-sheet">{children}</main>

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
              {item.short}
            </Link>
          )
        })}
        <span className="gp-dockdiv" aria-hidden="true" />
        <button type="button" onClick={handleLogout} className="gp-dockitem">
          <LogOut className="h-6 w-6" strokeWidth={2} aria-hidden />
          Log out
        </button>
      </nav>
    </div>
  )
}
