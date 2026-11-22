import { useEffect, useState } from 'react'
import { AlertCircle, Clock3, Link2, Loader2, Printer } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import type { BeforeAfterPhase, BeforeAfterStep, ParentChild, ParentChildProgress } from '@/types'

const scoreLabel = (score: number | null) => (score == null ? '—' : `${score}%`)
const minutesLabel = (minutes: number) =>
  minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`

const PhaseBar = ({ title, phase, note }: { title: string; phase: BeforeAfterPhase; note?: string }) => (
  <div className="rounded-xl bg-white p-3">
    <p className="text-xs font-bold text-slate-600">{title}</p>
    {phase.enough && phase.percentRight != null ? (
      <>
        <p className="mt-1 text-lg font-black text-slate-900">{phase.percentRight}% right</p>
        <div className="mt-1 h-2 w-full rounded-full bg-slate-100" aria-hidden="true">
          <div className="h-2 rounded-full bg-indigo-400" style={{ width: `${phase.percentRight}%` }} />
        </div>
        <p className="mt-1 text-xs text-slate-500">{phase.answers} answers on their own{note ? `. ${note}` : ''}</p>
      </>
    ) : (
      <p className="mt-1 text-sm text-slate-500">Not enough answers yet{phase.answers > 0 ? ` (${phase.answers} so far)` : ''}</p>
    )}
  </div>
)

const BeforeAfterCard = ({ item, onOpen }: { item: BeforeAfterStep; onOpen: (stepId: string) => void }) => {
  const { A, B, C } = item.phases
  const opened = item.openedAt != null
  return (
    <details className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4" onToggle={(event) => { if ((event.currentTarget as HTMLDetailsElement).open && !opened) onOpen(item.stepId) }}>
      <summary className="cursor-pointer text-sm font-black text-slate-900">{item.label}: how it went before and after</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <PhaseBar title="Before" phase={A} />
        <PhaseBar title="While waiting" phase={B} />
        <PhaseBar title="After you looked" phase={C} note={C.retests.answers > 0 ? `${C.retests.answers} were a few days later` : undefined} />
      </div>
      <p className="mt-3 text-xs text-slate-600">
        These are only the answers your child gave on their own. We can see when you opened this note, not whether you practised together, so this does not show that looking helped.
      </p>
    </details>
  )
}

export const ParentDashboard = () => {
  const user = useAuthStore((state) => state.user)
  const [children, setChildren] = useState<ParentChild[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [progress, setProgress] = useState<ParentChildProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(false)
  const [linkValue, setLinkValue] = useState('')
  const [linking, setLinking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadChildren = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.parent.getChildren()
      setChildren(result.children)
      setSelectedId((current) => current || result.children[0]?.id || '')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load linked children')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadChildren()
  }, [])

  useEffect(() => {
    if (!selectedId) {
      setProgress(null)
      return
    }
    let cancelled = false
    setLoadingProgress(true)
    setError(null)
    api.parent
      .getChildProgress(selectedId)
      .then((result) => {
        if (!cancelled) setProgress(result)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load progress')
      })
      .finally(() => {
        if (!cancelled) setLoadingProgress(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedId])

  const handleOpenFlag = (stepId: string) => {
    if (!selectedId) return
    const childId = selectedId
    api.parent.openFlag(childId, stepId).then((res) => {
      setProgress((current) => current && current.child.id === childId
        ? { ...current, beforeAfter: (current.beforeAfter || []).map((b) => b.stepId === stepId && b.openedAt == null ? { ...b, openedAt: res.openedAt } : b) }
        : current)
    }).catch(() => undefined)
  }

  const handleLink = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!linkValue.trim()) return
    setLinking(true)
    setError(null)
    try {
      const child = await api.parent.linkChild({ childEmail: linkValue.trim() })
      setChildren((current) => [child, ...current.filter((item) => item.id !== child.id)])
      setSelectedId(child.id)
      setLinkValue('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to link child')
    } finally {
      setLinking(false)
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col justify-between gap-4 rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-pink-600">Parent portal</p>
          <h1 className="text-2xl font-black text-slate-900">Welcome back, {user?.name || 'Parent'}</h1>
          <p className="mt-1 text-sm text-slate-500">Real learning progress from your child&apos;s sessions.</p>
        </div>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 print:hidden">
          <Printer className="h-4 w-4" /> Print
        </button>
      </header>

      <section className="rounded-3xl border-2 border-indigo-100 bg-indigo-50 p-5">
        <form onSubmit={handleLink} className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="child-email" className="text-sm font-bold text-indigo-950">Link a child account</label>
            <input
              id="child-email"
              type="email"
              value={linkValue}
              onChange={(event) => setLinkValue(event.target.value)}
              placeholder="Child email address"
              className="mt-2 w-full rounded-xl border-2 border-indigo-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <button disabled={linking} className="self-end rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60">
            {linking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
            <span className="ml-2">Link child</span>
          </button>
        </form>
      </section>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border-2 border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-indigo-600" /></div>
      ) : children.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          Link a child account above to view real progress.
        </div>
      ) : (
        <>
          <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className="rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-bold text-slate-800">
            {children.map((child) => <option key={child.id} value={child.id}>{child.name} · Grade {child.grade || '—'}</option>)}
          </select>

          {(children.find((child) => child.id === selectedId)?.needsHelp || []).length > 0 && (
            <section className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
              <h2 className="text-sm font-black text-slate-900">Needs a little help</h2>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {(children.find((child) => child.id === selectedId)?.needsHelp || []).map((note) => (
                  <li key={note.stepId}>
                    {note.waitingForGrownUp
                      ? <>Waiting for a grown-up: <b>{note.title}</b>. We tried twice and have stopped offering it. Please sit with your child on this one.</>
                      : <>Needs a little help with: <b>{note.title}</b>. We moved on for now and will come back to it.</>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(progress?.beforeAfter || []).length > 0 && (
            <section className="space-y-3">
              {(progress?.beforeAfter || []).map((item) => <BeforeAfterCard key={item.stepId} item={item} onOpen={handleOpenFlag} />)}
            </section>
          )}

          {loadingProgress ? (
            <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-indigo-600" /></div>
          ) : progress ? (
            <>
              <section className="grid grid-cols-2 gap-3 lg:grid-cols-6">
                {[
                  ['Steps finished', progress.summary.stepsTotal ? `${progress.summary.stepsFinished ?? 0} of ${progress.summary.stepsTotal}` : '-'],
                  ['Lessons completed', progress.summary.lessonsCompleted],
                  ['Average score', scoreLabel(progress.summary.averageScore)],
                  ['Mastery rate', scoreLabel(progress.summary.masteryRate)],
                  ['Time spent', minutesLabel(progress.summary.timeSpentMinutes)],
                  ['Lessons started', progress.summary.lessonsStarted],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-2xl border-2 border-slate-200 bg-white p-4">
                    <p className="text-xs font-bold text-slate-500">{label}</p>
                    <p className="mt-2 text-2xl font-black text-slate-900">{value}</p>
                  </div>
                ))}
              </section>

              <section className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border-2 border-slate-200 bg-white p-5">
                  <h2 className="mb-4 text-lg font-black text-slate-900">Progress by sub-strand</h2>
                  <div className="space-y-3">
                    {progress.strands.length === 0 ? <p className="text-sm text-slate-500">No lesson progress yet.</p> : progress.strands.map((item) => (
                      <div key={`${item.subject}-${item.strand}-${item.subStrand}`} className="rounded-2xl bg-slate-50 p-3">
                        <div className="flex justify-between gap-3 text-sm">
                          <span><b>{item.subStrand}</b><span className="block text-xs text-slate-500">{item.subject} · {item.strand}</span></span>
                          <b>{scoreLabel(item.averageScore)}</b>
                        </div>
                        <p className="mt-2 text-xs text-slate-500">{item.completedLessons} of {item.lessons} lessons completed</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border-2 border-slate-200 bg-white p-5">
                  <h2 className="mb-4 text-lg font-black text-slate-900">Recent quiz scores</h2>
                  <div className="space-y-3">
                    {progress.recentScores.length === 0 ? <p className="text-sm text-slate-500">No completed quizzes yet.</p> : progress.recentScores.map((item) => (
                      <div key={`${item.lessonId}-${item.completedAt}`} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                        <span className="text-sm font-semibold text-slate-700">{item.title}</span>
                        <b className={item.score >= 60 ? 'text-emerald-600' : 'text-rose-600'}>{item.score}%</b>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="grid gap-6 lg:grid-cols-2">
                {([
                  ['Strengths', progress.strengths, 'text-emerald-800', 'bg-emerald-50'],
                  ['Needs practice', progress.weaknesses, 'text-rose-800', 'bg-rose-50'],
                ] as const).map(([title, items, text, background]) => (
                  <div key={String(title)} className={`rounded-3xl border-2 border-slate-200 p-5 ${background}`}>
                    <h2 className={`mb-3 text-lg font-black ${text}`}>{title}</h2>
                    <ul className={`space-y-2 text-sm font-semibold ${text}`}>
                      {(items as ParentChildProgress['strengths']).length === 0 ? <li>No recorded skills yet.</li> : (items as ParentChildProgress['strengths']).map((item) => <li key={item.learningOutcomeKey}>{item.skillFocus} · {item.status}</li>)}
                    </ul>
                  </div>
                ))}
              </section>
            </>
          ) : null}
        </>
      )}
      <div className="flex items-center gap-2 text-xs text-slate-500"><Clock3 className="h-4 w-4" /> Time spent is calculated from recorded quiz response times.</div>
    </main>
  )
}
