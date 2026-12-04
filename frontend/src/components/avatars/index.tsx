import React, { useId, useMemo } from 'react'
import { CAREER_AVATARS, type DrawnAvatar } from './careers'
import { ANIMAL_AVATARS, letterTile } from './animals'

export type { DrawnAvatar }

/** Avatars offered in the picker: 12 "Future me" careers, then the parent avatar. */
export const AVATARS: DrawnAvatar[] = CAREER_AVATARS.filter((a) => a.id !== 'parent')
export const PARENT_AVATAR: DrawnAvatar = CAREER_AVATARS.find((a) => a.id === 'parent')!

/** Retired ids still render for existing profiles. Ids with no art show a letter tile. */
const LEGACY_ART = new Map(ANIMAL_AVATARS.map((a) => [a.id, a]))
const ALL = new Map<string, DrawnAvatar>([...CAREER_AVATARS, ...ANIMAL_AVATARS].map((a) => [a.id, a]))

export const getAvatarLabel = (id?: string | null) => (id && ALL.get(id)?.label) || 'Avatar'
export const isDrawnAvatar = (id?: string | null) => !!id && ALL.has(id)
export const isPickerAvatar = (id?: string | null) => !!id && AVATARS.some((a) => a.id === id)
export const hasLegacyArt = (id?: string | null) => !!id && LEGACY_ART.has(id)

interface AvatarProps {
  id?: string | null
  size?: number
  /** Child's name, used for the first-letter tile when an old id has no art. */
  name?: string
  className?: string
}

/** One drawn avatar tile. Gradient and clip ids are unique per instance (useId). */
export const Avatar: React.FC<AvatarProps> = ({ id, size = 64, name, className }) => {
  const raw = useId()
  const p = 'av' + raw.replace(/[^a-zA-Z0-9]/g, '') + '_'
  const found = id ? ALL.get(id) : undefined
  const html = useMemo(
    () => (found ? found.draw(p) : letterTile(p, name || (id && !/^\p{Extended_Pictographic}/u.test(id) ? id : '') || '?')),
    [found, p, name, id],
  )
  return (
    <span
      role="img"
      aria-label={found?.label ?? name ?? 'Avatar'}
      className={className}
      style={{ display: 'inline-block', width: size, height: size, lineHeight: 0, flexShrink: 0 }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export default Avatar
