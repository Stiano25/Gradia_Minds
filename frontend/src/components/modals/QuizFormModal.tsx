import { useState, useEffect } from 'react'
import { Modal } from './Modal'
import { Quiz, QuizQuestion, Grade, Difficulty } from '@/types'
import { FloppyDisk, X, Plus, Trash, Question } from '@phosphor-icons/react'
import { toast } from '@/store/useToastStore'

interface QuizFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>) => void
  quiz?: Quiz | null
  isLoading?: boolean
}

const grades: Grade[] = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced']

export const QuizFormModal = ({
  isOpen,
  onClose,
  onSave,
  quiz,
  isLoading = false,
}: QuizFormModalProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    grade: 'K' as Grade,
    difficulty: 'beginner' as Difficulty,
    passingScore: 70,
    timeLimit: '',
    linkedToType: '' as 'note' | 'substrand' | '',
    linkedToId: '',
  })

  const [questions, setQuestions] = useState<QuizQuestion[]>([])

  useEffect(() => {
    if (quiz) {
      setFormData({
        title: quiz.title,
        description: quiz.description || '',
        grade: quiz.grade || 'K',
        difficulty: quiz.difficulty || 'beginner',
        passingScore: quiz.passingScore,
        timeLimit: quiz.timeLimit?.toString() || '',
        linkedToType: quiz.linkedTo?.type || '',
        linkedToId: quiz.linkedTo?.id || '',
      })
      setQuestions(quiz.questions)
    } else {
      setFormData({
        title: '',
        description: '',
        grade: 'K',
        difficulty: 'beginner',
        passingScore: 70,
        timeLimit: '',
        linkedToType: '',
        linkedToId: '',
      })
      setQuestions([])
    }
  }, [quiz, isOpen])

  const addQuestion = () => {
    const newQuestion: QuizQuestion = {
      id: Date.now().toString(),
      question: '',
      type: 'multiple-choice',
      options: ['', ''],
      correctAnswerIndex: 0,
      explanation: '',
      points: 1,
    }
    setQuestions([...questions, newQuestion])
  }

  const updateQuestion = (id: string, updates: Partial<QuizQuestion>) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, ...updates } : q))
    )
  }

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id))
  }

  const addOption = (questionId: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.options && q.options.length < 6) {
          return { ...q, options: [...q.options, ''] }
        }
        return q
      })
    )
  }

  const removeOption = (questionId: string, optionIndex: number) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.options && q.options.length > 2) {
          const newOptions = q.options.filter((_, i) => i !== optionIndex)
          return {
            ...q,
            options: newOptions,
            correctAnswerIndex:
              (q.correctAnswerIndex ?? 0) >= newOptions.length
                ? newOptions.length - 1
                : q.correctAnswerIndex,
          }
        }
        return q
      })
    )
  }

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.options) {
          const newOptions = [...q.options]
          newOptions[optionIndex] = value
          return { ...q, options: newOptions }
        }
        return q
      })
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim() || questions.length === 0) return

    // Validate all questions have required fields
    const invalidQuestions = questions.filter(
      (q) =>
        !q.question?.trim() ||
        !q.options ||
        q.options.length < 2 ||
        q.options.some((opt) => (typeof opt === 'string' ? !opt.trim() : !opt?.text?.trim())) ||
        (q.explanation || '').trim() === ''
    )

    if (invalidQuestions.length > 0) {
      toast.warning('Please fill in all required fields for each question.', 'Incomplete Questions')
      return
    }

    const quizData: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'> = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      grade: formData.grade,
      difficulty: formData.difficulty,
      passingScore: formData.passingScore,
      timeLimit: formData.timeLimit ? parseInt(formData.timeLimit) : undefined,
      questions,
      linkedTo:
        formData.linkedToType && formData.linkedToId
          ? {
              type: formData.linkedToType,
              id: formData.linkedToId,
            }
          : undefined,
    }

    onSave(quizData)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={quiz ? 'Edit Quiz' : 'Create New Quiz'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-brand-ink uppercase tracking-wide">
            Basic Information
          </h3>

          <div>
            <label className="block text-sm font-semibold text-brand-ink mb-2">
              Quiz Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-ink mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-sm font-semibold text-brand-ink mb-2">
                Grade *
              </label>
              <select
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value as Grade })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
                required
              >
                {grades.map((g) => (
                  <option key={g} value={g}>
                    {g === 'K' ? 'Kindergarten' : `Grade ${g}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-ink mb-2">
                Difficulty *
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as Difficulty })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
                required
              >
                {difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-ink mb-2">
                Passing Score (%) *
              </label>
              <input
                type="number"
                value={formData.passingScore}
                onChange={(e) => setFormData({ ...formData, passingScore: parseInt(e.target.value) || 70 })}
                min="0"
                max="100"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-ink mb-2">
                Time Limit (min)
              </label>
              <input
                type="number"
                value={formData.timeLimit}
                onChange={(e) => setFormData({ ...formData, timeLimit: e.target.value })}
                min="0"
                placeholder="No limit"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
              />
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-4 pt-4 border-t-2 border-adm-line">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Question className="w-5 h-5 text-brand-purple" />
              <h3 className="text-sm font-semibold text-brand-ink uppercase tracking-wide">
                Questions ({questions.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={addQuestion}
              className="px-3 py-1.5 rounded-lg bg-brand-purple text-white text-xs font-semibold hover:bg-brand-purple transition-all flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Question
            </button>
          </div>

          {questions.length === 0 ? (
            <div className="p-6 bg-adm-surface rounded-xl border border-adm-line text-center">
              <p className="text-sm text-adm-muted">
                No questions added yet. Click "Add Question" to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((question, qIndex) => (
                <div key={question.id} className="p-4 bg-white rounded-[12px] border border-adm-line space-y-3">
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-semibold text-brand-purple">
                      Question {qIndex + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeQuestion(question.id)}
                      className="w-6 h-6 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-all"
                    >
                      <Trash className="w-3 h-3 text-red-600" />
                    </button>
                  </div>

                  {/* Question Text */}
                  <div>
                    <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                      Question Text *
                    </label>
                    <textarea
                      value={question.question}
                      onChange={(e) => updateQuestion(question.id, { question: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 rounded-[10px] bg-adm-surface border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm resize-none"
                      required
                    />
                  </div>

                  {/* Options */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-brand-ink">
                        Options * (Select correct answer)
                      </label>
                      {question.options && question.options.length < 6 && (
                        <button
                          type="button"
                          onClick={() => addOption(question.id)}
                          className="text-xs text-brand-purple hover:text-brand-purple font-semibold"
                        >
                          + Add Option
                        </button>
                      )}
                    </div>
                    {question.options?.map((option, optIndex) => (
                      <div key={optIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${question.id}`}
                          checked={question.correctAnswerIndex === optIndex}
                          onChange={() => updateQuestion(question.id, { correctAnswerIndex: optIndex })}
                          className="w-4 h-4 text-brand-purple border border-adm-line-strong focus:ring-2 focus:ring-brand-purple-10"
                        />
                        <input
                          type="text"
                          value={typeof option === 'string' ? option : (option?.text || '')}
                          onChange={(e) => updateOption(question.id, optIndex, e.target.value)}
                          placeholder={`Option ${optIndex + 1}`}
                          className="flex-1 px-3 py-1.5 rounded-[8px] bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
                          required
                        />
                        {question.options && question.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(question.id, optIndex)}
                            className="w-6 h-6 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-all"
                          >
                            <Trash className="w-3 h-3 text-red-600" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Explanation */}
                  <div>
                    <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                      Explanation * (Why this answer is correct)
                    </label>
                    <textarea
                      value={question.explanation}
                      onChange={(e) => updateQuestion(question.id, { explanation: e.target.value })}
                      rows={2}
                      placeholder="Explain why this answer is correct..."
                      className="w-full px-3 py-2 rounded-[10px] bg-adm-surface border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm resize-none"
                      required
                    />
                  </div>

                  {/* Points */}
                  <div>
                    <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                      Points
                    </label>
                    <input
                      type="number"
                      value={question.points}
                      onChange={(e) => updateQuestion(question.id, { points: parseInt(e.target.value) || 1 })}
                      min="1"
                      className="w-full px-3 py-1.5 rounded-[8px] bg-adm-surface border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t-2 border-adm-line">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 rounded-lg bg-white border border-adm-line hover:bg-adm-surface transition-all text-sm font-semibold text-brand-ink disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-4 h-4 inline mr-2" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading || !formData.title.trim() || questions.length === 0}
            className="flex-1 px-4 py-2.5 rounded-lg bg-brand-purple text-white hover:bg-[#4E3593] transition-all text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border border-white border-t-transparent rounded-full animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <FloppyDisk className="w-4 h-4 inline mr-2" />
                {quiz ? 'Update' : 'Create'} Quiz
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}







