import { useState, useEffect } from 'react'
import { Modal } from './Modal'
import { Quiz, QuizQuestion, Grade, Difficulty } from '@/types'
import { FloppyDisk, Plus, Trash, Question } from '@phosphor-icons/react'
import { toast } from '@/store/useToastStore'
import { Button } from '@/components/admin/ui/Button'
import { Field, TextInput, TextArea, SelectInput } from '@/components/admin/ui/primitives'

const FORM_ID = 'quiz-form'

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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={quiz ? 'Edit quiz' : 'New quiz'}
      size="lg"
      preventClose={isLoading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            icon={FloppyDisk}
            loading={isLoading}
            disabled={!formData.title.trim() || questions.length === 0}
          >
            {quiz ? 'Save changes' : 'Create quiz'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <Field label="Quiz title" required>
            <TextInput value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
          </Field>
          <Field label="Description">
            <TextArea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Grade" required>
              <SelectInput value={formData.grade} onChange={(e) => setFormData({ ...formData, grade: e.target.value as Grade })}>
                {grades.map((g) => (
                  <option key={g} value={g}>
                    {g === 'K' ? 'Kindergarten' : `Grade ${g}`}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Difficulty" required>
              <SelectInput value={formData.difficulty} onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as Difficulty })}>
                {difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Passing score (%)" required>
              <TextInput
                type="number"
                min="0"
                max="100"
                value={formData.passingScore}
                onChange={(e) => setFormData({ ...formData, passingScore: parseInt(e.target.value) || 70 })}
                required
              />
            </Field>
            <Field label="Time limit (minutes)">
              <TextInput
                type="number"
                min="0"
                value={formData.timeLimit}
                onChange={(e) => setFormData({ ...formData, timeLimit: e.target.value })}
                placeholder="No limit"
              />
            </Field>
          </div>
        </div>

        <section className="space-y-4 border-t border-adm-line pt-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-display text-[16px] font-semibold">
              <Question size={18} className="text-brand-purple" aria-hidden />
              Questions ({questions.length})
            </h3>
            <Button variant="secondary" size="sm" icon={Plus} onClick={addQuestion}>
              Add question
            </Button>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-2xl bg-adm-surface p-6 text-center text-[14px] text-adm-muted">
              No questions yet. Choose "Add question" to start.
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((question, qIndex) => (
                <div key={question.id} className="adm-rise space-y-4 rounded-2xl bg-adm-surface p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-brand-purple">Question {qIndex + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeQuestion(question.id)}
                      aria-label={`Remove question ${qIndex + 1}`}
                      className="press flex h-9 w-9 items-center justify-center rounded-lg text-deep-coral hover:bg-tint-coral"
                    >
                      <Trash size={16} aria-hidden />
                    </button>
                  </div>

                  <Field label="Question text" required>
                    <TextArea
                      value={question.question}
                      onChange={(e) => updateQuestion(question.id, { question: e.target.value })}
                      rows={2}
                      className="!bg-white"
                      required
                    />
                  </Field>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-medium">
                        Options <span className="text-brand-berry">*</span>
                        <span className="ml-1 font-normal text-adm-muted">(select the correct one)</span>
                      </span>
                      {question.options && question.options.length < 6 && (
                        <button
                          type="button"
                          onClick={() => addOption(question.id)}
                          className="press rounded-lg px-2 py-1 text-[13px] font-medium text-brand-purple hover:bg-brand-purple-10"
                        >
                          + Add option
                        </button>
                      )}
                    </div>
                    {question.options?.map((option, optIndex) => (
                      <div key={optIndex} className="flex items-center gap-3">
                        <input
                          type="radio"
                          name={`correct-${question.id}`}
                          checked={question.correctAnswerIndex === optIndex}
                          onChange={() => updateQuestion(question.id, { correctAnswerIndex: optIndex })}
                          aria-label={`Option ${optIndex + 1} is correct`}
                          className="h-5 w-5 shrink-0 accent-brand-purple"
                        />
                        <TextInput
                          value={typeof option === 'string' ? option : option?.text || ''}
                          onChange={(e) => updateOption(question.id, optIndex, e.target.value)}
                          placeholder={`Option ${optIndex + 1}`}
                          className="flex-1 !bg-white"
                          required
                        />
                        {question.options && question.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(question.id, optIndex)}
                            aria-label={`Remove option ${optIndex + 1}`}
                            className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-deep-coral hover:bg-tint-coral"
                          >
                            <Trash size={16} aria-hidden />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <Field label="Explanation" hint="Why this answer is correct" required>
                    <TextArea
                      value={question.explanation}
                      onChange={(e) => updateQuestion(question.id, { explanation: e.target.value })}
                      rows={2}
                      className="!bg-white"
                      required
                    />
                  </Field>

                  <Field label="Points">
                    <TextInput
                      type="number"
                      min="1"
                      value={question.points}
                      onChange={(e) => updateQuestion(question.id, { points: parseInt(e.target.value) || 1 })}
                      className="!bg-white sm:w-32"
                    />
                  </Field>
                </div>
              ))}
            </div>
          )}
        </section>
      </form>
    </Modal>
  )
}
