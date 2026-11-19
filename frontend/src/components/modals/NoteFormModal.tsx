import { useState, useEffect } from 'react'
import { Modal } from './Modal'
import { Note, Grade, Difficulty } from '@/types'
import { FloppyDisk, UploadSimple, VideoCamera, Image, FileText, Plus, Trash } from '@phosphor-icons/react'
import { Button } from '@/components/admin/ui/Button'
import { Field, TextInput, TextArea, SelectInput } from '@/components/admin/ui/primitives'

interface NoteFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
  note?: Note | null
  isLoading?: boolean
}

const grades: Grade[] = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced']
const FORM_ID = 'note-form'

const emptyForm = {
  title: '',
  description: '',
  grade: 'K' as Grade,
  difficulty: 'beginner' as Difficulty,
  content: '',
  tags: '',
  duration: '',
  subStrandId: '',
  learningObjectives: '',
  keyConcepts: '',
  examples: '',
  summary: '',
}

const Section = ({ icon: I, title, children }: { icon?: typeof FileText; title: string; children: React.ReactNode }) => (
  <section className="space-y-4 border-t border-adm-line pt-6">
    <h3 className="flex items-center gap-2 font-display text-[16px] font-semibold">
      {I && <I size={18} className="text-brand-purple" aria-hidden />}
      {title}
    </h3>
    {children}
  </section>
)

export const NoteFormModal = ({ isOpen, onClose, onSave, note, isLoading = false }: NoteFormModalProps) => {
  const [formData, setFormData] = useState(emptyForm)
  const [images, setImages] = useState<string[]>([])
  const [videos, setVideos] = useState<{ type: 'upload' | 'youtube' | 'vimeo'; url: string }[]>([])
  const [videoType, setVideoType] = useState<'upload' | 'youtube' | 'vimeo'>('youtube')
  const [videoUrl, setVideoUrl] = useState('')

  useEffect(() => {
    if (note) {
      setFormData({
        title: note.title,
        description: note.description,
        grade: note.grade,
        difficulty: note.difficulty,
        content: note.content,
        tags: note.tags.join(', '),
        duration: note.duration.toString(),
        subStrandId: note.subStrandId || '',
        learningObjectives: note.learningObjectives?.join('\n') || '',
        keyConcepts: note.keyConcepts?.join('\n') || '',
        examples: note.examples?.join('\n') || '',
        summary: note.summary || '',
      })
      setImages(note.images || [])
      setVideos(note.videos || [])
    } else {
      setFormData(emptyForm)
      setImages([])
      setVideos([])
    }
    setVideoUrl('')
  }, [note, isOpen])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      // Mock upload - in production, upload to cloud storage
      Array.from(files).forEach((file) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          setImages((prev) => [...prev, reader.result as string])
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const handleVideoAdd = () => {
    if (videoUrl.trim()) {
      setVideos((prev) => [...prev, { type: videoType, url: videoUrl.trim() }])
      setVideoUrl('')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) return

    const noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      grade: formData.grade,
      difficulty: formData.difficulty,
      content: formData.content.trim(),
      tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
      duration: parseInt(formData.duration) || 0,
      subStrandId: formData.subStrandId || undefined,
      images: images.length > 0 ? images : undefined,
      videos: videos.length > 0 ? videos : undefined,
      learningObjectives: formData.learningObjectives ? formData.learningObjectives.split('\n').filter(Boolean) : undefined,
      keyConcepts: formData.keyConcepts ? formData.keyConcepts.split('\n').filter(Boolean) : undefined,
      examples: formData.examples ? formData.examples.split('\n').filter(Boolean) : undefined,
      summary: formData.summary || undefined,
    }

    onSave(noteData)
  }

  const set = <K extends keyof typeof emptyForm>(k: K, v: (typeof emptyForm)[K]) => setFormData((f) => ({ ...f, [k]: v }))

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={note ? 'Edit note' : 'New note'}
      size="lg"
      preventClose={isLoading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} icon={FloppyDisk} loading={isLoading} disabled={!formData.title.trim()}>
            {note ? 'Save changes' : 'Create note'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <Field label="Title" required>
            <TextInput value={formData.title} onChange={(e) => set('title', e.target.value)} required />
          </Field>
          <Field label="Description" required>
            <TextArea value={formData.description} onChange={(e) => set('description', e.target.value)} rows={3} required />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Grade" required>
              <SelectInput value={formData.grade} onChange={(e) => set('grade', e.target.value as Grade)}>
                {grades.map((g) => (
                  <option key={g} value={g}>
                    {g === 'K' ? 'Kindergarten' : `Grade ${g}`}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Difficulty" required>
              <SelectInput value={formData.difficulty} onChange={(e) => set('difficulty', e.target.value as Difficulty)}>
                {difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Minutes" required>
              <TextInput type="number" min="1" value={formData.duration} onChange={(e) => set('duration', e.target.value)} required />
            </Field>
          </div>
          <Field label="Tags" hint="Separate with commas">
            <TextInput value={formData.tags} onChange={(e) => set('tags', e.target.value)} placeholder="math, numbers, counting" />
          </Field>
        </div>

        <Section icon={FileText} title="Content">
          <Field label="Lesson content" required>
            <TextArea
              value={formData.content}
              onChange={(e) => set('content', e.target.value)}
              rows={10}
              placeholder="Plain text with {{term:word}} and {{example:word}} for emphasis..."
              className="font-mono"
              required
            />
          </Field>
        </Section>

        <Section icon={Image} title="Images">
          <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" id="image-upload" />
          <label
            htmlFor="image-upload"
            className="press inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-brand-purple-10 px-4 text-[14px] font-medium text-brand-purple hover:bg-brand-purple-20"
          >
            <UploadSimple size={18} aria-hidden />
            Choose images
          </label>
          {images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((img, index) => (
                <div key={index} className="group relative">
                  <img src={img} alt={`Upload ${index + 1}`} className="h-24 w-full rounded-xl object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                    aria-label={`Remove image ${index + 1}`}
                    className="press absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-deep-coral opacity-0 shadow-adm-card focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <Trash size={16} aria-hidden />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section icon={VideoCamera} title="Videos">
          <div className="flex flex-col gap-3 sm:flex-row">
            <SelectInput aria-label="Video type" value={videoType} onChange={(e) => setVideoType(e.target.value as 'upload' | 'youtube' | 'vimeo')} className="sm:w-40">
              <option value="youtube">YouTube</option>
              <option value="vimeo">Vimeo</option>
              <option value="upload">Upload URL</option>
            </SelectInput>
            <TextInput
              aria-label="Video link"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleVideoAdd()
                }
              }}
              placeholder="https://..."
              className="flex-1"
            />
            <Button variant="secondary" icon={Plus} onClick={handleVideoAdd} disabled={!videoUrl.trim()}>
              Add
            </Button>
          </div>
          {videos.length > 0 && (
            <ul className="space-y-2">
              {videos.map((video, index) => (
                <li key={index} className="flex items-center justify-between gap-3 rounded-xl bg-adm-surface px-4 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-[14px]">
                    {video.type}: {video.url}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVideos((prev) => prev.filter((_, i) => i !== index))}
                    aria-label={`Remove video ${index + 1}`}
                    className="press flex h-9 w-9 items-center justify-center rounded-lg text-deep-coral hover:bg-tint-coral"
                  >
                    <Trash size={16} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Learning objectives">
          <Field label="One per line">
            <TextArea value={formData.learningObjectives} onChange={(e) => set('learningObjectives', e.target.value)} rows={3} placeholder="Students will be able to..." />
          </Field>
        </Section>
        <Section title="Key concepts">
          <Field label="One per line">
            <TextArea value={formData.keyConcepts} onChange={(e) => set('keyConcepts', e.target.value)} rows={3} placeholder="Important terms and concepts..." />
          </Field>
        </Section>
        <Section title="Examples">
          <Field label="One per line">
            <TextArea value={formData.examples} onChange={(e) => set('examples', e.target.value)} rows={3} placeholder="Real-world examples..." />
          </Field>
        </Section>
        <Section title="Summary">
          <TextArea aria-label="Summary" value={formData.summary} onChange={(e) => set('summary', e.target.value)} rows={3} placeholder="Brief summary of the lesson..." />
        </Section>
      </form>
    </Modal>
  )
}
