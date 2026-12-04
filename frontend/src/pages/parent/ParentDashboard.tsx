import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, CircleAlert, Loader2, Plus, Printer, TrendingUp, type LucideIcon } from 'lucide-react'
import { api, type ParentWeeklyReport } from '@/lib/api'
import type { ParentChild } from '@/types'
import { Avatar } from '@/components/avatars'
import { BandActions, BandTitle } from '@/components/parent/BandSlots'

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
    didItMessage: 'Great, keep it up!',
    notYetMessage: 'No problem, try it this week.',
    noAction: 'No action to do this week.',
    loadError: 'Could not load this child’s report.',
    noChildren: 'Add a child in Family settings to see their weekly report.',
    noChildrenTitle: 'No children yet',
    addChild: 'Add a child',
    tryAgain: 'Try again',
    grade: 'Grade',
    practiceLabel: 'Days practised',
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
    didItMessage: 'Vizuri, endelea hivyo!',
    notYetMessage: 'Hakuna shida, jaribu wiki hii.',
    noAction: 'Hakuna jambo la kufanya wiki hii.',
    loadError: 'Ripoti ya mtoto huyu haikuweza kupakiwa.',
    noChildren: 'Ongeza mtoto katika Mipangilio ya familia kuona ripoti yake ya wiki.',
    noChildrenTitle: 'Bado hakuna mtoto',
    addChild: 'Ongeza mtoto',
    tryAgain: 'Jaribu tena',
    grade: 'Darasa',
    practiceLabel: 'Siku za mazoezi',
  },
} as const

const sortChildren = (children: ParentChild[]) =>
  [...children].sort((a, b) => {
    const aYear = a.birthYear ?? null
    const bYear = b.birthYear ?? null
    if (aYear !== bYear) {
      if (aYear == null) return 1
      if (bYear == null) return -1
      return aYear - bYear
    }
    if (aYear != null) {
      const aMonth = a.birthMonth ?? 0
      const bMonth = b.birthMonth ?? 0
      if (aMonth !== bMonth) return aMonth - bMonth
    }
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) ||
      a.id.localeCompare(b.id)
  })

const joinNames = (names: string[]) => {
  if (names.length < 2) return names[0] || ''
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

const statusLook = (
  status: ParentWeeklyReport['families'][number]['status'],
): { Icon: LucideIcon; className: string } => {
  if (status === 'likely_gap') return { Icon: CircleAlert, className: 'is-gap' }
  if (status === 'on_track') return { Icon: Check, className: 'is-ok' }
  return { Icon: TrendingUp, className: 'is-none' }
}

/** Seven dots: filled for days practised, a yellow ring on the target day count. */
const WeekStrip = ({ days, target, label }: { days: number; target: number; label: string }) => {
  const filled = Math.max(0, Math.min(7, days))
  const targetIndex = Math.max(1, Math.min(7, target)) - 1
  return (
    <div className="gp-dots" role="img" aria-label={label}>
      {Array.from({ length: 7 }, (_, index) => (
        <span
          key={index}
          className={`gp-dot ${index < filled ? 'is-on' : ''} ${index === targetIndex ? 'is-target' : ''}`}
        />
      ))}
    </div>
  )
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

export const ParentDashboard = () => {
  const [avatars, setAvatars] = useState<Record<string, string>>({})
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en'
    return localStorage.getItem('parent-report-language') === 'sw' ? 'sw' : 'en'
  })
  const [children, setChildren] = useState<ParentChild[]>([])
  const [reports, setReports] = useState<Record<string, ParentWeeklyReport>>({})
  const [reportErrors, setReportErrors] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [loadingReports, setLoadingReports] = useState(false)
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

  // The report data has no avatar, so read the family profiles once for the picture only.
  // If this fails the child just shows the neutral avatar.
  useEffect(() => {
    let active = true
    api.profiles.getProfiles()
      .then((data) => {
        if (!active) return
        setAvatars(Object.fromEntries((data.children || []).flatMap((profile) => (
          profile.avatar ? [[profile.id, profile.avatar]] : []
        ))))
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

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

  const showEmpty = !loading && children.length === 0 && !error

  return (
    <>
      <BandTitle eyebrow={copy.portal}>{copy.heading}</BandTitle>
      <BandActions>
        <div className="gp-lang" role="group" aria-label={copy.language}>
          <button type="button" aria-pressed={language === 'en'} aria-label={copy.english} lang="en" onClick={() => setLanguage('en')}>
            EN
          </button>
          <button type="button" aria-pressed={language === 'sw'} aria-label={copy.kiswahili} lang="sw" onClick={() => setLanguage('sw')}>
            SW
          </button>
        </div>
        <button type="button" onClick={() => window.print()} className="gp-btn gp-btn-onband" aria-label={copy.print}>
          <Printer className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">{copy.print}</span>
        </button>
      </BandActions>

      <div className="gp-page space-y-5">
        <h2 className="gp-h hidden text-3xl print:block">{copy.heading}</h2>

        {error && (
          <div role="alert" className="gp-notice">
            <CircleAlert className="gp-notice-ico h-5 w-5" aria-hidden />
            <span className="min-w-0 flex-1">{error}</span>
            <button type="button" onClick={() => void loadChildren()} className="gp-btn gp-btn-ink print:hidden">
              {copy.tryAgain}
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-5" aria-busy="true" aria-live="polite">
            {[0, 1].map((key) => (
              <div key={key} className="gp-panel flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                <div className="gp-pulse h-24 w-24 shrink-0 rounded-[30%]" />
                <div className="flex-1 space-y-3">
                  <div className="gp-pulse h-7 w-48 max-w-full" />
                  <div className="gp-pulse h-5 w-3/4" />
                  <div className="gp-pulse h-5 w-1/2" />
                  <div className="gp-pulse h-20 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : showEmpty ? (
          <Link to="/profiles" className="gp-addtile">
            <span className="gp-addtile-plus"><Plus className="h-7 w-7" aria-hidden /></span>
            <span>
              <span className="gp-h block text-xl">{copy.noChildrenTitle}</span>
              <span className="mt-1 block text-[15px] text-[#4A465C]">{copy.noChildren}</span>
              <span className="mt-1 block text-[15px] font-semibold text-[#038A43]">{copy.addChild}</span>
            </span>
          </Link>
        ) : (
          <section aria-label={copy.heading} className="space-y-5">
            {children.map((child) => {
              const report = reports[child.id]
              const details = familyDetails(report?.families || [], language)
              const childName = report?.child.name || child.name
              return (
                <article key={child.id} className="gp-panel p-5 sm:p-6">
                  <div className="flex flex-col gap-5 md:flex-row md:gap-8">
                    <div className="flex items-center gap-4 md:w-40 md:shrink-0 md:flex-col md:items-start md:gap-3">
                      <span className="gp-avtile">
                        <Avatar id={avatars[child.id]} name={childName} size={96} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="gp-h text-2xl leading-tight">{childName}</h2>
                        <p className="gp-pill mt-1">{copy.grade} {child.grade || '—'}</p>
                      </div>
                    </div>

                    <div className="min-w-0 flex-1 space-y-5">
                      {reportErrors[child.id] ? (
                        <p role="alert" className="gp-notice">
                          <CircleAlert className="gp-notice-ico h-5 w-5" aria-hidden />
                          {copy.loadError}
                        </p>
                      ) : loadingReports && !report ? (
                        <div className="space-y-3" aria-busy="true">
                          <div className="gp-pulse h-6 w-2/3" />
                          <div className="gp-pulse h-5 w-1/2" />
                          <div className="gp-pulse h-24 w-full" />
                        </div>
                      ) : report ? (
                        <>
                          <section className="space-y-3">
                            <h3 className="gp-h text-[15px] uppercase tracking-wide text-[#4A465C]">{copy.heading}</h3>
                            <WeekStrip
                              days={report.practiceDays}
                              target={report.targetDays}
                              label={copy.practiceDays(report.practiceDays, report.targetDays)}
                            />
                            <p className="text-[15px] font-medium">{copy.practiceDays(report.practiceDays, report.targetDays)}</p>
                          </section>

                          <section className="space-y-3">
                            {report.families.length ? (
                              <>
                                <p className="text-[17px] font-medium leading-snug">
                                  {childFamiliesSummary(childName, report.families, language, details.visible.length)}
                                </p>
                                <ul className="space-y-2.5">
                                  {details.visible.map((family) => {
                                    const { Icon, className } = statusLook(family.status)
                                    return (
                                      <li key={family.familyId} className="gp-status">
                                        <span aria-hidden="true" className={`gp-status-ico ${className}`}>
                                          <Icon className="h-4 w-4" strokeWidth={2.5} />
                                        </span>
                                        <span className="pt-0.5 text-[15px] leading-snug">
                                          <b className="font-semibold">{language === 'sw' ? family.familyNameSw : family.familyName}:</b>{' '}
                                          {familyStatusText(family, language)}
                                        </span>
                                      </li>
                                    )
                                  })}
                                  {details.remainder && <li className="pl-9 text-sm text-[#4A465C]">{details.remainder}</li>}
                                </ul>
                              </>
                            ) : (
                              <p className="text-[15px] text-[#4A465C]">{copy.noPractice}</p>
                            )}
                          </section>

                          <section className="gp-sunny">
                            <h3 className="gp-h text-[13px] uppercase tracking-wider">{copy.actionHeading}</h3>
                            {report.action ? (
                              <>
                                <p className="gp-sunny-ask gp-hand">{report.action.text[language]}</p>
                                {!report.action.response ? (
                                  <div className="mt-4 flex flex-wrap gap-3">
                                    <button type="button" disabled={savingAction === child.id} onClick={() => void answerAction(child.id, 'we_did_it')} className="gp-btn gp-btn-white">
                                      {savingAction === child.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden />}
                                      {copy.weDidIt}
                                    </button>
                                    <button type="button" disabled={savingAction === child.id} onClick={() => void answerAction(child.id, 'not_yet')} className="gp-btn gp-btn-white">
                                      {copy.notYet}
                                    </button>
                                  </div>
                                ) : (
                                  <p className="mt-3 text-[15px] font-medium">
                                    {report.action.response === 'we_did_it' ? copy.didItMessage : copy.notYetMessage}
                                  </p>
                                )}
                              </>
                            ) : (
                              <p className="mt-2 text-[15px]">{copy.noAction}</p>
                            )}
                          </section>
                        </>
                      ) : null}
                    </div>
                  </div>
                </article>
              )
            })}
          </section>
        )}
      </div>
    </>
  )
}
