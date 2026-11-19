import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, PencilSimple, X, GitBranch } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import { toast } from '@/store/useToastStore'
import { Button } from '@/components/admin/ui/Button'
import {
  Dialog,
  EmptyState,
  Field,
  Notice,
  Panel,
  SectionTitle,
  Skel,
  StatusPill,
  TextArea,
  TextInput,
  Toolbar,
  motionTokens,
} from '@/components/admin/ui/primitives'

type EdgeStatus = 'pending_review' | 'active' | 'rejected'

type OutcomeRef = {
  id: string
  grade?: string | null
  outcomeText?: string | null
  strandName?: string | null
  subjectName?: string | null
}

type Layer2Edge = {
  id: string
  status: EdgeStatus
  confidence: number
  reason?: string | null
  rejectReason?: string | null
  source?: string | null
  edgeType?: string | null
  flaggedForReread?: boolean
  flagReason?: string | null
  outcome?: OutcomeRef | null
  prerequisite?: OutcomeRef | null
}

const statusTone = (status: EdgeStatus) => (status === 'active' ? 'success' : status === 'rejected' ? 'muted' : 'warning')
const statusText = (status: EdgeStatus) => (status === 'pending_review' ? 'Waiting for review' : status === 'active' ? 'Approved' : 'Rejected')

const outcomeLabel = (row?: OutcomeRef | null) => {
  if (!row) return 'Unknown outcome'
  const where = [row.grade ? `Grade ${row.grade}` : null, row.subjectName, row.strandName].filter(Boolean).join(' · ')
  return `${where ? `${where}: ` : ''}${row.outcomeText || row.id}`
}

const tabs = [
  { key: 'pending_review', label: 'Waiting' },
  { key: 'active', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' },
] as const

export const PrerequisiteEdgeQueue = () => {
  const reduce = useReducedMotion()
  const [status, setStatus] = useState<EdgeStatus | 'all'>('pending_review')
  const [edges, setEdges] = useState<Layer2Edge[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [editing, setEditing] = useState<Layer2Edge | null>(null)
  const [editReason, setEditReason] = useState('')
  const [editConfidence, setEditConfidence] = useState('0.7')
  const [rejecting, setRejecting] = useState<Layer2Edge | null>(null)
  const [rejectReason, setRejectReason] = useState('not a genuine prerequisite')
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const loadEdges = async () => {
    setLoading(true)
    setError(null)
    try {
      const list = (await api.admin.listPrerequisiteEdges({
        status: status === 'all' ? 'all' : status,
        limit: 80,
      })) as Layer2Edge[]
      setEdges(Array.isArray(list) ? list : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load prerequisite edges')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEdges()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return edges
    return edges.filter((e) =>
      [outcomeLabel(e.outcome), outcomeLabel(e.prerequisite), e.reason].some((v) => (v || '').toLowerCase().includes(q))
    )
  }, [edges, search])

  const startEdit = (edge: Layer2Edge) => {
    setEditing(edge)
    setEditReason(edge.reason || '')
    setEditConfidence(String(edge.confidence ?? 0.7))
  }

  const saveEdit = async () => {
    if (!editing) return
    setBusyId(editing.id)
    try {
      await api.admin.editPrerequisiteEdge(editing.id, { reason: editReason, confidence: Number(editConfidence) })
      toast.success('Your changes are saved.', 'Link updated')
      setEditing(null)
      await loadEdges()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Edit failed', 'Save failed')
    } finally {
      setBusyId(null)
    }
  }

  const handleApprove = async (id: string) => {
    setBusyId(id)
    try {
      await api.admin.approvePrerequisiteEdge(id)
      toast.success('This link can now be used to route learners.', 'Link approved')
      await loadEdges()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Approve failed', 'Approve failed')
    } finally {
      setBusyId(null)
    }
  }

  const confirmReject = async () => {
    if (!rejecting) return
    setBusyId(rejecting.id)
    try {
      await api.admin.rejectPrerequisiteEdge(rejecting.id, rejectReason.trim() || undefined)
      toast.success('The link will not be used.', 'Link rejected')
      setRejecting(null)
      await loadEdges()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Reject failed', 'Reject failed')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Panel>
      <SectionTitle>
        <span className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tint-mint text-deep-mint">
            <GitBranch size={20} weight="fill" aria-hidden />
          </span>
          Links between strands
        </span>
      </SectionTitle>
      <p className="mb-5 max-w-[65ch] text-[14px] leading-relaxed text-adm-muted">
        Suggested when a learner gets stuck and no link to another strand exists yet. Approve a link before it can be used to
        send a learner back to an earlier skill. Grade 1 suggestions are paused until question format is trustworthy, and any
        left over are marked <strong className="text-brand-ink">re-read</strong>.
      </p>

      <div role="tablist" aria-label="Filter links by status" className="mb-5 inline-flex flex-wrap gap-1 rounded-2xl bg-adm-surface p-1">
        {tabs.map((t) => {
          const on = status === t.key
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setStatus(t.key)}
              className={`press relative h-10 rounded-xl px-4 text-[14px] font-medium ${on ? 'text-brand-purple' : 'text-adm-muted hover:text-brand-ink'}`}
            >
              {on && (
                <motion.span
                  layoutId="edge-tab"
                  className="absolute inset-0 rounded-xl bg-white shadow-adm-card"
                  transition={reduce ? { duration: 0 } : motionTokens.spring}
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          )
        })}
      </div>

      <Toolbar
        search={search}
        onSearch={setSearch}
        placeholder="Search links"
        count={`${visible.length} of ${edges.length} ${edges.length === 1 ? 'link' : 'links'}`}
      />

      {error && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <Notice tone="danger">{error}</Notice>
          </div>
          <Button variant="secondary" onClick={loadEdges}>
            Try again
          </Button>
        </div>
      )}

      {loading && edges.length === 0 ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-3 rounded-2xl bg-adm-surface p-5">
              <Skel className="h-5 w-24" />
              <Skel className="h-4 w-full" />
              <Skel className="h-4 w-4/5" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title={search ? 'No links match' : 'Nothing here'}
          body={search ? 'Try a different word.' : 'Links appear after a learner keeps missing a skill that has no cross-strand link yet.'}
        />
      ) : (
        <div className="space-y-3">
          {visible.map((edge, i) => (
            <motion.div
              key={edge.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: motionTokens.duration.event, ease: motionTokens.ease.enter, delay: Math.min(i, 10) * 0.03 }}
              className="space-y-3 rounded-2xl bg-adm-surface p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill tone={statusTone(edge.status)}>{statusText(edge.status)}</StatusPill>
                {edge.flaggedForReread && <StatusPill tone="warning">Re-read</StatusPill>}
                <span className="tnum text-[13px] text-adm-muted">Confidence {Number(edge.confidence).toFixed(2)}</span>
              </div>
              {edge.flaggedForReread && edge.flagReason && (
                <p className="rounded-xl bg-tint-sun px-3 py-2 text-[13px] text-deep-sun">
                  <strong>Flagged for another look:</strong> {edge.flagReason}
                </p>
              )}
              <p className="text-[15px] leading-relaxed">
                <strong>Stuck on:</strong> {outcomeLabel(edge.outcome)}
              </p>
              <p className="text-[15px] leading-relaxed">
                <strong>Needs first:</strong> {outcomeLabel(edge.prerequisite)}
              </p>
              {edge.reason && <p className="text-[14px] leading-relaxed text-adm-muted">{edge.reason}</p>}
              {edge.rejectReason && <p className="text-[14px] text-adm-muted">Rejected because: {edge.rejectReason}</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                {edge.status !== 'active' && edge.status !== 'rejected' && (
                  <Button size="sm" icon={Check} onClick={() => handleApprove(edge.id)} loading={busyId === edge.id}>
                    Approve
                  </Button>
                )}
                {edge.status !== 'rejected' && (
                  <Button size="sm" variant="secondary" icon={X} onClick={() => { setRejecting(edge); setRejectReason('not a genuine prerequisite') }} disabled={busyId === edge.id}>
                    Reject
                  </Button>
                )}
                <Button size="sm" variant="ghost" icon={PencilSimple} onClick={() => startEdit(edge)} disabled={busyId === edge.id}>
                  Edit
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Edit link"
        description="Change the reason or how sure the system should be."
        width="sm"
        locked={busyId === editing?.id}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={busyId === editing?.id}>
              Cancel
            </Button>
            <Button onClick={saveEdit} loading={busyId === editing?.id}>
              Save changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Reason">
            <TextArea value={editReason} onChange={(e) => setEditReason(e.target.value)} rows={3} />
          </Field>
          <Field label="Confidence" hint="A number from 0 to 1">
            <TextInput type="number" min={0} max={1} step={0.05} value={editConfidence} onChange={(e) => setEditConfidence(e.target.value)} className="sm:w-32" />
          </Field>
        </div>
      </Dialog>

      <Dialog
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Reject this link?"
        description="It will not be used to route learners."
        width="sm"
        locked={busyId === rejecting?.id}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejecting(null)} disabled={busyId === rejecting?.id}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmReject} loading={busyId === rejecting?.id}>
              Reject
            </Button>
          </>
        }
      >
        <Field label="Reason" hint="Optional">
          <TextInput value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
        </Field>
      </Dialog>
    </Panel>
  )
}
