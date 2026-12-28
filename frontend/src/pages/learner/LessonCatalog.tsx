import type { ReactNode } from 'react'
import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api, type FamilyCertificate, type LearnerLessonCatalog, type LearnerLessonChoice, type LearnerNodeCatalog, type LearnerNodeChoice } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { parseGradeNumber } from '@/lib/complexityBands'
import { CircleAlert, Download } from 'lucide-react'
import { Pulse, SlowNote, StateEmpty, StateError } from '@/components/learner/catalog/PageStates'
import { Sheet } from '@/components/learner/catalog/Sheet'
import { FamilyArt, tintFor, type CardState } from '@/components/learner/cards/FamilyArt'
import { CardLanding } from '@/components/learner/celebrations/CardLanding'
import '@/styles/learner-pages.css'
import '@/styles/lesson-decks.css'
import { GhostButton, MainButton as SharedButton } from '@/components/ui/MainButton'

const escapeXml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
  })[character] || character)

const downloadCertificate = (certificate: FamilyCertificate) => {
  const name = escapeXml(certificate.learnerName)
  const family = escapeXml(certificate.familyName)
  const grade = escapeXml(certificate.grade)
  const issued = escapeXml(new Date(certificate.issuedAt).toLocaleDateString())
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="780" viewBox="0 0 1120 780">
    <rect width="1120" height="780" fill="#f3fbf5"/><rect x="34" y="34" width="1052" height="712" rx="28" fill="#fff" stroke="#038a43" stroke-width="8"/>
    <text x="560" y="190" text-anchor="middle" fill="#038a43" font-family="Arial,sans-serif" font-size="30" font-weight="700">GRADIA MINDS</text>
    <text x="560" y="294" text-anchor="middle" fill="#14111f" font-family="Arial,sans-serif" font-size="54" font-weight="700">Certificate of Mastery</text>
    <text x="560" y="388" text-anchor="middle" fill="#4a465c" font-family="Arial,sans-serif" font-size="26">Presented to</text>
    <text x="560" y="458" text-anchor="middle" fill="#14111f" font-family="Arial,sans-serif" font-size="42" font-weight="700">${name}</text>
    <text x="560" y="540" text-anchor="middle" fill="#4a465c" font-family="Arial,sans-serif" font-size="25">for mastering ${family}, Grade ${grade}</text>
    <text x="560" y="650" text-anchor="middle" fill="#4a465c" font-family="Arial,sans-serif" font-size="20">Issued ${issued}</text>
  </svg>`
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${certificate.familyName.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-grade-${certificate.grade}-certificate.svg`
  anchor.click()
  URL.revokeObjectURL(url)
}

type CatalogLesson = {
  id: string
  title: string
  grade: string
  familyId: string
  familyName: string
  subjectName?: string
  strandName?: string
  isRecommended: boolean
  inProgress: boolean
  mastered: boolean
  /** Learned or higher: the card is in the deck. "mastered" is only the top level. */
  learned: boolean
  prerequisites: { id: string; title: string }[]
}

const familyGroups = (lessons: CatalogLesson[]) => {
  const groups = new Map<string, CatalogLesson[]>()
  for (const lesson of lessons) {
    const key = `${lesson.familyId}:${lesson.grade}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)?.push(lesson)
  }
  return [...groups.entries()].map(([key, rows]) => ({ key, lessons: rows }))
}

const fromLegacyLessons = (lessons: LearnerLessonChoice[]): CatalogLesson[] =>
  lessons.map((lesson) => ({
    id: lesson.lessonId,
    title: lesson.title,
    grade: lesson.grade,
    familyId: lesson.familyId,
    familyName: lesson.familyName,
    subjectName: lesson.subjectName,
    strandName: lesson.strandName,
    isRecommended: lesson.isRecommended,
    inProgress: lesson.inProgress,
    mastered: lesson.mastered,
    learned: lesson.mastered,
    prerequisites: lesson.prerequisites
      .filter((prerequisite) => !prerequisite.completed)
      .map((prerequisite) => ({ id: prerequisite.lessonId, title: prerequisite.title })),
  }))

const fromNodeLessons = (lessons: LearnerNodeChoice[]): CatalogLesson[] =>
  lessons.map((lesson) => ({
    id: lesson.nodeId,
    title: lesson.title,
    grade: lesson.grade,
    familyId: lesson.familyId,
    familyName: lesson.familyName,
    isRecommended: lesson.isRecommended,
    inProgress: lesson.inProgress,
    mastered: lesson.mastered,
    learned: lesson.mastered || (!!lesson.started && !lesson.inProgress),
    prerequisites: lesson.prerequisites.map((prerequisite) => ({ id: prerequisite.nodeId, title: prerequisite.title })),
  }))

const nextLesson = (lessons: CatalogLesson[]) =>
  lessons.find((lesson) => lesson.inProgress && !lesson.learned)
  || lessons.find((lesson) => lesson.isRecommended && !lesson.learned)
  || lessons.find((lesson) => !lesson.learned)
  || lessons[0]

/** Keeps the just-learned row in view when the deck has more rows than fit. */
const showRow = (row: HTMLLIElement | null) => row?.scrollIntoView({ block: 'nearest' })

/** The family drawing on a pale card face. */
const Thumb = ({ familyId, state }: { familyId: string; state: CardState }) => (
  <span className={`ld-art ld-${state} ld-tint-${tintFor(familyId)}`}>
    <FamilyArt familyId={familyId} state={state} />
  </span>
)

const MainButton = ({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) => (
  <SharedButton className="ld-main" onClick={onClick} disabled={disabled}>
    {children}
  </SharedButton>
)

/** Wide landscape screens: decks on the left, the chosen deck open on the right. Same query in lesson-decks.css and the frame. */
const WIDE = '(min-width: 900px) and (min-height: 500px) and (orientation: landscape)'

const useWide = () => {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)
  useEffect(() => {
    const query = window.matchMedia(WIDE)
    const update = () => setWide(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return wide
}

export const LessonCatalog = () => {
  const wide = useWide()
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const location = useLocation()
  // sent by the lesson player after "Add to my deck": the card lands on its deck
  const [landed] = useState(() => location.state as { justLearned?: string; deckComplete?: boolean } | null)
  const landRef = useRef<HTMLSpanElement | null>(null)
  const gradeNumber = parseGradeNumber(user?.grade)
  const isGrade7to9 = Number.isFinite(gradeNumber) && gradeNumber >= 7 && gradeNumber <= 9
  const [catalog, setCatalog] = useState<LearnerLessonCatalog | LearnerNodeCatalog | null>(null)
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [busyCertificate, setBusyCertificate] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pendingLesson, setPendingLesson] = useState<CatalogLesson | null>(null)
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        const result = isGrade7to9
          ? await api.learner.getNodeCatalog()
          : await api.learner.getLessonCatalog()
        if (active) {
          setCatalog(result)
          setSelectedGrade((current) => current || result.ownGrade || user?.grade || result.grades[0] || null)
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load lessons')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [isGrade7to9, user?.grade, attempt])

  const grades = catalog?.grades || []
  const grade = selectedGrade || catalog?.ownGrade || user?.grade || ''
  const currentGradeIndex = grades.indexOf(grade)
  const earlierGrade = currentGradeIndex > 0 ? grades[currentGradeIndex - 1] : null
  const nextGrade = currentGradeIndex >= 0 && currentGradeIndex < grades.length - 1
    ? grades[currentGradeIndex + 1]
    : null
  const otherGrade = nextGrade || earlierGrade
  const allLessons = useMemo<CatalogLesson[]>(
    () => {
      if (!catalog) return []
      return isGrade7to9
        ? fromNodeLessons((catalog as LearnerNodeCatalog).lessons)
        : fromLegacyLessons((catalog as LearnerLessonCatalog).lessons)
    },
    [catalog, isGrade7to9],
  )
  const lessons = useMemo(() => allLessons.filter((lesson) => lesson.grade === grade), [allLessons, grade])
  const groups = useMemo(() => familyGroups(lessons), [lessons])
  const highlightKey = useMemo(() => {
    const pick = (test: (lesson: CatalogLesson) => boolean) => groups.find((group) => group.lessons.some(test))?.key
    return pick((lesson) => lesson.inProgress && !lesson.learned)
      || pick((lesson) => lesson.isRecommended && !lesson.learned)
      || pick((lesson) => !lesson.learned)
      || null
  }, [groups])
  const landKey = landed?.justLearned
    ? groups.find((group) => group.lessons.some((lesson) => lesson.id === String(landed.justLearned)))?.key
    : null
  // On wide screens a deck is always open: the chosen one, else the highlighted one, else the first.
  const openGroup = groups.find((group) => group.key === openKey)
    || (wide ? groups.find((group) => group.key === highlightKey) || groups[0] : null)
    || null

  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // The landed card may belong to another grade than the learner's own ("Do that first").
  useEffect(() => {
    const grade = allLessons.find((lesson) => lesson.id === String(landed?.justLearned))?.grade
    if (grade) setSelectedGrade(grade)
  }, [allLessons, landed])

  // The card flies to its deck, then the deck opens on the new row. Reduced motion: the deck just opens.
  const [flight, setFlight] = useState<{ lesson: CatalogLesson; to: DOMRect } | null>(null)
  const [freshId, setFreshId] = useState<string | null>(null)
  const landedOnce = useRef(false)
  const openLanded = useCallback(() => {
    const id = String(landed?.justLearned)
    const family = groups.find((group) => group.key === landKey)?.lessons || []
    const at = family.findIndex((lesson) => lesson.id === id)
    const next = family.slice(at + 1).find((lesson) => !lesson.learned) || family.find((lesson) => !lesson.learned)
    setFlight(null)
    setFreshId(id)
    setPickedId(next?.id || id)
    setOpenKey(landKey || null)
  }, [groups, landKey, landed])
  useEffect(() => {
    if (!landKey || !landRef.current || landedOnce.current) return
    landedOnce.current = true
    landRef.current.scrollIntoView({ block: 'center', behavior: 'auto' })
    const lesson = lessons.find((item) => item.id === String(landed?.justLearned))
    if (!lesson || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) openLanded()
    else setFlight({ lesson, to: landRef.current.getBoundingClientRect() })
  }, [landKey, lessons, landed, openLanded])
  const closeDeck = () => {
    setOpenKey(null)
    setFreshId(null)
  }

  // Keyboard on the open deck: 1-4 picks a lesson, Enter is the green button, Esc goes back to the decks.
  useEffect(() => {
    if (!openGroup || pendingLesson) return
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const modal = document.querySelector('[aria-modal="true"]')
      if (modal && !modal.classList.contains('lp-sheet')) return
      const deck = document.getElementById('deck-title')?.parentElement
      if (!deck) return
      const rows = [...deck.querySelectorAll<HTMLButtonElement>('.ld-row')]
      const at = document.activeElement as HTMLElement | null
      if (/^[1-4]$/.test(e.key)) {
        const row = rows[Number(e.key) - 1]
        if (!row) return
        row.click()
        row.focus()
      } else if (e.key === 'Enter' && (at === document.body || at?.matches('.ld-row.on'))) {
        e.preventDefault()
        deck.querySelector<HTMLButtonElement>('.ld-main')?.click()
      } else if (e.key === 'Escape' && wide && deck.contains(at)) {
        document.querySelector<HTMLButtonElement>(`.ld-deck[data-key="${openGroup.key}"]`)?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openGroup, pendingLesson, wide])

  const openLesson = async (lesson: CatalogLesson, decision: 'open' | 'start_anyway' | 'do_first', destinationId?: string) => {
    try {
      setBusy(true)
      setNotice(null)
      if (isGrade7to9) {
        api.learner.recordNodeSelection({
          nodeId: lesson.id,
          destinationNodeId: destinationId,
          decision,
          selectedGrade: grade,
        }).catch(() => {})
      } else {
        await api.learner.recordLessonSelection({
          lessonId: lesson.id,
          destinationLessonId: destinationId,
          decision,
          selectedGrade: grade,
        })
      }
      setPendingLesson(null)
      if (!wide) setOpenKey(null)
      const target = destinationId || lesson.id
      navigate(isGrade7to9 ? `/learner/player/${encodeURIComponent(target)}` : `/learner/lessons/${encodeURIComponent(target)}`)
    } catch (openError) {
      setNotice(openError instanceof Error ? openError.message : 'Could not open this lesson')
    } finally {
      setBusy(false)
    }
  }

  const selectLesson = (lesson: CatalogLesson) => {
    if (lesson.prerequisites.length) {
      setPendingLesson(lesson)
      return
    }
    void openLesson(lesson, 'open')
  }

  const downloadFamilyCertificate = async (groupKey: string, familyLessons: CatalogLesson[]) => {
    try {
      setBusyCertificate(groupKey)
      const certificate = await api.learner.getFamilyCertificate(grade, familyLessons[0].familyId)
      downloadCertificate(certificate)
    } catch (downloadError) {
      setNotice(downloadError instanceof Error ? downloadError.message : 'Could not verify this certificate')
    } finally {
      setBusyCertificate(null)
    }
  }

  if (loading) {
    return (
      <div className="lp ld" role="status" aria-busy="true">
        <span className="lp-sr">Loading lessons…</span>
        <SlowNote />
        <h1 className="ld-h">Lessons</h1>
        <div className="ld-pills">
          {[0, 1, 2].map((n) => (
            <Pulse key={n} style={{ height: 44, width: 96, borderRadius: 99 }} />
          ))}
        </div>
        <div className="ld-grid">
          {[0, 1, 2, 3].map((n) => (
            <Pulse key={n} className="ld-sk" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="lp ld">
        <div className="ld-state">
          <StateError onRetry={() => setAttempt((n) => n + 1)} />
        </div>
      </div>
    )
  }

  return (
    <div className={`lp ld${wide && openGroup ? ' ld-split' : ''}`}>
      <div className="ld-list">
      <h1 className="ld-h">Lessons</h1>
      <section aria-label="Choose grade" className="ld-pills">
        {grades.map((item) => (
          <button key={item} type="button" className="ld-pill" aria-pressed={item === grade} onClick={() => setSelectedGrade(item)}>
            Grade {item}
          </button>
        ))}
      </section>

      {notice && (
        <div role="status" className="lp-note ld-note">
          <CircleAlert strokeWidth={2} aria-hidden />
          {notice}
        </div>
      )}

      {!lessons.length && (
        <div className="ld-state">
          <StateEmpty
            art="sprout"
            title={`No lessons for Grade ${grade || '—'} yet`}
            action={otherGrade ? { label: `See Grade ${otherGrade}`, onClick: () => setSelectedGrade(otherGrade) } : { label: 'Back home', to: '/learner' }}
          />
        </div>
      )}

      <div className="ld-grid">
        {groups.map(({ key, lessons: familyLessons }) => {
          const family = familyLessons[0]
          const learnedCount = familyLessons.filter((lesson) => lesson.learned).length
          const next = nextLesson(familyLessons)
          return (
            <button
              key={key}
              type="button"
              className="ld-deck"
              data-key={key}
              aria-current={wide && key === openGroup?.key ? 'true' : undefined}
              onClick={(e) => {
                setOpenKey(key)
                setPickedId(next.id)
                setFreshId(null)
                // opened from the keyboard: go to its lessons
                if (wide && e.detail === 0) requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.ld-panel .ld-row.on')?.focus())
              }}
            >
              <span className="ld-stack">
                {Array.from({ length: Math.min(3, familyLessons.length - 1) }, (_, j) => (
                  <i key={j} className={`ld-under u${j}`} aria-hidden />
                )).reverse()}
                <span
                  ref={key === landKey ? landRef : undefined}
                  className={`ld-top${key === highlightKey || key === landKey ? ' ring' : ''}`}
                >
                  <Thumb familyId={family.familyId} state={learnedCount ? 'earned' : 'sketch'} />
                </span>
              </span>
              <span className="ld-name">{family.familyName.split(',')[0]}</span>
              <span className="ld-sub">
                {learnedCount === familyLessons.length
                  ? `All ${familyLessons.length} learned`
                  : <>{learnedCount} of {familyLessons.length} learned · next: <Fx text={next.title} /></>}
              </span>
            </button>
          )
        })}
      </div>
      </div>

      {openGroup && (wide || !pendingLesson) && (() => {
        const familyLessons = openGroup.lessons
        const family = familyLessons[0]
        const learnedCount = familyLessons.filter((lesson) => lesson.learned).length
        const familyLearned = learnedCount === familyLessons.length
        const familyMastered = familyLessons.every((lesson) => lesson.mastered)
        const fresh = familyLessons.some((lesson) => lesson.id === freshId)
        const nextUp = familyLessons.slice(familyLessons.findIndex((lesson) => lesson.id === freshId) + 1).find((lesson) => !lesson.learned)
          || familyLessons.find((lesson) => !lesson.learned)
        const picked = familyLessons.find((lesson) => lesson.id === pickedId) || nextLesson(familyLessons)
        const body = (
          <>
            <h2 id="deck-title" className="ld-sh">{family.familyName}</h2>
            <p className="ld-ss">{learnedCount} of {familyLessons.length} learned{familyLearned ? ' · deck complete' : ''}</p>
            <ol className="ld-rows">
              {familyLessons.map((lesson) => {
                const on = lesson.id === picked.id
                const status = lesson.learned ? 'Learned' : lesson.inProgress ? 'Continue' : null
                return (
                  <li key={lesson.id} ref={lesson.id === freshId ? showRow : undefined}>
                    <button type="button" className={`ld-row${on ? ' on' : ''}${lesson.learned || lesson.inProgress ? ' got' : ''}${lesson.id === freshId ? ' new' : ''}`} aria-pressed={on} onClick={() => { setOpenKey(openGroup.key); setPickedId(lesson.id) }}>
                      <span className={`ld-thumb${on ? ' ring' : ''}`}>
                        <Thumb familyId={lesson.familyId} state={lesson.learned ? 'earned' : lesson.inProgress ? 'ink' : 'sketch'} />
                      </span>
                      <span className="ld-rt">
                        <span className="ld-rn"><Fx text={lesson.title} /></span>
                        {status ? <span className="ld-rs">{status}</span> : null}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            {familyMastered && (
              <button type="button" className="ld-cert" disabled={busyCertificate === openGroup.key} onClick={() => void downloadFamilyCertificate(openGroup.key, familyLessons)}>
                <Download strokeWidth={2} aria-hidden />
                {busyCertificate === openGroup.key ? 'Preparing…' : 'Download family certificate'}
              </button>
            )}
            {fresh && familyLearned && picked.id === freshId ? (
              <MainButton onClick={closeDeck}>Back to my lessons</MainButton>
            ) : (
              <MainButton disabled={busy} onClick={() => selectLesson(picked)}>
                {fresh && picked.id === nextUp?.id ? 'Start the next lesson' : <>Start <Fx text={picked.title} /></>}
              </MainButton>
            )}
          </>
        )
        return wide ? (
          <section className="ld-panel" aria-labelledby="deck-title">{body}</section>
        ) : (
          <Sheet dark labelledBy="deck-title" onClose={closeDeck}>{body}</Sheet>
        )
      })()}

      {pendingLesson && (() => {
        const first = pendingLesson.prerequisites[0]
        // The prerequisite can be from an earlier grade than the one on screen.
        const known = allLessons.find((lesson) => lesson.id === first?.id)
        const subject = known?.subjectName || pendingLesson.subjectName || (isGrade7to9 ? 'Maths' : '')
        return (
          <Sheet dark labelledBy="prerequisite-title" onClose={() => setPendingLesson(null)}>
            <h2 id="prerequisite-title" className="ld-ph">A lesson that may help first</h2>
            {first ? (
              <div className="ld-pre">
                <span className="ld-pthumb"><Thumb familyId={known?.familyId || pendingLesson.familyId} state="sketch" /></span>
                <span className="ld-ptx">
                  <b><Fx text={first.title} /></b>
                  <small>{[known && 'Grade ' + known.grade, subject].filter(Boolean).join(' · ')}</small>
                </span>
              </div>
            ) : null}
            <p className="ld-note-y"><Fx text={pendingLesson.title} /> uses it. It’s quicker with this one done.</p>
            <MainButton
              disabled={busy}
              onClick={() => {
                if (first) void openLesson(pendingLesson, 'do_first', first.id)
              }}
            >
              Do that first
            </MainButton>
            <GhostButton className="ld-any" disabled={busy} onClick={() => void openLesson(pendingLesson, 'start_anyway')}>
              Start anyway
            </GhostButton>
          </Sheet>
        )
      })()}

      {flight && (
        <CardLanding
          title={flight.lesson.title}
          family={flight.lesson.familyName}
          familyId={flight.lesson.familyId}
          grade={flight.lesson.grade}
          to={flight.to}
          onLanded={openLanded}
        />
      )}
    </div>
  )
}
