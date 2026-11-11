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
  { value: 'from-brand-purple-80 to-brand-purple', label: 'Indigo-Purple' },
  { value: 'from-brand-purple-80 to-brand-purple', label: 'Purple-Pink' },
  { value: 'from-emerald-500 to-teal-600', label: 'Emerald-Teal' },
  { value: 'from-brand-purple-80 to-brand-purple', label: 'Cyan-Blue' },
  { value: 'from-orange-500 to-red-600', label: 'Orange-Red' },
  { value: 'from-yellow-500 to-amber-600', label: 'Yellow-Amber' },
]

export const StrandFormModal = ({
  isOpen,
  onClose,
  onSave,
  strand,
  isLoading = false,
}: StrandFormModalProps) => {
  const [name, setName] = useState('')
  const [color, setColor] = useState('from-brand-purple-80 to-brand-purple')

  useEffect(() => {
    if (strand) {
      setName(strand.name)
      setColor(strand.color)
    } else {
      setName('')
      setColor('from-brand-purple-80 to-brand-purple')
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
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-adm-line-strong focus:border-brand-purple-60 focus:ring-2 focus:ring-brand-purple-10 transition-all outline-none text-sm"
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
                    ? 'border-brand-purple-80 bg-brand-purple-10'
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
                {strand ? 'Update' : 'Create'} Strand
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}







