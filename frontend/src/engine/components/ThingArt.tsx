import { getThing, thingArt, thingName, type EngineLang } from '../things/catalog'

type ThingArtProps = {
  id: string
  className?: string
  /** Accessible name. Defaults to the thing's English name. */
  title?: string
  lang?: EngineLang
  decorative?: boolean
}

/** Static drawing of one engine thing. Art strings are our own constants, never user input. */
export const ThingArt = ({ id, className, title, lang = 'en', decorative = false }: ThingArtProps) => {
  const label = title ?? thingName(getThing(id).id, 1, lang)
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : label}
      focusable="false"
      style={{ overflow: 'visible' }}
      dangerouslySetInnerHTML={{ __html: thingArt(id) }}
    />
  )
}
