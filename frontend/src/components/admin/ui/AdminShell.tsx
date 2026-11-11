import { ReactNode, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { CaretDown, List, MagnifyingGlass, SignOut, X } from '@phosphor-icons/react'
import { useAuthStore } from '@/store/useAuthStore'
import { adminNavGroups, adminNavItems, isAdminNavActive } from '@/config/adminNav'
import { GlobalSearchModal } from '@/components/layout/GlobalSearchModal'

const initials = (name?: string | null) =>
  (name || 'A')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('')

/** compact = icon rail (tablet landscape). Labels stay in the DOM for screen readers. */
const SidebarNav = ({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) => {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3.5 pb-4">
      {adminNavGroups.map((group, gi) => (
        <div key={group.label ?? gi} className={gi === 0 ? '' : compact ? 'mt-4 border-t border-[#F0EEF5] pt-4' : 'mt-5'}>
          {group.label && !compact && (
            <p className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#9A95A8]">
              {group.label}
            </p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isAdminNavActive(pathname, item)
              const Icon = item.icon
              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.exact}
                    onClick={onNavigate}
                    title={compact ? item.label : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={`press flex h-[42px] items-center gap-3 rounded-xl px-3 text-[14px] ${
                      compact ? 'justify-center px-0' : ''
                    } ${
                      active
                        ? 'bg-brand-purple-10 font-medium text-brand-purple'
                        : 'text-[#5A566B] hover:bg-[#F7F6FA] hover:text-brand-ink'
                    }`}
                  >
                    <Icon size={20} weight={active ? 'fill' : 'regular'} aria-hidden />
                    <span className={compact ? 'sr-only' : ''}>{item.label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

const SidebarBrand = ({ compact }: { compact?: boolean }) => (
  <Link
    to="/admin"
    className={`block pb-6 pt-6 ${compact ? 'flex justify-center px-3' : 'px-6'}`}
    aria-label="EduVibe admin home"
  >
    {compact ? (
      <img src="/brand/eduvibe-mark-colour.svg" alt="EduVibe" className="h-9 w-auto" />
    ) : (
      <img src="/brand/eduvibe-horizontal-colour.svg" alt="EduVibe" className="h-11 w-auto" />
    )}
  </Link>
)

/** Replaces the old footer: one calm status card at the bottom of the sidebar. */
const SidebarCard = () => (
  <div className="m-3.5 rounded-2xl bg-tint-sun p-4">
    <img src="/illustrations/fluent/sun.png" alt="" className="h-12 w-12 object-contain" />
    <p className="mt-2 font-display text-[15px] font-semibold">All systems normal</p>
    <p className="mt-0.5 text-[12px] leading-snug text-deep-sun">
      Lessons and quizzes are being served to learners.
    </p>
    <Link
      to="/admin/analytics"
      className="press mt-3 inline-flex h-8 items-center rounded-[10px] bg-brand-ink px-3 text-[13px] font-medium text-white"
    >
      See analytics
    </Link>
  </div>
)

const ProfileMenu = () => {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="press flex h-11 items-center gap-2.5 rounded-[14px] bg-white p-1 pr-3 shadow-adm-card hover:bg-brand-purple-10"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-brand-purple font-display text-[13px] font-semibold text-white">
          {initials(user?.name)}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block max-w-[110px] truncate text-[13px] font-medium leading-tight">{user?.name}</span>
          <span className="block text-[11px] leading-tight text-adm-muted">Administrator</span>
        </span>
        <CaretDown size={14} className="text-adm-muted" aria-hidden />
      </button>

      <div
        role="menu"
        data-open={open}
        className="absolute right-0 top-full z-50 mt-2 w-60 origin-top-right rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(30,27,46,0.25)] transition-[opacity,transform] duration-150 ease-[var(--ease-out-strong)] data-[open=false]:pointer-events-none data-[open=false]:scale-95 data-[open=false]:opacity-0"
      >
        <div className="px-3 py-2.5">
          <p className="truncate text-[14px] font-medium">{user?.name}</p>
          <p className="truncate text-[12px] text-adm-muted">{user?.email}</p>
        </div>
        <div className="my-1 h-px bg-[#F0EEF5]" />
        <button
          type="button"
          role="menuitem"
          tabIndex={open ? 0 : -1}
          onClick={() => {
            logout()
            navigate('/login')
          }}
          className="press flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] hover:bg-brand-purple-10"
        >
          <SignOut size={18} aria-hidden />
          Log out
        </button>
      </div>
    </div>
  )
}

export const AdminShell = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation()
  const [drawer, setDrawer] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => setDrawer(false), [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const current = adminNavItems.find((i) => isAdminNavActive(pathname, i))

  return (
    <div className="adm min-h-screen bg-adm-surface">
      {/* Full sidebar: 1280 and up */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-white shadow-[1px_0_0_#ECEAF2] xl:flex print:hidden">
        <SidebarBrand />
        <SidebarNav />
        <SidebarCard />
      </aside>

      {/* Icon rail: 1024 to 1279 */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col bg-white shadow-[1px_0_0_#ECEAF2] lg:flex xl:hidden print:hidden">
        <SidebarBrand compact />
        <SidebarNav compact />
      </aside>

      {/* Drawer: below 1024 */}
      <div className={`fixed inset-0 z-40 lg:hidden ${drawer ? '' : 'pointer-events-none'}`} aria-hidden={!drawer}>
        <div
          onClick={() => setDrawer(false)}
          className={`absolute inset-0 bg-brand-ink/40 transition-opacity duration-200 ${drawer ? 'opacity-100' : 'opacity-0'}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white transition-transform duration-[250ms] ease-[var(--ease-out-strong)] ${drawer ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <button
            type="button"
            onClick={() => setDrawer(false)}
            aria-label="Close menu"
            className="press absolute right-3 top-4 flex h-11 w-11 items-center justify-center rounded-xl hover:bg-brand-purple-10"
          >
            <X size={20} />
          </button>
          <SidebarBrand />
          <SidebarNav onNavigate={() => setDrawer(false)} />
          <SidebarCard />
        </aside>
      </div>

      <div className="lg:pl-[76px] xl:pl-60">
        <header className="flex flex-wrap items-center gap-3 px-4 pb-1 pt-5 sm:px-7 print:hidden">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="press flex h-11 w-11 items-center justify-center rounded-[14px] bg-white shadow-adm-card lg:hidden"
          >
            <List size={22} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-adm-muted">EduVibe admin</p>
            <p className="truncate font-display text-[17px] font-semibold leading-tight">{current?.label ?? 'Admin'}</p>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="press hidden h-11 w-72 items-center gap-2.5 rounded-[14px] bg-white px-4 text-[13px] text-adm-muted shadow-adm-card md:flex"
          >
            <MagnifyingGlass size={18} aria-hidden />
            <span className="whitespace-nowrap">Search</span>
            <kbd className="ml-auto whitespace-nowrap rounded-md bg-adm-surface px-1.5 py-0.5 font-lexend text-[11px]">Ctrl K</kbd>
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="press flex h-11 w-11 items-center justify-center rounded-[14px] bg-white shadow-adm-card md:hidden"
          >
            <MagnifyingGlass size={20} />
          </button>
          <ProfileMenu />
        </header>

        <main className="px-4 pb-10 pt-5 sm:px-7">
          <div className="mx-auto max-w-[1180px]">{children}</div>
        </main>
      </div>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
