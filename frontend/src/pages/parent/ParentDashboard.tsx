import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Loader2, Link2, Printer, Settings } from 'lucide-react'
import { api, type ParentWeeklyReport } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import type { ParentChild } from '@/types'

type Language = 'en' | 'sw'

const COPY = {
  en: {
    portal: 'Parent report',
    heading: 'This week',
    language: 'Report language',
    english: 'English',
    kiswahili: 'Kiswahili',
    print: 'Print',
    familySettings: 'Family settings',
    workedOne: (name: string, family: string) => `${name} worked on ${family} this week.`,
    workedMany: (name: string, families: string) => `${name} worked on ${families} this week.`,
    noPractice: 'No practice recorded yet this week.',
    onTrack: 'On track',
    likelyGap: 'Likely gap',
    notEnough: 'Not enough data yet',
    needsPractice: (skills: string[]) => `needs practice with ${skills.join(' and ')}`,
    moreAllOnTrack: (count: number) => `and ${count} more, all on track.`,
    moreMixed: (parts: string) => `and ${parts}.`,
    moreOnTrack: (count: number) => `${count} on track`,
    moreNotEnough: (count: number) => `${count} not enough data yet`,
    practiceDays: (days: number, target: number) => days > target
      ? `Practised ${days} days; target: ${target}.`
      : `Practised ${days} of ${target} days.`,
    actionHeading: 'One small thing you can do',
    weDidIt: 'We did it',
    notYet: 'Not yet',
    actionSaved: 'Thanks for telling us.',
    noAction: 'No action to do this week.',
    actionWaiting: 'We’ll check after the next practice.',
    actionNoBaseline: 'Not enough data yet to compare.',
    actionImproved: 'The next practice went better.',
    actionNotImproved: 'The next practice still needs support.',
    actionSame: 'Practice was about the same.',
    loadError: 'Could not load this child’s report.',
    linkHeading: 'Add a child',
    childEmail: 'Child email address',
    linkChild: 'Link child',
    noChildren: 'Link a child account to see a weekly report.',
  },
  sw: {
    portal: 'Ripoti ya mzazi',
    heading: 'Wiki hii',
    language: 'Lugha ya ripoti',
    english: 'English',
    kiswahili: 'Kiswahili',
    print: 'Chapisha',
    familySettings: 'Mipangilio ya familia',
    workedOne: (name: string, family: string) => `${name} amefanya mazoezi ya ${family} wiki hii.`,
    workedMany: (name: string, families: string) => `${name} amefanya mazoezi ya ${families} wiki hii.`,
    noPractice: 'Bado hakuna mazoezi yaliyorekodiwa wiki hii.',
    onTrack: 'Inaendelea vizuri',
    likelyGap: 'Huenda kuna pengo',
    notEnough: 'Bado hakuna taarifa za kutosha',
    needsPractice: (skills: string[]) => `anahitaji mazoezi ya ${skills.join(' na ')}`,
    moreAllOnTrack: (count: number) => `na mengine ${count}, yote yanaendelea vizuri.`,
    moreMixed: (parts: string) => `na mengine ${parts}.`,
    moreOnTrack: (count: number) => `${count} yanaendelea vizuri`,
    moreNotEnough: (count: number) => `${count} bado hayana taarifa za kutosha`,
    practiceDays: (days: number, target: number) => days > target
      ? `Amefanya mazoezi siku ${days}; lengo ni ${target}.`
      : `Amefanya mazoezi siku ${days} kati ya ${target}.`,
    actionHeading: 'Jambo moja dogo unaloweza kufanya',
    weDidIt: 'Tumefanya',
    notYet: 'Bado',
    actionSaved: 'Asante kwa kutujulisha.',
    noAction: 'Hakuna jambo la kufanya wiki hii.',
    actionWaiting: 'Tutaangalia baada ya mazoezi yajayo.',
    actionNoBaseline: 'Bado hakuna taarifa za kutosha kulinganisha.',
    actionImproved: 'Mazoezi yaliyofuata yalikuwa bora zaidi.',
    actionNotImproved: 'Mazoezi yanahitaji msaada zaidi.',
    actionSame: 'Mazoezi yalikuwa karibu sawa.',
    loadError: 'Ripoti ya mtoto huyu haikuweza kupakiwa.',
    linkHeading: 'Ongeza mtoto',
    childEmail: 'Barua pepe ya mtoto',
    linkChild: 'Unganisha mtoto',
    noChildren: 'Unganisha akaunti ya mtoto kuona ripoti ya wiki.',
  },
} as const

const sortChildren = (children: ParentChild[]) =>
  [...children].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) ||
    String(a.grade || '').localeCompare(String(b.grade || ''), undefined, { numeric: true }) ||
    a.id.localeCompare(b.id)
  )

const joinNames = (names: string[]) => {
  if (names.length < 2) return names[0] || ''
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

const statusColor = (status: ParentWeeklyReport['families'][number]['status']) => {
  if (status === 'likely_gap') return 'bg-amber-500'
  if (status === 'on_track') return 'bg-emerald-600'
  return 'bg-slate-400'
}

const familyStatusText = (
  family: ParentWeeklyReport['families'][number],
  language: Language,
) => {
  const copy = COPY[language]
  if (family.status === 'likely_gap') {
    const skills = family.gapSkills.length
      ? family.gapSkills
      : [family.familyName]
    return `${copy.likelyGap} · ${copy.needsPractice(skills)}.`
  }
  return family.status === 'on_track' ? copy.onTrack : copy.notEnough
}

const childFamiliesSummary = (
  childName: string,
  families: ParentWeeklyReport['families'],
  language: Language,
  visibleCount: number,
) => {
  const copy = COPY[language]
  const names = families.slice(0, visibleCount)
    .map((family) => language === 'sw' ? family.familyNameSw : family.familyName)
  if (names.length === 1) return copy.workedOne(childName, names[0])
  return copy.workedMany(childName, joinNames(names))
}

const familyDetails = (
  families: ParentWeeklyReport['families'],
  language: Language,
) => {
  const likelyGaps = families.filter((family) => family.status === 'likely_gap')
  const otherFamilies = families.filter((family) => family.status !== 'likely_gap')
  const visibleOtherCount = Math.max(0, 3 - likelyGaps.length)
  const visible = [...likelyGaps, ...otherFamilies.slice(0, visibleOtherCount)]
  const hidden = otherFamilies.slice(visibleOtherCount)
  const copy = COPY[language]
  let remainder = ''
  if (hidden.length && hidden.every((family) => family.status === 'on_track')) {
    remainder = copy.moreAllOnTrack(hidden.length)
  } else if (hidden.length) {
    const onTrack = hidden.filter((family) => family.status === 'on_track').length
    const notEnough = hidden.filter((family) => family.status === 'not_enough_data').length
    const parts = [
      ...(onTrack ? [copy.moreOnTrack(onTrack)] : []),
      ...(notEnough ? [copy.moreNotEnough(notEnough)] : []),
    ]
    remainder = copy.moreMixed(joinNames(parts))
  }
  return { visible, remainder }
}

const actionEffectText = (
  status: NonNullable<ParentWeeklyReport['action']>['effect'] extends infer E
    ? E extends { status: infer S } ? S : never
    : never,
  language: Language,
) => {
  const copy = COPY[language]
  if (status === 'waiting') return copy.actionWaiting
  if (status === 'not_enough_data') return copy.actionNoBaseline
  if (status === 'improved') return copy.actionImproved
  if (status === 'not_improved') return copy.actionNotImproved
  return copy.actionSame
}

export const ParentDashboard = () => {
  const user = useAuthStore((state) => state.user)
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en'
    return localStorage.getItem('parent-report-language') === 'sw' ? 'sw' : 'en'
  })
  const [children, setChildren] = useState<ParentChild[]>([])
  const [reports, setReports] = useState<Record<string, ParentWeeklyReport>>({})
  const [reportErrors, setReportErrors] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [loadingReports, setLoadingReports] = useState(false)
  const [linkValue, setLinkValue] = useState('')
  const [linking, setLinking] = useState(false)
  const [savingAction, setSavingAction] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const copy = COPY[language]

  useEffect(() => {
    localStorage.setItem('parent-report-language', language)
  }, [language])

  const loadReports = async (linkedChildren: ParentChild[]) => {
    setLoadingReports(true)
    const results = await Promise.all(linkedChildren.map(async (child) => {
      try {
        return { id: child.id, report: await api.parent.getChildWeeklyReport(child.id), failed: false }
      } catch (reportError) {
        console.error('Failed to load weekly parent report:', reportError)
        return { id: child.id, report: null, failed: true }
      }
    }))
    setReports(Object.fromEntries(results.flatMap((result) => result.report ? [[result.id, result.report]] : [])))
    setReportErrors(Object.fromEntries(results.filter((result) => result.failed).map((result) => [result.id, true])))
    setLoadingReports(false)
  }

  const loadChildren = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.parent.getChildren()
      const ordered = sortChildren(result.children)
      setChildren(ordered)
      await loadReports(ordered)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load linked children')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadChildren()
  }, [])

  const handleLink = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!linkValue.trim()) return
    setLinking(true)
    setError(null)
    try {
      const child = await api.parent.linkChild({ childEmail: linkValue.trim() })
      const ordered = sortChildren([child, ...children.filter((item) => item.id !== child.id)])
      setChildren(ordered)
      setLinkValue('')
      await loadReports(ordered)
    } catch (linkError) {
      setError(linkError instanceof Error ? linkError.message : 'Failed to link child')
    } finally {
      setLinking(false)
    }
  }

  const answerAction = async (childId: string, response: 'we_did_it' | 'not_yet') => {
    setSavingAction(childId)
    setError(null)
    try {
      await api.parent.respondToWeeklyAction(childId, response)
      const report = await api.parent.getChildWeeklyReport(childId)
      setReports((current) => ({ ...current, [childId]: report }))
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not save your answer')
    } finally {
      setSavingAction(null)
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-5 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-emerald-800">{copy.portal}</p>
          <h1 className="text-3xl font-black text-slate-950">{copy.heading}</h1>
          <p className="mt-1 text-slate-600">{user?.name ? `${user.name}` : ''}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="flex items-center rounded-xl border border-slate-200 p-1" aria-label={copy.language}>
            <button type="button" aria-pressed={language === 'en'} onClick={() => setLanguage('en')} className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${language === 'en' ? 'bg-emerald-100 text-emerald-900' : 'text-slate-700'}`}>
              {copy.english}
            </button>
            <button type="button" aria-pressed={language === 'sw'} onClick={() => setLanguage('sw')} className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${language === 'sw' ? 'bg-emerald-100 text-emerald-900' : 'text-slate-700'}`}>
              {copy.kiswahili}
            </button>
          </div>
          <Link to="/parent/settings" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-800">
            <Settings className="h-4 w-4" /> {copy.familySettings}
          </Link>
          <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-800">
            <Printer className="h-4 w-4" /> {copy.print}
          </button>
        </div>
      </header>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-emerald-700" /></div>
      ) : children.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">{copy.noChildren}</div>
      ) : (
        <section aria-label={copy.heading} className="space-y-5">
          {children.map((child) => {
            const report = reports[child.id]
            const details = familyDetails(report?.families || [], language)
            const childName = report?.child.name || child.name
            return (
              <article key={child.id} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <header className="flex flex-col gap-1 border-b border-slate-100 pb-4 sm:flex-row sm:items-baseline sm:justify-between">
                  <h2 className="text-2xl font-black text-slate-950">{childName}</h2>
                  <p className="font-semibold text-slate-600">{language === 'en' ? 'Grade' : 'Darasa'} {child.grade || '—'}</p>
                </header>

                {reportErrors[child.id] ? (
                  <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{copy.loadError}</p>
                ) : loadingReports && !report ? (
                  <div className="flex items-center gap-2 py-4 text-slate-600"><Loader2 className="h-5 w-5 animate-spin" /> {copy.heading}…</div>
                ) : report ? (
                  <>
                    <section className="space-y-3">
                      {report.families.length ? (
                        <>
                          <p className="font-semibold text-slate-800">
                            {childFamiliesSummary(childName, report.families, language, details.visible.length)}
                          </p>
                          <ul className="space-y-2">
                            {details.visible.map((family) => (
                              <li key={family.familyId} className="flex items-start gap-2 text-slate-800">
                                <span aria-hidden="true" className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${statusColor(family.status)}`} />
                                <span>
                                  <b>{language === 'sw' ? family.familyNameSw : family.familyName}:</b>{' '}
                                  {familyStatusText(family, language)}
                                </span>
                              </li>
                            ))}
                            {details.remainder && <li className="pl-5 text-sm text-slate-600">{details.remainder}</li>}
                          </ul>
                        </>
                      ) : (
                        <p className="text-slate-700">{copy.noPractice}</p>
                      )}
                      <p className="font-semibold text-slate-700">{copy.practiceDays(report.practiceDays, report.targetDays)}</p>
                    </section>

                    <section className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 sm:p-5">
                      <h3 className="font-bold text-amber-950">{copy.actionHeading}</h3>
                      {report.action ? (
                        <>
                          <p className="mt-2 text-lg font-semibold leading-relaxed text-slate-900">
                            {report.action.text[language]}
                          </p>
                          {!report.action.response ? (
                            <div className="mt-4 flex flex-wrap gap-3">
                              <button type="button" disabled={savingAction === child.id} onClick={() => void answerAction(child.id, 'we_did_it')} className="min-h-11 rounded-xl bg-emerald-700 px-5 font-bold text-white disabled:opacity-50">
                                {savingAction === child.id ? <Loader2 className="inline h-4 w-4 animate-spin" /> : copy.weDidIt}
                              </button>
                              <button type="button" disabled={savingAction === child.id} onClick={() => void answerAction(child.id, 'not_yet')} className="min-h-11 rounded-xl border border-slate-300 bg-white px-5 font-bold text-slate-800 disabled:opacity-50">
                                {copy.notYet}
                              </button>
                            </div>
                          ) : (
                            <p className="mt-3 text-sm font-medium text-slate-700">
                              {copy.actionSaved}{' '}
                              {report.action.response === 'we_did_it' && report.action.effect
                                ? actionEffectText(report.action.effect.status, language)
                                : report.action.response === 'we_did_it'
                                  ? copy.actionWaiting
                                  : ''}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="mt-2 text-slate-700">{copy.noAction}</p>
                      )}
                    </section>
                  </>
                ) : null}
              </article>
            )
          })}
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 print:hidden">
        <form onSubmit={handleLink} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <h2 className="mb-2 font-bold text-slate-900">{copy.linkHeading}</h2>
            <label htmlFor="child-email" className="text-sm font-semibold text-slate-700">{copy.childEmail}</label>
            <input
              id="child-email"
              type="email"
              value={linkValue}
              onChange={(event) => setLinkValue(event.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-base outline-none focus:border-emerald-700 sm:max-w-md"
            />
          </div>
          <button type="submit" disabled={linking} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">
            {linking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
            <span className="ml-2">{copy.linkChild}</span>
          </button>
        </form>
      </section>
    </main>
  )
}
