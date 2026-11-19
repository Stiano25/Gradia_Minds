import {
  STATE_CLASS,
  STATE_LABEL,
  type LearnerReport,
  type LearnerReportStep,
  type PhaseTally,
} from '@/lib/learnerReport'

const shortDate = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString() : '—')
const phaseText = (p: PhaseTally) =>
  p.enough && p.percentRight != null ? `${p.percentRight}% (${p.correct} of ${p.answers})` : p.answers ? `${p.answers} answers, too few to judge` : 'No answers'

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
}) => (
  <div
    className={`rounded-xl border p-4 ${
      tone === 'strength' ? 'border-emerald-100 bg-emerald-50/60' : 'border-brand-purple-10 bg-brand-purple-10/60'
    }`}
  >
    <h3 className="text-sm font-semibold text-brand-ink mb-2">{title}</h3>
    {steps.length === 0 ? (
      <p className="text-sm text-adm-muted">{empty}</p>
    ) : (
      <ul className="space-y-3">
        {steps.map((step) => (
          <li key={step.stepId} className="bg-white rounded-xl px-3 py-2.5 border border-white">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-brand-ink">{step.name}</p>
              {step.state && (
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATE_CLASS[step.state]}`}>
                  {STATE_LABEL[step.state]}
                </span>
              )}
            </div>
            <p className="text-[12px] text-adm-muted mt-0.5">
              {step.strand} · {step.accuracyPercent != null ? `${step.accuracyPercent}% right` : 'no score'} · {step.answers}{' '}
              {step.answers === 1 ? 'answer' : 'answers'} · last seen {shortDate(step.lastSeen)}
            </p>
            {step.note && <p className="text-[12px] text-brand-ink/80 mt-1">{step.note}</p>}
          </li>
        ))}
      </ul>
    )}
  </div>
)

export const LearnerReportCard = ({ report }: { report: LearnerReport }) => {
  const s = report.summary
  const strands = (report.strandBreakdown || []).filter((x) => x.stepsTotal > 0 || x.stepsStarted > 0)
  const steady = report.steady || []
  const why = report.knowsWhy
  const parentHelp = report.parentHelp || []

  return (
    <article className="learner-report-card bg-white border border-adm-line rounded-xl p-5 sm:p-6 print:border print:rounded-none print:shadow-none print:break-after-page">
      <header className="mb-4 pb-4 border-b border-adm-line">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-adm-muted">Learner report</p>
        <h2 className="text-xl font-semibold text-brand-ink">{report.learner.name || 'Learner'}</h2>
        <p className="text-sm text-adm-muted">
          {report.learner.grade ? `Grade ${report.learner.grade}` : 'No grade set'}
          {report.learner.email ? ` · ${report.learner.email}` : ''}
          {report.generatedAt ? ` · ${new Date(report.generatedAt).toLocaleDateString()}` : ''}
        </p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Steps finished', value: `${s.stepsFinished} of ${s.stepsTotal}` },
          { label: 'Strengths', value: String(s.strengthsCount) },
          { label: 'Needs help', value: String(s.weaknessesCount) },
          { label: 'Accuracy', value: s.accuracyPercent != null ? `${s.accuracyPercent}%` : '—' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl bg-adm-surface border border-adm-line p-3">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-adm-muted leading-tight">{stat.label}</p>
            <p className="text-2xl font-semibold text-brand-ink mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {s.attemptCount === 0 && <p className="text-sm text-adm-muted mb-5">No answers yet.</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <StepList title="Strengths" empty="No strong skills yet." steps={report.strengths} tone="strength" />
        <StepList title="Needs help" empty="Nothing needs help right now." steps={report.weaknesses} tone="weakness" />
      </div>

      {steady.length > 0 && (
        <div className="mb-5">
          <h3 className="text-sm font-semibold text-brand-ink mb-2">Getting there</h3>
          <ul className="flex flex-wrap gap-2">
            {steady.map((step) => (
              <li key={step.stepId} className="px-2.5 py-1 rounded-full bg-slate-50 border border-adm-line text-xs text-brand-ink">
                {step.name}
                {step.accuracyPercent != null ? ` · ${step.accuracyPercent}%` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-5">
        <h3 className="text-sm font-semibold text-brand-ink mb-2">By topic</h3>
        {strands.length === 0 ? (
          <p className="text-sm text-adm-muted">No answers yet.</p>
        ) : (
          <ul className="space-y-3">
            {strands.map((strand) => {
              const donePct = strand.stepsTotal ? Math.round((strand.stepsFinished / strand.stepsTotal) * 100) : 0
              const counts = Object.entries(strand.states).filter(([, n]) => (n || 0) > 0)
              return (
                <li key={strand.key}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-brand-ink">{strand.title}</span>
                    <span className="text-adm-muted">
                      {strand.stepsFinished} of {strand.stepsTotal} finished
                      {strand.accuracyPercent != null ? ` · ${strand.accuracyPercent}% right` : ''}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 mt-1 overflow-hidden">
                    <div className="h-full bg-brand-purple" style={{ width: `${donePct}%` }} />
                  </div>
                  {counts.length > 0 && (
                    <p className="text-[12px] text-adm-muted mt-1">
                      {counts.map(([state, n]) => `${n} ${STATE_LABEL[state as keyof typeof STATE_LABEL].toLowerCase()}`).join(' · ')}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="mb-5">
        <h3 className="text-sm font-semibold text-brand-ink mb-2">Knows why</h3>
        {why.rightCount === 0 && why.stepsAsked === 0 ? (
          <p className="text-sm text-adm-muted">No “why” questions answered yet.</p>
        ) : (
          <>
            <p className="text-sm text-brand-ink">
              Answered {why.rightCount} “why” {why.rightCount === 1 ? 'question' : 'questions'} right, across {why.stepsAsked}{' '}
              {why.stepsAsked === 1 ? 'skill' : 'skills'}.
            </p>
            {why.steps.length > 0 && (
              <ul className="mt-2 space-y-1">
                {why.steps.map((step) => (
                  <li key={step.stepId} className="flex items-center justify-between text-sm">
                    <span className="text-brand-ink">{step.name}</span>
                    <span className="text-adm-muted">{step.rightCount} right</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      {parentHelp.length > 0 && (
        <div className="mb-5">
          <h3 className="text-sm font-semibold text-brand-ink mb-2">Parent help (before and after)</h3>
          <ul className="space-y-2">
            {parentHelp.map((item) => (
              <li key={item.stepId} className="rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2">
                <p className="text-sm font-semibold text-brand-ink">{item.label}</p>
                <p className="text-[12px] text-adm-muted">Before it was flagged: {phaseText(item.phases.A)}</p>
                <p className="text-[12px] text-adm-muted">Flagged, parent not yet opened: {phaseText(item.phases.B)}</p>
                <p className="text-[12px] text-adm-muted">After the parent opened it: {phaseText(item.phases.C)}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-brand-ink mb-2">Recent activities</h3>
        {report.recentActivities.length === 0 ? (
          <p className="text-sm text-adm-muted">No answers yet.</p>
        ) : (
          <ul className="space-y-2">
            {report.recentActivities.map((a, i) => (
              <li key={`${a.stepId}-${a.at}-${i}`} className="flex items-center justify-between gap-3 rounded-xl border border-adm-line px-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand-ink truncate">{a.name}</p>
                  <p className="text-[12px] text-adm-muted">{shortDate(a.at)}</p>
                </div>
                <span className="text-sm font-semibold text-brand-purple shrink-0">
                  {a.correct} of {a.total}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
