import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { useAuthStore } from '@/store/useAuthStore'
import { useReportLanguage } from '@/components/parent/useReportLanguage'
import { Check, CircleAlert, Lightbulb, Loader2, Plus, Printer, TrendingUp, type LucideIcon } from 'lucide-react'
import { api, type ParentWeeklyReport } from '@/lib/api'
import type { ParentChild } from '@/types'
import { Avatar } from '@/components/avatars'
import { sortChildren } from '@/components/learner/progress/useParentChild'
import { BandActions, BandTitle } from '@/components/parent/BandSlots'

type Language = 'en' | 'sw'

const MONTH_NAMES = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  sw: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ago', 'Sep', 'Okt', 'Nov', 'Des'],
} as const

const formatDay = (iso: string, language: Language) => {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return iso
  return `${day} ${MONTH_NAMES[language][month - 1]} ${year}`
}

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
    needsPractice: 'Needs practice with:',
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
    familyLoadError: 'We couldn’t load your family. Try again.',
    noChildren: 'Add a child in Family settings to see their weekly report.',
    noChildrenTitle: 'No children yet',
    addChild: 'Add a child',
    tryAgain: 'Try again',
    grade: 'Grade',
    practiceLabel: 'Days practised',
    goal: (target: number) => `Goal ${target} days`,
    and: 'and',
    printFor: 'Weekly report for',
    printWeek: 'Week',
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
    needsPractice: 'Anahitaji mazoezi ya:',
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
    familyLoadError: 'Hatukuweza kupakia familia yako. Jaribu tena.',
    noChildren: 'Ongeza mtoto katika Mipangilio ya familia kuona ripoti yake ya wiki.',
    noChildrenTitle: 'Bado hakuna mtoto',
    addChild: 'Ongeza mtoto',
    tryAgain: 'Jaribu tena',
    grade: 'Darasa',
    practiceLabel: 'Siku za mazoezi',
    goal: (target: number) => `Lengo siku ${target}`,
    and: 'na',
    printFor: 'Ripoti ya wiki ya',
    printWeek: 'Wiki',
  },
} as const

const joinNames = (names: string[], word = 'and') => {
  if (names.length < 2) return names[0] || ''
  if (names.length === 2) return `${names[0]} ${word} ${names[1]}`
  return `${names.slice(0, -1).join(', ')} ${word} ${names[names.length - 1]}`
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
        >
          {index < filled && <Check strokeWidth={3.5} aria-hidden />}
        </span>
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
    return (
      <>
        {copy.likelyGap} · {copy.needsPractice}
        <ul className="mt-1 list-disc pl-5">
          {skills.map((skill) => <li key={skill}>{skill}</li>)}
        </ul>
      </>
    )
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
  return copy.workedMany(childName, joinNames(names, copy.and))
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
    remainder = copy.moreMixed(joinNames(parts, copy.and))
  }
  return { visible, remainder }
}

export const ParentDashboard = () => {
  const [avatars, setAvatars] = useState<Record<string, string>>({})
  const [language, setLanguage] = useReportLanguage()
  const parentName = useAuthStore((state) => state.user?.name)
  const [children, setChildren] = useState<ParentChild[]>([])
  const [reports, setReports] = useState<Record<string, ParentWeeklyReport>>({})
  const [reportErrors, setReportErrors] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [loadingReports, setLoadingReports] = useState(false)
  const [savingAction, setSavingAction] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const copy = COPY[language]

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

  const retryReport = async (childId: string) => {
    setReportErrors((current) => ({ ...current, [childId]: false }))
    try {
      const report = await api.parent.getChildWeeklyReport(childId)
      setReports((current) => ({ ...current, [childId]: report }))
    } catch (reportError) {
      console.error('Failed to load weekly parent report:', reportError)
      setReportErrors((current) => ({ ...current, [childId]: true }))
    }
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
      console.error('Failed to load linked children:', loadError)
      setError(copy.familyLoadError)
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
      console.error('Failed to save weekly action response:', actionError)
      setError(copy.familyLoadError)
    } finally {
      setSavingAction(null)
    }
  }

  const firstReport = children.map((child) => reports[child.id]).find(Boolean)
  const weekRange = firstReport ? { start: firstReport.weekStart, end: firstReport.weekEnd } : null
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
        <header className="hidden items-center justify-between gap-4 border-b border-[#14111F] pb-4 print:flex">
          <Logo variant="horizontal" tone="light" className="h-10 w-auto" />
          <div className="text-right text-[14px]">
            {parentName && <p className="font-semibold">{copy.printFor} {parentName.trim()}</p>}
            {weekRange && <p>{copy.printWeek}: {formatDay(weekRange.start, language)} to {formatDay(weekRange.end, language)}</p>}
          </div>
        </header>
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
              <div key={key} className="gp-panel flex flex-col gap-5 p-5 sm:flex-row sm:p-7">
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
          <section aria-label={copy.heading} className="gp-kids">
            {children.map((child) => {
              const report = reports[child.id]
              const details = familyDetails(report?.families || [], language)
              const childName = report?.child.name || child.name
              return (
                <article key={child.id} className="gp-kid gp-lift">
                  <div className="gp-kid-grid">
                    <div className="space-y-5">
                      <div className="gp-kid-head">
                        <span className="gp-avtile is-lg">
                          <Avatar id={avatars[child.id]} name={childName} size={96} />
                        </span>
                        <div className="gp-kid-who">
                          <h2
                            className="gp-h gp-kid-name"
                            style={{ '--n': Math.max(8, childName.length) } as CSSProperties}
                          >
                            {childName}
                          </h2>
                          <p className="gp-pill">{copy.grade} {child.grade || '—'}</p>
                        </div>
                      </div>

                      {reportErrors[child.id] ? (
                        <div role="alert" className="gp-notice">
                          <CircleAlert className="gp-notice-ico h-5 w-5" aria-hidden />
                          <span className="min-w-0 flex-1">{copy.loadError}</span>
                          <button type="button" onClick={() => void retryReport(child.id)} className="gp-btn gp-btn-ink print:hidden">
                            {copy.tryAgain}
                          </button>
                        </div>
                      ) : loadingReports && !report ? (
                        <div className="space-y-3" aria-busy="true">
                          <div className="gp-pulse h-6 w-2/3" />
                          <div className="gp-pulse h-24 w-full" />
                        </div>
                      ) : report ? (
                        <section className="gp-week">
                          <h3 className="gp-h gp-week-title">{copy.heading}</h3>
                          <WeekStrip
                            days={report.practiceDays}
                            target={report.targetDays}
                            label={copy.practiceDays(report.practiceDays, report.targetDays)}
                          />
                          <div className="gp-week-foot">
                            <p className="font-medium">{copy.practiceDays(report.practiceDays, report.targetDays)}</p>
                            <span className="gp-goal"><i aria-hidden="true" />{copy.goal(report.targetDays)}</span>
                          </div>
                        </section>
                      ) : null}
                    </div>

                    {report && !reportErrors[child.id] && (
                      <section>
                        {report.families.length ? (
                          <>
                            <p className="gp-summary">
                              {childFamiliesSummary(childName, report.families, language, details.visible.length)}
                            </p>
                            <ul className="gp-statuses">
                              {details.visible.map((family) => {
                                const { Icon, className } = statusLook(family.status)
                                return (
                                  <li key={family.familyId} className={`gp-status ${className}`}>
                                    <span aria-hidden="true" className="gp-status-ico">
                                      <Icon className="h-5 w-5" strokeWidth={2.5} />
                                    </span>
                                    <div className="gp-status-text">
                                      <b className="font-semibold">{language === 'sw' ? family.familyNameSw : family.familyName}:</b>{' '}
                                      {familyStatusText(family, language)}
                                    </div>
                                  </li>
                                )
                              })}
                            </ul>
                            {details.remainder && <p className="gp-more">{details.remainder}</p>}
                          </>
                        ) : (
                          <p className="gp-calm is-quiet">
                            <span aria-hidden="true" className="gp-calm-ico"><TrendingUp className="h-5 w-5" strokeWidth={2.5} /></span>
                            {copy.noPractice}
                          </p>
                        )}
                      </section>
                    )}

                    {report && !reportErrors[child.id] && (
                      report.action ? (
                        <section className="gp-sunny is-wide">
                          <div className="gp-sunny-head">
                            <span aria-hidden="true" className="gp-sunny-ico"><Lightbulb className="h-4 w-4" strokeWidth={2.5} /></span>
                            <h3 className="gp-h">{copy.actionHeading}</h3>
                          </div>
                          <p className="gp-sunny-ask gp-hand">{report.action.text[language]}</p>
                          {!report.action.response ? (
                            <div className="gp-sunny-actions print:hidden">
                              <button type="button" disabled={savingAction === child.id} onClick={() => void answerAction(child.id, 'we_did_it')} className="gp-btn gp-btn-white">
                                {savingAction === child.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden />}
                                {copy.weDidIt}
                              </button>
                              <button type="button" disabled={savingAction === child.id} onClick={() => void answerAction(child.id, 'not_yet')} className="gp-btn gp-btn-white">
                                {copy.notYet}
                              </button>
                            </div>
                          ) : (
                            <p className="gp-sunny-msg">
                              {report.action.response === 'we_did_it' ? copy.didItMessage : copy.notYetMessage}
                            </p>
                          )}
                        </section>
                      ) : (
                        <p className="gp-calm is-wide">
                          <span aria-hidden="true" className="gp-calm-ico"><Check className="h-5 w-5" strokeWidth={2.5} /></span>
                          {copy.noAction}
                        </p>
                      )
                    )}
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
