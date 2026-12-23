import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { Check, CloudCheck, Lock, WifiOff, X } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import { getQueueStatus, subscribeQueueStatus, flush as flushAnswers } from '@/pages/learner/player/answerQueue'
import { LoginPinPad, type LoginPinResult } from '@/components/auth/LoginPinPad'
import './states.css'
import { GhostButton, MainButton } from '@/components/ui/MainButton'

/*
 * Pages and system states agreed in the states and feedback board (chunk 3).
 * Copy, sizes and timings come from handover/mockups/states-feedback/src2.html (sections 7 to 10 and 13).
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>

/* ------------------------------------------------------------------ drawn art (120 x 120 box) */

const ART = {
  plugApart: (
    <>
      <path d="M4 66h16" />
      <rect className="fy" x="20" y="46" width="30" height="40" rx="9" />
      <path className="hi" d="M27 56v16" />
      <path d="M50 58h14M50 74h14" />
      <rect className="fg" x="80" y="44" width="30" height="44" rx="9" />
      <path className="hi" d="M87 54v18" />
      <path d="M110 66h10M66 28l-4 11M76 22v14M86 28l4 11" />
    </>
  ),
  plugOn: (
    <>
      <path d="M2 70h14" />
      <rect className="fy" x="16" y="50" width="30" height="40" rx="9" />
      <path className="hi" d="M23 60v16" />
      <path d="M46 62h18M46 78h18" />
      <rect className="fg" x="62" y="48" width="30" height="44" rx="9" />
      <path className="hi" d="M69 58v18" />
      <path d="M92 70h26" />
      <path className="fy" d="M60 6l-12 26h12l-6 20 20-30H62l8-16z" />
    </>
  ),
  paperCloud: (
    <>
      <path className="fw" d="M26 8h46l22 22v82H26z" />
      <path d="M72 8v22h22" />
      <path className="hi" d="M33 20v78" />
      <path className="fm" d="M40 74a9 9 0 0 1 2-17 12 12 0 0 1 23 3 8 8 0 0 1-1 14z" />
      <path className="fy" d="M53 104V86M45 94l8-9 8 9" />
    </>
  ),
  map: (
    <>
      <path className="fy" d="M8 28l32-12 40 12 32-12v78l-32 12-40-12-32 12z" />
      <path className="hi" d="M14 36v50" />
      <path d="M40 16v78M80 28v78" />
      <path d="M18 80c14-4 18-26 34-20s16 14 30 2" strokeDasharray="1 8" />
      <text x="86" y="70">?</text>
    </>
  ),
  door: (
    <>
      <rect className="fm" x="20" y="8" width="80" height="102" rx="5" />
      <path className="fy" d="M32 20h46v90H32z" />
      <path className="hi" d="M38 28v66" />
      <circle className="fw" cx="68" cy="66" r="5" />
      <path d="M8 110h104" />
      <path d="M104 54l10 9-10 9M114 63H94" />
    </>
  ),
  ribbon: (
    <>
      <path className="fy" d="M40 70L28 112l22-12 10 14 6-44z" />
      <path className="fy" d="M80 70l12 42-22-12-10 14-6-44z" />
      <circle className="fw" cx="60" cy="46" r="34" strokeDasharray="1 8" />
      <circle className="fm" cx="60" cy="46" r="22" />
    </>
  ),
  sprout: (
    <>
      <path className="fy" d="M10 108V84h20v24zM34 108V66h20v42zM58 108V48h20v60z" />
      <path className="hi" d="M14 90v12M38 72v30M62 54v48" />
      <path d="M96 108V68" />
      <path className="fg" d="M96 74c-16 0-22-10-22-22 14 0 22 8 22 22zM96 62c0-14 8-22 22-22 0 14-8 22-22 22z" />
    </>
  ),
  bulb: (
    <>
      <path className="fy" d="M60 8a30 30 0 0 0-16 56v12h32V64A30 30 0 0 0 60 8z" />
      <path className="hi" d="M44 30c-4 6-5 12-3 18" />
      <path d="M48 90h24M52 102h16M56 36v28M64 36v28" />
    </>
  ),
  flag: (
    <>
      <path d="M28 10v102" />
      <path className="fg" d="M28 16h66l-14 22 14 22H28z" />
      <path className="hi" d="M36 24h44" />
      <path d="M16 112h24" />
    </>
  ),
}

export type DrawnKind = keyof typeof ART

/** One drawing, ink outline at any size (4px at 100px and above, 2.2px below, like the board). */
export function DrawnArt({ kind, size }: { kind: DrawnKind; size: number }) {
  const px = size < 100 ? 2.2 : 4
  return (
    <svg
      className="st-dr"
      viewBox="0 0 120 120"
      style={{ width: size, height: size, '--sw': ((px * 120) / size).toFixed(2) } as Vars}
      aria-hidden="true"
    >
      {ART[kind]}
    </svg>
  )
}

/* ------------------------------------------------------------------ Icons C: a tile only means a status */

export type TileStatus = 'right' | 'wrong' | 'locked' | 'offline' | 'saved'
const TILE_ICON = { right: Check, wrong: X, locked: Lock, offline: WifiOff, saved: CloudCheck } as const

/** The only icons that sit in a coloured tile. Every other icon is plain ink (white on green). */
export function StatusTile({ status, size = 34 }: { status: TileStatus; size?: number }) {
  const Icon = TILE_ICON[status]
  return (
    <span className={`st-tile ${status}`} style={{ '--s': `${size}px` } as Vars} aria-hidden="true">
      <Icon strokeWidth={2.4} />
    </span>
  )
}

/* ------------------------------------------------------------------ 8 loading C: pieces arrive */

/** True once `ms` have passed. Used for the slow-loading words (about 3 s). */
export function useSlow(ms = 3000): boolean {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), ms)
    return () => window.clearTimeout(t)
  }, [ms])
  return slow
}

/**
 * The screen builds itself: each child drops in one by one with a soft spring. When it is slow (about 3 s)
 * the last piece wobbles and "Getting your lesson ready…" appears.
 */
export function Arriving({ children, label = 'Still loading...', slowMs = 3000, className = '' }: { children: ReactNode; label?: string; slowMs?: number; className?: string }) {
  const slow = useSlow(slowMs)
  return (
    <div role="status" aria-busy="true" className="st-root">
      <div className={`st-arr${slow ? ' slow' : ''} ${className}`.trim()}>{children}</div>
      {slow ? <p className="st-slow">{label}</p> : null}
    </div>
  )
}

/** A piece of the screen that has not arrived yet. */
export const Piece = ({ style, className = '' }: { style?: CSSProperties; className?: string }) => (
  <div className={`st-piece ${className}`.trim()} style={style} aria-hidden="true" />
)

/** Saving: a green line runs once round the answer box, then a tick inside it. Place inside a `position: relative` box. */
export function SavingMark() {
  return (
    <>
      <svg className="st-runb" aria-hidden="true">
        <rect pathLength={1} />
      </svg>
      <i className="st-svk" aria-hidden="true">
        <Check size={18} strokeWidth={3.4} />
      </i>
    </>
  )
}

/* ------------------------------------------------------------------ 9 problems A */

const WP = {
  load: { art: 'plugApart', title: "This page didn't load", text: "It's not you. Let's try again.", primary: 'Try again' },
  notfound: { art: 'map', title: "We can't find this page", text: "Let's get you back home.", primary: 'Go home' },
  signedout: { art: 'door', title: "You've been signed out", text: 'Sign in again to carry on. Your work is saved.', primary: 'Sign in' },
} as const

// Auto-retry is capped (three in a row inside a minute) so a broken page does not loop for ever.
let autoRetries: { n: number; at: number } = { n: 0, at: 0 }

function Countdown({ from = 5, onDone }: { from?: number; onDone: () => void }) {
  const [n, setN] = useState(from)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    if (n <= 0) {
      done.current()
      return
    }
    const t = window.setTimeout(() => setN((v) => v - 1), 1000)
    return () => window.clearTimeout(t)
  }, [n])
  return (
    <p className="st-retry" aria-live="off">
      Trying again in <b>{Math.max(n, 1)}</b>…
    </p>
  )
}

export interface ProblemProps {
  kind?: keyof typeof WP
  /** Replaces the board headline (for example "We couldn't load your lessons."). */
  title?: string
  /** Replaces the board line. */
  text?: string
  /** Couldn't load: the primary button, and the countdown that calls it. */
  onRetry?: () => void
  /** Where the plain link and the primary button of "not found" go. Default: the learner home. */
  homeTo?: string | null
  onSignIn?: () => void
  /** Show "Trying again in 5…" and retry by itself. Default: only when there is an onRetry. */
  countdown?: boolean
}

/** Couldn't load, page not found, signed out: a big drawing in a mint circle, one line, one ink button, a plain Go home link. */
export function ProblemPage({ kind = 'load', title, text, onRetry, homeTo = '/learner', onSignIn, countdown }: ProblemProps) {
  const w = WP[kind]
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  const retryRef = useRef(onRetry)
  retryRef.current = onRetry
  useEffect(() => {
    if (kind !== 'load') return
    const goOnline = () => {
      setOffline(false)
      retryRef.current?.()
    }
    const goOffline = () => setOffline(true)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [kind])
  const showOffline = kind === 'load' && offline
  const auto = kind === 'load' && !!onRetry && countdown !== false
  const startedAuto = useRef(false)
  if (auto && !startedAuto.current) {
    startedAuto.current = true
    if (Date.now() - autoRetries.at > 60_000) autoRetries = { n: 0, at: Date.now() }
  }
  const canAuto = auto && autoRetries.n < 3
  return (
    <div className="st-root st-pr" role="alert">
      <h2 className={kind === 'notfound' ? undefined : 'bad'}>{showOffline ? "You're offline" : (title ?? w.title)}</h2>
      <p>{showOffline ? "You're offline. Check your connection." : (text ?? w.text)}</p>
      {canAuto ? (
        <Countdown
          onDone={() => {
            autoRetries = { n: autoRetries.n + 1, at: autoRetries.at || Date.now() }
            onRetry?.()
          }}
        />
      ) : null}
      {kind === 'load' && onRetry ? (
        <MainButton className="st-gb" arrow={false} onClick={onRetry}>
          {w.primary}
        </MainButton>
      ) : kind === 'signedout' ? (
        <MainButton className="st-gb" onClick={onSignIn}>
          {w.primary}
        </MainButton>
      ) : kind === 'notfound' ? (
        <MainButton to={homeTo ?? '/learner'} className="st-gb">
          {w.primary}
        </MainButton>
      ) : null}
      {kind !== 'notfound' && homeTo ? (
        <GhostButton to={homeTo} className="st-tb">
          Go home
        </GhostButton>
      ) : null}
    </div>
  )
}

export type StripKind = 'saving' | 'offline' | 'online'
// Offline claim checked in code: every answer goes into a queue in this browser (answerQueue.ts, localStorage) and is sent when back online.
const STRIP = {
  saving: { title: "Your answer hasn't saved yet.", text: "We're keeping it and trying again." },
  offline: { title: "You're offline.", text: 'Your answers are saved.' },
  online: { title: 'Back online', text: '' },
} as const

/** A thin yellow strip at the top of the player (green for "Back online"): saving and offline, so the learner can keep working. */
export function PlayerStrip({ kind, flush = false }: { kind: StripKind; flush?: boolean }) {
  const s = STRIP[kind]
  return (
    <div className={`st-root st-strip${kind === 'online' ? ' go' : ''}${flush ? '' : ' st-top'}`} role="status">
      <div className="st-pst">
        <b>{s.title}</b>
        {s.text ? <span>{s.text}</span> : null}
      </div>
    </div>
  )
}

/** Offline and back-online for the player. "Back online" goes away by itself after a few seconds. */
export function usePlayerStrip(): StripKind | null {
  const queue = useSyncExternalStore(subscribeQueueStatus, getQueueStatus)
  const net = useNetworkStrip()
  return net ?? (queue.failed ? 'saving' : null)
}

/** Asks for the PIN again when the server says the login has ended. Queued answers are kept, then sent. */
export function SessionPinSheet() {
  const user = useAuthStore((s) => s.user)
  const queue = useSyncExternalStore(subscribeQueueStatus, getQueueStatus)
  if (!queue.authExpired || !user) return null
  return <SessionPinSheetBody />
}

function SessionPinSheetBody() {
  const user = useAuthStore((s) => s.user)
  const submit = async (pin: string): Promise<LoginPinResult> => {
    const { loginWithGradiaId, enterProfile } = useAuthStore.getState()
    const gradiaId = (user as { gradiaId?: string | null } | null)?.gradiaId
    const res = gradiaId ? await loginWithGradiaId(gradiaId, pin) : await enterProfile(user?.id ?? '', pin)
    if (res.success) return { success: true }
    const r = res as { message?: string; locked?: boolean; cooldown?: boolean; retryAfterSeconds?: number }
    if (r.cooldown || r.locked) return { success: false, retryAfterSeconds: r.retryAfterSeconds ?? 30, locked: r.locked }
    return { success: false }
  }
  return (
    <>
      <div className="st-dim" aria-hidden="true" />
      <div className="st-root st-sheet lg-root" role="dialog" aria-modal="true" aria-label="Type your PIN">
        <span className="st-av">
          <Avatar id={user?.avatar} name={user?.name} size={96} />
        </span>
        <h2>Type your PIN</h2>
        <p>Your answers are waiting. Type your PIN and we'll send them.</p>
        <LoginPinPad onSubmit={submit} onSuccess={() => void flushAnswers()} />
      </div>
    </>
  )
}

/** True while an answer is being sent to the server. */
export function useAnswerSaving(): boolean {
  return useSyncExternalStore(subscribeQueueStatus, getQueueStatus).sending
}

function useNetworkStrip(): StripKind | null {
  const [kind, setKind] = useState<StripKind | null>(() => (typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : null))
  useEffect(() => {
    let timer = 0
    const off = () => {
      window.clearTimeout(timer)
      setKind('offline')
    }
    const on = () => {
      setKind((k) => (k === 'offline' ? 'online' : k))
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setKind((k) => (k === 'online' ? null : k)), 2000)
    }
    window.addEventListener('offline', off)
    window.addEventListener('online', on)
    return () => {
      window.removeEventListener('offline', off)
      window.removeEventListener('online', on)
      window.clearTimeout(timer)
    }
  }, [])
  return kind
}

/* ------------------------------------------------------------------ 10 empty C */

export interface EmptyProps {
  art: DrawnKind
  title: string
  text?: string
  /** "0 of 1 lesson to your first badge": done and total, with the words after the count. When unknown, leave it out. */
  progress?: { done: number; total: number; words: string }
  action?: { label: string; to?: string; onClick?: () => void }
}

/** Empty: headline, one hand-written note with an arrow pointing up at where the content will appear, a small progress row, then the main button. */
export function EmptyPage({ title, text, progress, action }: EmptyProps) {
  return (
    <div className="st-root st-em">
      <h2>{title}</h2>
      {text ? (
        <p className="st-note">
          <svg className="st-arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21V4M5 11l7-7 7 7" />
          </svg>
          {text}
        </p>
      ) : null}
      {progress ? (
        <div className="st-pgr">
          <div className="pb">
            <i style={{ width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%` }} />
          </div>
          <p>
            <b>
              {progress.done} of {progress.total}
            </b>{' '}
            {progress.words}
          </p>
        </div>
      ) : null}
      {action?.to ? (
        <MainButton to={action.to} className="st-gb" arrow={!/^(Back|Try again)/.test(action.label)}>
          {action.label}
        </MainButton>
      ) : action ? (
        <MainButton className="st-gb" arrow={!/^(Back|Try again)/.test(action.label)} onClick={action.onClick}>
          {action.label}
        </MainButton>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ 7 coming and going C */

/** Progress segments: `done` of `total` filled, with "2 of 5 done" under them. */
export function Segments({ done, total, className = '' }: { done: number; total: number; className?: string }) {
  return (
    <div className={className}>
      <div className="st-sg5" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < done ? 'on' : ''} style={{ animationDelay: `${0.5 + i * 0.08}s` }} />
        ))}
      </div>
      <p className="st-sgt">
        <b>{done}</b> of <b>{total}</b> done
      </p>
    </div>
  )
}

/** Leaving mid-lesson: the bottom sheet (a centred dialog on a laptop). */
export function LeaveSheet({ done, total, onKeep, onLeave }: { done: number; total: number; onKeep: () => void; onLeave: () => void }) {
  const user = useAuthStore((s) => s.user)
  const keepRef = useRef<HTMLButtonElement>(null)
  const offline = useNetworkStrip() === 'offline'
  useEffect(() => {
    keepRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onKeep()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onKeep])
  return (
    <>
      <div className="st-dim" onClick={onKeep} aria-hidden="true" />
      <div className="st-root st-sheet" role="dialog" aria-modal="true" aria-label="Leave this lesson?">
        <span className="st-av">
          <Avatar id={user?.avatar} name={user?.name} size={96} />
        </span>
        <h2>Leave this lesson?</h2>
        <p>{offline ? "Saved on this phone. We'll send them when you're online." : 'Your answers so far are saved.'}</p>
        {total > 0 ? <Segments done={done} total={total} /> : <div style={{ height: 14 }} />}
        <MainButton ref={keepRef} className="st-gb" onClick={onKeep}>
          Keep going
        </MainButton>
        <GhostButton className="st-tb" style={{ maxWidth: 'none' }} onClick={onLeave}>
          Leave
        </GhostButton>
      </div>
    </>
  )
}

/** Resume, inside the home lesson card: where they stopped, progress segments, Carry on is the card's own button. */
export function ResumeBlock({ stopped, done, total, onStartAgain }: { stopped: number | null; done: number; total: number; onStartAgain?: () => void }) {
  return (
    <div className="st-resume">
      <b>{stopped ? `You stopped at Step ${stopped}` : 'You started this lesson'}</b>
      <small>{stopped ? 'Pick up where you left off?' : 'Carry on from the start of the lesson?'}</small>
      {stopped ? (
        <>
          <div className="st-sg5" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <i key={i} className={i < done ? 'on' : ''} style={{ animationDelay: `${0.5 + i * 0.08}s` }} />
            ))}
          </div>
          <p className="st-sgt">
            <b>{done}</b> of <b>{total}</b> done
          </p>
        </>
      ) : null}
      {onStartAgain ? (
        <GhostButton className="st-again" onClick={onStartAgain}>
          Start again
        </GhostButton>
      ) : null}
    </div>
  )
}
