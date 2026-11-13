import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChatText, Sparkle, X } from '@phosphor-icons/react'
import { api, type SkillMapStep, type StepContent, type StepContentItem, type StepContentRow, type StepPreview } from '@/lib/api'
import { toast } from '@/store/useToastStore'
import {
  Button, DataTable, EmptyState, Field, Notice, PageHeader, Panel, SectionTitle, SelectInput, StatusPill, TextArea, TextInput,
  type Column,
} from '@/components/admin/ui'

type Status = 'none' | 'draft' | 'approved'
type ApiError = Error & { problems?: string[] }

const KIND_TONE = { core: 'neutral', added: 'info', stretch: 'warning' } as const
const STATUS_TONE = { none: 'muted', draft: 'warning', approved: 'success' } as const
const STATUS_LABEL = { none: 'None', draft: 'Draft', approved: 'Approved' } as const

const statusOf = (item?: StepContentItem): Status => {
  if (item?.latest?.status === 'draft') return 'draft'
  if (item?.approved) return 'approved'
  return 'none'
}

const stageLabel = (s: SkillMapStep['stages'][number]) =>
  s.kind === 'word' ? `Word problem (${s.storyType ?? ''})` : `${s.tool ?? s.kind}`

const stageName = (step: SkillMapStep | null, i: number) => {
  const s = step?.stages[i]
  return s ? stageLabel(s) : `Stage ${i + 1}`
}

const clone = (c: StepContent): StepContent => JSON.parse(JSON.stringify(c))

const needsStories = (s: SkillMapStep) => s.stages.some((x) => x.kind === 'word')

/** Read-only view of the stories of one version (an old version may also hold Show me and why words; they are no longer used). */
const ContentView = ({ content }: { content: StepContent }) => (
  <div className="space-y-3 text-[14px]">
    {content.stories?.length ? (
      <div>
        <p className="font-medium">Stories</p>
        <ul className="space-y-1.5">
          {content.stories.map((s, i) => (
            <li key={i} className="rounded-xl bg-adm-surface px-3 py-2">
              <span className="text-adm-muted">{s.setting} · {s.names.join(' and ')} · {s.thing}</span>
              <br />
              {s.sentence}
            </li>
          ))}
        </ul>
      </div>
    ) : (
      <p className="text-adm-muted">No stories in this version.</p>
    )}
  </div>
)

/** What the engine writes itself: the Show me lines per stage (sample numbers, seed 1) and the why words. Read only. */
const EnginePreview = ({ step }: { step: SkillMapStep }) => {
  const [preview, setPreview] = useState<StepPreview | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    setPreview(null)
    setError('')
    api.admin
      .getStepPreview(step.id)
      .then((p) => { if (live) setPreview(p) })
      .catch((err) => { if (live) setError(err instanceof Error ? err.message : 'Could not load the preview.') })
    return () => { live = false }
  }, [step.id])
  if (error) return <Notice tone="danger">{error}</Notice>
  if (!preview) return <p className="text-[14px] text-adm-muted">Loading what the engine writes...</p>
  return (
    <div className="space-y-3 text-[14px]">
      {preview.stages.map((st) => (
        <div key={st.stageIndex} className="rounded-xl bg-adm-surface p-3">
          <p className="text-[13px] font-medium">Show me: {stageName(step, st.stageIndex)}</p>
          {st.narration ? (
            <>
              <p>{st.narration.intro}</p>
              <ul className="mt-1 list-disc pl-5 text-adm-muted">
                {st.narration.lines.map((l, i) => <li key={i}>{l}</li>)}
              </ul>
            </>
          ) : (
            <p className="text-adm-muted">No sample available.</p>
          )}
          {st.problems.length > 0 && <p className="mt-1 text-[12px] text-deep-coral">{st.problems.join('; ')}</p>}
        </div>
      ))}
      {preview.why && (
        <div className="rounded-xl bg-adm-surface p-3">
          <p className="text-[13px] font-medium">Why question</p>
          <p>{preview.why.childPrompt}</p>
          <p className="text-adm-muted">{preview.why.explanation}</p>
        </div>
      )}
      <p className="text-[12px] text-adm-muted">The engine writes these itself from each tool's steps and each decision's rule. They use sample numbers and cannot be edited here.</p>
    </div>
  )
}

const Editor = ({
  row, onChanged,
}: { row: StepContentRow; onChanged: () => Promise<void> }) => {
  // Only the stories are edited. Old drafts may still carry showMe and why; they are dropped here and on save.
  const upgrade = (c: StepContent): StepContent => ({ stories: clone(c).stories ?? [] })
  const [form, setForm] = useState<StepContent>(() => upgrade(row.content))
  const [saved, setSaved] = useState<StepContent>(() => upgrade(row.content))
  const [busy, setBusy] = useState<'' | 'save' | 'approve' | 'reject'>('')
  const [problems, setProblems] = useState<string[]>([])
  const dirty = JSON.stringify(form) !== JSON.stringify(saved)

  const fail = (err: unknown, title: string) => {
    const e = err as ApiError
    setProblems(e.problems?.length ? e.problems : [e.message || title])
    toast.error(e.message || title, title)
  }

  const save = async () => {
    setBusy('save')
    setProblems([])
    try {
      const res = await api.admin.updateStepContent(row.id, form)
      setForm(upgrade(res.row.content))
      setSaved(upgrade(res.row.content))
      toast.success('Draft saved.', 'Saved')
      await onChanged()
    } catch (err) {
      fail(err, 'Could not save')
    } finally {
      setBusy('')
    }
  }
  const act = async (kind: 'approve' | 'reject') => {
    setBusy(kind)
    setProblems([])
    try {
      if (kind === 'approve') await api.admin.approveStepContent(row.id)
      else await api.admin.rejectStepContent(row.id)
      toast.success(kind === 'approve' ? 'Approved. Children will see these stories.' : 'Draft rejected.', kind === 'approve' ? 'Approved' : 'Rejected')
      await onChanged()
    } catch (err) {
      fail(err, kind === 'approve' ? 'Could not approve' : 'Could not reject')
    } finally {
      setBusy('')
    }
  }

  const setStory = (i: number, patch: Partial<NonNullable<StepContent['stories']>[number]>) =>
    setForm((f) => ({ ...f, stories: (f.stories ?? []).map((s, k) => (k === i ? { ...s, ...patch } : s)) }))
  return (
    <div className="space-y-4">
      {problems.length > 0 && (
        <Notice tone="danger">
          <p className="font-medium">This cannot be saved yet:</p>
          <ul className="mt-1 list-disc pl-5">{problems.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </Notice>
      )}
      {form.stories && form.stories.length > 0 && (
        <div className="space-y-3">
          <p className="text-[13px] font-medium">Stories (the sentence must contain {'{a}'} and {'{b}'})</p>
          {form.stories.map((s, i) => (
            <div key={i} className="space-y-2 rounded-xl bg-adm-surface p-3">
              <Field label={`Story ${i + 1} setting`}>
                <TextInput value={s.setting} onChange={(e) => setStory(i, { setting: e.target.value })} />
              </Field>
              <div className="grid gap-2 sm:grid-cols-3">
                <Field label="Name 1">
                  <TextInput value={s.names[0] ?? ''} onChange={(e) => setStory(i, { names: [e.target.value, s.names[1] ?? ''] })} />
                </Field>
                <Field label="Name 2">
                  <TextInput value={s.names[1] ?? ''} onChange={(e) => setStory(i, { names: [s.names[0] ?? '', e.target.value] })} />
                </Field>
                <Field label="Thing (plural)">
                  <TextInput value={s.thing} onChange={(e) => setStory(i, { thing: e.target.value })} />
                </Field>
              </div>
              <Field label="Sentence">
                <TextArea rows={2} value={s.sentence} onChange={(e) => setStory(i, { sentence: e.target.value })} />
              </Field>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => void save()} loading={busy === 'save'} disabled={!dirty || !!busy}>Save</Button>
        <Button onClick={() => void act('approve')} loading={busy === 'approve'} disabled={dirty || !!busy}>Approve</Button>
        <Button variant="danger" onClick={() => void act('reject')} loading={busy === 'reject'} disabled={!!busy}>Reject</Button>
        {dirty && <span className="text-[13px] text-adm-muted">Save your edits before approving.</span>}
      </div>
      <p className="text-[12px] text-adm-muted">Version {row.version}{row.provider ? ` · written by ${row.provider}` : ''}</p>
    </div>
  )
}

export const AdminStepContent = () => {
  const [steps, setSteps] = useState<SkillMapStep[]>([])
  const [items, setItems] = useState<Record<string, StepContentItem>>({})
  const [grade, setGrade] = useState(1)
  const [subStrand, setSubStrand] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [generating, setGenerating] = useState<string[]>([])
  const [problems, setProblems] = useState<Record<string, string[]>>({})

  useEffect(() => {
    api.admin
      .getSkillMap()
      .then((r) => setSteps(r.steps))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load the skill map.'))
  }, [])

  const subStrands = useMemo(
    () => [...new Set(steps.filter((s) => s.grade === grade).map((s) => s.subStrand))],
    [steps, grade]
  )
  useEffect(() => {
    if (subStrands.length && !subStrands.includes(subStrand)) setSubStrand(subStrands[0])
  }, [subStrands, subStrand])

  const rows = useMemo(
    () => steps.filter((s) => s.grade === grade && s.subStrand === subStrand),
    [steps, grade, subStrand]
  )
  const teachable = rows.filter((s) => s.stages.length > 0 && needsStories(s))

  const reload = useCallback(async () => {
    if (!subStrand) return
    try {
      const res = await api.admin.listStepContent({ grade, subStrand })
      setItems(Object.fromEntries(res.items.map((i) => [i.stepId, i])))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load step content.')
    } finally {
      setLoading(false)
    }
  }, [grade, subStrand])

  useEffect(() => {
    setSelected(null)
    if (subStrand) {
      setLoading(true)
      void reload()
    }
  }, [reload, subStrand])

  const runGenerate = async (ids: string[], body: Parameters<typeof api.admin.generateStepContent>[0]) => {
    setGenerating((g) => [...g, ...ids])
    try {
      const res = await api.admin.generateStepContent(body)
      const bad = res.results.filter((r) => !r.ok)
      const written = res.results.filter((r) => r.ok && !r.skipped)
      setProblems((p) => {
        const next = { ...p }
        for (const r of res.results) {
          if (r.ok) delete next[r.stepId]
          else next[r.stepId] = r.problems?.length ? r.problems : ['The words did not pass the checks.']
        }
        return next
      })
      if (bad.length) toast.error(`${bad.length} of ${res.results.length} step(s) failed. See the table.`, 'Some steps failed')
      else if (!written.length) toast.success('No stories needed: the engine writes these steps itself.', 'Nothing to generate')
      else toast.success(`Wrote ${written.length} draft(s).`, 'Generated')
      await reload()
    } catch (err) {
      const e = err as ApiError
      setProblems((p) => ({ ...p, ...Object.fromEntries(ids.map((id) => [id, e.problems?.length ? e.problems : [e.message || 'Generation failed']])) }))
      toast.error(e.message || 'Generation failed', 'Generate failed')
    } finally {
      setGenerating((g) => g.filter((x) => !ids.includes(x)))
    }
  }

  const columns: Column<SkillMapStep>[] = [
    { key: 'id', header: 'Step', render: (s) => <span className="tnum font-medium">{s.id}</span> },
    {
      key: 'title',
      header: 'Title',
      render: (s) => (
        <div className="min-w-0">
          <p className="font-medium">{s.title}</p>
          {problems[s.id] && (
            <ul className="mt-1 list-disc pl-5 text-[12px] text-deep-coral">
              {problems[s.id].map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          )}
        </div>
      ),
    },
    { key: 'kind', header: 'Kind', render: (s) => <StatusPill tone={KIND_TONE[s.kind] ?? 'neutral'}>{s.kind}</StatusPill> },
    { key: 'gap', header: 'Gap note', render: (s) => <span className="text-[13px] text-adm-muted">{s.gap || (s.stages.length ? '' : 'No engine tool yet')}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (s) => {
        if (!s.stages.length) return <span className="text-adm-muted">n/a</span>
        if (!needsStories(s)) return <StatusPill tone="info">Engine-written</StatusPill>
        const st = statusOf(items[s.id])
        return <StatusPill tone={STATUS_TONE[st]}>{STATUS_LABEL[st]}</StatusPill>
      },
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (s) =>
        s.stages.length ? (
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="secondary" onClick={() => setSelected(s.id)}>
              Open
            </Button>
            {needsStories(s) ? (
              <Button size="sm" variant="secondary" icon={Sparkle} loading={generating.includes(s.id)} disabled={generating.length > 0} onClick={() => void runGenerate([s.id], { stepId: s.id })}>
                Generate
              </Button>
            ) : (
              <span className="self-center text-[13px] text-adm-muted">Engine-written, nothing to generate</span>
            )}
          </div>
        ) : (
          <span className="text-[13px] text-adm-muted">No engine tool yet</span>
        ),
    },
  ]

  const step = rows.find((s) => s.id === selected) ?? null
  const item = step ? items[step.id] : undefined
  const draft = item?.latest?.status === 'draft' ? item.latest : null

  return (
    <div className="adm-rise">
      <PageHeader
        title="Step content"
        description="The engine writes the Show me lines and the why words for every step. The AI only writes story settings for word problems: you edit them and approve them. Children only see approved stories."
        actions={
          <Button
            icon={Sparkle}
            loading={teachable.some((s) => generating.includes(s.id))}
            disabled={!teachable.length || generating.length > 0}
            onClick={() => void runGenerate(teachable.map((s) => s.id), { grade, subStrand })}
          >
            Generate all in this sub-strand
          </Button>
        }
      />
      {error && (
        <div className="mb-6">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}
      {generating.length > 0 && (
        <div className="mb-4">
          <Notice>
            Writing {generating.length === 1 ? 'one step' : `${generating.length} steps`}. Steps are written one after another, so this can take a minute or two. Please stay on this page.
          </Notice>
        </div>
      )}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <SelectInput aria-label="Grade" value={String(grade)} onChange={(e) => setGrade(Number(e.target.value))} className="w-36">
          {[1, 2, 3].map((g) => <option key={g} value={g}>Grade {g}</option>)}
        </SelectInput>
        <SelectInput aria-label="Sub-strand" value={subStrand} onChange={(e) => setSubStrand(e.target.value)} className="w-72">
          {subStrands.map((s) => <option key={s} value={s}>{s}</option>)}
        </SelectInput>
        <p className="tnum text-[13px] text-adm-muted sm:ml-auto">{rows.length} {rows.length === 1 ? 'step' : 'steps'}</p>
      </div>
      <Panel padded={false}>
        <DataTable
          caption="Skill steps"
          rows={rows}
          columns={columns}
          rowKey={(s) => s.id}
          loading={loading}
          empty={<EmptyState icon={ChatText} title="No steps here" body="Pick another grade or sub-strand." />}
        />
      </Panel>

      {step && (
        <Panel className="mt-6">
          <SectionTitle
            aside={<Button size="sm" variant="ghost" icon={X} onClick={() => setSelected(null)}>Close</Button>}
          >
            {step.id}: {step.title}
          </SectionTitle>
          <div className="mb-5 space-y-1 text-[14px]">
            {step.outcome && <p><span className="font-medium">Outcome: </span>{step.outcome}</p>}
            <p><span className="font-medium">Tools: </span>{step.stages.map(stageLabel).join(', ') || 'none'}</p>
          </div>
          <div className="mb-6">
            <p className="mb-3 font-display text-[15px] font-semibold">Written by the engine (read only)</p>
            <EnginePreview step={step} />
          </div>
          {needsStories(step) ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <p className="mb-3 font-display text-[15px] font-semibold">Latest draft (stories)</p>
                {draft ? (
                  <Editor key={draft.id} row={draft} onChanged={reload} />
                ) : (
                  <p className="text-[14px] text-adm-muted">
                    {item?.latest ? `The latest version is ${item.latest.status}. Generate a new draft to edit.` : 'No draft yet.'}
                  </p>
                )}
              </div>
              <div>
                <p className="mb-3 font-display text-[15px] font-semibold">Approved (what children see)</p>
                {item?.approved ? (
                  <ContentView content={item.approved.content} />
                ) : (
                  <p className="text-[14px] text-adm-muted">Nothing approved yet. Children see the default story words.</p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-[14px] text-adm-muted">Engine-written, nothing to generate.</p>
          )}
        </Panel>
      )}
    </div>
  )
}
