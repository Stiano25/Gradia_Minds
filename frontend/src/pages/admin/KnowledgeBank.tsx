import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { KnowledgeBankPanel } from '@/components/admin/KnowledgeBankPanel'
import { QuestionBankQueue } from '@/components/admin/QuestionBankQueue'
import { PrerequisiteEdgeQueue } from '@/components/admin/PrerequisiteEdgeQueue'
import { useSubjectStore } from '@/store/useSubjectStore'
import { Books, ArrowRight, BookOpen } from '@phosphor-icons/react'

export const AdminKnowledgeBank = () => {
  const { subjects, fetchSubjects } = useSubjectStore()

  useEffect(() => {
    fetchSubjects()
  }, [fetchSubjects])

  return (
    <div className="adm-rise">
      <div>
        <div>
          <>
            <div className="space-y-5">
              <AdminPageHeader
                title="Exam / knowledge bank"
                subtitle="Past papers ground AI quizzes — cheaper and more accurate than fine-tuning"
                icon={Books}
                iconClassName="from-teal-500 to-brand-purple"
                actions={
                  <Link
                    to="/admin/lessons"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple"
                  >
                    <BookOpen className="w-4 h-4" />
                    Generate lessons
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                }
              />

              <div className="rounded-xl border border-teal-100 bg-teal-50/80 px-4 py-3 text-sm text-teal-900">
                <p>
                  <strong>When to use:</strong> After you have subjects set up, upload grade-tagged
                  exams here. Then generate lessons — the AI matches difficulty and distractor style
                  without copying wording.
                </p>
              </div>

              <KnowledgeBankPanel subjects={subjects} />
              <QuestionBankQueue />
              <PrerequisiteEdgeQueue />
            </div>
          </>
        </div>
      </div>
    </div>
  )
}
