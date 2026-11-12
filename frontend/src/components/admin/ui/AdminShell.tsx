import { ReactNode, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import { CaretDown, List, MagnifyingGlass, SidebarSimple, SignOut, X } from '@phosphor-icons/react'
import { useAuthStore } from '@/store/useAuthStore'
import { adminNavGroups, isAdminNavActive } from '@/config/adminNav'
import { GlobalSearchModal } from '@/components/layout/GlobalSearchModal'
import { motionTokens, popMotion } from './primitives'

const initials = (name?: string | null) =>
  (name || 'A')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('')

const STORAGE_KEY = 'adm-sidebar'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

const todayLabel = () => {
  const d = new Date()
  return `${d.toLocaleDateString('en-GB', { weekday: 'long' })}, ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`
}

const useIsXl = () => {
  const query = '(min-width: 1280px)'
  const [xl, setXl] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setXl(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return xl
}

/** Rail tooltip: 400ms delay first, then instant while moving between items within 300ms. */
const useRailTooltip = () => {
  const [tip, setTip] = useState({ label: '', top: 0, left: 0 })
  const [shown, setShown] = useState(false)
  const [instant, setInstant] = useState(false)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const lastHide = useRef(0)
  const open = useRef(false)

  const show = (el: HTMLElement, label: string, key: string) => {
    window.clearTimeout(timer.current)
    const r = el.getBoundingClientRect()
    const place = () => {
      setTip({ label, top: r.top + r.height / 2, left: r.right + 10 })
      setActiveKey(key)
    }
    if (open.current || Date.now() - lastHide.current < 300) {
      place()
      setInstant(true)
      setShown(true)
      open.current = true
      return
    }
    timer.current = window.setTimeout(() => {
      place()
      setInstant(false)
      open.current = true
      setShown(true)
    }, 400)
  }
  const hide = () => {
    window.clearTimeout(timer.current)
    if (!open.current) return
    open.current = false
    lastHide.current = Date.now()
    setInstant(false)
    setShown(false)
    setActiveKey(null)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const node = (
    <div
      id="adm-rail-tip"
      role="tooltip"
      aria-hidden={!shown}
      className="pointer-events-none fixed z-50 whitespace-nowrap rounded-lg bg-brand-ink px-2.5 py-1.5 text-[12px] font-medium text-white"
      style={{
        top: tip.top,
        left: tip.left,
        transformOrigin: 'left center',
        transform: `translateY(-50%) scale(${shown ? 1 : 0.97})`,
        opacity: shown ? 1 : 0,
        transition: instant ? 'none' : `opacity ${shown ? 150 : 100}ms ease-out, transform ${shown ? 150 : 100}ms ease-out`,
      }}
    >
      {tip.label}
    </div>
  )
  return { show, hide, node, activeKey }
}

/** rail = icon-only. Labels stay in the DOM (faded) for screen readers. */
const SidebarNav = ({ onNavigate, rail, group }: { onNavigate?: () => void; rail?: boolean; group: string }) => {
  const { pathname } = useLocation()
  const tooltip = useRailTooltip()
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<string | null>(null)
  const pillT = reduce ? { duration: 0 } : motionTokens.spring
  const activePath = adminNavGroups.flatMap((g) => g.items).find((it) => isAdminNavActive(pathname, it))?.path ?? null
  // The hover pill rests under the active pill and glides back to it when the pointer leaves.
  const hl = hover ?? activePath
  useEffect(() => {
    if (!rail) tooltip.hide()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rail])
  return (
    <LayoutGroup id={group}>
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3.5 pb-4" onMouseLeave={() => setHover(null)}>
      {adminNavGroups.map((group, gi) => (
        <div key={group.label ?? gi} className={gi === 0 ? '' : rail ? 'mt-4 border-t border-[#F0EEF5] pt-4' : 'mt-5'}>
          {group.label && !rail && (
            <p className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#9A95A8]">
              {group.label}
            </p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isAdminNavActive(pathname, item)
              const Icon = item.icon
              return (
                <li key={item.path} className="relative" onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(item.path)}>
                  {hl === item.path && (
                    <motion.span
                      layoutId="adm-nav-hover"
                      aria-hidden
                      transition={pillT}
                      className="absolute inset-0 rounded-xl bg-[#F4F2FA]"
                    />
                  )}
                  {active && (
                    <motion.span
                      layoutId="adm-nav-active"
                      aria-hidden
                      transition={pillT}
                      className="absolute inset-0 rounded-xl bg-[#EBE6F7] shadow-[inset_0_1px_0_rgba(255,255,255,.8)]"
                    />
                  )}
                  <NavLink
                    to={item.path}
                    end={item.exact}
                    onClick={() => {
                      tooltip.hide()
                      onNavigate?.()
                    }}
                    onMouseEnter={rail ? (e) => tooltip.show(e.currentTarget, item.label, item.path) : undefined}
                    onMouseLeave={rail ? tooltip.hide : undefined}
                    onFocus={rail ? (e) => tooltip.show(e.currentTarget, item.label, item.path) : undefined}
                    onBlur={rail ? tooltip.hide : undefined}
                    aria-describedby={rail && tooltip.activeKey === item.path ? 'adm-rail-tip' : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={`press relative z-10 flex h-[42px] items-center gap-3 overflow-hidden rounded-xl pl-3.5 text-[14px] !shadow-none ${
                      active ? 'font-medium text-brand-purple' : 'text-[#5A566B] hover:text-brand-ink'
                    }`}
                  >
                    <motion.span
                      key={active ? 'on' : 'off'}
                      initial={active && !reduce ? { scale: 0.8 } : false}
                      animate={{ scale: 1 }}
                      transition={pillT}
                      className="flex shrink-0"
                    >
                      <Icon size={20} weight={active ? 'fill' : 'regular'} aria-hidden />
                    </motion.span>
                    <span
                      className={`whitespace-nowrap transition-opacity duration-100 ease-out ${
                        rail ? 'opacity-0' : 'opacity-100 delay-100'
                      }`}
                    >
                      {item.label}
                    </span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      {rail && tooltip.node}
    </nav>
    </LayoutGroup>
  )
}

/** Brand for the mobile drawer. */
const SidebarBrand = () => (
  <Link to="/admin" className="block px-6 pb-6 pt-6" aria-label="EduVibe admin home">
    <img src="/brand/eduvibe-horizontal-colour.svg" alt="EduVibe" className="h-11 w-auto" />
  </Link>
)

/** Desktop header: logo cross-fades to the mark; the toggle glides between its two spots (transform only). */
const DesktopBrand = ({ rail, isXl, collapsed, onToggle }: { rail: boolean; isXl: boolean; collapsed: boolean; onToggle: () => void }) => (
  <div
    className={`relative shrink-0 overflow-hidden transition-[height] duration-200 ease-out ${
      isXl && collapsed ? 'h-[116px]' : 'h-[84px]'
    }`}
  >
    <Link to="/admin" className="absolute left-0 top-0 block h-[84px] w-[190px]" aria-label="EduVibe admin home">
      <img
        src="/brand/eduvibe-horizontal-colour.svg"
        alt={rail ? '' : 'EduVibe'}
        className={`absolute left-6 top-6 h-11 w-auto transition-opacity duration-150 ease-out ${rail ? 'opacity-0' : 'opacity-100'}`}
      />
      <img
        src="/brand/eduvibe-mark-colour.svg"
        alt={rail ? 'EduVibe' : ''}
        className={`absolute left-5 top-6 h-9 w-auto transition-opacity duration-150 ease-out ${rail ? 'opacity-100' : 'opacity-0'}`}
      />
    </Link>
    {isXl && (
      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        className="press absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-xl text-adm-muted transition-transform duration-200 ease-out hover:bg-brand-purple-10 hover:text-brand-ink"
        style={{ transform: collapsed ? 'translate(20px, 68px)' : 'translate(192px, 26px)' }}
      >
        <SidebarSimple size={20} aria-hidden />
      </button>
    )}
  </div>
)

/** Quiet one-line status at the bottom of the sidebar. */
const SidebarCard = ({ rail }: { rail?: boolean }) => (
  <div className="flex items-center gap-2 overflow-hidden pb-5 pl-[34px] text-[13px] text-adm-muted">
    <span role="img" aria-label="All systems normal" className="h-2 w-2 shrink-0 rounded-full bg-brand-mint" />
    <span
      aria-hidden
      className={`whitespace-nowrap transition-opacity duration-100 ease-out ${rail ? 'opacity-0' : 'opacity-100 delay-100'}`}
    >
      All systems normal
    </span>
  </div>
)

const ProfileMenu = () => {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const viaKeyboard = useRef(false)
  const reduce = useReducedMotion()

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
        onClick={(e) => {
          viaKeyboard.current = e.detail === 0
          setOpen((o) => !o)
        }}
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

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            {...popMotion('top right', !!reduce || viaKeyboard.current)}
            className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(30,27,46,0.25),inset_0_1px_0_#fff]"
          >
            <div className="px-3 py-2.5">
              <p className="truncate text-[14px] font-medium">{user?.name}</p>
              <p className="truncate text-[12px] text-adm-muted">{user?.email}</p>
            </div>
            <div className="my-1 h-px bg-[#F0EEF5]" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="press flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] hover:bg-brand-purple-10"
            >
              <SignOut size={18} aria-hidden />
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export const AdminShell = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation()
  const user = useAuthStore((st) => st.user)
  const reduce = useReducedMotion()
  const [drawer, setDrawer] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const isXl = useIsXl()
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'collapsed'
    } catch {
      return false
    }
  })
  // Below xl the sidebar is always the icon rail; at xl it follows the saved choice.
  const rail = !isXl || collapsed

  const toggleSidebar = () => {
    setCollapsed((c) => {
      const next = !c
      try {
        localStorage.setItem(STORAGE_KEY, next ? 'collapsed' : 'expanded')
      } catch {
        /* ignore */
      }
      return next
    })
  }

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

  const isHome = pathname === '/admin' || pathname === '/admin/'
  const first = (user?.name || '').trim().split(/\s+/)[0]

  return (
    <MotionConfig reducedMotion="user">
    <div className="adm min-h-screen lg:flex">
      {/* Desktop sidebar: the white column stretches the full page height; its content sticks to the viewport.
          Icon rail below 1280, collapsible at 1280 and up. Width is a spring. */}
      <motion.div
        initial={false}
        animate={{ width: rail ? 76 : 240 }}
        transition={reduce ? { duration: 0 } : motionTokens.spring}
        className="relative z-30 hidden shrink-0 bg-white shadow-[1px_0_0_#ECEAF2] lg:block print:hidden"
      >
        <aside className="sticky top-0 flex h-screen flex-col overflow-hidden">
          <DesktopBrand rail={rail} isXl={isXl} collapsed={collapsed} onToggle={toggleSidebar} />
          <SidebarNav rail={rail} group="desktop" />
          <SidebarCard rail={rail} />
        </aside>
      </motion.div>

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
          <SidebarNav onNavigate={() => setDrawer(false)} group="drawer" />
          <SidebarCard />
        </aside>
      </div>

      <div className="adm-page min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-3 px-4 pb-1 pt-5 sm:px-7 print:hidden">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="press flex h-11 w-11 items-center justify-center rounded-[14px] bg-white shadow-adm-card lg:hidden"
          >
            <List size={22} />
          </button>
          {isHome ? (
            <>
              <div className="order-last min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-auto">
                <h1 className="flex flex-wrap items-baseline gap-x-3 font-display text-[20px] font-semibold leading-tight">
                  <span className="truncate">{`${greeting()}${first ? `, ${first}` : ''}`}</span>
                  <span className="font-lexend text-[13px] font-normal tracking-normal text-adm-muted">{todayLabel()}</span>
                </h1>
              </div>
              <div className="flex-1 sm:hidden" />
            </>
          ) : (
            <div className="min-w-0 flex-1" />
          )}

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
          <div className="mx-auto max-w-[1180px]">
            {/* Route change: cross-fade with a 6px rise (enter 220ms, exit 120ms). "wait" keeps one page mounted at a time, so no layout jump. */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathname}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: reduce ? 0 : 0.22, ease: motionTokens.ease.enter },
                }}
                exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.12, ease: motionTokens.ease.exit } }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
    </MotionConfig>
  )
}
