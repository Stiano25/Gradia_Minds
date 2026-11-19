import { useEffect } from 'react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { KnowledgeBankPanel } from '@/components/admin/KnowledgeBankPanel'
import { PrerequisiteEdgeQueue } from '@/components/admin/PrerequisiteEdgeQueue'
import { LinkButton } from '@/components/admin/ui/Button'
import { Notice } from '@/components/admin/ui/primitives'
import { useSubjectStore } from '@/store/useSubjectStore'
import { BookOpen } from '@phosphor-icons/react'

export const AdminKnowledgeBank = () => {
  const { subjects, fetchSubjects } = useSubjectStore()

  useEffect(() => {
    fetchSubjects()
  }, [fetchSubjects])

  return (
    <div className="adm-rise">
      <AdminPageHeader
        title="Exam bank"
        subtitle="Upload past papers so the AI can match real exam difficulty and wrong-answer style."
        actions={
          <LinkButton to="/admin/step-content" variant="secondary" icon={BookOpen}>
            Open step content
          </LinkButton>
        }
      />

      <div className="mb-6">
        <Notice>
          <strong>When to use:</strong> once subjects are set up, upload grade-tagged exams here. When you then
          write step content, the AI matches difficulty and wrong-answer style without copying wording.
        </Notice>
      </div>

      <div className="space-y-6">
        <KnowledgeBankPanel subjects={subjects} />
        <PrerequisiteEdgeQueue />
      </div>
    </div>
  )
}
