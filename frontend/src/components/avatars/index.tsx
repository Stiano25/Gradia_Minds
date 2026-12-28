import React, { useId, useMemo } from 'react'
import { ALL_CAREERS, CAREER_ALIASES, CAREER_GROUPS, type CareerGroup, type DrawnAvatar } from './careers'
import { ANIMAL_AVATARS, letterTile, neutralTile } from './animals'

export type { DrawnAvatar, CareerGroup }

/** Default for a child who has not picked yet: a mint tile with a plain person outline. */
export const DEFAULT_AVATAR_ID = 'neutral'

/** Picker content: 12 careers, each with a `-m` and `-f` look (no career is locked to a gender). */
export const AVATAR_GROUPS: CareerGroup[] = CAREER_GROUPS.filter((g) => g.career !== 'parent')
export const AVATARS: DrawnAvatar[] = AVATAR_GROUPS.flatMap((g) => g.options)
export const PARENT_AVATARS: DrawnAvatar[] = CAREER_GROUPS.find((g) => g.career === 'parent')!.options

/** Retired ids still render for existing profiles. Ids with no art show a letter tile. */
const LEGACY_ART = new Map(ANIMAL_AVATARS.map((a) => [a.id, a]))
const ALL = new Map<string, DrawnAvatar>([...ALL_CAREERS, ...ANIMAL_AVATARS].map((a) => [a.id, a]))

/** `engineer` -> `engineer-m`, and so on; every other id is returned unchanged. */
export const resolveAvatarId = (id?: string | null) => (id && CAREER_ALIASES[id]) || id || ''

export const getAvatarLabel = (id?: string | null) => ALL.get(resolveAvatarId(id))?.label || 'Avatar'
export const isDrawnAvatar = (id?: string | null) => id === DEFAULT_AVATAR_ID || ALL.has(resolveAvatarId(id))
export const isPickerAvatar = (id?: string | null) => AVATARS.some((a) => a.id === resolveAvatarId(id))
export const hasLegacyArt = (id?: string | null) => !!id && LEGACY_ART.has(id)

export interface AvatarLayers {
  defs: string
  /** Fills well past the 200x200 tile, so a scene can stretch it edge to edge. */
  background: string
  character: string
  /** Face colour for eyelids; null for the animal art. */
  skin: string | null
}

/**
 * The same drawing as the tile, split into background and character for full-screen scenes
 * (no rounded clip, no glass shine). Returns null for ids with no drawn art.
 */
export function avatarLayers(id: string | null | undefined, prefix: string): AvatarLayers | null {
  const rid = resolveAvatarId(id)
  const found = ALL.get(rid)
  if (!found) return null
  const svg = found.draw(prefix)
  const defs = svg.slice(svg.indexOf('<defs>'), svg.indexOf('</defs>') + '</defs>'.length)
  const art = svg
    .slice(svg.indexOf('>', svg.indexOf('<g clip-path')) + 1, svg.indexOf(`<rect width="200" height="200" fill="url(#${prefix}gl)"`))
    .replace(`<rect width="200" height="200" fill="url(#${prefix}bg)"/>`, '')
  // Careers: the character is the shifted group (an astronaut's halo comes with it). Animals: all after the leading rings and dots.
  const cut = LEGACY_ART.has(rid)
    ? (art.match(/^(?:\s*<circle[^>]*\/>)*/)?.[0].length ?? 0)
    : art.indexOf('<g transform="translate(14 6)">')
  return {
    defs,
    background: `<rect x="-200" y="-200" width="600" height="600" fill="url(#${prefix}bg)"/>${art.slice(0, cut)}`,
    character: art.slice(cut),
    skin: new RegExp(`${prefix}sk"[^>]*><stop offset="0" stop-color="(#\\w+)"`).exec(defs)?.[1] ?? null,
  }
}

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
  const rid = resolveAvatarId(id)
  const found = ALL.get(rid)
  const neutral = !found && (!id || id === DEFAULT_AVATAR_ID)
  const html = useMemo(
    () =>
      found
        ? found.draw(p)
        : neutral
          ? neutralTile(p)
          : letterTile(p, name || (id && !/^\p{Extended_Pictographic}/u.test(id) ? id : '') || '?'),
    [found, neutral, p, name, id],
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
