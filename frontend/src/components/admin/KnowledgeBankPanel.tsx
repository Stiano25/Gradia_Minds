import { useState, useEffect, useMemo, useRef } from 'react'
import { Subject, Grade } from '@/types'
import { api } from '@/lib/api'
import { UploadSimple, Trash, FilePdf, Books } from '@phosphor-icons/react'
import { toast } from '@/store/useToastStore'
import { Button } from '@/components/admin/ui/Button'
import {
  ConfirmDialog,
  EmptyState,
  Field,
  Notice,
  Panel,
  SectionTitle,
  SelectInput,
  Skel,
  StatusPill,
  TextInput,
  Toolbar,
} from '@/components/admin/ui/primitives'

const grades: Grade[] = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

type KnowledgeDoc = {
  id: string
  title: string
  source_type?: string
  grade?: string | null
  subject_name?: string | null
  status: string
  error_message?: string | null
  chunkCount?: number
  created_at?: string
}

type Props = {
  subjects: Subject[]
  /** Compact card for embedding; full page uses default. */
  compact?: boolean
}

const sourceLabel = (s?: string) => (s === 'past_paper' ? 'Past paper' : s === 'notes' ? 'Notes' : 'Exam')
const statusTone = (s: string) => (s === 'ready' ? 'success' : s === 'failed' ? 'danger' : 'warning')

export const KnowledgeBankPanel = ({ subjects, compact = false }: Props) => {
  const [docs, setDocs] = useState<KnowledgeDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [title, setTitle] = useState('')
  const [grade, setGrade] = useState<Grade | ''>('')
  const [subjectId, setSubjectId] = useState('')
  const [sourceType, setSourceType] = useState<'exam' | 'past_paper' | 'notes'>('exam')
  const [file, setFile] = useState<File | null>(null)
  const [search, setSearch] = useState('')
  const [toDelete, setToDelete] = useState<KnowledgeDoc | null>(null)
  const [deleting, setDeleting] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const loadDocs = async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const list = (await api.admin.listKnowledge()) as KnowledgeDoc[]
      setDocs(Array.isArray(list) ? list : [])
    } catch (err) {
      console.error('Failed to load knowledge bank:', err)
      setLoadError(err instanceof Error ? err.message : 'Could not load the exam bank.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDocs()
  }, [])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return docs
    return docs.filter((d) =>
      [d.title, d.subject_name, d.source_type, d.grade ? `grade ${d.grade}` : '', d.status].some((v) =>
        (v || '').toLowerCase().includes(q)
      )
    )
  }, [docs, search])

  const handleUpload = async () => {
    if (!file) {
      toast.warning('Choose a PDF exam or past paper first', 'File Required')
      return
    }
    setUploading(true)
    try {
      const subject = subjects.find((s) => s.id === subjectId)
      await api.admin.uploadKnowledge(file, {
        title: title || file.name,
        grade: grade || subject?.grade || undefined,
        subjectId: subjectId || undefined,
        subjectName: subject?.name,
        sourceType,
      })
      setFile(null)
      setTitle('')
      if (fileInput.current) fileInput.current.value = ''
      await loadDocs()
      toast.success('Document added. New step content can now use it for question style.', 'Paper added')
    } catch (err) {
      console.error(err)
      await loadDocs()
      toast.error('Upload failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'Upload Failed')
    } finally {
      setUploading(false)
    }
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await api.admin.deleteKnowledge(toDelete.id)
      setDocs((prev) => prev.filter((d) => d.id !== toDelete.id))
      toast.success('Document removed from the exam bank.', 'Document Removed')
      setToDelete(null)
    } catch (err) {
      toast.error('Delete failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'Delete Failed')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Panel>
        {!compact && (
          <SectionTitle>
            <span className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tint-sky text-deep-sky">
                <Books size={20} weight="fill" aria-hidden />
              </span>
              Upload a paper
            </span>
          </SectionTitle>
        )}
        <p className="mb-5 max-w-[65ch] text-[14px] leading-relaxed text-adm-muted">
          Tag by grade and subject so the AI can match real exam difficulty. It paraphrases, and never copies questions word for word.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Title" hint="Optional. The file name is used if empty.">
            <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Grade 3 Maths term 2" />
          </Field>
          <Field label="Grade">
            <SelectInput value={grade} onChange={(e) => setGrade(e.target.value as Grade | '')}>
              <option value="">Any grade</option>
              {grades.map((g) => (
                <option key={g} value={g}>
                  {g === 'K' ? 'Kindergarten' : `Grade ${g}`}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Subject">
            <SelectInput value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">Not linked</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (G{s.grade})
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Kind of paper">
            <SelectInput value={sourceType} onChange={(e) => setSourceType(e.target.value as 'exam' | 'past_paper' | 'notes')}>
              <option value="exam">Exam</option>
              <option value="past_paper">Past paper</option>
              <option value="notes">Notes</option>
            </SelectInput>
          </Field>
          <div className="sm:col-span-1 lg:col-span-2">
            <span className="mb-1.5 block text-[13px] font-medium">PDF file</span>
            <input
              ref={fileInput}
              id="kb-file"
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="sr-only"
            />
            <label
              htmlFor="kb-file"
              className="press flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-brand-purple-60 bg-brand-purple-10/50 px-4 py-2.5 text-[14px] hover:bg-brand-purple-10"
            >
              <FilePdf size={20} className="shrink-0 text-brand-purple" aria-hidden />
              <span className={`min-w-0 truncate ${file ? '' : 'text-adm-muted'}`}>{file ? file.name : 'Choose a PDF'}</span>
            </label>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button icon={UploadSimple} onClick={handleUpload} disabled={!file} loading={uploading}>
            {uploading ? 'Reading the paper' : 'Upload and read'}
          </Button>
        </div>
      </Panel>

      <div>
        <h2 className="mb-3 text-[18px] font-semibold">In the bank</h2>
        <Toolbar
          search={search}
          onSearch={setSearch}
          placeholder="Search papers"
          count={`${visible.length} of ${docs.length} ${docs.length === 1 ? 'paper' : 'papers'}`}
        />
        {loadError && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <Notice tone="danger">{loadError}</Notice>
            </div>
            <Button variant="secondary" onClick={loadDocs}>
              Try again
            </Button>
          </div>
        )}
        <Panel padded={false}>
          {loading && docs.length === 0 ? (
            <ul className="divide-y divide-adm-line" aria-busy="true" aria-label="Loading">
              {[0, 1, 2].map((i) => (
                <li key={i} className="flex items-center gap-4 px-5 py-4">
                  <Skel className="h-10 w-10 !rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skel className="h-4 w-1/2" />
                    <Skel className="h-3.5 w-1/3" />
                  </div>
                </li>
              ))}
            </ul>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={FilePdf}
              title={search ? 'No papers match' : 'No papers yet'}
              body={search ? 'Try a different word.' : 'Upload a PDF above to help the AI match real exam style.'}
            />
          ) : (
            <ul className="max-h-[28rem] divide-y divide-adm-line overflow-y-auto">
              {visible.map((d) => (
                <li key={d.id} className="adm-rise flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[#FAF9FC]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tint-sky text-deep-sky">
                    <FilePdf size={20} weight="fill" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold">{d.title}</p>
                    <p className="mt-0.5 text-[13px] text-adm-muted">
                      {sourceLabel(d.source_type)}
                      {d.grade ? ` · Grade ${d.grade}` : ''}
                      {d.subject_name ? ` · ${d.subject_name}` : ''}
                      {d.error_message ? ` · ${d.error_message}` : ''}
                    </p>
                  </div>
                  <StatusPill tone={statusTone(d.status)}>{d.status}</StatusPill>
                  <button
                    type="button"
                    onClick={() => setToDelete(d)}
                    aria-label={`Remove ${d.title}`}
                    title="Remove"
                    className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-deep-coral hover:bg-tint-coral"
                  >
                    <Trash size={18} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        title="Remove this paper?"
        body={
          <>
            <strong className="text-brand-ink">{toDelete?.title}</strong> and its chunks leave the exam bank. This cannot be undone.
          </>
        }
        confirmLabel="Remove"
        loading={deleting}
      />
    </div>
  )
}
