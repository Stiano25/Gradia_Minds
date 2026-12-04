import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type FamilyCertificate, type LearnerLessonCatalog, type LearnerLessonChoice, type LearnerNodeCatalog, type LearnerNodeChoice } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { parseGradeNumber } from '@/lib/complexityBands'
import { ArrowRight, Check, ChevronLeft, ChevronRight, CircleAlert, Download, Layers, Play } from 'lucide-react'
import { Cta, Pulse, StateEmpty, StateError } from '@/components/learner/catalog/PageStates'
import { Sheet } from '@/components/learner/catalog/Sheet'
import '@/styles/learner-pages.css'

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
    prerequisites: lesson.prerequisites.map((prerequisite) => ({ id: prerequisite.nodeId, title: prerequisite.title })),
  }))

export const LessonCatalog = () => {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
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
  const lessons = useMemo<CatalogLesson[]>(
    () => {
      if (!catalog) return []
      const all = isGrade7to9
        ? fromNodeLessons((catalog as LearnerNodeCatalog).lessons)
        : fromLegacyLessons((catalog as LearnerLessonCatalog).lessons)
      return all.filter((lesson) => lesson.grade === grade)
    },
    [catalog, grade, isGrade7to9],
  )
  const groups = useMemo(() => familyGroups(lessons), [lessons])
  const gradeSummary = isGrade7to9
    ? 'Only Grades 7 to 9 are available for now.'
    : grades.length
      ? `Published lessons currently cover ${grades.length > 1 ? `Grades ${grades.join(', ')}` : `Grade ${grades[0]}`}.`
      : 'No grades have published lessons yet.'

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
      <div className="lp" role="status" aria-busy="true">
        <span className="lp-sr">Loading lessons…</span>
        <div className="lp-top">
          <Pulse style={{ height: 44, width: 44, borderRadius: 99 }} />
          <Pulse style={{ height: 44, width: 150, borderRadius: 99 }} />
          <Pulse style={{ height: 44, width: 44, borderRadius: 99 }} />
        </div>
        {[0, 1].map((f) => (
          <div key={f} className="lp-fam">
            <Pulse style={{ height: 30, width: 220, marginBottom: 16 }} />
            <div className="lp-list">
              {[0, 1, 2, 3].map((n) => (
                <Pulse key={n} className="lp-sk-les" />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="lp">
        <StateError title="We couldn't load your lessons." onRetry={() => setAttempt((n) => n + 1)} />
      </div>
    )
  }

  const ownGrade = catalog?.ownGrade || user?.grade
  const otherGrade = nextGrade || earlierGrade

  return (
    <div className="lp">
      <section aria-label="Choose grade" className="lp-top">
        <div className="lp-pills">
          <button type="button" className="lp-pill" disabled={!earlierGrade} onClick={() => earlierGrade && setSelectedGrade(earlierGrade)}>
            <ChevronLeft strokeWidth={2.4} aria-hidden />
            <span className="tx">Earlier grades</span>
            <span className="lp-sr">Earlier grades</span>
          </button>
          <div className="lp-pill cur">
            Grade {grade || '—'}
            {grade === ownGrade ? <em>Your grade</em> : null}
          </div>
          <button type="button" className="lp-pill" disabled={!nextGrade} onClick={() => nextGrade && setSelectedGrade(nextGrade)}>
            <span className="tx">Next grade</span>
            <span className="lp-sr">Next grade</span>
            <ChevronRight strokeWidth={2.4} aria-hidden />
          </button>
        </div>
        <p className="lp-sum">{gradeSummary}</p>
      </section>

      {notice && (
        <div role="status" className="lp-note">
          <CircleAlert strokeWidth={2} aria-hidden />
          {notice}
        </div>
      )}

      {!lessons.length && (
        <StateEmpty
          icon={Layers}
          title={`No lessons for Grade ${grade || '—'} yet.`}
          action={otherGrade ? { label: `See Grade ${otherGrade}`, onClick: () => setSelectedGrade(otherGrade) } : { label: 'Back home', to: '/learner' }}
        />
      )}

      <div>
        {groups.map(({ key, lessons: familyLessons }) => {
          const family = familyLessons[0]
          const masteredCount = familyLessons.filter((lesson) => lesson.mastered).length
          const familyMastered = familyLessons.length > 0 && masteredCount === familyLessons.length
          return (
            <section key={key} className="lp-fam">
              <header className="lp-famh">
                <div>
                  {(family.subjectName || family.strandName) ? (
                    <p className="lp-eyebrow">{[family.subjectName, family.strandName].filter(Boolean).join(' · ')}</p>
                  ) : null}
                  <h2>{family.familyName}</h2>
                </div>
                <div className="lp-fmeta">
                  <span className="lp-prog">
                    <span className="lp-bar" aria-hidden>
                      <i style={{ width: `${(masteredCount / familyLessons.length) * 100}%` }} />
                    </span>
                    <span>
                      <b>{masteredCount}</b> of <b>{familyLessons.length}</b> done
                    </span>
                  </span>
                  {familyMastered && (
                    <button type="button" className="lp-cert" disabled={busyCertificate === key} onClick={() => void downloadFamilyCertificate(key, familyLessons)}>
                      <Download strokeWidth={2} aria-hidden />
                      {busyCertificate === key ? 'Preparing…' : 'Download family certificate'}
                    </button>
                  )}
                </div>
              </header>
              <ol className="lp-list">
                {familyLessons.map((lesson, index) => {
                  const state = lesson.mastered ? 'done' : lesson.inProgress || lesson.isRecommended ? 'next' : 'todo'
                  const tag = lesson.mastered ? 'Mastered' : lesson.inProgress ? 'Continue' : lesson.isRecommended ? 'Recommended' : null
                  return (
                    <li key={lesson.id} className="lp-les" data-s={state} style={{ '--i': Math.min(index, 10) } as CSSProperties}>
                      <span className="lp-chip" aria-hidden>
                        {state === 'done' ? <Check strokeWidth={3} /> : index + 1}
                      </span>
                      <div className="lp-lt">
                        <h3>{lesson.title}</h3>
                        {tag ? <span className="lp-tag">{tag}</span> : null}
                      </div>
                      <button type="button" className="lp-go" disabled={busy} onClick={() => selectLesson(lesson)}>
                        {lesson.inProgress ? <ArrowRight strokeWidth={2.4} aria-hidden /> : <Play strokeWidth={2.4} fill="currentColor" aria-hidden />}
                        <span className="lp-sr">
                          {lesson.inProgress ? 'Continue lesson' : 'Open lesson'}: {lesson.title}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </section>
          )
        })}
      </div>

      {pendingLesson && (
        <Sheet labelledBy="prerequisite-title" onClose={() => setPendingLesson(null)}>
          <h2 id="prerequisite-title" className="lp-mh">A lesson that may help first</h2>
          <p className="lp-mp">This uses {pendingLesson.prerequisites.map((item) => item.title).join(', ')}, which you haven’t done yet.</p>
          <div className="lp-acts">
            <Cta
              disabled={busy}
              onClick={() => {
                const prerequisite = pendingLesson.prerequisites[0]
                if (prerequisite) void openLesson(pendingLesson, 'do_first', prerequisite.id)
              }}
            >
              Do that first
            </Cta>
            <button type="button" className="lp-ghost" disabled={busy} onClick={() => void openLesson(pendingLesson, 'start_anyway')}>
              Start anyway
            </button>
          </div>
          <button type="button" className="lp-link" onClick={() => setPendingLesson(null)}>
            Cancel
          </button>
        </Sheet>
      )}
    </div>
  )
}
