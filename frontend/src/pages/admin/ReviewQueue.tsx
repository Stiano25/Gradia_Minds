import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowCounterClockwise, Check, PencilSimple, SkipForward, X } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import type { Lesson, LessonVisualBrief, Subject } from '@/types'
import { Button, LinkButton, Notice, PageHeader, Panel, Skel, StatusPill } from '@/components/admin/ui'
import { LessonReviewModal } from '@/components/admin/LessonReviewModal'
import { gradeLabel, subjectTheme } from '@/config/subjectTheme'

/** R7: undo window, 6 s for a single action. */
const UNDO_MS = 6000

type Outcome = 'approved' | 'rejected'
type Undoable = { lesson: Lesson; index: number; outcome: Outcome }

const ageOf = (iso?: string) => {
  if (!iso) return ''
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (mins < 60) return `${Math.max(1, mins)} min`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h`
  const days = Math.round(hours / 24)
  return `${days} ${days === 1 ? 'day' : 'days'}`
}

const Kbd = ({ children }: { children: string }) => (
  <kbd
    aria-hidden
    className="ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-md bg-black/10 px-1 font-sans text-[11px] font-semibold leading-none"
  >
    {children}
  </kbd>
)

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null
  if (!el) return false
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
}

export const AdminReviewQueue = () => {
  const reduce = useReducedMotion()
  const [queue, setQueue] = useState<Lesson[]>([])
  const [subjects, setSubjects] = useState<Record<string, Subject>>({})
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [undo, setUndo] = useState<Undoable | null>(null)
  const [remaining, setRemaining] = useState(UNDO_MS)
  const [paused, setPaused] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [announce, setAnnounce] = useState('')
  const [busy, setBusy] = useState(false)

  const exitDir = useRef<Outcome | 'skip'>('approved')
  const briefsRef = useRef<LessonVisualBrief[]>([])
  const headingRef = useRef<HTMLHeadingElement>(null)
  const focusAfterChange = useRef(false)
  const busyRef = useRef(false)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      // GET /api/admin/lessons/status/pending already lists pending lessons across every subject.
      const [lessons, subs] = await Promise.all([
        api.admin.getLessonsByStatus('pending'),
        api.admin.getSubjects().catch(() => [] as Subject[]),
      ])
      const sorted = [...(lessons ?? [])].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      )
      setQueue(sorted)
      setTotal(sorted.length)
      setCurrentId(sorted[0]?.id ?? null)
      setSubjects(Object.fromEntries((subs ?? []).map((s) => [s.id, s])))
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load the review queue. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const currentIndex = queue.findIndex((l) => l.id === currentId)
  const current = currentIndex >= 0 ? queue[currentIndex] : null
  const reviewed = Math.max(0, total - queue.length) // R3: real counts only

  // R15: after an action moves the queue on, focus lands on the next lesson.
  useEffect(() => {
    if (focusAfterChange.current && current) {
      focusAfterChange.current = false
      headingRef.current?.focus()
    }
  }, [current])

  // Undo countdown. Pauses on hover and focus (R7).
  useEffect(() => {
    if (!undo) return
    setRemaining(UNDO_MS)
  }, [undo])
  useEffect(() => {
    if (!undo || paused) return
    const t = window.setInterval(() => {
      setRemaining((r) => {
        const next = r - 50
        if (next <= 0) {
          setUndo(null)
          return 0
        }
        return next
      })
    }, 50)
    return () => window.clearInterval(t)
  }, [undo, paused])

  const themeFor = (l: Lesson) => {
    const s = subjects[l.subjectId]
    return { s, theme: subjectTheme(s?.name ?? '', 0) }
  }
  const labelFor = (l: Lesson) => {
    const s = subjects[l.subjectId]
    return `${gradeLabel(String(s?.grade ?? l.grade))}${s ? ` · ${s.name}` : ''}`
  }

  const move = useCallback(
    (delta: number) => {
      if (queue.length < 2) return
      exitDir.current = 'skip'
      const i = currentIndex < 0 ? 0 : currentIndex
      setCurrentId(queue[(i + delta + queue.length) % queue.length].id)
    },
    [queue, currentIndex],
  )

  const canApprove = (l: Lesson) => l.quiz?.source === 'templates' || (l.quiz?.questions?.length ?? 0) > 0

  const decide = useCallback(
    async (outcome: Outcome) => {
      if (!current || busyRef.current) return // R20: ignore repeats while one is pending
      if (outcome === 'approved' && !canApprove(current)) {
        setError('This lesson has no quiz questions yet. Open it in Lessons, approve its bank questions, then top up the quiz.')
        return
      }
      const lesson = current
      const index = currentIndex
      busyRef.current = true
      setBusy(true)
      setError(null)

      // R19: remove it now; the request runs underneath the motion.
      exitDir.current = outcome
      const rest = queue.filter((l) => l.id !== lesson.id)
      focusAfterChange.current = rest.length > 0
      setQueue(rest)
      setCurrentId(rest.length ? rest[Math.min(index, rest.length - 1)].id : null)
      setUndo({ lesson, index, outcome })
      setAnnounce(
        `${outcome === 'approved' ? 'Approved' : 'Rejected'} ${lesson.title}. ${rest.length} left to review. Press U to undo.`,
      )

      try {
        if (outcome === 'approved') {
          if (briefsRef.current.length > 0) {
            await api.admin.updateLessonVisuals(lesson.id, {
              visualBriefs: briefsRef.current,
              contentBlocks: lesson.contentBlocks || lesson.quiz?.contentBlocks,
            })
          }
          await api.admin.approveLesson(lesson.id)
        } else {
          await api.admin.rejectLesson(lesson.id)
        }
      } catch (err) {
        // R9, R23: say what happened and what to do; put the lesson back.
        exitDir.current = 'skip'
        setQueue((q) => {
          const copy = [...q]
          copy.splice(Math.min(index, copy.length), 0, lesson)
          return copy
        })
        setCurrentId(lesson.id)
        setUndo(null)
        setError(
          `${lesson.title} was not ${outcome}. ${err instanceof Error && err.message ? err.message + '. ' : ''}It is back in the queue. Check your connection and try again.`,
        )
      } finally {
        busyRef.current = false
        setBusy(false)
      }
    },
    [current, currentIndex, queue],
  )

  const undoLast = useCallback(async () => {
    if (!undo || busyRef.current) return
    const { lesson, index } = undo
    busyRef.current = true
    setBusy(true)
    setUndo(null)
    try {
      // There is no revert endpoint, so set the status back to pending through the general update.
      await api.admin.updateLesson(lesson.id, { status: 'pending', approvedAt: null } as unknown as Partial<Lesson>)
      exitDir.current = 'skip'
      focusAfterChange.current = true
      setQueue((q) => {
        const copy = [...q]
        copy.splice(Math.min(index, copy.length), 0, lesson)
        return copy
      })
      setCurrentId(lesson.id)
      setAnnounce(`Undone. ${lesson.title} is back in the queue.`)
    } catch (err) {
      setError(
        `Could not undo ${lesson.title}${err instanceof Error && err.message ? ': ' + err.message : ''}. It stays ${undo.outcome}. Open it in Lessons to set it back.`,
      )
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }, [undo])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      const k = e.key.toLowerCase()
      if (k === 'a') void decide('approved')
      else if (k === 'r') void decide('rejected')
      else if (k === 's' || k === 'j') move(1)
      else if (k === 'k') move(-1)
      else if (k === 'u') void undoLast()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [decide, move, undoLast])

  const pct = total > 0 ? Math.round((reviewed / total) * 100) : 0
  const dur = reduce ? 0 : 0.22
  const exitFor = (dir: Outcome | 'skip') =>
    dir === 'approved'
      ? { opacity: 0, x: reduce ? 0 : 64, transition: { duration: dur, ease: 'easeIn' as const } }
      : dir === 'rejected'
        ? { opacity: 0, x: reduce ? 0 : -64, transition: { duration: dur, ease: 'easeIn' as const } }
        : { opacity: 0, transition: { duration: dur } }

  const empty = !loading && !loadError && queue.length === 0
  const toastOutcome = undo?.outcome === 'approved' ? 'Approved' : 'Rejected'

  const content = useMemo(
    () =>
      current ? (
        <LessonReviewModal
          key={current.id}
          inline
          isOpen
          lesson={current}
          onClose={() => {}}
          onEdit={() => {}}
          onApprove={async () => {}}
          onLessonUpdated={(updated) => setQueue((q) => q.map((l) => (l.id === updated.id ? updated : l)))}
          onBriefsChange={(b) => {
            briefsRef.current = b
          }}
        />
      ) : null,
    [current],
  )

  return (
    <div>
      <PageHeader
        title="Review"
        description="Lessons waiting for approval, oldest first. Approving publishes a lesson to learners."
      />

      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>

      {loadError && (
        <div className="mb-4 space-y-3">
          <Notice tone="danger">{loadError}</Notice>
          <Button variant="secondary" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      )}

      {loading && (
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          <Skel className="h-72 w-full rounded-[18px]" />
          <Skel className="h-96 w-full rounded-[18px]" />
        </div>
      )}

      {!loading && !loadError && total > 0 && (
        <div className="mb-5">
          <div className="mb-2 flex items-baseline justify-between text-[13px]">
            <p className="tnum font-medium text-brand-ink">
              {reviewed} of {total} reviewed
            </p>
            <p className="tnum text-adm-muted">{queue.length} left</p>
          </div>
          <div
            role="progressbar"
            aria-label="Review progress"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={reviewed}
            className="h-1.5 overflow-hidden rounded-full bg-brand-purple-10"
          >
            <div
              className="h-full origin-left rounded-full bg-brand-purple"
              style={{
                width: '100%',
                transform: `scaleX(${pct / 100})`,
                transition: reduce ? 'none' : 'transform 220ms ease-out',
              }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}

      {empty && (
        <Panel className="flex flex-col items-center py-14 text-center">
          <img src="/illustrations/fluent/party-popper.png" alt="" className="h-24 w-24 object-contain" />
          <h2 className="mt-4 font-display text-[22px] font-bold">All caught up</h2>
          <p className="mt-1.5 max-w-sm text-[14px] text-adm-muted">
            {total > 0
              ? `You reviewed ${total} ${total === 1 ? 'lesson' : 'lessons'}. New lessons appear here when they are generated.`
              : 'No lessons are waiting for review. New lessons appear here when they are generated.'}
          </p>
          <div className="mt-6">
            <LinkButton to="/admin" variant="primary">
              Back to overview
            </LinkButton>
          </div>
        </Panel>
      )}

      {!loading && queue.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
          <nav aria-label="Lessons waiting for review" className="max-h-56 overflow-y-auto lg:sticky lg:top-4 lg:max-h-[calc(100vh-8rem)]">
            <ul className="space-y-1.5">
              <AnimatePresence initial={false} custom={exitDir.current}>
                {queue.map((l) => {
                  const { theme } = themeFor(l)
                  const active = l.id === currentId
                  return (
                    <motion.li
                      key={l.id}
                      layout={reduce ? false : 'position'}
                      custom={exitDir.current}
                      exit={exitFor(exitDir.current)}
                      transition={{ duration: dur, ease: 'easeOut' }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          exitDir.current = 'skip'
                          setCurrentId(l.id)
                        }}
                        aria-current={active ? 'true' : undefined}
                        className={`flex min-h-[44px] w-full items-start gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors ${
                          active ? 'bg-white shadow-adm-card ring-2 ring-brand-purple' : 'bg-white/60 hover:bg-white'
                        }`}
                      >
                        <span
                          aria-hidden
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: theme.solid }}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] font-semibold text-brand-ink">{l.title}</span>
                          <span className="mt-0.5 block truncate text-[12px] text-adm-muted">{labelFor(l)}</span>
                        </span>
                        <span className="tnum shrink-0 text-[12px] text-adm-muted">{ageOf(l.createdAt)}</span>
                      </button>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
          </nav>

          {current && (
            <div className="min-w-0 space-y-4">
              <Panel className="lg:sticky lg:top-4 lg:z-10">
                <div className="flex flex-col gap-4">
                  <div className="min-w-0">
                    <h2
                      ref={headingRef}
                      tabIndex={-1}
                      className="w-fit rounded-md font-display text-[20px] font-bold leading-tight outline-none focus-visible:ring-4 focus-visible:ring-brand-purple/20"
                    >
                      {current.title}
                    </h2>
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-adm-muted">
                      <span
                        aria-hidden
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: themeFor(current).theme.solid }}
                      />
                      {labelFor(current)}
                      <span aria-hidden>·</span>
                      Waiting {ageOf(current.createdAt)}
                      {current.isAIGenerated && <StatusPill tone="muted">Generated</StatusPill>}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button icon={Check} onClick={() => void decide('approved')} disabled={busy}>
                      Approve<Kbd>A</Kbd>
                    </Button>
                    <Button variant="secondary" icon={X} onClick={() => void decide('rejected')} disabled={busy}>
                      Reject<Kbd>R</Kbd>
                    </Button>
                    <Button variant="ghost" icon={SkipForward} onClick={() => move(1)} disabled={queue.length < 2}>
                      Skip<Kbd>S</Kbd>
                    </Button>
                    <LinkButton to={`/admin/lessons/${current.id}/edit`} variant="ghost" icon={PencilSimple}>
                      Edit
                    </LinkButton>
                  </div>
                </div>
                {!canApprove(current) && (
                  <p className="mt-3 text-[13px] text-adm-muted">
                    Approve is blocked: this lesson has no quiz questions yet. Edit it, or approve its bank questions and top up the quiz.
                  </p>
                )}
                <p className="mt-3 text-[12px] text-adm-muted">
                  Keys: A approve, R reject, S or J next, K previous, U undo. Reject can be undone for a few seconds.
                </p>
              </Panel>

              <Panel>{content}</Panel>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {undo && (
          <motion.div
            key={undo.lesson.id + undo.outcome}
            role="group"
            aria-label="Undo last review"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.15 } }}
            transition={{ duration: reduce ? 0 : 0.18, ease: 'easeOut' }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="adm fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 overflow-hidden rounded-2xl bg-brand-ink text-white shadow-[0_20px_50px_-12px_rgba(30,27,46,0.5)]"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <p className="min-w-0 truncate text-[14px]">
                {toastOutcome} <span className="font-semibold">&lsquo;{undo.lesson.title}&rsquo;</span>
              </p>
              <button
                type="button"
                onClick={() => void undoLast()}
                disabled={busy}
                className="press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-[13px] font-semibold hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:opacity-60"
              >
                <ArrowCounterClockwise size={16} aria-hidden />
                Undo<Kbd>U</Kbd>
              </button>
            </div>
            <div className="h-1 bg-white/15" aria-hidden>
              <div
                className="h-full origin-left bg-brand-sun"
                style={{ width: '100%', transform: `scaleX(${remaining / UNDO_MS})` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
