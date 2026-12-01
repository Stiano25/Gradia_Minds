import React from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

export interface AvatarOption {
  id: string
  label: string
  emoji: string
  bg: string
}

export const PRESET_AVATARS: AvatarOption[] = [
  { id: 'lion', label: 'Simba', emoji: '🦁', bg: 'bg-amber-100 text-amber-800 border-amber-300' },
  { id: 'cheetah', label: 'Cheetah', emoji: '🐆', bg: 'bg-orange-100 text-orange-800 border-orange-300' },
  { id: 'eagle', label: 'Eagle', emoji: '🦅', bg: 'bg-blue-100 text-blue-800 border-blue-300' },
  { id: 'owl', label: 'Wise Owl', emoji: '🦉', bg: 'bg-purple-100 text-purple-800 border-purple-300' },
  { id: 'dolphin', label: 'Dolphin', emoji: '🐬', bg: 'bg-cyan-100 text-cyan-800 border-cyan-300' },
  { id: 'fox', label: 'Fox', emoji: '🦊', bg: 'bg-rose-100 text-rose-800 border-rose-300' },
  { id: 'rocket', label: 'Rocket', emoji: '🚀', bg: 'bg-sky-100 text-sky-800 border-sky-300' },
  { id: 'star', label: 'Super Star', emoji: '⭐', bg: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
  { id: 'scholar', label: 'Scholar', emoji: '🎓', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  { id: 'genius', label: 'Idea', emoji: '💡', bg: 'bg-lime-100 text-lime-800 border-lime-300' },
  { id: 'spark', label: 'Champion', emoji: '🏆', bg: 'bg-amber-100 text-amber-900 border-amber-400' },
  { id: 'explorer', label: 'Explorer', emoji: '🧭', bg: 'bg-teal-100 text-teal-800 border-teal-300' },
]

interface AvatarPickerProps {
  selectedAvatar: string
  onSelect: (avatarId: string) => void
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({ selectedAvatar, onSelect }) => {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-brand-ink">Choose Profile Avatar</label>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
        {PRESET_AVATARS.map((avatar) => {
          const isSelected = selectedAvatar === avatar.id || selectedAvatar === avatar.emoji

          return (
            <motion.button
              key={avatar.id}
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(avatar.id)}
              className={`relative flex flex-col items-center justify-center p-2 min-h-[56px] rounded-xl border-2 transition-all cursor-pointer ${
                avatar.bg
              } ${isSelected ? 'ring-2 ring-gradia-green ring-offset-2 border-gradia-green shadow-md' : 'border-transparent opacity-85 hover:opacity-100'}`}
            >
              <span className="text-2xl select-none">{avatar.emoji}</span>
              <span className="text-[10px] font-bold mt-1 truncate max-w-full">{avatar.label}</span>

              {isSelected && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradia-green text-white rounded-full flex items-center justify-center shadow">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export const getAvatarEmoji = (avatarId?: string | null): string => {
  if (!avatarId) return '👤'
  const found = PRESET_AVATARS.find((a) => a.id === avatarId || a.emoji === avatarId)
  return found ? found.emoji : avatarId
}

export default AvatarPicker
