import { useState, useEffect } from 'react'
import { Subject, Grade } from '@/types'
import { api } from '@/lib/api'
import { UploadSimple, Trash, CircleNotch, Books } from '@phosphor-icons/react'
import { toast } from '@/store/useToastStore'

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

export const KnowledgeBankPanel = ({ subjects, compact = false }: Props) => {
  const [docs, setDocs] = useState<KnowledgeDoc[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [title, setTitle] = useState('')
  const [grade, setGrade] = useState<Grade | ''>('')
  const [subjectId, setSubjectId] = useState('')
  const [sourceType, setSourceType] = useState<'exam' | 'past_paper' | 'notes'>('exam')
  const [file, setFile] = useState<File | null>(null)

  const loadDocs = async () => {
    setLoading(true)
    try {
      const list = (await api.admin.listKnowledge()) as KnowledgeDoc[]
      setDocs(Array.isArray(list) ? list : [])
    } catch (err) {
      console.error('Failed to load knowledge bank:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDocs()
  }, [])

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
      await loadDocs()
      toast.success(
        'Document ingested. New lesson generation will use it for quiz style grounding.',
        'Knowledge Ingested'
      )
    } catch (err) {
      console.error(err)
      await loadDocs()
      toast.error('Upload failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'Upload Failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this document and its chunks from the knowledge bank?')) return
    try {
      await api.admin.deleteKnowledge(id)
      setDocs((prev) => prev.filter((d) => d.id !== id))
      toast.success('Document removed from knowledge bank.', 'Document Removed')
    } catch (err) {
      toast.error('Delete failed: ' + (err instanceof Error ? err.message : 'Unknown error'), 'Delete Failed')
    }
  }

  return (
    <div
      className={`bg-white rounded-xl border border-adm-line ${
        compact ? 'p-4' : 'p-4 sm:p-6'
      } space-y-4`}
    >
      {!compact && (
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-purple flex items-center justify-center shrink-0">
            <Books className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2
              className="text-base sm:text-lg font-semibold text-brand-ink"
            >
              Upload past papers
            </h2>
            <p className="text-xs text-adm-muted">
              Tag by grade and subject so lesson generation can match real exam difficulty. We
              paraphrase — we never copy questions verbatim.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <input
          type="text"
          placeholder="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white border border-adm-line text-sm outline-none focus:border-teal-400"
        />
        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value as Grade | '')}
          className="px-3 py-2 rounded-xl bg-white border border-adm-line text-sm outline-none focus:border-teal-400"
        >
          <option value="">Grade (optional)</option>
          {grades.map((g) => (
            <option key={g} value={g}>
              {g === 'K' ? 'Kindergarten' : `Grade ${g}`}
            </option>
          ))}
        </select>
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white border border-adm-line text-sm outline-none focus:border-teal-400"
        >
          <option value="">Link subject (optional)</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} (G{s.grade})
            </option>
          ))}
        </select>
        <select
          value={sourceType}
          onChange={(e) => setSourceType(e.target.value as 'exam' | 'past_paper' | 'notes')}
          className="px-3 py-2 rounded-xl bg-white border border-adm-line text-sm outline-none focus:border-teal-400"
        >
          <option value="exam">Exam</option>
          <option value="past_paper">Past paper</option>
          <option value="notes">Notes</option>
        </select>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-teal-100 file:text-teal-800"
        />
        <button
          type="button"
          onClick={handleUpload}
          disabled={uploading || !file}
          className="px-4 py-2 rounded-full bg-brand-purple text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {uploading ? (
            <>
              <CircleNotch className="w-4 h-4 animate-spin" />
              Ingesting…
            </>
          ) : (
            <>
              <UploadSimple className="w-4 h-4" />
              Upload &amp; embed
            </>
          )}
        </button>
      </div>

      <div>
        <h3
          className="text-xs font-semibold uppercase tracking-wide text-adm-muted mb-2"
        >
          In bank ({docs.length})
        </h3>
        {loading ? (
          <p className="text-sm text-adm-muted">
            Loading…
          </p>
        ) : docs.length === 0 ? (
          <p className="text-sm text-adm-muted">
            No documents yet. Upload a PDF to improve quiz style and difficulty.
          </p>
        ) : (
          <ul className="space-y-2 max-h-72 overflow-y-auto">
            {docs.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-[14px] bg-adm-surface border border-adm-line"
              >
                <div className="min-w-0">
                  <p
                    className="text-sm font-semibold text-brand-ink truncate"
                  >
                    {d.title}
                  </p>
                  <p className="text-[12px] text-adm-muted">
                    {d.source_type || 'exam'}
                    {d.grade ? ` · G${d.grade}` : ''}
                    {d.subject_name ? ` · ${d.subject_name}` : ''}
                    {' · '}
                    <span
                      className={
                        d.status === 'ready'
                          ? 'text-teal-700 font-semibold'
                          : d.status === 'failed'
                            ? 'text-red-600 font-semibold'
                            : 'text-amber-600 font-semibold'
                      }
                    >
                      {d.status}
                    </span>
                    {d.error_message ? ` — ${d.error_message}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(d.id)}
                  className="w-8 h-8 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center shrink-0"
                  aria-label="Delete knowledge document"
                >
                  <Trash className="w-4 h-4 text-red-600" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
