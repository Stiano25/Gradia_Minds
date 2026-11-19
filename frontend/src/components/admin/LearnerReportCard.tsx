import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle, Lifebuoy } from '@phosphor-icons/react'
import { Panel, RollingNumber, StatusPill, motionTokens } from '@/components/admin/ui'
import {
  STATE_LABEL,
  type LearnerReport,
  type LearnerReportStep,
  type PhaseTally,
  type StepState,
} from '@/lib/learnerReport'

const shortDate = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString() : '—')
const phaseText = (p: PhaseTally) =>
  p.enough && p.percentRight != null ? `${p.percentRight}% (${p.correct} of ${p.answers})` : p.answers ? `${p.answers} answers, too few to judge` : 'No answers'

/** Soft state tones. No red or amber: help is Sky, success is Mint. The label always carries the meaning too. */
const STATE_TONE: Record<StepState, 'success' | 'info' | 'neutral' | 'muted'> = {
  Secure: 'success',
  Mastered: 'success',
  Almost: 'neutral',
  Building: 'muted',
  Struggling: 'info',
  Stuck: 'info',
}

const SubTitle = ({ children }: { children: string }) => (
  <h3 className="mb-3 font-display text-[17px] font-semibold text-brand-ink">{children}</h3>
)

const StepList = ({
  title,
  empty,
  steps,
  tone,
}: {
  title: string
  empty: string
  steps: LearnerReportStep[]
  tone: 'strength' | 'weakness'
}) => {
  const strength = tone === 'strength'
  const Icon = strength ? CheckCircle : Lifebuoy
  return (
    <div className={`rounded-[18px] p-5 ${strength ? 'bg-tint-mint/60' : 'bg-tint-sky/60'}`}>
      <h3
        className={`mb-4 flex items-center gap-2 font-display text-[17px] font-semibold ${
          strength ? 'text-deep-mint' : 'text-deep-sky'
        }`}
      >
        <Icon size={22} weight="fill" aria-hidden />
        {title}
        <span className="tnum ml-auto rounded-full bg-white/80 px-2.5 py-0.5 text-[13px] font-medium">{steps.length}</span>
      </h3>
      {steps.length === 0 ? (
        <p className="text-[15px] text-adm-muted">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {steps.map((step) => (
            <li key={step.stepId} className="adm-lift rounded-[14px] bg-white px-4 py-3.5 shadow-adm-card">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[15px] font-semibold leading-snug text-brand-ink">{step.name}</p>
                {step.state && <StatusPill tone={STATE_TONE[step.state]}>{STATE_LABEL[step.state]}</StatusPill>}
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-adm-muted">
                {step.strand} · {step.accuracyPercent != null ? `${step.accuracyPercent}% right` : 'no score'} · {step.answers}{' '}
                {step.answers === 1 ? 'answer' : 'answers'} · last seen {shortDate(step.lastSeen)}
              </p>
              {step.note && <p className="mt-1.5 text-[14px] leading-relaxed text-brand-ink/80">{step.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export const LearnerReportCard = ({ report }: { report: LearnerReport }) => {
  const reduce = useReducedMotion()
  const s = report.summary
  const strands = (report.strandBreakdown || []).filter((x) => x.stepsTotal > 0 || x.stepsStarted > 0)
  const steady = report.steady || []
  const why = report.knowsWhy
  const parentHelp = report.parentHelp || []
  const recent = report.recentActivities || []

  const rise = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { ...motionTokens.spring, delay: i * 0.04 },
        }

  const stats: { label: string; value: string | number; tint: string }[] = [
    { label: `Steps finished (of ${s.stepsTotal})`, value: s.stepsFinished, tint: 'bg-tint-sky' },
    { label: 'Strengths', value: s.strengthsCount, tint: 'bg-tint-mint' },
    { label: 'Needs help', value: s.weaknessesCount, tint: 'bg-white' },
    { label: 'Accuracy', value: s.accuracyPercent != null ? `${s.accuracyPercent}%` : '—', tint: 'bg-tint-sun' },
  ]

  return (
    <article className="learner-report-card space-y-8 print:break-after-page">
      <motion.header {...rise(0)}>
        <p className="text-[13px] font-medium uppercase tracking-wide text-adm-muted">Learner report</p>
        <h2 className="mt-1 font-display text-[28px] font-bold leading-tight text-brand-ink">{report.learner.name || 'Learner'}</h2>
        <p className="mt-1 text-[15px] text-adm-muted">
          {report.learner.grade ? `Grade ${report.learner.grade}` : 'No grade set'}
          {report.learner.email ? ` · ${report.learner.email}` : ''}
          {report.generatedAt ? ` · ${new Date(report.generatedAt).toLocaleDateString()}` : ''}
        </p>
      </motion.header>

      <motion.div className="grid grid-cols-2 gap-3 lg:grid-cols-4" {...rise(1)}>
        {stats.map((stat) => (
          <div key={stat.label} className={`adm-lift rounded-[16px] p-4 shadow-adm-card sm:p-5 ${stat.tint}`}>
            <p className="text-[13px] text-brand-ink/70">{stat.label}</p>
            <p className="tnum mt-1.5 font-display text-[28px] font-semibold leading-none text-brand-ink">
              <RollingNumber value={stat.value} />
            </p>
          </div>
        ))}
      </motion.div>

      {s.attemptCount === 0 && <p className="text-[15px] text-adm-muted">No answers yet.</p>}

      <motion.div className="grid grid-cols-1 gap-5 xl:grid-cols-2" {...rise(2)}>
        <StepList title="Strengths" empty="No strong skills yet." steps={report.strengths} tone="strength" />
        <StepList title="Needs help" empty="Nothing needs help right now." steps={report.weaknesses} tone="weakness" />
      </motion.div>

      {steady.length > 0 && (
        <motion.section {...rise(3)}>
          <SubTitle>Getting there</SubTitle>
          <ul className="flex flex-wrap gap-2">
            {steady.map((step) => (
              <li key={step.stepId} className="rounded-full bg-brand-purple-10 px-3.5 py-1.5 text-[14px] text-brand-ink">
                {step.name}
                {step.accuracyPercent != null ? ` · ${step.accuracyPercent}%` : ''}
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      <motion.section {...rise(4)}>
        <SubTitle>By topic</SubTitle>
        {strands.length === 0 ? (
          <p className="text-[15px] text-adm-muted">No answers yet.</p>
        ) : (
          <Panel>
            <ul className="space-y-5">
              {strands.map((strand) => {
                const donePct = strand.stepsTotal ? Math.round((strand.stepsFinished / strand.stepsTotal) * 100) : 0
                const counts = Object.entries(strand.states).filter(([, n]) => (n || 0) > 0)
                return (
                  <li key={strand.key}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[15px]">
                      <span className="font-semibold text-brand-ink">{strand.title}</span>
                      <span className="tnum text-[13px] text-adm-muted">
                        {strand.stepsFinished} of {strand.stepsTotal} finished
                        {strand.accuracyPercent != null ? ` · ${strand.accuracyPercent}% right` : ''}
                      </span>
                    </div>
                    <div
                      className="mt-2 h-2 overflow-hidden rounded-full bg-adm-line"
                      role="img"
                      aria-label={`${strand.stepsFinished} of ${strand.stepsTotal} finished`}
                    >
                      <motion.div
                        className="h-2 w-full rounded-full bg-brand-purple"
                        style={{ originX: 0 }}
                        initial={reduce ? false : { scaleX: 0 }}
                        animate={{ scaleX: donePct / 100 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: motionTokens.ease.enter, delay: 0.15 }}
                      />
                    </div>
                    {counts.length > 0 && (
                      <p className="mt-1.5 text-[13px] text-adm-muted">
                        {counts.map(([state, n]) => `${n} ${STATE_LABEL[state as StepState].toLowerCase()}`).join(' · ')}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          </Panel>
        )}
      </motion.section>

      <motion.section {...rise(5)}>
        <SubTitle>Knows why</SubTitle>
        {why.rightCount === 0 && why.stepsAsked === 0 ? (
          <p className="text-[15px] text-adm-muted">No “why” questions answered yet.</p>
        ) : (
          <Panel>
            <p className="text-[15px] leading-relaxed text-brand-ink">
              Answered {why.rightCount} “why” {why.rightCount === 1 ? 'question' : 'questions'} right, across {why.stepsAsked}{' '}
              {why.stepsAsked === 1 ? 'skill' : 'skills'}.
            </p>
            {why.steps.length > 0 && (
              <ul className="mt-3 divide-y divide-adm-line">
                {why.steps.map((step) => (
                  <li key={step.stepId} className="flex items-center justify-between gap-3 py-2 text-[15px]">
                    <span className="text-brand-ink">{step.name}</span>
                    <span className="tnum text-adm-muted">{step.rightCount} right</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </motion.section>

      {parentHelp.length > 0 && (
        <motion.section {...rise(6)}>
          <SubTitle>Parent help (before and after)</SubTitle>
          <ul className="space-y-3">
            {parentHelp.map((item) => (
              <li key={item.stepId} className="rounded-[16px] bg-tint-sky/60 px-4 py-3.5">
                <p className="text-[15px] font-semibold text-brand-ink">{item.label}</p>
                <p className="mt-1 text-[14px] text-adm-muted">Before it was flagged: {phaseText(item.phases.A)}</p>
                <p className="text-[14px] text-adm-muted">Flagged, parent not yet opened: {phaseText(item.phases.B)}</p>
                <p className="text-[14px] text-adm-muted">After the parent opened it: {phaseText(item.phases.C)}</p>
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      <motion.section {...rise(7)}>
        <SubTitle>Recent activities</SubTitle>
        {recent.length === 0 ? (
          <p className="text-[15px] text-adm-muted">No answers yet.</p>
        ) : (
          <ul className="space-y-2">
            {recent.map((a, i) => (
              <li
                key={`${a.stepId}-${a.at}-${i}`}
                className="adm-lift flex items-center justify-between gap-3 rounded-[14px] bg-white px-4 py-3 shadow-adm-card"
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-brand-ink">{a.name}</p>
                  <p className="text-[13px] text-adm-muted">{shortDate(a.at)}</p>
                </div>
                <span className="tnum shrink-0 text-[15px] font-semibold text-brand-purple">
                  {a.correct} of {a.total}
                </span>
              </li>
            ))}
          </ul>
        )}
      </motion.section>
    </article>
  )
}
