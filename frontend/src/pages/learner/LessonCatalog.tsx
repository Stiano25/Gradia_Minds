import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type FamilyCertificate, type LearnerLessonCatalog, type LearnerLessonChoice } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'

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

const familyGroups = (lessons: LearnerLessonChoice[]) => {
  const groups = new Map<string, LearnerLessonChoice[]>()
  for (const lesson of lessons) {
    const key = `${lesson.familyId}:${lesson.grade}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)?.push(lesson)
  }
  return [...groups.entries()].map(([key, rows]) => ({ key, lessons: rows }))
}

export const LessonCatalog = () => {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [catalog, setCatalog] = useState<LearnerLessonCatalog | null>(null)
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [busyCertificate, setBusyCertificate] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pendingLesson, setPendingLesson] = useState<LearnerLessonChoice | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        const result = await api.learner.getLessonCatalog()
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
  }, [user?.grade])

  const grades = catalog?.grades || []
  const grade = selectedGrade || catalog?.ownGrade || user?.grade || ''
  const currentGradeIndex = grades.indexOf(grade)
  const earlierGrade = currentGradeIndex > 0 ? grades[currentGradeIndex - 1] : null
  const nextGrade = currentGradeIndex >= 0 && currentGradeIndex < grades.length - 1
    ? grades[currentGradeIndex + 1]
    : null
  const lessons = useMemo(
    () => (catalog?.lessons || []).filter((lesson) => lesson.grade === grade),
    [catalog, grade],
  )
  const groups = useMemo(() => familyGroups(lessons), [lessons])
  const gradeSummary = grades.length
    ? `Published lessons currently cover ${grades.length > 1 ? `Grades ${grades.join(', ')}` : `Grade ${grades[0]}`}.`
    : 'No grades have published lessons yet.'

  const openLesson = async (lesson: LearnerLessonChoice, decision: 'open' | 'start_anyway' | 'do_first', destinationLessonId?: string) => {
    try {
      setBusy(true)
      setNotice(null)
      await api.learner.recordLessonSelection({
        lessonId: lesson.lessonId,
        destinationLessonId,
        decision,
        selectedGrade: grade,
      })
      setPendingLesson(null)
      navigate(`/learner/lessons/${encodeURIComponent(destinationLessonId || lesson.lessonId)}`)
    } catch (openError) {
      setNotice(openError instanceof Error ? openError.message : 'Could not open this lesson')
    } finally {
      setBusy(false)
    }
  }

  const selectLesson = (lesson: LearnerLessonChoice) => {
    const missing = lesson.prerequisites.filter((prerequisite) => !prerequisite.completed)
    if (missing.length) {
      setPendingLesson(lesson)
      return
    }
    void openLesson(lesson, 'open')
  }

  const downloadFamilyCertificate = async (groupKey: string, familyLessons: LearnerLessonChoice[]) => {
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
                  <p className="text-sm text-slate-500">{family.subjectName} · {family.strandName}</p>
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
                  <li key={lesson.lessonId} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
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
            <p className="text-slate-700">This uses {pendingLesson.prerequisites.filter((item) => !item.completed).map((item) => item.title).join(', ')}, which you haven’t done yet.</p>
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
                  const prerequisite = pendingLesson.prerequisites.find((item) => !item.completed)
                  if (prerequisite) void openLesson(pendingLesson, 'do_first', prerequisite.lessonId)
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
