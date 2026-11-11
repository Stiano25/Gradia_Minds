import { ReactNode, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { List, MagnifyingGlass, SignOut, X, CaretDown } from '@phosphor-icons/react'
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

const SidebarNav = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 pb-4">
      {adminNavGroups.map((group, gi) => (
        <div key={group.label ?? gi} className={gi === 0 ? '' : 'mt-7'}>
          {group.label && (
            <p className="px-3 mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-brand-purple-40">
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
                    aria-current={active ? 'page' : undefined}
                    className={`press group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] ${
                      active
                        ? 'bg-white/12 text-white font-medium'
                        : 'text-brand-purple-20 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden
                        className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-brand-sun"
                      />
                    )}
                    <Icon size={20} weight={active ? 'fill' : 'regular'} aria-hidden />
                    <span>{item.label}</span>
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

const SidebarBrand = () => (
  <Link to="/admin" className="block px-6 pt-6 pb-8" aria-label="EduVibe admin home">
    <img src="/brand/eduvibe-horizontal-reversed.svg" alt="EduVibe" className="h-9 w-auto" />
  </Link>
)

const SidebarFoot = () => (
  <div className="px-6 py-4 border-t border-white/10 text-[12px] text-brand-purple-40 flex items-center gap-2">
    <span className="h-1.5 w-1.5 rounded-full bg-brand-mint" aria-hidden />
    <span>Admin console</span>
    <span className="ml-auto tnum">v1.0</span>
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
        className="press flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-brand-purple-10"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-purple text-[12px] font-medium text-white">
          {initials(user?.name)}
        </span>
        <CaretDown size={14} className="text-adm-muted" aria-hidden />
      </button>

      <div
        role="menu"
        data-open={open}
        className="absolute right-0 top-full mt-2 w-60 origin-top-right rounded-xl border border-adm-line bg-white p-1.5 shadow-[0_8px_24px_rgba(30,27,46,0.10)] transition-[opacity,transform] duration-150 ease-[var(--ease-out-strong)] data-[open=false]:pointer-events-none data-[open=false]:scale-95 data-[open=false]:opacity-0"
      >
        <div className="px-3 py-2.5">
          <p className="truncate text-[14px] font-medium">{user?.name}</p>
          <p className="truncate text-[12px] text-adm-muted">{user?.email}</p>
        </div>
        <div className="my-1 h-px bg-adm-line" />
        <button
          type="button"
          role="menuitem"
          tabIndex={open ? 0 : -1}
          onClick={() => {
            logout()
            navigate('/login')
          }}
          className="press flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[14px] hover:bg-brand-purple-10"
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
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-brand-purple lg:flex print:hidden">
        <SidebarBrand />
        <SidebarNav />
        <SidebarFoot />
      </aside>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${drawer ? '' : 'pointer-events-none'}`}
        aria-hidden={!drawer}
      >
        <div
          onClick={() => setDrawer(false)}
          className={`absolute inset-0 bg-brand-ink/40 transition-opacity duration-200 ${drawer ? 'opacity-100' : 'opacity-0'}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-brand-purple transition-transform duration-250 ease-[var(--ease-out-strong)] ${drawer ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <button
            type="button"
            onClick={() => setDrawer(false)}
            aria-label="Close menu"
            className="press absolute right-3 top-4 rounded-lg p-2 text-white hover:bg-white/10"
          >
            <X size={20} />
          </button>
          <SidebarBrand />
          <SidebarNav onNavigate={() => setDrawer(false)} />
          <SidebarFoot />
        </aside>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-adm-line bg-white/90 px-4 backdrop-blur sm:px-8 print:hidden">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="press -ml-2 rounded-lg p-2 hover:bg-brand-purple-10 lg:hidden"
          >
            <List size={22} />
          </button>
          <p className="font-display text-[15px] font-medium lg:hidden">{current?.label}</p>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="press ml-auto hidden h-10 w-72 items-center gap-2.5 rounded-lg border border-adm-line bg-adm-surface px-3 text-[14px] text-adm-muted hover:border-adm-line-strong sm:flex"
          >
            <MagnifyingGlass size={18} aria-hidden />
            Search
            <kbd className="ml-auto rounded border border-adm-line bg-white px-1.5 py-0.5 font-lexend text-[11px]">
              Ctrl K
            </kbd>
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="press ml-auto rounded-lg p-2 hover:bg-brand-purple-10 sm:hidden"
          >
            <MagnifyingGlass size={20} />
          </button>
          <ProfileMenu />
        </header>

        <main className="px-4 py-8 sm:px-8 lg:py-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
