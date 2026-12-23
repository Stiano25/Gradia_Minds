import { useLocation, useParams } from 'react-router-dom'
import { isSampleMode, PACE_SUBJECT, paceOf, PLANNED_MATHS_LESSONS, withSample } from './home/parentHomeData'
import { BackLink, Dock, LoadError, Skeleton, Stage, useChildHome } from './home/parentParts'
import { togetherLink, useTogether } from './home/togetherApi'
import { GhostButton } from '@/components/ui/MainButton'

/** What this week's pace means over a whole school year (practice-pace-calc-2026-12-20.md: about 300 Maths rounds a grade, 8 a week finishes it in 36 school weeks). */
export const ParentPace = () => {
  const { childId } = useParams()
  const sample = isSampleMode(useLocation().search)
  const [state, retry] = useChildHome(childId)
  const [together] = useTogether(childId, sample)
  if (state.status === 'loading') return <Stage><Skeleton /></Stage>
  if (state.status !== 'ready') return <Stage><LoadError message="We couldn't load the pace." onRetry={retry} /></Stage>
  const { child, report } = state.home
  const pace = paceOf(report)
  const back = withSample('/parent', sample)
  const name = child.name
  const grade = /^\d+$/.test((child.grade || '').trim()) ? `Grade ${child.grade}` : 'A grade of'

  if (!pace) {
    return (
      <Stage>
        <BackLink to={back} label="Back" />
        <div className="ph-center"><h1 className="ph-h">No pace yet</h1><p className="ph-sub">Pace appears once {name} has finished a round of Maths.</p></div>
        <Dock label={`Back to ${name}`} to={back} arrow={false} />
      </Stage>
    )
  }

  const years = pace.rounds > 0 ? pace.target / pace.rounds : null
  const days = report?.targetDays || 4
  const perDay = pace.target / days
  const planned = PLANNED_MATHS_LESSONS[(child.grade || '').trim()]
  const course = `${grade === 'A grade of' ? 'a grade of' : grade} ${PACE_SUBJECT}`
  const roundWord = (n: number) => `${n} ${n === 1 ? 'round' : 'rounds'}`
  const bars = years ? Math.max(1, Math.ceil(years - 0.001)) : 0
  const yearsText = years === null ? '' : years <= 1.05 ? 'fits in this school year' : `about ${years.toFixed(1).replace('.0', '')} school years`
  return (
    <Stage className="ph-w-pace">
      <div className="ph-top ph-top-title">
        <BackLink to={back} label="Back" />
        <h1 className="ph-h ph-h-bar">{name}&rsquo;s pace</h1>
        <span className="ph-top-space" aria-hidden="true" />
      </div>
      <h2 className="ph-h ph-h-step ph-h-pace">
        {years === null
          ? `No rounds yet this week. ${pace.target} rounds a week fits ${course} in one school year.`
          : years <= 1.05
            ? `At ${roundWord(pace.rounds)} a week, ${course} fits in this school year.`
            : `At ${roundWord(pace.rounds)} a week, ${course} takes nearly ${Math.ceil(years)} school years.`}
      </h2>
      {years !== null && (
        <section className="ph-yearrow">
          <p className="ph-yearhead"><b>At {roundWord(pace.rounds)} a week</b><span>{yearsText}</span></p>
          <div className="ph-years">
            {Array.from({ length: bars }, (_, i) => {
              const fill = Math.min(1, (years || 1) - i)
              return <span key={i} className={`ph-year ${years! <= 1.05 ? 'is-fit' : 'is-slow'}`} style={fill < 1 ? { ['--fill' as string]: `${fill * 100}%` } : undefined} data-part={fill < 1 ? '1' : undefined}>Year {i + 1}</span>
            })}
          </div>
        </section>
      )}
      {(years === null || years > 1.05) && (
        <section className="ph-yearrow">
          <p className="ph-yearhead"><b>At {pace.target} rounds a week</b><span>fits in this school year</span></p>
          <div className="ph-years"><span className="ph-year is-fit">Year 1</span></div>
        </section>
      )}
      <p className="ph-sub ph-pace-note">
        {pace.target} rounds is about <b>{Math.round(pace.target * 4.5)} minutes a week</b>
        {Number.isInteger(perDay) ? `: ${perDay} short rounds on ${days} days.` : '.'}
      </p>
      <p className="ph-note ph-pace-small">
        {planned ? `${grade} ${PACE_SUBJECT} has ${planned} planned lessons. ` : ''}Times are estimates until we measure real learners.
      </p>
      {together ? (
        <Dock
          label="Pick a time together"
          to={togetherLink(`/parent/child/${childId}/together`, sample)}
          ghost={<GhostButton to={back} className="ph-ghost">Back to {name}</GhostButton>}
        />
      ) : (
        <Dock label={`Back to ${name}`} to={back} arrow={false} />
      )}
    </Stage>
  )
}
