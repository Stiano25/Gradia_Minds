import { useMemo, useState } from 'react'
import { Stack, Books } from '@phosphor-icons/react'
import { curriculumData } from '@/data/curriculumData'
import { LinkButton } from '@/components/admin/ui/Button'
import { PageHeader } from '@/components/admin/ui/PageHeader'
import { ItemCard, cardGridCls } from '@/components/admin/ui/ItemCard'
import { EmptyState, Notice, StatusPill, Toolbar } from '@/components/admin/ui/primitives'

export const AdminStrands = () => {
  const [query, setQuery] = useState('')

  const strands = useMemo(() => {
    const q = query.trim().toLowerCase()
    return curriculumData.filter((s) => !q || s.name.toLowerCase().includes(q))
  }, [query])

  return (
    <div className="adm-rise">
      <PageHeader
        title="Strands"
        description="The main curriculum areas, and how many subjects and sub-strands sit under each."
        actions={
          <LinkButton to="/admin/subjects" variant="secondary" icon={Books}>
            Go to Subjects
          </LinkButton>
        }
      />

      <div className="mb-5">
        <Notice>
          This is a read-only outline of the built-in curriculum. To add or change strands, open a subject on the
          Subjects page and read its curriculum PDF.
        </Notice>
      </div>

      <Toolbar
        search={query}
        onSearch={setQuery}
        placeholder="Search strands"
        count={`${strands.length} of ${curriculumData.length} ${curriculumData.length === 1 ? 'strand' : 'strands'}`}
      />

      {strands.length > 0 ? (
        <div className={cardGridCls}>
          {strands.map((strand, i) => {
            const subCount = strand.curriculumSubjects.reduce((acc, c) => acc + c.subStrands.length, 0)
            return (
              <ItemCard
                key={strand.id}
                index={i}
                icon={Stack}
                title={strand.name}
                pills={
                  <>
                    <StatusPill tone="info">
                      {strand.curriculumSubjects.length} {strand.curriculumSubjects.length === 1 ? 'subject' : 'subjects'}
                    </StatusPill>
                    <StatusPill tone="success">
                      {subCount} {subCount === 1 ? 'sub-strand' : 'sub-strands'}
                    </StatusPill>
                  </>
                }
              />
            )
          })}
        </div>
      ) : (
        <div className="rounded-[18px] bg-white shadow-adm-card">
          <EmptyState icon={Stack} title="No strands match" body="Try a different word." />
        </div>
      )}
    </div>
  )
}
