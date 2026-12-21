import { ReactNode, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { useRewardsStore } from '@/store/useRewardsStore'
import { api as apiClient } from '@/lib/api'
import { prefetchEngine } from '@/lib/learnerEngineCache'
import { isGrade1to3, isGrade7to9 } from '@/lib/complexityBands'
import { SharedPhoneGuard } from '@/components/layout/SharedPhoneGuard'
import { NotMeSheet } from '@/components/layout/NotMeSheet'
import { Avatar } from '@/components/avatars'
import { countEarned } from '@/components/learner/cards/cardData'
import { useCatalogStore, useNodeCatalog } from '@/components/learner/cards/catalogStore'
import type { FamilyProfile } from '@/types'
import '@/styles/learner-home.css'

/**
 * The learner frame (every /learner/* page): a dark ink stage with the child's picture and first name
 * at the top left, the card count at the top right, and a bottom bar with Home, Lessons and Cards.
 * Pages that are not redesigned yet keep their white sheet (LearnerPage) sliding over the stage.
 */

const isLessonsPath = (p: string) => p.startsWith('/learner/learn') || p.startsWith('/learner/lessons') || p.startsWith('/learner/player')
const isCardsPath = (p: string) => p.startsWith('/learner/cards') || p.startsWith('/learner/badges')

const I_HOME = (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
    <path d="M3.5 9.5 11 3.5l7.5 6V18a1 1 0 0 1-1 1h-4v-5h-5v5h-4a1 1 0 0 1-1-1z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
)
const I_LESSONS = (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
    <rect x="3.5" y="4" width="15" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    <rect x="3.5" y="10.5" width="15" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M3.5 18h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)
const I_CARDS = (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
    <rect x="6.5" y="3.5" width="11" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 6.5v10a3 3 0 0 0 3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

export const LearnerFrame = ({ children }: { children: ReactNode }) => {
  const { user, logout, notMe, hasAccountSession } = useAuthStore()
  const { loaded, load } = useRewardsStore()
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = location.pathname
  const nodeGrade = isGrade7to9(user?.grade)

  const [notMeOpen, setNotMeOpen] = useState(false)
  const [otherProfiles, setOtherProfiles] = useState<FamilyProfile[]>([])
  const { catalog } = useNodeCatalog()

  useEffect(() => {
    if (!loaded) void load()
  }, [loaded, load])

  useEffect(() => {
    let active = true
    apiClient.payments.getSubscription()
      .then((res) => {
        if (active && res.access && !res.access.allowed) {
          navigate('/subscription-required', { replace: true })
        }
      })
      .catch(() => {
        // Ignore transient network errors here; gated /learner/* requests handle 402.
      })
    return () => { active = false }
  }, [navigate, pathname, user?.id])

  // Grades 1-3: start the engine reads in parallel right away.
  useEffect(() => {
    if (isGrade1to3(user?.grade)) prefetchEngine()
  }, [user?.grade, user?.id])

  // The card count: lessons learned in the Grade 7-9 catalog (the home page and Cards tab refresh it).
  useEffect(() => {
    if (nodeGrade) useCatalogStore.getState().load().catch(() => {})
  }, [nodeGrade, user?.id])

  // The sheet behind the learner's picture lists the family's other learners (existing profiles API; needs the parent's account session)
  useEffect(() => {
    if (!notMeOpen || !hasAccountSession) {
      setOtherProfiles([])
      return
    }
    let live = true
    apiClient.profiles
      .getProfiles()
      .then((data) => {
        if (!live) return
        const all = data.profiles || [data.parent, ...(data.children || [])]
        setOtherProfiles(all.filter((p) => p && p.role === 'learner' && p.id !== user?.id))
      })
      .catch(() => {
        if (live) setOtherProfiles([])
      })
    return () => {
      live = false
    }
  }, [notMeOpen, hasAccountSession, user?.id])

  // Picked someone else: same switch the profile picker does (their PIN pad), so go there with them selected
  const handlePick = (profile: FamilyProfile) => {
    setNotMeOpen(false)
    notMe()
    navigate('/profiles', { replace: true, state: { pickProfileId: profile.id } })
  }

  // "Not me": parent phone keeps the account and goes back to the picker; a Gradia ID session signs out fully
  const handleNotMe = () => {
    setNotMeOpen(false)
    if (hasAccountSession) {
      notMe()
      navigate('/profiles', { replace: true })
    } else {
      logout()
      navigate('/login/learner', { replace: true })
    }
  }

  // "Done" and idle timeout on a shared phone: full sign out
  const handleDone = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const name = (user?.name ?? '').trim()
  const firstName = name.split(/\s+/)[0] || ''
  const count = nodeGrade ? countEarned(catalog) : null
  const col = pathname === '/learner' ? 'narrow' : pathname.startsWith('/learner/cards') ? 'cards' : undefined

  const home = pathname === '/learner'
  const nav = [
    { label: 'Home', to: '/learner', icon: I_HOME, on: home },
    { label: 'Lessons', to: nodeGrade ? '/learner/lessons' : '/learner/learn', icon: I_LESSONS, on: isLessonsPath(pathname) },
    { label: 'Cards', to: '/learner/cards', icon: I_CARDS, on: isCardsPath(pathname) },
  ]

  return (
    <div className="lh" data-col={col}>
      {/* the shared-phone "Done" button sits fixed at the top right, so the card count moves left of it */}
      <header className="lh-top" data-guard={!hasAccountSession ? '1' : undefined}>
        <div className="lh-top-in">
          <div className="lh-who">
            <button type="button" className="lh-av" onClick={() => setNotMeOpen(true)} aria-label="Not me">
              <span>
                <Avatar id={user?.avatar} name={user?.name} size={34} />
              </span>
            </button>
            <span className="lh-name">{firstName || 'Learner'}</span>
          </div>
          {count !== null ? (
            <Link to="/learner/cards" className="lh-cc" aria-label={`${count} ${count === 1 ? 'card' : 'cards'}`}>
              <span className="lh-cc-ico" aria-hidden />
              <span>{count}</span>
            </Link>
          ) : null}
        </div>
      </header>

      <main className="lh-main">{children}</main>

      <nav className="lh-bar print:hidden" aria-label="Main">
        <div className="lh-bar-in">
          {nav.map((it) => (
            <Link key={it.label} to={it.to} aria-current={it.on ? 'page' : undefined}>
              {it.icon}
              <span>{it.label}</span>
            </Link>
          ))}
        </div>
      </nav>
      {!hasAccountSession && <SharedPhoneGuard name={name} onSignOut={handleDone} />}
      {notMeOpen && (
        <NotMeSheet
          name={name}
          others={otherProfiles}
          onPick={handlePick}
          onConfirm={handleNotMe}
          onCancel={() => setNotMeOpen(false)}
          leaveLabel={hasAccountSession ? 'Back to who’s learning' : 'Sign out'}
        />
      )}
    </div>
  )
}
