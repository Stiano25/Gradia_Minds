import { useMemo, useState } from 'react'
import { ArrowLeft, Books, BookOpen, CaretRight, ListBullets, Stack } from '@phosphor-icons/react'
import { curriculumData, MainSubject, CurriculumSubject } from '@/data/curriculumData'
import { Button, LinkButton } from '@/components/admin/ui/Button'
import { PageHeader } from '@/components/admin/ui/PageHeader'
import { ItemCard, cardGridCls } from '@/components/admin/ui/ItemCard'
import { EmptyState, Notice, StatusPill, Toolbar } from '@/components/admin/ui/primitives'

const countIn = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export const AdminSubStrands = () => {
  const [selectedStrand, setSelectedStrand] = useState<MainSubject | null>(null)
  const [selectedCurriculum, setSelectedCurriculum] = useState<CurriculumSubject | null>(null)
  const [query, setQuery] = useState('')

  const level = selectedCurriculum ? 2 : selectedStrand ? 1 : 0

  const goBack = () => {
    setQuery('')
    if (selectedCurriculum) setSelectedCurriculum(null)
    else setSelectedStrand(null)
  }

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    const match = (name: string) => !q || name.toLowerCase().includes(q)
    if (selectedCurriculum) return selectedCurriculum.subStrands.filter((s) => match(s.name))
    if (selectedStrand) return selectedStrand.curriculumSubjects.filter((c) => match(c.name))
    return curriculumData.filter((s) => match(s.name))
  }, [query, selectedStrand, selectedCurriculum])

  const total = selectedCurriculum
    ? selectedCurriculum.subStrands.length
    : selectedStrand
      ? selectedStrand.curriculumSubjects.length
      : curriculumData.length

  const title = selectedCurriculum?.name ?? selectedStrand?.name ?? 'Sub-strands'
  const description =
    level === 2
      ? `Sub-strands in ${selectedStrand?.name}.`
      : level === 1
        ? 'Choose a curriculum subject to see its sub-strands.'
        : 'Choose a strand to browse the sub-strands under it.'
  const noun = level === 2 ? ['sub-strand', 'sub-strands'] : level === 1 ? ['subject', 'subjects'] : ['strand', 'strands']

  return (
    <div className="adm-rise">
      <PageHeader
        title={title}
        description={description}
        crumbs={[
          { label: 'Sub-strands' },
          ...(selectedStrand ? [{ label: selectedStrand.name }] : []),
          ...(selectedCurriculum ? [{ label: selectedCurriculum.name }] : []),
        ]}
        actions={
          level > 0 ? (
            <Button variant="secondary" icon={ArrowLeft} onClick={goBack}>
              Back
            </Button>
          ) : (
            <LinkButton to="/admin/subjects" variant="secondary" icon={Books}>
              Go to Subjects
            </LinkButton>
          )
        }
      />

      <div className="mb-5">
        <Notice>
          This is a read-only outline of the built-in curriculum. To add or change sub-strands, open a subject on the
          Subjects page and read its curriculum PDF.
        </Notice>
      </div>

      <Toolbar
        search={query}
        onSearch={setQuery}
        placeholder={`Search ${noun[1]}`}
        count={`${shown.length} of ${total} ${total === 1 ? noun[0] : noun[1]}`}
      />

      {shown.length === 0 ? (
        <div className="rounded-[18px] bg-white shadow-adm-card">
          <EmptyState icon={ListBullets} title={`No ${noun[1]} match`} body="Try a different word." />
        </div>
      ) : (
        // key restarts the staggered rise-in each time the level changes
        <div key={`${selectedStrand?.id ?? ''}-${selectedCurriculum?.id ?? ''}`} className={cardGridCls}>
          {level === 2 &&
            (shown as CurriculumSubject['subStrands']).map((s, i) => (
              <ItemCard key={s.id} index={i} icon={ListBullets} title={s.name} />
            ))}
          {level === 1 &&
            (shown as CurriculumSubject[]).map((c, i) => (
              <ItemCard
                key={c.id}
                index={i}
                icon={BookOpen}
                title={c.name}
                pills={<StatusPill tone="success">{countIn(c.subStrands.length, 'sub-strand', 'sub-strands')}</StatusPill>}
                trailing={<CaretRight size={18} className="text-adm-muted" aria-hidden />}
                onClick={() => {
                  setQuery('')
                  setSelectedCurriculum(c)
                }}
              />
            ))}
          {level === 0 &&
            (shown as MainSubject[]).map((s, i) => (
              <ItemCard
                key={s.id}
                index={i}
                icon={Stack}
                title={s.name}
                pills={
                  <StatusPill tone="success">
                    {countIn(s.curriculumSubjects.reduce((acc, c) => acc + c.subStrands.length, 0), 'sub-strand', 'sub-strands')}
                  </StatusPill>
                }
                trailing={<CaretRight size={18} className="text-adm-muted" aria-hidden />}
                onClick={() => {
                  setQuery('')
                  setSelectedStrand(s)
                }}
              />
            ))}
        </div>
      )}
    </div>
  )
}
