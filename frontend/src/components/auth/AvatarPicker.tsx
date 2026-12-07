import React from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { AVATAR_GROUPS, Avatar, resolveAvatarId } from '@/components/avatars'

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
  { id: 'rocket', label: 'Rocket', emoji: '🚀', bg: 'bg-indigo-100 text-indigo-800 border-indigo-300' },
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
      <span className="block text-[13px] font-semibold text-[#14111F]">Choose avatar</span>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {AVATAR_GROUPS.map((group) => (
          <div key={group.career} className="rounded-[14px] bg-[#F2F1F6] p-2 text-center">
            <div className="flex justify-center gap-1.5">
              {group.options.map((avatar) => {
                const isSelected = resolveAvatarId(selectedAvatar) === avatar.id
                const look = avatar.id.endsWith('-f') ? 'female look' : 'male look'
                return (
                  <motion.button
                    key={avatar.id}
                    type="button"
                    aria-label={`${group.label}, ${look}`}
                    aria-pressed={isSelected}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onSelect(avatar.id)}
                    className={`relative rounded-[30%] border-[3px] p-0.5 transition-all cursor-pointer bg-white focus-visible:outline-3 focus-visible:outline-[#038A43] focus-visible:outline-offset-2 ${
                      isSelected ? 'border-[#05BE55]' : 'border-transparent opacity-90 hover:opacity-100'
                    }`}
                  >
                    <Avatar id={avatar.id} size={64} />
                    {isSelected && (
                      <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-[#05BE55] text-[#14111F] rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </motion.button>
                )
              })}
            </div>
            <span className="block text-xs font-semibold text-[#14111F] mt-1">{group.label}</span>
          </div>
        ))}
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
