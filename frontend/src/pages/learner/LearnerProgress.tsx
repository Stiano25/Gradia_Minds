import { useCallback, useEffect, useState } from 'react'
import { Printer, RotateCw, ChartNoAxesColumn, Target } from 'lucide-react'
import { api, type LearnerLessonCatalog } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { useRewardsStore } from '@/store/useRewardsStore'
import { isGrade7to9 } from '@/lib/complexityBands'
import { BandActions } from '@/components/parent/BandSlots'
import { CardSkeleton, Skeleton } from '@/components/ui/Skeleton'
import { PageFrame } from '@/components/learner/progress/PageFrame'
import { StatePanel } from '@/components/learner/progress/StatePanel'
import { SummaryStrip } from '@/components/learner/progress/SummaryStrip'
import { FamilyCard } from '@/components/learner/progress/FamilyCard'
import { ScoresChart, type ScorePoint } from '@/components/learner/progress/ScoresChart'
import { groupFamilies, itemHref, type CatalogItem } from '@/components/learner/progress/progressData'
import type { LearnerProgressReport } from '@/types/api'

export const LearnerProgress = () => {
  const { user } = useAuthStore()
  const isParent = user?.role === 'parent'
  const nodeGrade = isGrade7to9(user?.grade)
  const { totalStars, weekLessons, weeklyGoal, loaded: rewardsLoaded, load: loadRewards } = useRewardsStore()
  useEffect(() => {
    if (!rewardsLoaded) void loadRewards()
  }, [rewardsLoaded, loadRewards])

  const [report, setReport] = useState<LearnerProgressReport | null>(null)
  const [catalog, setCatalog] = useState<LearnerLessonCatalog | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    const [r, c] = await Promise.allSettled([api.learner.getProgressReport(), api.learner.getLessonCatalog()])
    if (r.status === 'fulfilled') setReport(r.value)
    else console.error('Failed to load progress report:', r.reason)
    if (c.status === 'fulfilled') setCatalog(c.value)
    else console.error('Failed to load lesson catalog:', c.reason)
    setFailed(r.status === 'rejected' && c.status === 'rejected')
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const items = (catalog?.lessons ?? []) as CatalogItem[]
  const families = groupFamilies(items)
  const mastered = catalog ? items.filter((it) => it.mastered).length : (report?.summary?.completed ?? 0)
  const practice = report?.skillsNeedingPractice ?? []
  const scores: ScorePoint[] = (report?.recentLessons ?? [])
    .filter((l) => typeof l.scorePercentage === 'number')
    .slice(0, 8)
    .reverse()
    .map((l) => ({ title: l.title, score: Math.round(l.scorePercentage as number) }))

  const printButton = (
    <button type="button" onClick={() => window.print()} className="ls-ghost print:hidden">
      <Printer strokeWidth={2} aria-hidden />
      Print report
    </button>
  )

  const grade = user?.grade ? (/^\d+$/.test(String(user.grade)) ? `Grade ${user.grade}` : String(user.grade)) : ''

  return (
    <PageFrame>
      {isParent && <BandActions>{printButton}</BandActions>}

      <div className="ls-top">
        <div className="ls-who">
          <h2>{user?.name ? `${user.name}'s progress` : 'Progress'}</h2>
          {grade && <span className="ls-grade">{grade}</span>}
        </div>
        {!isParent && printButton}
      </div>

      {loading ? (
        <>
          <div className="ls-stats" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} variant="card" className="h-[104px]" />
            ))}
          </div>
          <div className="ls-h">
            <h2>Topics</h2>
          </div>
          <div className="ls-fams">
            <CardSkeleton count={3} />
          </div>
        </>
      ) : failed ? (
        <StatePanel
          tone="warn"
          icon={ChartNoAxesColumn}
          title="We could not load your progress"
          text="Check your connection and try again."
          action={
            <button type="button" className="ls-ghost" onClick={() => void load()}>
              <RotateCw strokeWidth={2} aria-hidden />
              Try again
            </button>
          }
        />
      ) : (
        <>
          <SummaryStrip stars={totalStars} mastered={mastered} weekDone={weekLessons} weekGoal={weeklyGoal} />

          <div className="ls-h">
            <h2>Topics</h2>
            {families.length > 0 && <span>{families.length} to explore</span>}
          </div>
          {families.length === 0 ? (
            <StatePanel icon={ChartNoAxesColumn} title="No topics yet" text="Finish a lesson and your topics will show up here." />
          ) : (
            <div className="ls-fams">
              {families.map((fam) => {
                const next = fam.items.find((it) => it.isRecommended)
                return <FamilyCard key={fam.id} family={fam} learnHref={next ? itemHref(next, nodeGrade) : '/learner/learn'} />
              })}
            </div>
          )}

          <div className={`ls-split ${practice.length > 0 && scores.length >= 2 ? 'is-two' : ''}`}>
            {practice.length > 0 && (
              <div>
                <div className="ls-h">
                  <h2>Worth another go</h2>
                </div>
                <div className="ls-list">
                  {practice.slice(0, 6).map((s) => (
                    <div key={s.learningOutcomeKey} className="ls-row">
                      <span className="ls-row-ic y">
                        <Target strokeWidth={2} aria-hidden />
                      </span>
                      <span className="ls-row-t">{s.skillFocus}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {scores.length >= 2 && (
              <div>
                <div className="ls-h">
                  <h2>Recent scores</h2>
                </div>
                <ScoresChart points={scores} />
              </div>
            )}
          </div>
        </>
      )}
    </PageFrame>
  )
}
