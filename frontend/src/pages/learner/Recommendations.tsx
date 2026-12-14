import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, Lightbulb, Play, RotateCcw, RotateCw, Sparkles, Target, type LucideIcon } from 'lucide-react'
import { api, type LearnerLessonCatalog } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { isGrade7to9, usesQuestNavigation } from '@/lib/complexityBands'
import { Skeleton } from '@/components/ui/Skeleton'
import { ChildPicker, NoChildrenPanel, useParentChildren } from '@/components/learner/progress/useParentChild'
import { PageFrame } from '@/components/learner/progress/PageFrame'
import { StatePanel } from '@/components/learner/progress/StatePanel'
import { itemHref, type CatalogItem } from '@/components/learner/progress/progressData'
import type { LearnerProgressReport } from '@/types/api'

interface Rec {
  key: string
  icon: LucideIcon
  kind: string
  line: string
  href: string
}

export const LearnerRecommendations = () => {
  const user = useAuthStore((s) => s.user)
  const isParent = user?.role === 'parent'
  const questNav = !isParent && usesQuestNavigation(user?.grade)
  const parentKids = useParentChildren(isParent)
  const childId = parentKids.child?.id ?? null
  const nodeGrade = isGrade7to9(isParent ? parentKids.child?.grade : user?.grade)

  const [catalog, setCatalog] = useState<LearnerLessonCatalog | null>(null)
  const [report, setReport] = useState<LearnerProgressReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    if (isParent && !childId) return
    setLoading(true)
    setFailed(false)
    const [c, r] = await Promise.allSettled([
      isParent ? api.parent.getChildLessonCatalog(childId as string) : api.learner.getLessonCatalog(),
      isParent
        ? api.parent.getChildProgress(childId as string).then((p): LearnerProgressReport => ({ skillsNeedingPractice: p.weaknesses }))
        : api.learner.getProgressReport(),
    ])
    if (c.status === 'fulfilled') setCatalog(c.value)
    else console.error('Failed to load lesson catalog:', c.reason)
    if (r.status === 'fulfilled') setReport(r.value)
    else console.error('Failed to load progress report:', r.reason)
    setFailed(c.status === 'rejected' && r.status === 'rejected')
    setLoading(false)
  }, [isParent, childId])

  useEffect(() => {
    if (isParent && parentKids.loading) return
    if (!questNav) void load()
  }, [questNav, load, isParent, parentKids.loading])

  if (questNav) {
    return <Navigate to="/learner" replace />
  }

  const items = (catalog?.lessons ?? []) as CatalogItem[]
  const learnHref = nodeGrade ? '/learner/lessons' : '/learner/learn'
  const recs: Rec[] = []

  const next = items.find((it) => it.isRecommended && !it.mastered)
  if (next) recs.push({ key: 'next', icon: Play, kind: 'Next up', line: next.title, href: itemHref(next, nodeGrade) })

  const unfinished = items.find((it) => it.inProgress && !it.mastered && it !== next)
  if (unfinished) recs.push({ key: 'finish', icon: RotateCcw, kind: 'Pick up again', line: unfinished.title, href: itemHref(unfinished, nodeGrade) })

  const skill = report?.skillsNeedingPractice?.[0]
  if (skill) recs.push({ key: 'skill', icon: Target, kind: 'Worth another go', line: skill.skillFocus, href: learnHref })

  const shown = recs.slice(0, 3)

  if (isParent && (parentKids.loading || parentKids.failed || !parentKids.child)) {
    return (
      <PageFrame>
        {parentKids.loading ? (
          <Skeleton variant="card" className="h-[88px]" aria-busy="true" />
        ) : parentKids.failed ? (
          <StatePanel
            tone="warn"
            icon={Lightbulb}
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
      {isParent && <ChildPicker children={parentKids.children} selectedId={childId} onSelect={parentKids.select} />}
      <div className="ls-top">
        <div className="ls-who">
          <h2>{isParent && parentKids.child ? `What ${parentKids.child.name} could do next` : 'What to do next'}</h2>
        </div>
      </div>

      {loading ? (
        <div className="ls-recs" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} variant="card" className="h-[88px]" />
          ))}
        </div>
      ) : failed ? (
        <StatePanel
          tone="warn"
          icon={Lightbulb}
          title="We could not load your tips"
          text="Check your connection and try again."
          action={
            <button type="button" className="ls-ghost" onClick={() => void load()}>
              <RotateCw strokeWidth={2} aria-hidden />
              Try again
            </button>
          }
        />
      ) : shown.length === 0 ? (
        <StatePanel icon={Sparkles} title="Nothing new yet" text="Finish a lesson and your next steps will show up here." />
      ) : (
        <>
          <div className="ls-recs">
            {shown.map((rec, i) => {
              const Icon = rec.icon
              return (
                <article key={rec.key} className={`ls-rec ${i === 0 ? 'is-first' : ''}`}>
                  <span className={`ls-rec-ic ${i === 0 ? '' : 'k'}`}>
                    <Icon strokeWidth={2} aria-hidden />
                  </span>
                  <div>
                    <p className="ls-rec-k">{rec.kind}</p>
                    <h3 className="ls-rec-t">{rec.line}</h3>
                  </div>
                  {!isParent && (
                    <div className="ls-rec-b">
                      <Link to={rec.href} className="ls-go">
                        Start
                        <i>
                          <ArrowRight strokeWidth={2.5} aria-hidden />
                        </i>
                      </Link>
                    </div>
                  )}
                </article>
              )
            })}
          </div>

          <div className="ls-sunny">
            <Sparkles strokeWidth={2} aria-hidden />
            <p>One at a time is plenty.</p>
          </div>
        </>
      )}
    </PageFrame>
  )
}
