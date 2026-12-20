import { ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Brain, Star } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useRewardsStore } from '@/store/useRewardsStore'
import { api as apiClient } from '@/lib/api'
import { prefetchEngine } from '@/lib/learnerEngineCache'
import { isGrade1to3, isGrade7to9, parseGradeNumber } from '@/lib/complexityBands'
import { LearnerFrameContext, prefersReducedMotion, type LearnerFrameApi } from '@/components/learner/home/FrameContext'
import { SharedPhoneGuard } from '@/components/layout/SharedPhoneGuard'
import { NotMeSheet } from '@/components/layout/NotMeSheet'
import { Avatar } from '@/components/avatars'
import type { FamilyProfile } from '@/types'
import { SolidHouse } from '@/components/learner/home/icons'
import '@/styles/learner-home.css'

/**
 * The learner frame (every /learner/* page): a green band across the top with the
 * child's avatar, name, menu, stars and sign out. The home page gets a tall band
 * (giant grade number, greeting bubble); every other page gets a short band with
 * its title, and its content slides over the band's bottom edge.
 */

const isLearnPath = (p: string) => p.startsWith('/learner/learn') || p.startsWith('/learner/lessons') || p.startsWith('/learner/player')

const titleFor = (p: string) => {
  if (isLearnPath(p)) return 'Learn'
  if (p.startsWith('/learner/badges')) return 'Badges'
  if (p.startsWith('/learner/progress')) return 'My progress'
  if (p.startsWith('/learner/recommendations')) return 'Recommendations'
  return 'Home'
}

const activeIndexFor = (p: string) => (p === '/learner' ? 0 : isLearnPath(p) ? 1 : -1)

const gradeLabel = (grade?: string | null) => {
  const g = (grade ?? '').toString().trim()
  if (!g) return ''
  return /^(\d+|k)$/i.test(g) ? `Grade ${g.toUpperCase()}` : g
}

// ---------------------------------------------------------------------------
// Liquid menu motion: the indicator (yellow line on laptop, green chip on phone)
// stretches to the new item, its back edge catches up and a droplet melts in.
// The last position is remembered at module level so the motion also plays if
// the frame is rebuilt when the child moves to another page.
// ---------------------------------------------------------------------------
type Place = { l: number; w: number }
const memory = { bar: null as number | null, chip: null as number | null }

const put = (el: HTMLElement, t: Place) => {
  el.style.transition = 'none'
  el.style.left = `${t.l}px`
  el.style.width = `${t.w}px`
  el.style.opacity = '1'
}

const liquid = (el: HTMLElement, t: Place, drop: HTMLElement | null, timers: number[]) => {
  const l0 = el.offsetLeft
  const r0 = l0 + el.offsetWidth
  el.style.transition = 'left .18s cubic-bezier(.5,0,.9,.5),width .18s cubic-bezier(.5,0,.9,.5)'
  if (t.l + t.w > r0) el.style.width = `${t.l + t.w - l0}px`
  else {
    el.style.left = `${t.l}px`
    el.style.width = `${r0 - t.l}px`
  }
  timers.push(
    window.setTimeout(() => {
      el.style.transition = 'left .34s cubic-bezier(.2,.9,.25,1.25),width .34s cubic-bezier(.2,.9,.25,1.25)'
      el.style.left = `${t.l}px`
      el.style.width = `${t.w}px`
    }, 170),
  )
  if (drop) {
    drop.style.transition = 'left .5s .12s cubic-bezier(.3,.9,.3,1.1)'
    drop.style.left = `${t.l + t.w / 2 - 9}px`
  }
}

function useLiquid(boxRef: RefObject<HTMLElement | null>, active: number, kind: 'bar' | 'chip') {
  useLayoutEffect(() => {
    const box = boxRef.current
    const ind = box?.querySelector<HTMLElement>(kind === 'bar' ? '.lh-bar' : '.lh-chip')
    const drop = box?.querySelector<HTMLElement>('.lh-drop') ?? null
    if (!box || !ind) return
    const items = Array.from(box.querySelectorAll<HTMLElement>('[data-nav]'))
    const pad = kind === 'chip' ? 4 : 0
    const timers: number[] = []
    const target = (i: number): Place => ({ l: items[i].offsetLeft + pad, w: items[i].offsetWidth - pad * 2 })
    const still = (i: number) => {
      if (box.offsetWidth === 0) return
      if (i < 0) {
        ind.style.opacity = '0'
        if (drop) drop.style.opacity = '0'
        return
      }
      const t = target(i)
      put(ind, t)
      if (drop) put(drop, { l: t.l + t.w / 2 - 9, w: 18 })
    }

    const from = memory[kind]
    memory[kind] = active
    if (box.offsetWidth > 0 && active >= 0 && from != null && from >= 0 && from !== active && !prefersReducedMotion()) {
      still(from)
      void ind.offsetWidth
      liquid(ind, target(active), drop, timers)
      const icon = items[active].querySelector('svg')
      icon?.classList.remove('lh-wobble')
      void (icon as SVGElement | null)?.getBoundingClientRect()
      icon?.classList.add('lh-wobble')
      timers.push(window.setTimeout(() => icon?.classList.remove('lh-wobble'), 800))
    } else still(active)

    const redo = () => still(active)
    window.addEventListener('resize', redo)
    void document.fonts?.ready.then(redo)
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('resize', redo)
    }
  }, [boxRef, active, kind])
}

let homeArrived = false

export const LearnerFrame = ({ children }: { children: ReactNode }) => {
  const { user, logout, notMe, hasAccountSession } = useAuthStore()
  const { totalStars, loaded, load } = useRewardsStore()
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = location.pathname
  const isHome = pathname === '/learner'
  const nodeGrade = isGrade7to9(user?.grade)

  const [folded, setFolded] = useState(false)
  const [notMeOpen, setNotMeOpen] = useState(false)
  const [otherProfiles, setOtherProfiles] = useState<FamilyProfile[]>([])
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const [arrive, setArrive] = useState(() => isHome && !homeArrived && !prefersReducedMotion())
  const avatarTap = useRef<(() => void) | null>(null)
  const lapRef = useRef<HTMLElement>(null)
  const phRef = useRef<HTMLElement>(null)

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

  useEffect(() => {
    if (isHome) homeArrived = true
    if (!arrive) return
    const t = window.setTimeout(() => setArrive(false), 2600)
    return () => clearTimeout(t)
  }, [arrive, isHome])

  const active = activeIndexFor(pathname)
  useLiquid(lapRef, active, 'bar')
  useLiquid(phRef, active, 'chip')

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

  const setFoldedStable = useCallback((f: boolean) => setFolded(f), [])
  const api = useMemo<LearnerFrameApi>(() => ({ slot, setFolded: setFoldedStable, avatarTap }), [slot, setFoldedStable])

  const name = (user?.name ?? '').trim()
  const grade = gradeLabel(user?.grade)
  const gradeNumber = parseGradeNumber(user?.grade)
  const bigNumber = Number.isFinite(gradeNumber) && gradeNumber > 0 ? String(gradeNumber) : ''

  const nav = [
    { label: 'Home', to: '/learner', icon: <SolidHouse /> },
    { label: 'Lessons', to: nodeGrade ? '/learner/lessons' : '/learner/learn', icon: <Brain strokeWidth={2} aria-hidden /> },
  ]

  return (
    <LearnerFrameContext.Provider value={api}>
      <div
        className="lh"
        data-home={isHome ? '1' : undefined}
        data-folded={isHome && folded ? '1' : undefined}
        data-arrive={arrive ? '1' : undefined}
      >
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
          <filter id="lh-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
            <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g" />
            <feComposite in="SourceGraphic" in2="g" operator="atop" />
          </filter>
        </svg>
        <div className="lh-wash" aria-hidden />

        <header className="lh-band">
          <div className="lh-band-bg" aria-hidden>
            <i className="lh-gl" />
            <i className="lh-grain" />
            {isHome && bigNumber ? <span className="lh-b7">{bigNumber}</span> : null}
            <i className="lh-lip" />
          </div>

          <div className="lh-band-in">
            <div className="lh-who lh-rise" style={{ '--i': 0 } as CSSProperties}>
              <b>{name || 'Learner'}</b>
              {grade ? <span>{grade}</span> : null}
            </div>
            {!isHome ? <h1 className="lh-title">{titleFor(pathname)}</h1> : null}

            <div className="lh-right">
              <nav className="lh-onav" aria-label="Main" ref={lapRef}>
                {nav.map((it, i) => (
                  <Link
                    key={it.label}
                    to={it.to}
                    data-nav
                    aria-current={i === active ? 'page' : undefined}
                    className={`lh-rise ${i === active ? 'on' : ''}`}
                    style={{ '--i': i + 1 } as CSSProperties}
                  >
                    {it.icon}
                    <span>{it.label}</span>
                  </Link>
                ))}
                <span className="lh-bar" />
              </nav>
              <span className="lh-vr" />
              <span className="lh-coin" aria-label={`${totalStars} stars`} title={`${totalStars} stars`}>
                <span>
                  <Star fill="currentColor" strokeWidth={1.5} aria-hidden />
                </span>
                {totalStars}
              </span>
              <button type="button" className="lh-ib" onClick={() => setNotMeOpen(true)} aria-label={`${name || 'Your'} picture. Tap if this is not you`} title="Not me?">
                <span className="lh-pic">
                  <Avatar id={user?.avatar} name={user?.name} size={40} />
                </span>
              </button>
            </div>

            <div className="lh-slot" ref={setSlot} />
          </div>
        </header>

        <main className="lh-main">{children}</main>

        <nav className="lh-fb2 print:hidden" aria-label="Main" ref={phRef}>
          <div className="lh-goo">
            <span className="lh-chip" />
            <span className="lh-drop" />
          </div>
          {nav.map((it, i) => (
            <Link key={it.label} to={it.to} data-nav aria-current={i === active ? 'page' : undefined} className={i === active ? 'on' : ''}>
              <span className="lh-ic2">{it.icon}</span>
              <span>{it.label}</span>
            </Link>
          ))}
          <span className="lh-vr" />
          <button type="button" className="lh-so" onClick={() => setNotMeOpen(true)}>
            <span className="lh-ic2">
              <span className="lh-pic">
                <Avatar id={user?.avatar} name={user?.name} size={30} />
              </span>
            </span>
            <span>Me</span>
          </button>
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
    </LearnerFrameContext.Provider>
  )
}
