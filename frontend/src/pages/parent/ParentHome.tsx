import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import {
  getSelectedChildId, isSampleMode, loadChildHome, loadFamily, pickMoment, setSelectedChildId, withSample,
  type ChildHome, type Family, type SubjectSummary,
} from './home/parentHomeData'
import { Dock, LoadError, Skeleton, Stage } from './home/parentParts'

const SubjectBar = ({ subject }: { subject: SubjectSummary }) => {
  if (!subject.total) return null
  const way = Math.max(0, subject.started - subject.mastered - subject.gaps.length)
  const pct = (count: number) => `${Math.min(100, (count / subject.total) * 100)}%`
  return (
    <div className="ph-bar" role="img" aria-label={`${subject.started} of ${subject.total} lessons started, ${subject.mastered} mastered`}>
      <i className="is-done" style={{ width: pct(subject.mastered) }} />
      <i className="is-help" style={{ width: pct(Math.min(subject.gaps.length, subject.started)) }} />
      <i className="is-way" style={{ width: pct(way) }} />
    </div>
  )
}

const SubjectRow = ({ subject, to }: { subject: SubjectSummary; to: string }) => (
  <Link to={to} className="ph-subj">
    <span className="ph-subj-top">
      <span className="ph-subj-name">{subject.name}</span>
      <ChevronRight className="ph-chev" aria-hidden="true" />
    </span>
    <p className="ph-subj-line ph-num">
      {subject.started === 0 ? 'Not started yet' : `${subject.started} started · ${subject.mastered} mastered`}
    </p>
    {subject.gaps.length > 0 && <p className="ph-subj-help">Needs help: {subject.gaps.join(', ')}</p>}
    <SubjectBar subject={subject} />
  </Link>
)

export const ParentHome = () => {
  const sample = isSampleMode(useLocation().search)
  const parentName = useAuthStore((state) => state.user?.name)
  const [family, setFamily] = useState<Family | null>(null)
  const [familyError, setFamilyError] = useState(false)
  const [childId, setChildId] = useState<string | null>(null)
  const [home, setHome] = useState<ChildHome | null>(null)
  const [homeLoading, setHomeLoading] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [tick, setTick] = useState(0)
  const retry = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    let active = true
    setFamilyError(false)
    loadFamily(sample, tick > 0)
      .then((result) => {
        if (!active) return
        setFamily(result)
        const saved = getSelectedChildId()
        setChildId((current) => current && result.children.some((c) => c.id === current)
          ? current
          : result.children.find((c) => c.id === saved)?.id ?? result.children[0]?.id ?? null)
      })
      .catch((error) => {
        console.error('Failed to load linked children:', error)
        if (active) setFamilyError(true)
      })
    return () => { active = false }
  }, [sample, tick])

  const child = family?.children.find((item) => item.id === childId) || null

  useEffect(() => {
    if (!child) return
    let active = true
    setHomeLoading(true)
    setShowAll(false)
    loadChildHome(child, sample, tick > 0)
      .then((result) => { if (active) setHome(result) })
      .finally(() => { if (active) setHomeLoading(false) })
    return () => { active = false }
  }, [child, sample, tick])

  const current = home && home.child.id === childId ? home : null
  const moment = useMemo(() => (current && child ? pickMoment(child.name, current) : null), [current, child])

  if (familyError) {
    return <Stage><LoadError message="We couldn't load your family." onRetry={retry} /></Stage>
  }
  if (!family) return <Stage><Skeleton /></Stage>

  const initial = (parentName || 'P').trim().charAt(0).toUpperCase()
  const row = (
    <div className="ph-row">
      <div className="ph-kids" role="group" aria-label="Children">
        {family.children.map((item) => {
          const selected = item.id === childId
          return (
            <button
              key={item.id}
              type="button"
              className="ph-kid"
              aria-pressed={selected}
              onClick={() => { setSelectedChildId(item.id); setChildId(item.id) }}
            >
              <span className="ph-ring"><Avatar id={item.avatar} name={item.name} size={selected ? 64 : 48} /></span>
              <span className="ph-kidname">{item.name}</span>
            </button>
          )
        })}
      </div>
      <Link to={withSample('/parent/settings', sample)} className="ph-j" aria-label="Parent area and settings">{initial}</Link>
    </div>
  )

  if (!family.children.length) {
    return (
      <Stage>
        {row}
        <div className="ph-center">
          <h1 className="ph-h">No children yet</h1>
          <p className="ph-sub">Add a child to see how their learning is going.</p>
        </div>
        <Dock label="Add a child" to="/profiles" />
      </Stage>
    )
  }

  const subjects = current?.subjects || []
  const shown = showAll ? subjects : subjects.slice(0, 3)
  const childPath = (subjectKey: string) => withSample(`/parent/child/${childId}/subject/${subjectKey}`, sample)
  const name = child?.name || ''

  let dock = null
  if (moment?.lesson && moment.subjectKey) {
    dock = <Dock label={`Walk through ${moment.lesson}`} to={withSample(`/parent/child/${childId}/subject/${moment.subjectKey}/stuck?lesson=0`, sample)} />
  } else if (subjects[0]) {
    dock = <Dock label={`See ${name}'s ${subjects[0].name}`} to={childPath(subjects[0].key)} />
  }

  return (
    <Stage>
      {row}
      {homeLoading && !current ? (
        <Skeleton />
      ) : current?.reportFailed ? (
        <LoadError message={`We couldn't load ${name}'s report.`} onRetry={retry} />
      ) : moment ? (
        <div className="ph-fade" key={childId}>
          <h1 className="ph-h" style={{ marginTop: 32 }}>{moment.heading}</h1>
          <p className="ph-sub">{moment.sub}</p>

          {subjects.length > 0 && (
            <div className="ph-tray">
              {shown.map((subject) => <SubjectRow key={subject.key} subject={subject} to={childPath(subject.key)} />)}
              {subjects.length > 3 && !showAll && (
                <button type="button" className="ph-subj" onClick={() => setShowAll(true)}>
                  <span className="ph-subj-top">
                    <span className="ph-subj-name">All {subjects.length} subjects</span>
                    <ChevronRight className="ph-chev" aria-hidden="true" />
                  </span>
                </button>
              )}
            </div>
          )}
          {current?.catalogFailed && (
            <p className="ph-note ph-error" role="alert" style={{ textAlign: 'center', marginTop: 16 }}>
              We couldn't load the lesson list, so subjects are missing.
            </p>
          )}
          <p style={{ textAlign: 'center', margin: '20px 0 0' }}>
            <Link to="/profiles" className="ph-note" style={{ textDecoration: 'underline', textUnderlineOffset: 3, display: 'inline-block', padding: '12px 8px' }}>
              Who&rsquo;s learning?
            </Link>
          </p>
        </div>
      ) : null}
      {dock}
    </Stage>
  )
}
