import { useState, useMemo, useEffect } from 'react'
import { useSubjectStore } from '@/store/useSubjectStore'
import { Plus, PencilSimple, Trash, FilePdf, Sparkle, GraduationCap, Books, FileArrowUp } from '@phosphor-icons/react'
import { Subject, Grade } from '@/types'
import { api } from '@/lib/api'
import { AiProgressOverlay } from '@/components/ui/AiProgressOverlay'
import { toast } from '@/store/useToastStore'
import { subjectTheme } from '@/config/subjectTheme'
import {
  Button, LinkButton, PageHeader, Panel, Toolbar, SelectInput, DataTable, RowMenu,
  EmptyState, Notice, ConfirmDialog, Dialog, Field, TextInput, TextArea, StatusPill,
  type Column,
} from '@/components/admin/ui'

const gradeLabel = (g: Grade) => (g === 'K' ? 'Kindergarten' : `Grade ${g}`)
const gradeRank = (g: Grade) => (g === 'K' ? 0 : Number(g))
const grades: Grade[] = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

const PDF_PARSE_STEPS = [
  'Reading your curriculum PDF...',
  'Sending content to Gemini AI...',
  'Extracting themes and strands...',
  'Finding sub-strands and learning outcomes...',
  'Saving curriculum structure...',
  'Almost done — finishing up...',
]

export const AdminSubjects = () => {
  const { subjects, isLoading: subjectsLoading, error: subjectsError, fetchSubjects, addSubject, updateSubject, deleteSubject } = useSubjectStore()
  const [selectedGrade, setSelectedGrade] = useState<Grade | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; subject: Subject | null }>({
    isOpen: false,
    subject: null,
  })
  const [formModal, setFormModal] = useState<{ isOpen: boolean; subject: Subject | null }>({
    isOpen: false,
    subject: null,
  })
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [parsingSubjectId, setParsingSubjectId] = useState<string | null>(null)

  // Fetch subjects on mount
  useEffect(() => {
    fetchSubjects()
  }, [fetchSubjects])

  const filteredSubjects = useMemo(() => {
    let filtered = subjects
    if (selectedGrade !== 'all') {
      filtered = filtered.filter((s) => s.grade === selectedGrade)
    }
    if (searchQuery) {
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
  }, [subjects, selectedGrade, searchQuery])

  const handleDeleteClick = (subject: Subject) => {
    setDeleteModal({ isOpen: true, subject })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteModal.subject) return
    setIsDeleting(true)
    try {
      await deleteSubject(deleteModal.subject.id)
      toast.success(`"${deleteModal.subject.name}" was deleted successfully.`, 'Subject Deleted')
      setDeleteModal({ isOpen: false, subject: null })
    } catch (error) {
      console.error('Failed to delete subject:', error)
      toast.error(error instanceof Error ? error.message : 'Could not delete subject.', 'Delete Failed')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleAddClick = () => {
    setFormModal({ isOpen: true, subject: null })
  }

  const handleEditClick = (subject: Subject) => {
    setFormModal({ isOpen: true, subject })
  }

  const handleSave = async (subjectData: any) => {
    setIsSaving(true)
    try {
      // If there's a PDF file, upload it first
      let finalSubjectData = { ...subjectData }
      if (subjectData.pdfFile) {
        try {
          const uploadResult = await api.admin.uploadPDF(subjectData.pdfFile)
          finalSubjectData.pdfUrl = uploadResult.url
          finalSubjectData.pdfFileName = uploadResult.fileName
          delete finalSubjectData.pdfFile // Remove the file object
        } catch (uploadError) {
          console.error('Failed to upload PDF:', uploadError)
          toast.error(
            'Failed to upload PDF: ' + (uploadError instanceof Error ? uploadError.message : 'Unknown error'),
            'Upload Error'
          )
          setIsSaving(false)
          return
        }
      }

      if (formModal.subject) {
        await updateSubject(formModal.subject.id, finalSubjectData)
        toast.success(`"${finalSubjectData.name || 'Subject'}" updated successfully.`, 'Changes Saved')
      } else {
        await addSubject(finalSubjectData)
        toast.success(`"${finalSubjectData.name || 'Subject'}" added to curriculum.`, 'Subject Created')
      }
      setFormModal({ isOpen: false, subject: null })
      // Refresh subjects list
      fetchSubjects()
    } catch (error) {
      console.error('Failed to save subject:', error)
      toast.error(
        'Failed to save subject: ' + (error instanceof Error ? error.message : 'Unknown error'),
        'Save Failed'
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleParsePDF = async (subject: Subject) => {
    setParsingSubjectId(subject.id)
    try {
      const result = await api.admin.parseSubjectPDF(subject.id)
      toast.success(
        `Found ${result.strandsCount} strands and ${result.subStrandsCount} sub-strands in curriculum PDF.`,
        'Curriculum Extracted'
      )
      // Refresh subjects to show updated data
      fetchSubjects()
    } catch (error) {
      console.error('Failed to parse PDF:', error)
      toast.error(
        'Failed to parse PDF: ' + (error instanceof Error ? error.message : 'Unknown error'),
        'Extraction Failed'
      )
    } finally {
      setParsingSubjectId(null)
    }
  }

  const columns: Column<Subject>[] = [
    {
      key: 'name',
      header: 'Subject',
      sortValue: (s) => s.name,
      render: (s) => {
        const t = subjectTheme(s.name)
        const T = t.icon
        return (
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ background: t.tint, color: t.deep }}
            >
              <T size={20} weight="fill" aria-hidden />
            </span>
            <div className="min-w-0 max-w-[9.5rem] sm:max-w-[28rem]">
              <p className="truncate font-medium">{s.name}</p>
              {s.description && <p className="truncate text-[13px] text-adm-muted">{s.description}</p>}
            </div>
          </div>
        )
      },
    },
    {
      key: 'grade',
      header: 'Grade',
      sortValue: (s) => gradeRank(s.grade),
      render: (s) => <StatusPill>{gradeLabel(s.grade)}</StatusPill>,
    },
    {
      key: 'updated',
      header: 'Updated',
      sortValue: (s) => new Date(s.updatedAt).getTime() || 0,
      hideOnSmall: true,
      render: (s) => (
        <span className="text-adm-muted tnum">
          {new Date(s.updatedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'parse',
      header: 'Curriculum',
      hideOnSmall: true,
      render: (s) => (
        <Button
          size="sm"
          variant="secondary"
          icon={Sparkle}
          loading={parsingSubjectId === s.id}
          onClick={() => handleParsePDF(s)}
        >
          Read PDF
        </Button>
      ),
    },
  ]

  return (
    <div className="adm-rise">
      <PageHeader
        title="Subjects"
        description="Add a subject, attach its curriculum PDF, then read the PDF to pull out strands and sub-strands."
        actions={
          <>
            <LinkButton to="/admin/knowledge" variant="secondary" icon={Books}>
              Exam bank
            </LinkButton>
            <Button icon={Plus} onClick={handleAddClick}>
              Add subject
            </Button>
          </>
        }
      />

      {subjectsError && (
        <div className="mb-6">
          <Notice tone="danger">{subjectsError}</Notice>
        </div>
      )}

      <Panel padded={false}>
        <Toolbar
          search={searchQuery}
          onSearch={setSearchQuery}
          placeholder="Search subjects"
          count={`${filteredSubjects.length} ${filteredSubjects.length === 1 ? 'subject' : 'subjects'}`}
          filters={
            <SelectInput
              aria-label="Filter by grade"
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value as Grade | 'all')}
              className="w-44"
            >
              <option value="all">All grades</option>
              {grades.map((g) => (
                <option key={g} value={g}>
                  {gradeLabel(g)}
                </option>
              ))}
            </SelectInput>
          }
        />
        <DataTable
          caption="Subjects"
          rows={filteredSubjects}
          columns={columns}
          rowKey={(s) => s.id}
          loading={subjectsLoading && subjects.length === 0}
          defaultSort={{ key: 'grade', dir: 'asc' }}
          actions={(s) => (
            <RowMenu
              label={`Actions for ${s.name}`}
              items={[
                { label: 'Read curriculum PDF', icon: Sparkle, disabled: parsingSubjectId === s.id, onClick: () => handleParsePDF(s) },
                { label: 'Edit', icon: PencilSimple, onClick: () => handleEditClick(s) },
                { label: 'Delete', icon: Trash, danger: true, onClick: () => handleDeleteClick(s) },
              ]}
            />
          )}
          empty={
            <EmptyState
              icon={GraduationCap}
              title={subjects.length === 0 ? 'No subjects yet' : 'No subjects match'}
              body={
                subjects.length === 0
                  ? 'Add your first subject, then attach its curriculum PDF.'
                  : 'Try a different search or grade.'
              }
              action={subjects.length === 0 ? <Button icon={Plus} onClick={handleAddClick}>Add subject</Button> : undefined}
            />
          }
        />
      </Panel>

      <ConfirmDialog
        open={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, subject: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete subject"
        body={
          <>
            <strong className="text-brand-ink">{deleteModal.subject?.name}</strong> and its curriculum will be removed
            for good. This cannot be undone.
          </>
        }
        loading={isDeleting}
      />

      <SubjectFormModal
        isOpen={formModal.isOpen}
        onClose={() => setFormModal({ isOpen: false, subject: null })}
        onSave={handleSave}
        subject={formModal.subject}
        isLoading={isSaving}
      />

      <AiProgressOverlay
        isOpen={!!parsingSubjectId}
        title="Reading curriculum PDF"
        subtitle={parsingSubjectId ? subjects.find((s) => s.id === parsingSubjectId)?.name : undefined}
        steps={PDF_PARSE_STEPS}
      />
    </div>
  )
}

// Subject Form Modal Component
interface SubjectFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: Omit<Subject, 'id' | 'createdAt' | 'updatedAt' | 'curriculumDesignId'> & {
    curriculumDesignId?: string
    pdfFile?: File
    pdfFileName?: string
  }) => void
  subject?: Subject | null
  isLoading?: boolean
}

const SubjectFormModal = ({ isOpen, onClose, onSave, subject, isLoading = false }: SubjectFormModalProps) => {
  const [formData, setFormData] = useState({
    name: subject?.name || '',
    description: subject?.description || '',
    grade: (subject?.grade || '') as Grade | '',
  })
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [pdfFileName, setPdfFileName] = useState('')

  useEffect(() => {
    if (subject) {
      setFormData({
        name: subject.name,
        description: subject.description || '',
        grade: subject.grade,
      })
    } else {
      setFormData({
        name: '',
        description: '',
        grade: '' as Grade | '',
      })
      setPdfFile(null)
      setPdfFileName('')
    }
  }, [subject, isOpen])

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type === 'application/pdf') {
      setPdfFile(file)
      setPdfFileName(file.name)
    }
  }

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!formData.name.trim() || !formData.grade) return

    onSave({
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      grade: formData.grade,
      // PDF file will be uploaded by handleSave
      pdfFile: pdfFile || undefined,
      pdfFileName: pdfFileName || undefined,
    })
  }

  const canSave = !!formData.name.trim() && !!formData.grade

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={subject ? 'Edit subject' : 'Add subject'}
      locked={isLoading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={() => handleSubmit()} loading={isLoading} disabled={!canSave}>
            {subject ? 'Save changes' : 'Add subject'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Grade" required>
          <SelectInput
            value={formData.grade}
            onChange={(e) => setFormData({ ...formData, grade: e.target.value as Grade })}
            required
          >
            <option value="">Choose a grade</option>
            {grades.map((g) => (
              <option key={g} value={g}>
                {gradeLabel(g)}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Subject name"
          required
          hint={
            formData.grade && formData.name.trim()
              ? `Curriculum design will be created as Grade${formData.grade}_${formData.name.trim()}_Curriculum Design.`
              : undefined
          }
        >
          <TextInput
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="For example, Mathematics"
            required
          />
        </Field>

        <Field label="Description">
          <TextArea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            placeholder="A short note about this subject"
          />
        </Field>

        <div>
          <p className="mb-1.5 text-[13px] font-medium">Curriculum PDF</p>
          <input type="file" accept=".pdf" onChange={handlePdfUpload} className="sr-only" id="pdf-upload" />
          <label
            htmlFor="pdf-upload"
            className="press flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-brand-purple-60 bg-brand-purple-10/50 px-4 py-4 hover:bg-brand-purple-10"
          >
            {pdfFileName ? <FilePdf size={24} className="text-brand-purple" /> : <FileArrowUp size={24} className="text-brand-purple" />}
            <span className="min-w-0 text-[14px]">
              <span className="block truncate font-medium">{pdfFileName || 'Choose a PDF'}</span>
              <span className="block text-[12px] text-adm-muted">Optional. You can add it later.</span>
            </span>
          </label>
        </div>
      </form>
    </Dialog>
  )
}
