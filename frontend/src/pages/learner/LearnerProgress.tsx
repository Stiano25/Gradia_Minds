import { useCallback, useEffect, useState } from 'react'
import { Check, Printer, RotateCw, ChartNoAxesColumn, Star, Target } from 'lucide-react'
import { api, type LearnerLessonCatalog } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { useRewardsStore } from '@/store/useRewardsStore'
import { isGrade7to9 } from '@/lib/complexityBands'
import { useReportLanguage } from '@/components/parent/useReportLanguage'
import { BandActions } from '@/components/parent/BandSlots'
import { CardSkeleton, Skeleton } from '@/components/ui/Skeleton'
import { PageFrame } from '@/components/learner/progress/PageFrame'
import { StatePanel } from '@/components/learner/progress/StatePanel'
import { SummaryStrip } from '@/components/learner/progress/SummaryStrip'
import { FamilyCard } from '@/components/learner/progress/FamilyCard'
import { ScoresChart, type ScorePoint } from '@/components/learner/progress/ScoresChart'
import { ChildPicker, NoChildrenPanel, useParentChildren } from '@/components/learner/progress/useParentChild'
import { groupFamilies, itemHref, itemsForGrade, type CatalogItem } from '@/components/learner/progress/progressData'
import type { LearnerProgressReport } from '@/types/api'

export const LearnerProgress = () => {
  const { user } = useAuthStore()
  const isParent = user?.role === 'parent'
  const [reportLanguage] = useReportLanguage()
  const sw = isParent && reportLanguage === 'sw'
  const parentKids = useParentChildren(isParent)
  const child = parentKids.child
  const shownName = isParent ? child?.name : user?.name
  const shownGrade = isParent ? child?.grade : user?.grade
  const nodeGrade = isGrade7to9(shownGrade)
  const { totalStars, weekLessons, weeklyGoal, loaded: rewardsLoaded, load: loadRewards } = useRewardsStore()
  useEffect(() => {
    if (!isParent && !rewardsLoaded) void loadRewards()
  }, [isParent, rewardsLoaded, loadRewards])

  const [report, setReport] = useState<LearnerProgressReport | null>(null)
  const [catalog, setCatalog] = useState<LearnerLessonCatalog | null>(null)
  const [loading, setLoading] = useState(true)
  const [parentSummary, setParentSummary] = useState<{ completed: number; started: number; average: number | null } | null>(null)
  const [failed, setFailed] = useState(false)

  const childId = child?.id ?? null

  const load = useCallback(async () => {
    if (isParent && !childId) return
    setLoading(true)
    setFailed(false)
    const [r, c] = await Promise.allSettled([
      isParent
        ? api.parent.getChildProgress(childId as string).then((p): LearnerProgressReport => {
            setParentSummary({ completed: p.summary.lessonsCompleted, started: p.summary.lessonsStarted, average: p.summary.averageScore })
            return {
              summary: {
                lessonsTracked: p.summary.lessonsStarted,
                completed: p.summary.lessonsCompleted,
                inProgress: Math.max(0, p.summary.lessonsStarted - p.summary.lessonsCompleted),
                averageScore: p.summary.averageScore,
              },
              skillsNeedingPractice: p.weaknesses,
              recentLessons: p.recentScores.map((s) => ({
                lessonId: s.lessonId,
                title: s.title,
                progress: s.score,
                completed: true,
                scorePercentage: s.score,
              })),
            }
          })
        : api.learner.getProgressReport(),
      isParent ? api.parent.getChildLessonCatalog(childId as string) : api.learner.getLessonCatalog(),
    ])
    if (r.status === 'fulfilled') setReport(r.value)
    else console.error('Failed to load progress report:', r.reason)
    if (c.status === 'fulfilled') setCatalog(c.value)
    else console.error('Failed to load lesson catalog:', c.reason)
    setFailed(r.status === 'rejected' && c.status === 'rejected')
    setLoading(false)
  }, [isParent, childId])

  useEffect(() => {
    if (isParent && parentKids.loading) return
    void load()
  }, [load, isParent, parentKids.loading])

  const items = itemsForGrade((catalog?.lessons ?? []) as CatalogItem[], shownGrade)
  const families = groupFamilies(items)
  const mastered = catalog ? items.filter((it) => it.mastered).length : (report?.summary?.completed ?? 0)
  const practice = report?.skillsNeedingPractice ?? []
  const scores: ScorePoint[] = (report?.recentLessons ?? [])
    .filter((l) => typeof l.scorePercentage === 'number')
    .slice(0, 8)
    .reverse()
    .map((l) => ({ title: l.title, score: Math.round(l.scorePercentage as number) }))

  const printButton = (
    <button type="button" onClick={() => window.print()} className="gp-btn gp-btn-onband print:hidden">
      <Printer strokeWidth={2} aria-hidden />
      {sw ? 'Chapisha ripoti' : 'Print report'}
    </button>
  )

  const grade = shownGrade ? (/^\d+$/.test(String(shownGrade)) ? `Grade ${shownGrade}` : String(shownGrade)) : ''

  if (isParent && (parentKids.loading || parentKids.failed || !child)) {
    return (
      <PageFrame>
        {parentKids.loading ? (
          <Skeleton variant="card" className="h-[104px]" aria-busy="true" />
        ) : parentKids.failed ? (
          <StatePanel
            tone="warn"
            icon={ChartNoAxesColumn}
            title="We could not load your children"
            text="Check your connection and try again."
            action={
              <button type="button" className="ls-ghost" onClick={() => void parentKids.reload()}>
                <RotateCw strokeWidth={2} aria-hidden />
                Try again
              </button>
            }
          />
        ) : (
          <NoChildrenPanel />
        )}
      </PageFrame>
    )
  }

  return (
    <PageFrame>
      {isParent && <BandActions>{printButton}</BandActions>}
      {isParent && <ChildPicker children={parentKids.children} selectedId={childId} onSelect={parentKids.select} />}

      <div className="ls-top">
        <div className="ls-who">
          <h2>{sw ? (shownName ? `Maendeleo ya ${shownName}` : 'Maendeleo') : shownName ? `${shownName}'s progress` : 'Progress'}</h2>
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
            <h2>{sw ? 'Mada' : 'Topics'}</h2>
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
          {isParent && parentSummary ? (
            <div className="ls-stats">
              <div className="ls-stat g">
                <span className="ls-stat-ic">
                  <Check strokeWidth={3} aria-hidden />
                </span>
                <div>
                  <div className="ls-stat-n">{mastered}</div>
                  <div className="ls-stat-l">{sw ? 'Masomo yaliyofahamika' : 'Lessons mastered'}</div>
                </div>
              </div>
              <div className="ls-stat k">
                <span className="ls-stat-ic">
                  <Target strokeWidth={2.25} aria-hidden />
                </span>
                <div>
                  <div className="ls-stat-n">{parentSummary.started}</div>
                  <div className="ls-stat-l">{sw ? 'Masomo yaliyoanza' : 'Lessons started'}</div>
                </div>
              </div>
              <div className="ls-stat y">
                <span className="ls-stat-ic">
                  <Star fill="currentColor" strokeWidth={1.5} aria-hidden />
                </span>
                <div>
                  <div className="ls-stat-n">{parentSummary.average == null ? '-' : `${Math.round(parentSummary.average)}%`}</div>
                  <div className="ls-stat-l">{sw ? 'Alama ya wastani' : 'Average score'}</div>
                </div>
              </div>
            </div>
          ) : (
            <SummaryStrip stars={totalStars} mastered={mastered} weekDone={weekLessons} weekGoal={weeklyGoal} />
          )}

          <div className="ls-h">
            <h2>{sw ? 'Mada' : 'Topics'}</h2>
            {families.length > 0 && <span>{sw ? `${families.length} za kuchunguza` : `${families.length} to explore`}</span>}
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
                  <h2>{sw ? 'Inafaa kufanyia mazoezi' : 'Worth practising'}</h2>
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
                  <h2>{sw ? 'Alama za hivi karibuni' : 'Recent scores'}</h2>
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
