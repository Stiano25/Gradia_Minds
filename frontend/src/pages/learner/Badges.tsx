import { Link } from 'react-router-dom'
import { Lock, Star } from 'lucide-react'
import { StaggeredEntry } from '@/components/animations/StaggeredEntry'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { LazyLottie } from '@/components/ui/LazyLottie'
import { ACCENT_BG, ACCENT_TINT, accentFor, LEARNER_CARD, learnerButton } from '@/lib/learnerUi'
import { earnedUnitBadges, useLearnerPath } from '@/hooks/useLearnerPath'
import { useAuthStore } from '@/store/useAuthStore'
import { useLearnerPathMap } from '@/hooks/useLearnerPathMap'
import { isGrade1to3 } from '@/lib/complexityBands'
import { JourneyError } from '@/components/learner/journey/JourneyStates'
import { TEXT_FONT, TITLE_FONT } from '@/components/learner/journey/Stop'
import { SectionSticker } from '@/components/learner/journey/SectionSticker'
import type { PathMapSection } from '@/types'

const LegacyBadges = () => {
  const { path, loading } = useLearnerPath()
  const badges = earnedUnitBadges(path.subjects)

  return (
    <LearnerPage>
      <StaggeredEntry>
        <div className="mb-[calc(24_*_var(--ev-s))] flex items-end justify-between gap-[calc(12_*_var(--ev-s))]">
          <div>
            <h1 className="text-3xl font-black text-ev-ink">Your badges</h1>
            <p className="mt-[calc(4_*_var(--ev-s))] text-sm font-bold text-ev-muted">
              {badges.length === 0
                ? 'Finish every lesson in a unit to earn one.'
                : `${badges.length} earned — just yours, nobody else.`}
            </p>
          </div>
          <Link to="/learner" className={learnerButton('quiet', 'sm')}>
            Path
          </Link>
        </div>

        {loading ? (
          <p className="text-lg font-black text-ev-ink">Loading…</p>
        ) : badges.length === 0 ? (
          <div className={`${LEARNER_CARD} p-[calc(24_*_var(--ev-s))]`}>
            <p className="text-lg font-black text-ev-ink">No badges yet.</p>
            <p className="mt-[calc(4_*_var(--ev-s))] text-sm font-bold text-ev-muted">Complete a whole unit on your path.</p>
          </div>
        ) : (
          <ul data-badge-collection="true" className="grid grid-cols-2 gap-[calc(16_*_var(--ev-s))] sm:grid-cols-3">
            {badges.map((badge) => {
              const accent = accentFor(badge.unitName)
              return (
                <li
                  key={badge.key}
                  data-badge={badge.key}
                  className={`${LEARNER_CARD} flex flex-col items-center p-[calc(16_*_var(--ev-s))] text-center`}
                >
                  <span
                    className={`flex h-[calc(64_*_var(--ev-s))] w-[calc(64_*_var(--ev-s))] items-center justify-center rounded-full ${ACCENT_BG[accent]} text-white shadow-ev-sm`}
                  >
                    <Star className="h-[calc(32_*_var(--ev-s))] w-[calc(32_*_var(--ev-s))] fill-current" aria-hidden />
                  </span>
                  <p className="mt-[calc(12_*_var(--ev-s))] text-base font-black leading-tight text-ev-ink">{badge.unitName}</p>
                  <p className={`mt-[calc(4_*_var(--ev-s))] rounded-full px-[calc(8_*_var(--ev-s))] py-[calc(2_*_var(--ev-s))] text-[max(15px,calc(11_*_var(--ev-s)))] font-bold ${ACCENT_TINT[accent]}`}>
                    {badge.subjectName}
                  </p>
                </li>
              )
            })}
          </ul>
        )}

        {badges.length > 0 ? (
          <div className="relative mt-[calc(32_*_var(--ev-s))] overflow-hidden rounded-ev-lg bg-ev-pink p-[calc(20_*_var(--ev-s))] text-white shadow-ev-card">
            <p className="relative z-10 max-w-[62%] text-2xl font-black leading-tight">Nice work — keep going on your path.</p>
            <div className="pointer-events-none absolute -bottom-6 -right-3 h-[calc(144_*_var(--ev-s))] w-[calc(144_*_var(--ev-s))]" aria-hidden>
              <LazyLottie animationKey="happyBoy" style={{ width: '100%', height: '100%' }} />
            </div>
          </div>
        ) : null}
      </StaggeredEntry>
    </LearnerPage>
  )
}

/* ---------- Grades 1 to 3: engine map ---------- */

const CARD_BASE =
  'flex min-h-[calc(240_*_var(--ev-s))] min-w-0 flex-col items-center justify-center rounded-[calc(14_*_var(--ev-s))] p-3 text-center sm:p-[calc(16_*_var(--ev-s))]'

const Sparkle = ({ className, delay }: { className: string; delay: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className={`bd-twinkle pointer-events-none absolute ${className}`}
    style={{ animationDelay: delay }}
  >
    <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" fill="#F9C97C" />
  </svg>
)

const isDone = (s: PathMapSection) => s.total > 0 && s.done === s.total

const EngineBadgesView = ({ sections, currentId }: { sections: PathMapSection[]; currentId: string | null }) => {
  const won = sections.filter(isDone).length
  const total = sections.length
  const byCur = currentId ? sections.findIndex((s) => s.steps.some((st) => st.id === currentId)) : -1
  const curIdx = byCur >= 0 && !isDone(sections[byCur]) ? byCur : sections.findIndex((s) => s.done < s.total)
  const current = curIdx >= 0 ? sections[curIdx] : null

  return (
    <div className="w-full space-y-[calc(16_*_var(--ev-s))]">
      <div
        className="relative flex flex-col items-stretch gap-3 overflow-hidden rounded-[calc(16_*_var(--ev-s))] px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-[calc(24_*_var(--ev-s))] sm:px-[calc(32_*_var(--ev-s))] sm:py-[calc(16_*_var(--ev-s))] min-h-[calc(96_*_var(--ev-s))]"
        style={{ background: '#05BE55', boxShadow: '0 1px 2px rgba(0,0,0,.04)' }}
      >
        <Sparkle className="hidden sm:block left-[66%] top-3 h-[calc(24_*_var(--ev-s))] w-[calc(24_*_var(--ev-s))]" delay="0s" />
        <Sparkle className="hidden sm:block bottom-2 left-[78%] h-[calc(20_*_var(--ev-s))] w-[calc(20_*_var(--ev-s))]" delay="0.9s" />
        <Sparkle className="hidden sm:block right-3 top-2 h-[calc(28_*_var(--ev-s))] w-[calc(28_*_var(--ev-s))]" delay="1.6s" />
        <div className="relative min-w-0">
          <h1 className="text-[max(15px,calc(28_*_var(--ev-s)))] font-extrabold leading-tight text-[var(--gradia-ink)]" style={TITLE_FONT}>
            {won === 0 ? 'Your first badge is waiting!' : `${won} ${won === 1 ? 'badge' : 'badges'} won!`}
          </h1>
          <p className="mt-[calc(4_*_var(--ev-s))] text-[max(15px,calc(17_*_var(--ev-s)))] text-[var(--gradia-ink)]" style={TEXT_FONT}>
            {current ? `Finish ${current.title} to win the next one.` : 'You won every badge. Well done.'}
          </p>
        </div>
        <div className="relative flex w-full items-center gap-[calc(16_*_var(--ev-s))] sm:w-auto">
          <div
            className="h-[calc(16_*_var(--ev-s))] w-full overflow-hidden rounded-full sm:w-[calc(260_*_var(--ev-s))] sm:max-w-full"
            style={{ background: 'rgba(255,255,255,.22)' }}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={won}
            aria-label="Badges won"
          >
            <div className="h-full rounded-full bg-[#FFC81E]" style={{ width: `${total ? (won / total) * 100 : 0}%` }} />
          </div>
          <span className="whitespace-nowrap text-[max(15px,calc(22_*_var(--ev-s)))] font-semibold text-[var(--gradia-ink)]" style={TITLE_FONT}>
            {won} of {total}
          </span>
        </div>
      </div>

      <ul data-badge-collection="true" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-[calc(16_*_var(--ev-s))] xl:grid-cols-4">
        {sections.map((s, i) => {
          if (isDone(s)) {
            return (
              <li
                key={s.key}
                data-badge={s.key}
                className={`${CARD_BASE} border border-[#E7E5E4] bg-white shadow-[0_1px_2px_rgba(0,0,0,.04)]`}
              >
                <span
                  className="relative flex h-[88px] w-[88px] sm:h-[calc(120_*_var(--ev-s))] sm:w-[calc(120_*_var(--ev-s))] items-center justify-center overflow-hidden rounded-full"
                  style={{
                    background: i % 2 ? '#E7F9EE' : '#FEF6E9',
                    border: '4px solid #fff',
                    outline: '1px solid #E7E5E4',
                  }}
                >
                  <SectionSticker k={s.key} />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
                    <span
                      className="jm-sheen absolute inset-y-0 w-1/3"
                      style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.7), transparent)' }}
                    />
                  </span>
                </span>
                <h2 className="mt-[calc(16_*_var(--ev-s))] text-[max(15px,calc(17_*_var(--ev-s)))] font-semibold leading-tight text-[#14111F]" style={TITLE_FONT}>
                  {s.title}
                </h2>
              </li>
            )
          }
          if (i === curIdx) {
            const pct = s.total ? (s.done / s.total) * 100 : 0
            return (
              <li key={s.key} data-badge={s.key} className={`${CARD_BASE} border border-dashed border-[#D2F0DF] bg-[#FEF6E9]`}>
                <span className="flex h-[88px] w-[88px] sm:h-[calc(120_*_var(--ev-s))] sm:w-[calc(120_*_var(--ev-s))] items-center justify-center rounded-full border-2 border-dashed border-[#F9C97C] bg-white/70">
                  <Lock size={44} color="#F9C97C" strokeWidth={2.6} aria-hidden="true" />
                </span>
                <h2 className="mt-[calc(16_*_var(--ev-s))] text-[max(15px,calc(17_*_var(--ev-s)))] font-semibold leading-tight text-[#14111F]" style={TITLE_FONT}>
                  {s.title}
                </h2>
                <div className="mt-[calc(12_*_var(--ev-s))] h-[calc(12_*_var(--ev-s))] w-full max-w-[180px] overflow-hidden rounded-full bg-white">
                  <div className="h-full rounded-full bg-[#FFC81E]" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-[calc(8_*_var(--ev-s))] text-[max(15px,calc(15_*_var(--ev-s)))] text-[#5F5C6E]" style={TEXT_FONT}>
                  {s.done} of {s.total} done
                </p>
              </li>
            )
          }
          return (
            <li key={s.key} data-badge={s.key} className={`${CARD_BASE} border border-dashed border-[#D2F0DF] bg-white`}>
              <span className="flex h-[88px] w-[88px] sm:h-[calc(120_*_var(--ev-s))] sm:w-[calc(120_*_var(--ev-s))] items-center justify-center rounded-full bg-[#E7F9EE]">
                <Lock size={44} color="#6C727F" strokeWidth={2.6} aria-hidden="true" />
              </span>
              <h2 className="mt-[calc(16_*_var(--ev-s))] text-[max(15px,calc(17_*_var(--ev-s)))] font-semibold leading-tight text-[#5F5C6E]" style={TITLE_FONT}>
                {s.title}
              </h2>
              <p className="mt-[calc(8_*_var(--ev-s))] text-[max(15px,calc(15_*_var(--ev-s)))] text-[#5F5C6E]" style={TEXT_FONT}>
                Coming up
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const EngineBadges = () => {
  const { data, loading, error, outOfScope, refetch } = useLearnerPathMap()
  if (outOfScope) return <LegacyBadges />
  return (
    <LearnerPage>
      {loading && !data ? (
        <div aria-busy="true" aria-label="Loading your badges" className="space-y-[calc(24_*_var(--ev-s))]">
          <div className="h-[calc(120_*_var(--ev-s))] animate-pulse rounded-[calc(14_*_var(--ev-s))] bg-[#E7F9EE]" />
          <div className="grid grid-cols-2 gap-[calc(16_*_var(--ev-s))] sm:grid-cols-3 xl:grid-cols-4">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="min-h-[calc(240_*_var(--ev-s))] animate-pulse rounded-[calc(14_*_var(--ev-s))] bg-[#E7F9EE]" />
            ))}
          </div>
        </div>
      ) : error || !data ? (
        <JourneyError onRetry={refetch} />
      ) : (
        <EngineBadgesView sections={data.sections} currentId={data.currentStepId} />
      )}
    </LearnerPage>
  )
}

export const LearnerBadges = () => {
  const grade = useAuthStore((s) => s.user)?.grade
  return isGrade1to3(grade) ? <EngineBadges /> : <LegacyBadges />
}
