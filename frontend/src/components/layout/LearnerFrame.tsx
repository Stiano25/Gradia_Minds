import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Award, BookOpen, ChevronDown, House, Lock, LogOut, Route, Star } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useRewardsStore } from '@/store/useRewardsStore'
import { earnedUnitBadges, useLearnerPath } from '@/hooks/useLearnerPath'
import { useLearnerPathMap } from '@/hooks/useLearnerPathMap'
import { prefetchEngine } from '@/lib/learnerEngineCache'
import { isGrade1to3, usesQuestNavigation } from '@/lib/complexityBands'
import { LearnerSearch } from './LearnerSearch'

type NavItem = { label: string; path: string; icon: LucideIcon; exact: boolean; color: string }

const HOME: NavItem = { label: 'Home', path: '/learner', icon: House, exact: true, color: '#05BE55' }
const LEARN: NavItem = { label: 'Learn', path: '/learner/learn', icon: BookOpen, exact: true, color: '#D98A0E' }
const MY_PATH: NavItem = { label: 'My path', path: '/learner/lessons', icon: Route, exact: false, color: '#1FA79A' }
const BADGES: NavItem = { label: 'Badges', path: '/learner/badges', icon: Award, exact: true, color: '#C23A7B' }

// Routes that stay reachable but are not in the learner menu.
const HIDDEN_ROUTE_TITLES: Array<{ path: string; label: string }> = [
  { path: '/learner/progress', label: 'Analytics' },
  { path: '/learner/recommendations', label: 'Recommendations' },
]

const isActive = (item: NavItem, pathname: string) =>
  item.exact ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`)

const gradeLabel = (grade?: string | null) => {
  const g = (grade ?? '').toString().trim()
  if (!g) return ''
  return /^(\d+|k)$/i.test(g) ? `Grade ${g.toUpperCase()}` : g
}

/** Full-height learner frame: fixed sidebar, fixed top bar, only the content area scrolls. */
export const LearnerFrame = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [acctOpen, setAcctOpen] = useState(false)
  const acctRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null)

  // the menu is portalled to <body> (so no header/board stacking context can clip it): follow the trigger
  useLayoutEffect(() => {
    if (!acctOpen) return
    const place = () => {
      const r = acctRef.current?.getBoundingClientRect()
      if (r) setMenuPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [acctOpen])

  useEffect(() => {
    if (!acctOpen) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (acctRef.current && !acctRef.current.contains(t) && !menuRef.current?.contains(t)) setAcctOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAcctOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [acctOpen])
  const { totalStars, loaded, load } = useRewardsStore()
  const engineGrade = isGrade1to3(user?.grade)
  const { path, loading: loadingLegacy } = useLearnerPath({ enabled: !engineGrade })
  const { data: pathMap, loading: loadingMap } = useLearnerPathMap({ enabled: engineGrade })
  const loading = engineGrade ? loadingMap : loadingLegacy

  useEffect(() => {
    if (!loaded) void load()
  }, [loaded, load])

  // Grades 1-3: start the engine reads (path/next, path/map) in parallel right away.
  useEffect(() => {
    if (engineGrade) prefetchEngine()
  }, [engineGrade, user?.id])

  const navItems = usesQuestNavigation(user?.grade) ? [HOME, LEARN, MY_PATH, BADGES] : [HOME, MY_PATH, BADGES]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const pathname = location.pathname
  const inLesson = pathname === '/learner/learn'
  // One source of truth for phone bottom clearance: tab bar (+ the sticky Continue bar on My path) + safe area + 12px.
  const hasActionBar = pathname === '/learner/lessons'
  const titleItem = navItems.find((item) => isActive(item, pathname))
  const hiddenTitle = HIDDEN_ROUTE_TITLES.find(
    (r) => pathname === r.path || pathname.startsWith(`${r.path}/`)
  )
  const title = titleItem?.label ?? hiddenTitle?.label ?? 'Home'
  const [titleFirst, ...titleRestWords] = title.split(' ')
  const titleRest = titleRestWords.join(' ')

  const badgeCount = engineGrade
    ? (pathMap?.sections ?? []).filter((s) => s.total > 0 && s.done === s.total).length
    : earnedUnitBadges(path.subjects).length
  const name = user?.name ?? ''
  const initial = name.trim().charAt(0).toUpperCase()
  const grade = gradeLabel(user?.grade)

  const renderNav = (opts: { rail: boolean; onNavigate?: () => void }) => (
    <nav className="flex flex-col gap-[calc(8_*_var(--ev-s))]" aria-label="Main">
      {navItems.map((item) => {
        const active = isActive(item, pathname)
        const Icon = item.icon
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={opts.onNavigate}
            title={item.label}
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
            className={`flex h-[max(44px,calc(48_*_var(--ev-s)))] items-center gap-[calc(12_*_var(--ev-s))] rounded-[calc(12_*_var(--ev-s))] font-lexend text-[max(15px,calc(15_*_var(--ev-s)))] text-[#1F2228] transition-colors ${
              opts.rail ? 'mx-auto w-[calc(48_*_var(--ev-s))] justify-center xl:mx-0 xl:w-auto xl:justify-start xl:px-[calc(12_*_var(--ev-s))]' : 'px-[calc(12_*_var(--ev-s))]'
            } ${
              active
                ? 'bg-[rgba(148,163,184,0.16)] font-semibold'
                : 'font-medium hover:bg-[rgba(148,163,184,0.06)]'
            }`}
          >
            <span className="flex h-[calc(32_*_var(--ev-s))] w-[calc(32_*_var(--ev-s))] shrink-0 items-center justify-center">
              <Icon
                className="h-[calc(20_*_var(--ev-s))] w-[calc(20_*_var(--ev-s))]"
                style={{ color: active ? item.color : '#6C727F' }}
                strokeWidth={1.5}
                aria-hidden
              />
            </span>
            <span className={opts.rail ? 'hidden xl:inline' : ''}>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )

  const logo = (showText: boolean) => (
    <Link to="/learner" className="flex items-center gap-[calc(12_*_var(--ev-s))]" aria-label="Gradia home" title="Gradia">
      {showText ? (
        <img src="/brand/gradia-horizontal-colour.svg" alt="Gradia" style={{ height: 30, width: 'auto' }} />
      ) : (
        <img src="/brand/gradia-horizontal-colour.svg" alt="Gradia" style={{ height: 28, width: 'auto' }} />
      )}
    </Link>
  )

  const logoutLink = (onDone?: () => void, rail = false) => (
    <button
      type="button"
      onClick={() => {
        handleLogout()
        onDone?.()
      }}
      title="Log out"
      aria-label="Log out"
      className={`flex h-[max(44px,calc(48_*_var(--ev-s)))] w-full items-center gap-[calc(12_*_var(--ev-s))] rounded-[calc(12_*_var(--ev-s))] font-lexend text-[max(15px,calc(15_*_var(--ev-s)))] font-semibold text-[#1F2228] transition-colors hover:bg-[rgba(148,163,184,0.06)] ${
        rail ? 'mx-auto w-[calc(48_*_var(--ev-s))] justify-center xl:mx-0 xl:w-full xl:justify-start xl:px-[calc(12_*_var(--ev-s))]' : 'px-[calc(12_*_var(--ev-s))]'
      }`}
    >
      <span className="flex h-[calc(32_*_var(--ev-s))] w-[calc(32_*_var(--ev-s))] shrink-0 items-center justify-center">
        <Lock className="h-[calc(20_*_var(--ev-s))] w-[calc(20_*_var(--ev-s))] text-[#6C727F]" strokeWidth={1.5} aria-hidden />
      </span>
      <span className={rail ? 'hidden xl:inline' : ''}>Log out</span>
    </button>
  )

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#F8F7F7] text-[#14111F] print:block print:h-auto print:overflow-visible">
      {/* Sidebar: full at xl, icon rail at lg, hidden below */}
      <aside className={`hidden w-[calc(72_*_var(--ev-s))] shrink-0 flex-col justify-between border-r border-[#DDDBDA] bg-[#F3F2F2] shadow-[4px_0_32px_rgba(0,0,0,0.06)] md:flex xl:w-[calc(260_*_var(--ev-s))] print:hidden`}>
        <div className="flex min-h-0 flex-col">
          <div className="flex h-[calc(56_*_var(--ev-s))] shrink-0 items-center justify-center border-b border-[#DDDBDA] px-[calc(12_*_var(--ev-s))] xl:justify-start">
            <span className="flex items-center xl:hidden">{logo(false)}</span>
            <span className="hidden items-center xl:flex">{logo(true)}</span>
          </div>
          <div className="px-[calc(8_*_var(--ev-s))] pb-[calc(4_*_var(--ev-s))] pt-[calc(8_*_var(--ev-s))]">{renderNav({ rail: true })}</div>
        </div>
        <div className="flex flex-col gap-[calc(12_*_var(--ev-s))] p-[calc(8_*_var(--ev-s))]">
          <div
            className="hidden items-center gap-[calc(12_*_var(--ev-s))] rounded-[14px] border border-[#E7E5E4] bg-white p-3 xl:flex"
            aria-label={`${totalStars} stars this week`}
          >
            <span className="flex h-[calc(36_*_var(--ev-s))] w-[calc(36_*_var(--ev-s))] shrink-0 items-center justify-center rounded-full bg-[#FEF6E9]">
              <Star className="h-[calc(20_*_var(--ev-s))] w-[calc(20_*_var(--ev-s))] fill-[#FFC81E] text-[#FFC81E]" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block font-encode text-[max(15px,calc(24_*_var(--ev-s)))] font-bold leading-none text-[#1F2228]">{totalStars}</span>
              <span className="mt-1 block font-lexend text-[max(14px,calc(14_*_var(--ev-s)))] text-[#6C727F]">stars this week</span>
            </span>
          </div>
          <div
            className="hidden flex-col items-center gap-1 rounded-[14px] border border-[#E7E5E4] bg-white py-2 lg:flex xl:hidden"
            aria-label={`${totalStars} stars this week`}
            title={`${totalStars} stars this week`}
          >
            <span className="flex h-[calc(36_*_var(--ev-s))] w-[calc(36_*_var(--ev-s))] items-center justify-center rounded-full bg-[#FEF6E9]">
              <Star className="h-[calc(20_*_var(--ev-s))] w-[calc(20_*_var(--ev-s))] fill-[#FFC81E] text-[#FFC81E]" aria-hidden />
            </span>
            <span className="font-encode text-[max(15px,calc(18_*_var(--ev-s)))] font-bold leading-none text-[#1F2228]">{totalStars}</span>
          </div>
          {logoutLink(undefined, true)}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`flex h-[calc(56_*_var(--ev-s))] shrink-0 items-center justify-between gap-[calc(16_*_var(--ev-s))] border-b border-[#DDDBDA] bg-[linear-gradient(135deg,rgba(255,255,255,.8)_0%,#FFFFFF_50%,rgba(255,255,255,.8)_100%)] px-[calc(12_*_var(--ev-s))] backdrop-blur-sm md:px-[calc(24_*_var(--ev-s))] print:hidden`}>
          <div className="flex min-w-0 items-center gap-[calc(12_*_var(--ev-s))]">
            <Link to="/learner" className="flex shrink-0 items-center md:hidden" aria-label="Gradia home">
              <img src="/brand/gradia-horizontal-colour.svg" alt="" style={{ height: 28, width: 'auto' }} />
            </Link>
            {grade && (
              <span className="hidden h-[calc(24_*_var(--ev-s))] shrink-0 items-center rounded-full border border-[var(--gradia-green)]/45 bg-[#E7F9EE] px-[calc(10_*_var(--ev-s))] font-lexend text-[max(15px,calc(13_*_var(--ev-s)))] font-semibold uppercase tracking-[0.06em] text-[var(--gradia-ink)] md:inline-flex">
                {grade}
              </span>
            )}
            <h1 className="max-w-[45vw] truncate font-encode md:max-w-none text-[max(15px,calc(22_*_var(--ev-s)))] font-semibold leading-none text-[#1F2228]">
              {titleFirst}
              {titleRest && <span className="ev-platinum-text"> {titleRest}</span>}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-[calc(12_*_var(--ev-s))]">
            <LearnerSearch />
            <div
              className="inline-flex h-[calc(32_*_var(--ev-s))] items-center gap-[calc(6_*_var(--ev-s))] rounded-full border border-[#E7E5E4] bg-white px-[calc(12_*_var(--ev-s))] font-encode text-[max(15px,calc(15_*_var(--ev-s)))] font-semibold text-[#1F2228] lg:hidden"
              aria-label={`${totalStars} stars this week`}
              title={`${totalStars} stars this week`}
            >
              <Star className="h-4 w-4 fill-[#FFC81E] text-[#FFC81E]" aria-hidden />
              {totalStars}
            </div>
            {!loading && (
              <div
                className="hidden sm:inline-flex h-[calc(32_*_var(--ev-s))] items-center gap-[calc(6_*_var(--ev-s))] rounded-full border border-[#E7E5E4] bg-white px-[calc(12_*_var(--ev-s))] font-encode text-[max(15px,calc(15_*_var(--ev-s)))] font-semibold text-[#1F2228]"
                aria-label={`${badgeCount} ${badgeCount === 1 ? 'badge' : 'badges'} won`}
                title={`${badgeCount} ${badgeCount === 1 ? 'badge' : 'badges'} won`}
              >
                <Award className="h-4 w-4 text-[var(--gradia-ink)]" aria-hidden />
                {badgeCount}
              </div>
            )}
            <div ref={acctRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={acctOpen}
                aria-label="Account menu"
                onClick={() => setAcctOpen((v) => !v)}
                className="flex items-center gap-[calc(12_*_var(--ev-s))] rounded-[calc(12_*_var(--ev-s))] px-[calc(8_*_var(--ev-s))] py-[calc(4_*_var(--ev-s))] hover:bg-[rgba(148,163,184,0.10)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-green)]/40"
              >
                <span className="flex h-[calc(36_*_var(--ev-s))] w-[calc(36_*_var(--ev-s))] items-center justify-center rounded-full border border-[#DDDBDA] bg-[#E7F9EE] font-encode text-[14px] font-semibold text-[var(--gradia-ink)]">
                  {initial}
                </span>
                <span className="hidden text-left leading-tight md:block">
                  <span className="block font-encode text-[max(15px,calc(15_*_var(--ev-s)))] font-semibold text-[#1F2228]">
                    {name.trim().split(/\s+/)[0] || 'Account'}
                  </span>
                  <span className="block font-lexend text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6C727F]">
                    Learner
                  </span>
                </span>
                <ChevronDown className="hidden h-4 w-4 text-[#6C727F] md:block" aria-hidden />
              </button>
              {acctOpen && menuPos && createPortal(
                <div
                  ref={menuRef}
                  role="menu"
                  style={{ top: menuPos.top, right: menuPos.right }}
                  className="fixed z-[90] w-56 rounded-[12px] border border-[#DDDBDA] bg-[#F3F2F2] p-[6px] shadow-[0_8px_24px_rgba(0,0,0,.08)]"
                >
                  <div className="px-[calc(10_*_var(--ev-s))] py-[calc(8_*_var(--ev-s))]">
                    <p className="font-lexend text-[14px] font-semibold text-[#1F2228]">{name}</p>
                    {grade && <p className="font-lexend text-[13px] text-[#6C727F]">{grade}</p>}
                  </div>
                  <div className="my-[calc(4_*_var(--ev-s))] h-px bg-[#DDDBDA]" />
                  <Link to="/learner/badges" role="menuitem" onClick={() => setAcctOpen(false)} className="flex w-full items-center gap-[calc(10_*_var(--ev-s))] rounded-[calc(8_*_var(--ev-s))] px-[calc(10_*_var(--ev-s))] py-[calc(8_*_var(--ev-s))] text-left font-lexend text-[14px] text-[#1F2228] hover:bg-[rgba(148,163,184,0.14)] focus-visible:bg-[rgba(148,163,184,0.14)] focus-visible:outline-none">
                    <Award className="h-4 w-4 text-[#6C727F]" aria-hidden />
                    My badges
                  </Link>
                  <Link to="/learner/lessons" role="menuitem" onClick={() => setAcctOpen(false)} className="flex w-full items-center gap-[calc(10_*_var(--ev-s))] rounded-[calc(8_*_var(--ev-s))] px-[calc(10_*_var(--ev-s))] py-[calc(8_*_var(--ev-s))] text-left font-lexend text-[14px] text-[#1F2228] hover:bg-[rgba(148,163,184,0.14)] focus-visible:bg-[rgba(148,163,184,0.14)] focus-visible:outline-none">
                    <Route className="h-4 w-4 text-[#6C727F]" aria-hidden />
                    My path
                  </Link>
                  <div className="my-[calc(4_*_var(--ev-s))] h-px bg-[#DDDBDA]" />
                  <button type="button" role="menuitem" onClick={() => { setAcctOpen(false); handleLogout() }} className="flex w-full items-center gap-[calc(10_*_var(--ev-s))] rounded-[calc(8_*_var(--ev-s))] px-[calc(10_*_var(--ev-s))] py-[calc(8_*_var(--ev-s))] text-left font-lexend text-[14px] text-[#1F2228] hover:bg-[rgba(148,163,184,0.14)] focus-visible:bg-[rgba(148,163,184,0.14)] focus-visible:outline-none">
                    <LogOut className="h-4 w-4 text-[#6C727F]" aria-hidden />
                    Log out
                  </button>
                </div>,
                document.body,
              )}
            </div>
          </div>
        </header>

        <main className={`min-h-0 flex-1 overflow-y-auto overflow-x-hidden print:overflow-visible bg-[#F8F7F7] ${inLesson ? '' : hasActionBar ? 'max-md:pb-[calc(64px+76px+env(safe-area-inset-bottom)+12px)]' : 'max-md:pb-[calc(64px+env(safe-area-inset-bottom)+12px)]'}`}>{children}</main>
      </div>

      {!inLesson && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-50 flex h-[calc(64px+env(safe-area-inset-bottom))] items-stretch border-t border-[#DDDBDA] bg-white pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
        >
          {navItems.map((item) => {
            const active = isActive(item, pathname)
            const Icon = item.icon
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className="relative flex min-h-[48px] min-w-[48px] flex-1 flex-col items-center justify-center gap-0.5 font-lexend text-[12px] font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--gradia-green)]/40"
                style={{ color: active ? '#1F2228' : '#6C727F' }}
              >
                {active && <span className="absolute top-0 h-1 w-8 rounded-full" style={{ background: item.color }} aria-hidden />}
                <Icon className="h-6 w-6" style={{ color: active ? item.color : '#6C727F' }} strokeWidth={1.75} aria-hidden />
                {item.label}
              </Link>
            )
          })}
        </nav>
      )}
    </div>
  )
}
