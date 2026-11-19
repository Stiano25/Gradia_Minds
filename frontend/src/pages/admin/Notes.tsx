import { useState, useMemo, useEffect } from 'react'
import { useNoteStore } from '@/store/useNoteStore'
import { Plus, PencilSimple, Trash, FileText } from '@phosphor-icons/react'
import { DeleteModal } from '@/components/modals/DeleteModal'
import { NoteFormModal } from '@/components/modals/NoteFormModal'
import { Button } from '@/components/admin/ui/Button'
import { PageHeader } from '@/components/admin/ui/PageHeader'
import { ItemCard, IconAction, CardGridSkeleton, cardGridCls } from '@/components/admin/ui/ItemCard'
import { EmptyState, Notice, SelectInput, StatusPill, Toolbar } from '@/components/admin/ui/primitives'
import { toast } from '@/store/useToastStore'
import { Note } from '@/types'

const errText = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback)

export const AdminNotes = () => {
  const { notes, isLoading, error, fetchNotes, deleteNote, addNote, updateNote } = useNoteStore()

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterGrade, setFilterGrade] = useState<string>('all')
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all')
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; note: Note | null }>({
    isOpen: false,
    note: null,
  })
  const [formModal, setFormModal] = useState<{ isOpen: boolean; note: Note | null }>({
    isOpen: false,
    note: null,
  })
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return notes.filter((note) => {
      if (q && !note.title.toLowerCase().includes(q) && !note.description.toLowerCase().includes(q)) {
        return false
      }
      if (filterGrade !== 'all' && note.grade !== filterGrade) return false
      if (filterDifficulty !== 'all' && note.difficulty !== filterDifficulty) return false
      return true
    })
  }, [notes, searchQuery, filterGrade, filterDifficulty])

  const filtering = searchQuery.trim() !== '' || filterGrade !== 'all' || filterDifficulty !== 'all'
  const clearFilters = () => {
    setSearchQuery('')
    setFilterGrade('all')
    setFilterDifficulty('all')
  }

  const handleDeleteConfirm = async () => {
    if (!deleteModal.note) return
    setIsDeleting(true)
    try {
      await deleteNote(deleteModal.note.id)
      toast.success('The note was deleted.', 'Note deleted')
      setDeleteModal({ isOpen: false, note: null })
    } catch (err) {
      toast.error(errText(err, 'Could not delete the note.'), 'Delete failed')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSave = async (noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsSaving(true)
    try {
      if (formModal.note) {
        await updateNote(formModal.note.id, noteData)
        toast.success('Your changes are saved.', 'Note updated')
      } else {
        await addNote(noteData)
        toast.success('The note was added.', 'Note created')
      }
      setFormModal({ isOpen: false, note: null })
    } catch (err) {
      toast.error(errText(err, 'Could not save the note.'), 'Save failed')
    } finally {
      setIsSaving(false)
    }
  }

  const showSkeleton = isLoading && notes.length === 0

  return (
    <div className="adm-rise">
      <PageHeader
        title="Notes"
        description="Reading notes that go with lessons. Search by title, or narrow by grade and difficulty."
        actions={
          <Button icon={Plus} onClick={() => setFormModal({ isOpen: true, note: null })}>
            Add note
          </Button>
        }
      />

      <Toolbar
        search={searchQuery}
        onSearch={setSearchQuery}
        placeholder="Search notes"
        count={`${filteredNotes.length} of ${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}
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
          <Button variant="secondary" onClick={() => fetchNotes()}>
            Try again
          </Button>
        </div>
      )}

      {showSkeleton ? (
        <CardGridSkeleton />
      ) : filteredNotes.length > 0 ? (
        <div className={cardGridCls}>
          {filteredNotes.map((note, i) => (
            <ItemCard
              key={note.id}
              index={i}
              icon={FileText}
              title={note.title}
              description={note.description}
              pills={
                <>
                  <StatusPill tone="info">{note.grade === 'K' ? 'Kindergarten' : `Grade ${note.grade}`}</StatusPill>
                  <StatusPill tone={note.difficulty === 'advanced' ? 'warning' : note.difficulty === 'intermediate' ? 'neutral' : 'success'}>
                    <span className="capitalize">{note.difficulty}</span>
                  </StatusPill>
                </>
              }
              actions={
                <>
                  <IconAction icon={PencilSimple} label={`Edit ${note.title}`} onClick={() => setFormModal({ isOpen: true, note })} />
                  <IconAction icon={Trash} label={`Delete ${note.title}`} danger onClick={() => setDeleteModal({ isOpen: true, note })} />
                </>
              }
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] bg-white shadow-adm-card">
          <EmptyState
            icon={FileText}
            title={filtering ? 'No notes match' : 'No notes yet'}
            body={filtering ? 'Try a different word, or clear the filters.' : 'Add your first note to get started.'}
            action={
              filtering ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear search and filters
                </Button>
              ) : (
                <Button icon={Plus} onClick={() => setFormModal({ isOpen: true, note: null })}>
                  Add note
                </Button>
              )
            }
          />
        </div>
      )}

      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, note: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete this note?"
        description="This permanently deletes the note. It cannot be undone."
        itemName={deleteModal.note?.title}
        isLoading={isDeleting}
      />

      <NoteFormModal
        isOpen={formModal.isOpen}
        onClose={() => setFormModal({ isOpen: false, note: null })}
        onSave={handleSave}
        note={formModal.note}
        isLoading={isSaving}
      />
    </div>
  )
}
