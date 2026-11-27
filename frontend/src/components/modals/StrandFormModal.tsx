import { useState, useEffect } from 'react'
import { Modal } from './Modal'
import { MainSubject } from '@/data/curriculumData'
import { FloppyDisk, X } from '@phosphor-icons/react'

interface StrandFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: { name: string; color: string }) => void
  strand?: MainSubject | null
  isLoading?: boolean
}

const colorOptions = [
  { value: 'from-gradia-green-hover to-gradia-deep', label: 'Green' },
  { value: 'from-gradia-green to-gradia-deep', label: 'Bright green' },
  { value: 'from-gradia-yellow to-gradia-green', label: 'Yellow-Green' },
  { value: 'from-gradia-ink-2 to-gradia-ink', label: 'Ink' },
  { value: 'from-gradia-deep to-gradia-ink', label: 'Deep-Ink' },
  { value: 'from-gradia-yellow to-gradia-warning-text', label: 'Yellow-Gold' },
]

export const StrandFormModal = ({
  isOpen,
  onClose,
  onSave,
  strand,
  isLoading = false,
}: StrandFormModalProps) => {
  const [name, setName] = useState('')
  const [color, setColor] = useState('from-gradia-green-hover to-gradia-deep')

  useEffect(() => {
    if (strand) {
      setName(strand.name)
      setColor(strand.color)
    } else {
      setName('')
      setColor('from-gradia-green-hover to-gradia-deep')
    }
  }, [strand, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onSave({ name: name.trim(), color })
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={strand ? 'Edit Strand' : 'Add New Strand'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Input */}
        <div>
          <label className="block text-sm font-semibold text-brand-ink mb-2">
            Strand Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Applied Sciences"
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-gradia-green focus:ring-2 focus:ring-gradia-mint transition-all outline-none text-sm"
            required
          />
        </div>

        {/* Color Selection */}
        <div>
          <label className="block text-sm font-semibold text-brand-ink mb-2">
            Color Theme
          </label>
          <div className="grid grid-cols-3 gap-2">
            {colorOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setColor(option.value)}
                className={`p-3 rounded-[12px] border transition-all ${
                  color === option.value
                    ? 'border-gradia-green-hover bg-gradia-mint'
                    : 'border-adm-line hover:border-adm-line-strong'
                }`}
              >
                <div className={`w-full h-8 rounded-lg bg-gradient-to-br ${option.value} mb-2`} />
                <p className="text-xs font-medium text-brand-ink">
                  {option.label}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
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
            disabled={isLoading || !name.trim()}
            className="flex-1 px-4 py-2.5 rounded-lg bg-gradia-green text-gradia-ink hover:bg-gradia-green-hover transition-all text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border border-white border-t-transparent rounded-full animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <FloppyDisk className="w-4 h-4 inline mr-2" />
                {strand ? 'Update' : 'Create'} Strand
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}







