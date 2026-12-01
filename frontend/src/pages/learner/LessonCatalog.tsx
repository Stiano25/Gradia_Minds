import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type FamilyCertificate, type LearnerLessonCatalog, type LearnerLessonChoice, type LearnerNodeCatalog, type LearnerNodeChoice } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { parseGradeNumber } from '@/lib/complexityBands'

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
  }, [isGrade7to9, user?.grade])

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
    return <div className="mx-auto max-w-5xl p-6 text-slate-600" role="status">Loading lessons…</div>
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Learn</p>
        <h1 className="text-3xl font-bold text-slate-900">Choose a lesson</h1>
        <p className="text-slate-600">{gradeSummary}</p>
      </header>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">{notice}</div>}

      <section aria-label="Choose grade" className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!earlierGrade}
          onClick={() => earlierGrade && setSelectedGrade(earlierGrade)}
          className="min-h-11 rounded-full border border-slate-300 px-4 font-semibold text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Earlier grades
        </button>
        <div className="min-h-11 rounded-full bg-emerald-100 px-5 py-2.5 font-bold text-emerald-900">
          Grade {grade || '—'}{grade === (catalog?.ownGrade || user?.grade) ? ' · Your grade' : ''}
        </div>
        <button
          type="button"
          disabled={!nextGrade}
          onClick={() => nextGrade && setSelectedGrade(nextGrade)}
          className="min-h-11 rounded-full border border-slate-300 px-4 font-semibold text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next grade
        </button>
      </section>

      {!lessons.length && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
          There are no published lessons for Grade {grade || '—'} yet.
        </div>
      )}

      <div className="space-y-6">
        {groups.map(({ key, lessons: familyLessons }) => {
          const family = familyLessons[0]
          const familyMastered = familyLessons.length > 0 && familyLessons.every((lesson) => lesson.mastered)
          return (
            <section key={key} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <header className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {(family.subjectName || family.strandName) ? (
                    <p className="text-sm text-slate-500">{family.subjectName} · {family.strandName}</p>
                  ) : null}
                  <h2 className="text-xl font-bold text-slate-900">{family.familyName}</h2>
                </div>
                {familyMastered && (
                  <button
                    type="button"
                    disabled={busyCertificate === key}
                    onClick={() => void downloadFamilyCertificate(key, familyLessons)}
                    className="min-h-11 rounded-xl border border-emerald-700 px-4 font-semibold text-emerald-800 disabled:opacity-50"
                  >
                    {busyCertificate === key ? 'Preparing…' : 'Download family certificate'}
                  </button>
                )}
              </header>
              <ol className="divide-y divide-slate-100">
                {familyLessons.map((lesson) => (
                  <li key={lesson.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900">{lesson.title}</h3>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {lesson.isRecommended && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">Recommended</span>}
                        {lesson.inProgress && <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-900">Continue</span>}
                        {lesson.mastered && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">Mastered</span>}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => selectLesson(lesson)}
                      className="min-h-11 shrink-0 rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                      {lesson.inProgress ? 'Continue lesson' : 'Open lesson'}
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          )
        })}
      </div>

      {pendingLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="prerequisite-title"
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 id="prerequisite-title" className="text-xl font-bold text-slate-900">A lesson that may help first</h2>
            <p className="text-slate-700">This uses {pendingLesson.prerequisites.map((item) => item.title).join(', ')}, which you haven’t done yet.</p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={() => void openLesson(pendingLesson, 'start_anyway')}
                className="min-h-11 rounded-xl border border-slate-300 px-4 font-semibold text-slate-800 disabled:opacity-50"
              >
                Start anyway
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const prerequisite = pendingLesson.prerequisites[0]
                  if (prerequisite) void openLesson(pendingLesson, 'do_first', prerequisite.id)
                }}
                className="min-h-11 rounded-xl bg-emerald-700 px-4 font-semibold text-white disabled:opacity-50"
              >
                Do that first
              </button>
            </div>
            <button type="button" onClick={() => setPendingLesson(null)} className="text-sm text-slate-600 underline">
              Cancel
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
