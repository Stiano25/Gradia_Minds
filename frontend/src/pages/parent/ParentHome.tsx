import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import {
  getSelectedChildId, isSampleMode, loadChildHome, loadFamily, pickMoment, setSelectedChildId, withSample,
  type ChildHome, type Family,
} from './home/parentHomeData'
import { Dock, LoadError, PaceTrack, Skeleton, Split, Stage, SubjectRow, useWide } from './home/parentParts'
import { HomeDetail } from './home/HomeDetail'
import { useHandPhone } from './home/useHandPhone'
import { TogetherAsk } from './home/TogetherAsk'
import { formatSlot, togetherLink, useTogether } from './home/togetherApi'

export const ParentHome = () => {
  const sample = isSampleMode(useLocation().search)
  const parentName = useAuthStore((state) => state.user?.name)
  const [family, setFamily] = useState<Family | null>(null)
  const [familyError, setFamilyError] = useState(false)
  const [childId, setChildId] = useState<string | null>(null)
  const [home, setHome] = useState<ChildHome | null>(null)
  const [homeLoading, setHomeLoading] = useState(false)
  const [tick, setTick] = useState(0)
  const wide = useWide()
  const [together, setTogetherSlot] = useTogether(childId, sample)
  const handPhone = useHandPhone()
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
  const needHelp = subjects.filter((subject) => subject.gaps.length).slice(0, 3)
  const childPath = (subjectKey: string) => withSample(`/parent/child/${childId}/subject/${subjectKey}`, sample)
  const name = child?.name || ''

  const slot = together?.slot && !together.slot.outcome ? together.slot : null
  const upcoming = slot && Date.parse(slot.nextSessionAt) > Date.now() ? slot : null
  const setLine = upcoming ? `Together time set: ${formatSlot(upcoming.weekday, upcoming.time)}` : null
  const pickPath = togetherLink(`/parent/child/${childId}/together`, sample)

  const setLink = setLine || (together && !together.slot) ? <Link to={pickPath} className="ph-tg-set">{setLine || 'Pick a time together'}</Link> : null

  // The way to the child's lessons from the screen a parent lands on. It shares the line above the button.
  const links = child ? (
    <div className="ph-links">
      {setLink}
      <button type="button" className="ph-tg-set ph-hand" onClick={() => handPhone(child.id)}>{name.trim().split(/\s+/)[0]}’s lessons</button>
    </div>
  ) : setLink
  let dock = null
  if (moment?.lesson && moment.subjectKey) {
    dock = <Dock label={`Sit with ${name}`} sub={moment.lesson} to={withSample(`/parent/child/${childId}/subject/${moment.subjectKey}/stuck?lesson=0`, sample)} above={links} />
  } else if (subjects[0]) {
    const label = moment?.kind === 'away' ? `Sit with ${name} for one lesson` : `Sit with ${name} this week`
    dock = together
      ? <Dock label={label} sub={setLine || 'Pick a time together'} to={pickPath} above={links} />
      : <Dock label={label} sub="See how to help" to={childPath(subjects[0].key)} above={links} />
  }

  const left = (
    <>
      {row}
      {moment && childId && slot && !upcoming && (
        <TogetherAsk key={`ask-${childId}`} childId={childId} name={name} weekday={slot.weekday} sample={sample} onAnswered={setTogetherSlot} />
      )}
      {homeLoading && !current ? (
        <Skeleton />
      ) : current?.reportFailed ? (
        <LoadError message={`We couldn't load ${name}'s report.`} onRetry={retry} />
      ) : moment ? (
        <div className="ph-fade" key={childId}>
          <h1 className="ph-h ph-h-home">{moment.heading}</h1>
          {moment.sub && (
            <p className="ph-sub">
              {moment.kind === 'slow' ? <>About <b>{moment.bold}</b> a week {moment.sub}</>
                : moment.kind === 'pace' ? <><b>{moment.bold}</b> {moment.sub}</>
                  : moment.sub}
            </p>
          )}
          {moment.pace && <PaceTrack pace={moment.pace} avatar={child?.avatar} name={name} to={withSample(`/parent/child/${childId}/pace`, sample)} />}

          {subjects.length > 0 && (
            <div className="ph-tray">
              {needHelp.length
                ? needHelp.map((subject) => <SubjectRow key={subject.key} subject={subject} to={childPath(subject.key)} />)
                : <p className="ph-subj ph-subj-none">Nothing needs help this week.</p>}
              {/* Tall tablets and monitors have room for every subject here, so the All subjects page is not needed. */}
              {wide && subjects.filter((subject) => !needHelp.includes(subject)).map((subject) => (
                <div key={subject.key} className="ph-extra"><SubjectRow subject={subject} to={childPath(subject.key)} /></div>
              ))}
              <Link to={withSample(`/parent/child/${childId}/subjects`, sample)} className="ph-subj ph-subj-all">
                <span className="ph-subj-top">
                  <span className="ph-subj-name">{subjects.length === 1 ? 'All subjects' : `All ${subjects.length} subjects`}</span>
                  <ChevronRight className="ph-chev" aria-hidden="true" />
                </span>
              </Link>
            </div>
          )}
          {current?.catalogFailed && (
            <p className="ph-note ph-error" role="alert" style={{ textAlign: 'center', marginTop: 16 }}>
              We couldn't load the lesson list, so subjects are missing.
            </p>
          )}
        </div>
      ) : null}
      {dock || (child && <div className="ph-dock"><div className="ph-dock-in">{links}</div></div>)}
    </>
  )

  if (!wide || current?.reportFailed) return <Stage>{left}</Stage>
  return (
    <Stage className="ph-w">
      <Split
        className="ph-split-home"
        left={left}
        right={current && moment ? <HomeDetail key={childId} home={current} moment={moment} sample={sample} /> : <Skeleton />}
      />
    </Stage>
  )
}
