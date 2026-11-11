import { useState, useMemo, useEffect } from 'react'
import { useQuizStore } from '@/store/useQuizStore'
import { Link } from 'react-router-dom'
import { ArrowLeft, Plus, PencilSimple, Trash, Question, MagnifyingGlass } from '@phosphor-icons/react'
import { DeleteModal } from '@/components/modals/DeleteModal'
import { QuizFormModal } from '@/components/modals/QuizFormModal'
import { Quiz } from '@/types'

export const AdminQuizzes = () => {
  const {
    quizzes,
    isLoading,
    error,
    fetchQuizzes,
    deleteQuiz,
    addQuiz,
    updateQuiz,
  } = useQuizStore()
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
    return quizzes.filter((quiz) => {
      if (searchQuery && !quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !quiz.description?.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }
      if (filterGrade !== 'all' && quiz.grade !== filterGrade) return false
      if (filterDifficulty !== 'all' && quiz.difficulty !== filterDifficulty) return false
      return true
    })
  }, [quizzes, searchQuery, filterGrade, filterDifficulty])

  const handleDeleteClick = (quiz: Quiz) => {
    setDeleteModal({ isOpen: true, quiz })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteModal.quiz?.id) return
    setIsDeleting(true)
    try {
      await deleteQuiz(deleteModal.quiz.id)
    } finally {
      setIsDeleting(false)
      setDeleteModal({ isOpen: false, quiz: null })
    }
  }

  const handleAddClick = () => {
    setFormModal({ isOpen: true, quiz: null })
  }

  const handleEditClick = (quiz: Quiz) => {
    setFormModal({ isOpen: true, quiz })
  }

  const handleSave = async (quizData: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsSaving(true)
    try {
      if (formModal.quiz?.id) {
        await updateQuiz(formModal.quiz.id, quizData)
      } else {
        await addQuiz(quizData)
      }
      setFormModal({ isOpen: false, quiz: null })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="adm-rise">
      <div>
        <div>
          <>
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Link
                    to="/admin"
                    className="p-1.5 sm:p-2 rounded-full bg-white border border-adm-line hover:bg-white transition-all"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-brand-ink" />
                  </Link>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-purple flex items-center justify-center ">
                      <Question className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-semibold text-brand-ink">
                        Manage Quizzes
                      </h1>
                      <p className="text-xs text-adm-muted hidden sm:block">
                        Create, edit, and organize assessment quizzes
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleAddClick}
                  className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-brand-purple text-white font-semibold hover:bg-[#4E3593] transition-all flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm"
                >
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Add Quiz</span>
                  <span className="sm:hidden">Add</span>
                </button>
              </div>

              {/* Search & Filters */}
              <div className="bg-white rounded-xl border border-adm-line p-3 sm:p-4">
                <div className="space-y-3">
                  <div className="relative">
                    <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-adm-muted" />
                    <input
                      type="text"
                      placeholder="Search quizzes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <select
                      value={filterGrade}
                      onChange={(e) => setFilterGrade(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
                    >
                      <option value="all">All Grades</option>
                      <option value="K">Kindergarten</option>
                      <option value="1">Grade 1</option>
                      <option value="2">Grade 2</option>
                      <option value="3">Grade 3</option>
                      <option value="4">Grade 4</option>
                      <option value="5">Grade 5</option>
                      <option value="6">Grade 6</option>
                      <option value="11">Grade 11</option>
                    </select>
                    <select
                      value={filterDifficulty}
                      onChange={(e) => setFilterDifficulty(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
                    >
                      <option value="all">All Difficulties</option>
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Quizzes Grid */}
              {isLoading && filteredQuizzes.length === 0 ? (
                <div className="bg-white rounded-xl border border-adm-line p-12 text-center">
                  <p className="text-lg font-semibold text-brand-ink">
                    Loading quizzes...
                  </p>
                </div>
              ) : error && quizzes.length === 0 ? (
                <div className="bg-red-50 rounded-xl border border-red-200 p-12 text-center">
                  <p className="text-lg font-semibold text-red-700 mb-2">
                    Failed to load quizzes
                  </p>
                  <p className="text-sm text-red-600">
                    {error}
                  </p>
                </div>
              ) : filteredQuizzes.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {filteredQuizzes.map((quiz) => (
                    <div
                      key={quiz.id}
                      className="bg-white rounded-xl border border-adm-line p-3 sm:p-4 hover:border-brand-purple-40 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-purple flex items-center justify-center ">
                          <Question className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleEditClick(quiz)}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-brand-purple-10 hover:bg-brand-purple-20 flex items-center justify-center transition-all"
                          >
                            <PencilSimple className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-purple" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(quiz)}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-all"
                          >
                            <Trash className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600" />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-brand-ink mb-1.5 line-clamp-2">
                        {quiz.title}
                      </h3>
                      <p className="text-xs text-adm-muted mb-3 line-clamp-2 hidden sm:block">
                        {quiz.description || 'No description'}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        <span className="px-2 py-0.5 text-[12px] sm:text-xs font-semibold bg-brand-purple text-brand-purple rounded-full">
                          G{quiz.grade}
                        </span>
                        <span className="px-2 py-0.5 text-[12px] sm:text-xs font-semibold bg-brand-purple text-emerald-700 rounded-full capitalize">
                          {quiz.difficulty?.slice(0, 3) || 'n/a'}
                        </span>
                      </div>
                      <div className="text-xs text-adm-muted">
                        {quiz.questions?.length || 0} question{(quiz.questions?.length || 0) !== 1 ? 's' : ''}
                      </div>
                    </div>
                  ))}
                </div>
              ) : !isLoading ? (
                <div className="bg-white rounded-xl border border-adm-line p-12 text-center">
                  <p className="text-lg font-semibold text-brand-ink mb-2">
                    No quizzes found
                  </p>
                  <p className="text-sm text-adm-muted">
                    Create your first quiz or adjust your search filters
                  </p>
                </div>
              ) : null}
            </div>
          </>
        </div>
      </div>

      {/* Delete Modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, quiz: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Quiz"
        description="This will permanently delete this quiz. This action cannot be undone."
        itemName={deleteModal.quiz?.title}
        isLoading={isDeleting}
      />

      {/* Form Modal */}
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







