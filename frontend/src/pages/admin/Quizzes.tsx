import { useState, useMemo, useEffect } from 'react'
import { useQuizStore } from '@/store/useQuizStore'
import { Plus, PencilSimple, Trash, Question } from '@phosphor-icons/react'
import { DeleteModal } from '@/components/modals/DeleteModal'
import { QuizFormModal } from '@/components/modals/QuizFormModal'
import { Button } from '@/components/admin/ui/Button'
import { PageHeader } from '@/components/admin/ui/PageHeader'
import { ItemCard, IconAction, CardGridSkeleton, cardGridCls } from '@/components/admin/ui/ItemCard'
import { EmptyState, Notice, SelectInput, StatusPill, Toolbar } from '@/components/admin/ui/primitives'
import { toast } from '@/store/useToastStore'
import { Quiz } from '@/types'

const errText = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback)

export const AdminQuizzes = () => {
  const { quizzes, isLoading, error, fetchQuizzes, deleteQuiz, addQuiz, updateQuiz } = useQuizStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterGrade, setFilterGrade] = useState<string>('all')
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all')
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; quiz: Quiz | null }>({
    isOpen: false,
    quiz: null,
  })
  const [formModal, setFormModal] = useState<{ isOpen: boolean; quiz: Quiz | null }>({
    isOpen: false,
    quiz: null,
  })
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchQuizzes()
  }, [fetchQuizzes])

  const filteredQuizzes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return quizzes.filter((quiz) => {
      if (q && !quiz.title.toLowerCase().includes(q) && !quiz.description?.toLowerCase().includes(q)) {
        return false
      }
      if (filterGrade !== 'all' && quiz.grade !== filterGrade) return false
      if (filterDifficulty !== 'all' && quiz.difficulty !== filterDifficulty) return false
      return true
    })
  }, [quizzes, searchQuery, filterGrade, filterDifficulty])

  const filtering = searchQuery.trim() !== '' || filterGrade !== 'all' || filterDifficulty !== 'all'
  const clearFilters = () => {
    setSearchQuery('')
    setFilterGrade('all')
    setFilterDifficulty('all')
  }

  const handleDeleteConfirm = async () => {
    if (!deleteModal.quiz?.id) return
    setIsDeleting(true)
    try {
      await deleteQuiz(deleteModal.quiz.id)
      toast.success('The quiz was deleted.', 'Quiz deleted')
      setDeleteModal({ isOpen: false, quiz: null })
    } catch (err) {
      toast.error(errText(err, 'Could not delete the quiz.'), 'Delete failed')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSave = async (quizData: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsSaving(true)
    try {
      if (formModal.quiz?.id) {
        await updateQuiz(formModal.quiz.id, quizData)
        toast.success('Your changes are saved.', 'Quiz updated')
      } else {
        await addQuiz(quizData)
        toast.success('The quiz was added.', 'Quiz created')
      }
      setFormModal({ isOpen: false, quiz: null })
    } catch (err) {
      toast.error(errText(err, 'Could not save the quiz.'), 'Save failed')
    } finally {
      setIsSaving(false)
    }
  }

  const showSkeleton = isLoading && quizzes.length === 0

  return (
    <div className="adm-rise">
      <PageHeader
        title="Quizzes"
        description="Quizzes that check what a learner has understood. Search by title, or narrow by grade and difficulty."
        actions={
          <Button icon={Plus} onClick={() => setFormModal({ isOpen: true, quiz: null })}>
            Add quiz
          </Button>
        }
      />

      <Toolbar
        search={searchQuery}
        onSearch={setSearchQuery}
        placeholder="Search quizzes"
        count={`${filteredQuizzes.length} of ${quizzes.length} ${quizzes.length === 1 ? 'quiz' : 'quizzes'}`}
        filters={
          <>
            <SelectInput aria-label="Filter by grade" value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)} className="w-44">
              <option value="all">All grades</option>
              <option value="K">Kindergarten</option>
              {['1', '2', '3', '4', '5', '6', '11'].map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              aria-label="Filter by difficulty"
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              className="w-44"
            >
              <option value="all">All difficulties</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </SelectInput>
          </>
        }
      />

      {error && (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <Notice tone="danger">{error}</Notice>
          </div>
          <Button variant="secondary" onClick={() => fetchQuizzes()}>
            Try again
          </Button>
        </div>
      )}

      {showSkeleton ? (
        <CardGridSkeleton />
      ) : filteredQuizzes.length > 0 ? (
        <div className={cardGridCls}>
          {filteredQuizzes.map((quiz, i) => {
            const n = quiz.questions?.length || 0
            return (
              <ItemCard
                key={quiz.id}
                index={i}
                icon={Question}
                title={quiz.title}
                description={quiz.description || 'No description'}
                pills={
                  <>
                    <StatusPill tone="info">{quiz.grade === 'K' ? 'Kindergarten' : `Grade ${quiz.grade}`}</StatusPill>
                    {quiz.difficulty && (
                      <StatusPill tone={quiz.difficulty === 'advanced' ? 'warning' : quiz.difficulty === 'intermediate' ? 'neutral' : 'success'}>
                        <span className="capitalize">{quiz.difficulty}</span>
                      </StatusPill>
                    )}
                  </>
                }
                meta={`${n} ${n === 1 ? 'question' : 'questions'}`}
                actions={
                  <>
                    <IconAction icon={PencilSimple} label={`Edit ${quiz.title}`} onClick={() => setFormModal({ isOpen: true, quiz })} />
                    <IconAction icon={Trash} label={`Delete ${quiz.title}`} danger onClick={() => setDeleteModal({ isOpen: true, quiz })} />
                  </>
                }
              />
            )
          })}
        </div>
      ) : (
        <div className="rounded-[18px] bg-white shadow-adm-card">
          <EmptyState
            icon={Question}
            title={filtering ? 'No quizzes match' : 'No quizzes yet'}
            body={filtering ? 'Try a different word, or clear the filters.' : 'Add your first quiz to get started.'}
            action={
              filtering ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear search and filters
                </Button>
              ) : (
                <Button icon={Plus} onClick={() => setFormModal({ isOpen: true, quiz: null })}>
                  Add quiz
                </Button>
              )
            }
          />
        </div>
      )}

      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, quiz: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete this quiz?"
        description="This permanently deletes the quiz. It cannot be undone."
        itemName={deleteModal.quiz?.title}
        isLoading={isDeleting}
      />

      <QuizFormModal
        isOpen={formModal.isOpen}
        onClose={() => setFormModal({ isOpen: false, quiz: null })}
        onSave={handleSave}
        quiz={formModal.quiz}
        isLoading={isSaving}
      />
    </div>
  )
}
