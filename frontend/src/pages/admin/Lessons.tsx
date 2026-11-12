import { useState, useMemo, useEffect } from 'react'
import { useLessonStore } from '@/store/useLessonStore'
import { useSubjectStore } from '@/store/useSubjectStore'
import { useStrandStore } from '@/store/useStrandStore'
import { useSubStrandStore } from '@/store/useSubStrandStore'
import { PencilSimple, Trash, Stack, BookOpenText, Check, X, Books, GraduationCap, Eye, ListChecks } from '@phosphor-icons/react'
import { Lesson, Strand, Subject, SubStrand, Grade } from '@/types'
import { LessonFormModal } from '@/components/modals/LessonFormModal'
import { LessonReviewModal } from '@/components/admin/LessonReviewModal'
import { api } from '@/lib/api'
import { AiProgressOverlay } from '@/components/ui/AiProgressOverlay'
import { toast } from '@/store/useToastStore'
import {
  Button, LinkButton, PageHeader, Panel, SectionTitle, SelectInput, DataTable, RowMenu, EmptyState,
  ConfirmDialog, Dialog, Field, StatusPill, type Column,
} from '@/components/admin/ui'

const gradeLabel = (g: Grade) => (g === 'K' ? 'Kindergarten' : `Grade ${g}`)
const statusTone = { approved: 'success', rejected: 'danger', draft: 'muted', pending: 'warning' } as const
const statusText = { approved: 'Approved', rejected: 'Rejected', draft: 'Draft', pending: 'Needs review' } as const
const canApprove = (l: Lesson) =>
  l.status === 'pending' && ((l.quiz?.questions || []).length > 0 || l.quiz?.source === 'templates')

const grades: Grade[] = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

const LESSON_GEN_STEPS = [
  'Loading curriculum…',
  'Retrieving exam exemplars…',
  'Generating lesson with Gemini…',
  'Parsing and normalizing…',
  'Saving lessons…',
]

export const AdminLessons = () => {
  const {
    lessons,
    isLoading: lessonsLoading,
    fetchLessonsBySubStrand,
    clearLessons,
    deleteLesson,
    updateLesson,
    approveLesson,
    rejectLesson,
    addAIGeneratedLessons,
  } = useLessonStore()
  const { subjects, fetchSubjects } = useSubjectStore()
  const { strands, fetchStrandsBySubject, getStrandsBySubject } = useStrandStore()
  const { subStrands, fetchSubStrandsByStrand, getSubStrandsByStrand } = useSubStrandStore()
  
  const [selectedGrade, setSelectedGrade] = useState<Grade | ''>('')
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [selectedStrand, setSelectedStrand] = useState<Strand | null>(null)
  const [selectedSubStrand, setSelectedSubStrand] = useState<SubStrand | null>(null)
  const [numberOfLessons, setNumberOfLessons] = useState(2)
  const [isGeneratingLessons, setIsGeneratingLessons] = useState(false)
  const [genPercent, setGenPercent] = useState(0)
  const [genStatus, setGenStatus] = useState<string | null>(null)
  const [generateModal, setGenerateModal] = useState<{ isOpen: boolean }>({ isOpen: false })
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; lesson: Lesson | null }>({
    isOpen: false,
    lesson: null,
  })
  const [editModal, setEditModal] = useState<{ isOpen: boolean; lesson: Lesson | null }>({
    isOpen: false,
    lesson: null,
  })
  const [reviewModal, setReviewModal] = useState<{ isOpen: boolean; lesson: Lesson | null }>({
    isOpen: false,
    lesson: null,
  })
  const [isDeleting, setIsDeleting] = useState(false)

  const closeReviewModal = () => {
    setReviewModal({ isOpen: false, lesson: null })
  }

  const refreshSubStrandLessons = async () => {
    if (selectedSubStrand) {
      await fetchLessonsBySubStrand(selectedSubStrand.id)
    }
  }

  // Subjects only on mount — avoid downloading every lesson/strand up front
  useEffect(() => {
    fetchSubjects()
  }, [fetchSubjects])

  // Strands for the selected subject only
  useEffect(() => {
    if (selectedSubject) {
      fetchStrandsBySubject(selectedSubject.id)
    }
  }, [selectedSubject, fetchStrandsBySubject])

  // Sub-strands when strand is selected
  useEffect(() => {
    if (selectedStrand) {
      fetchSubStrandsByStrand(selectedStrand.id)
    }
  }, [selectedStrand, fetchSubStrandsByStrand])

  // Lessons only for the selected sub-strand
  useEffect(() => {
    if (selectedSubStrand) {
      fetchLessonsBySubStrand(selectedSubStrand.id)
    } else {
      clearLessons()
    }
  }, [selectedSubStrand, fetchLessonsBySubStrand, clearLessons])

  // Filter subjects by grade
  const filteredSubjects = useMemo(() => {
    if (!selectedGrade) return []
    return subjects.filter(s => s.grade === selectedGrade)
  }, [subjects, selectedGrade])

  // Get strands for selected subject
  const subjectStrands = useMemo(() => {
    if (!selectedSubject) return []
    return getStrandsBySubject(selectedSubject.id)
  }, [selectedSubject, strands, getStrandsBySubject])

  // Get sub-strands for selected strand
  const strandSubStrands = useMemo(() => {
    if (!selectedStrand) return []
    return getSubStrandsByStrand(selectedStrand.id)
  }, [selectedStrand, subStrands, getSubStrandsByStrand])

  // Store is already scoped to the selected sub-strand
  const subStrandLessons = useMemo(() => {
    if (!selectedSubStrand) return []
    return lessons
  }, [selectedSubStrand, lessons])

  // AI Lesson Generation from Sub-strand
  const generateLessons = async () => {
    if (!selectedSubStrand) return

    setIsGeneratingLessons(true)
    setGenPercent(2)
    setGenStatus('Starting…')
    try {
      const generatedLessons = (await api.admin.createAIGeneratedLessonsStream(
        {
          subStrandId: selectedSubStrand.id,
          numberOfLessons: numberOfLessons,
        },
        ({ percent, message }) => {
          setGenPercent(percent)
          setGenStatus(message)
        }
      )) as Lesson[]

      addAIGeneratedLessons(generatedLessons)
      await refreshSubStrandLessons()
      setGenerateModal({ isOpen: false })
      setNumberOfLessons(2)
      toast.success(
        `Successfully generated ${generatedLessons.length} lesson(s)! Review and approve them below.`,
        'AI Generation Complete'
      )
    } catch (error) {
      toast.error(
        'Failed to generate lessons: ' +
          (error instanceof Error ? error.message : 'Unknown error'),
        'Generation Failed'
      )
    } finally {
      setIsGeneratingLessons(false)
      setGenPercent(0)
      setGenStatus(null)
    }
  }

  const handleDeleteClick = (lesson: Lesson) => {
    setDeleteModal({ isOpen: true, lesson })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteModal.lesson) return
    setIsDeleting(true)
    try {
      await deleteLesson(deleteModal.lesson.id)
      toast.success(`Lesson "${deleteModal.lesson.title}" deleted.`, 'Lesson Removed')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete lesson.', 'Delete Failed')
    } finally {
      setIsDeleting(false)
      setDeleteModal({ isOpen: false, lesson: null })
    }
  }

  const handleEditClick = (lesson: Lesson) => {
    setEditModal({ isOpen: true, lesson })
  }

  const handleApprove = async (lesson: Lesson) => {
    try {
      await approveLesson(lesson.id)
      toast.success(`Lesson "${lesson.title}" approved and published!`, 'Lesson Approved')
      await refreshSubStrandLessons()
    } catch (error) {
      toast.error(
        'Failed to approve lesson: ' + (error instanceof Error ? error.message : 'Unknown error'),
        'Approval Failed'
      )
    }
  }

  const handleReject = async (lesson: Lesson) => {
    try {
      await rejectLesson(lesson.id)
      toast.info(`Lesson "${lesson.title}" marked for revision.`, 'Lesson Rejected')
      await refreshSubStrandLessons()
    } catch (error) {
      toast.error(
        'Failed to reject lesson: ' + (error instanceof Error ? error.message : 'Unknown error'),
        'Action Failed'
      )
    }
  }

  const handleSave = async (lessonData: any) => {
    if (editModal.lesson) {
      const updatedData = {
        ...lessonData,
        subStrandId: editModal.lesson.subStrandId,
        subjectId: editModal.lesson.subjectId,
        strandId: editModal.lesson.strandId,
        grade: editModal.lesson.grade,
      }
      try {
        await updateLesson(editModal.lesson.id, updatedData)
        toast.success(`Lesson "${updatedData.title || 'Lesson'}" updated successfully.`, 'Changes Saved')
        await refreshSubStrandLessons()
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to save lesson.', 'Save Failed')
      }
    }
    setEditModal({ isOpen: false, lesson: null })
  }

  const columns: Column<Lesson>[] = [
    {
      key: 'title',
      header: 'Lesson',
      sortValue: (l) => l.title,
      render: (l) => (
        <div className="min-w-0 max-w-[46ch]">
          <p className="flex items-center gap-2 font-medium">
            <span className="truncate">{l.title}</span>
            {l.isAIGenerated && <StatusPill tone="muted">AI</StatusPill>}
          </p>
          {l.description && <p className="truncate text-[13px] text-adm-muted">{l.description}</p>}
          {(l.status === 'pending' || l.status === 'draft') &&
            !(l.quiz?.questions || []).length &&
            l.quiz?.source !== 'templates' && (
              <p className="mt-0.5 text-[12px] text-[#8A5A00]">Quiz is empty until question bank items are approved.</p>
            )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (l) => l.status,
      render: (l) => <StatusPill tone={statusTone[l.status as keyof typeof statusTone] ?? 'muted'}>{statusText[l.status as keyof typeof statusText] ?? l.status}</StatusPill>,
    },
    {
      key: 'duration',
      header: 'Minutes',
      align: 'right',
      hideOnSmall: true,
      sortValue: (l) => l.duration ?? 0,
      render: (l) => (l.duration ? l.duration : <span className="text-adm-muted">None</span>),
    },
    {
      key: 'next',
      header: '',
      align: 'right',
      render: (l) =>
        l.status === 'pending' || l.status === 'draft' ? (
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="secondary" icon={Eye} onClick={() => setReviewModal({ isOpen: true, lesson: l })}>
              Review
            </Button>
            {canApprove(l) && (
              <Button size="sm" variant="secondary" icon={Check} onClick={() => handleApprove(l)}>
                Approve
              </Button>
            )}
          </div>
        ) : null,
    },
  ]

  const selectCls = 'w-full !bg-white'
  const subjectOptions = [...filteredSubjects].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="adm-rise">
      <PageHeader
        title="Lessons"
        description="Choose a grade, subject and strand, then generate lessons for a unit and approve them."
        actions={
          <LinkButton to="/admin/subjects" variant="secondary" icon={GraduationCap}>
            Subjects
          </LinkButton>
        }
      />

      <div className="mb-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Grade">
            <SelectInput
              className={selectCls}
              value={selectedGrade}
              onChange={(e) => {
                setSelectedGrade(e.target.value as Grade)
                setSelectedSubject(null)
                setSelectedStrand(null)
                setSelectedSubStrand(null)
              }}
            >
              <option value="">Choose a grade</option>
              {grades.map((g) => (
                <option key={g} value={g}>
                  {gradeLabel(g)}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Subject">
            <SelectInput
              className={selectCls}
              disabled={!selectedGrade}
              value={selectedSubject?.id ?? ''}
              onChange={(e) => {
                setSelectedSubject(subjectOptions.find((s) => s.id === e.target.value) ?? null)
                setSelectedStrand(null)
                setSelectedSubStrand(null)
              }}
            >
              <option value="">{selectedGrade && subjectOptions.length === 0 ? 'No subjects for this grade' : 'Choose a subject'}</option>
              {subjectOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Strand">
            <SelectInput
              className={selectCls}
              disabled={!selectedSubject}
              value={selectedStrand?.id ?? ''}
              onChange={(e) => {
                setSelectedStrand(subjectStrands.find((s) => s.id === e.target.value) ?? null)
                setSelectedSubStrand(null)
              }}
            >
              <option value="">{selectedSubject && subjectStrands.length === 0 ? 'No strands yet' : 'Choose a strand'}</option>
              {subjectStrands.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </SelectInput>
          </Field>
        </div>
        {selectedSubject && subjectStrands.length === 0 && (
          <p className="mt-3 text-[13px] text-adm-muted">
            Strands appear after you attach a curriculum PDF to the subject and read it on the Subjects page.
          </p>
        )}
      </div>

      {!selectedStrand ? (
        <Panel padded={false}>
          <EmptyState
            icon={ListChecks}
            title="Pick a strand to begin"
            body="Its units will show here. Select a unit to see and generate its lessons."
          />
        </Panel>
      ) : (
        <Panel padded={false} className="overflow-hidden">
        <div className="grid items-start lg:grid-cols-5">
          <div className="border-b border-adm-line lg:col-span-2 lg:border-b-0 lg:border-r">
            <div className="border-b border-adm-line px-5 py-4">
              <SectionTitle>Units</SectionTitle>
              <p className="-mt-3 text-[13px] text-adm-muted">In curriculum order</p>
            </div>
            {strandSubStrands.length === 0 ? (
              <p className="px-5 py-8 text-[14px] text-adm-muted">
                No units yet. They are created when the subject PDF is read.
              </p>
            ) : (
              <ul className="max-h-[560px] divide-y divide-adm-line overflow-y-auto">
                {strandSubStrands.map((u) => {
                  const active = selectedSubStrand?.id === u.id
                  return (
                    <li key={u.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedSubStrand(u)}
                        aria-current={active ? 'true' : undefined}
                        className={`press relative block w-full px-5 py-4 text-left hover:bg-adm-surface ${active ? 'bg-brand-purple-10/60' : ''}`}
                      >
                        {active && <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-brand-purple" />}
                        <p className="text-[14px] font-medium">
                          {u.sequenceNumber != null && <span className="tnum mr-1.5 text-adm-muted">{u.sequenceNumber}.</span>}
                          {u.name}
                        </p>
                        <p className="mt-0.5 text-[12px] text-adm-muted tnum">
                          {u.learningOutcomes.length} {u.learningOutcomes.length === 1 ? 'outcome' : 'outcomes'}
                          {u.lessonsAllocated != null && `, ${u.lessonsAllocated} lessons planned`}
                        </p>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="lg:col-span-3">
            {!selectedSubStrand ? (
              <EmptyState icon={Books} title="Select a unit" body="Its lessons will appear here." />
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-adm-line px-5 py-4">
                  <div className="min-w-0">
                    <h2 className="truncate text-[18px] font-semibold">{selectedSubStrand.name}</h2>
                    <p className="tnum text-[13px] text-adm-muted">
                      {subStrandLessons.length} {subStrandLessons.length === 1 ? 'lesson' : 'lessons'}
                    </p>
                  </div>
                  <Button icon={Stack} onClick={() => setGenerateModal({ isOpen: true })}>
                    {subStrandLessons.length ? 'Generate more' : 'Generate lessons'}
                  </Button>
                </div>
                <DataTable
                  caption={`Lessons for ${selectedSubStrand.name}`}
                  rows={subStrandLessons}
                  columns={columns}
                  rowKey={(l) => l.id}
                  loading={lessonsLoading}
                  defaultSort={{ key: 'status', dir: 'desc' }}
                  pageSize={10}
                  actions={(l) => (
                    <RowMenu
                      label={`Actions for ${l.title}`}
                      items={[
                        { label: 'Edit', icon: PencilSimple, onClick: () => handleEditClick(l) },
                        ...(l.status === 'pending' || l.status === 'draft'
                          ? [{ label: 'Reject', icon: X, onClick: () => handleReject(l) }]
                          : []),
                        { label: 'Delete', icon: Trash, danger: true, onClick: () => handleDeleteClick(l) },
                      ]}
                    />
                  )}
                  empty={
                    <EmptyState
                      icon={BookOpenText}
                      title="No lessons yet"
                      body="Generate two short lessons to start. You can review each before learners see it."
                      action={<Button icon={Stack} onClick={() => setGenerateModal({ isOpen: true })}>Generate lessons</Button>}
                    />
                  }
                />
              </>
            )}
          </div>
        </div>
        </Panel>
      )}

      <ConfirmDialog
        open={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, lesson: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete lesson"
        body={
          <>
            <strong className="text-brand-ink">{deleteModal.lesson?.title}</strong> will be removed for good. This
            cannot be undone.
          </>
        }
        loading={isDeleting}
      />

      <Dialog
        open={generateModal.isOpen}
        onClose={() => {
          if (isGeneratingLessons) return
          setGenerateModal({ isOpen: false })
        }}
        title="Generate lessons"
        description={selectedSubStrand?.name}
        locked={isGeneratingLessons}
        footer={
          <>
            <Button variant="secondary" disabled={isGeneratingLessons} onClick={() => setGenerateModal({ isOpen: false })}>
              Cancel
            </Button>
            <Button icon={Stack} loading={isGeneratingLessons} onClick={generateLessons}>
              Generate
            </Button>
          </>
        }
      >
        {selectedSubStrand && (
          <div className="space-y-5">
            {selectedSubStrand.learningOutcomes.length > 0 && (
              <div>
                <p className="mb-1.5 text-[13px] font-medium">Learning outcomes</p>
                <ul className="list-disc space-y-1 pl-5 text-[14px] text-adm-muted">
                  {selectedSubStrand.learningOutcomes.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </div>
            )}
            {selectedSubStrand.keyInquiryQuestions.length > 0 && (
              <div>
                <p className="mb-1.5 text-[13px] font-medium">Key inquiry questions</p>
                <ul className="list-disc space-y-1 pl-5 text-[14px] text-adm-muted">
                  {selectedSubStrand.keyInquiryQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
            <Field
              label="Number of lessons"
              hint="Reviewed templates are used where they exist. Other topics draw from approved question bank items."
            >
              <SelectInput value={numberOfLessons} onChange={(e) => setNumberOfLessons(Number(e.target.value))}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'lesson' : 'lessons'}
                    {n === 2 ? ' (recommended)' : ''}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
        )}
      </Dialog>

      {editModal.lesson && (
        <LessonFormModal
          isOpen={editModal.isOpen}
          onClose={() => setEditModal({ isOpen: false, lesson: null })}
          onSave={handleSave}
          lesson={editModal.lesson}
          isLoading={false}
        />
      )}

      {reviewModal.lesson && (
        <LessonReviewModal
          isOpen={reviewModal.isOpen}
          lesson={reviewModal.lesson}
          onClose={closeReviewModal}
          onEdit={handleEditClick}
          onApprove={handleApprove}
          onLessonUpdated={(updated) => setReviewModal({ isOpen: true, lesson: updated })}
        />
      )}

      <AiProgressOverlay
        isOpen={isGeneratingLessons}
        title="Generating lessons"
        subtitle={selectedSubStrand?.name}
        steps={LESSON_GEN_STEPS}
        percent={genPercent}
        statusMessage={genStatus}
      />
    </div>
  )
}
