type Variant = 'horizontal' | 'stacked' | 'mark'
type Tone = 'light' | 'dark' | 'ink' | 'white'

interface LogoProps {
  variant?: Variant
  /** light = colour logo for light backgrounds; dark = colour logo for dark backgrounds; ink / white = one colour. */
  tone?: Tone
  className?: string
  /** Pass '' to mark the logo decorative. Defaults to "Gradia Minds". */
  alt?: string
}

const BASE = '/brand/gradia/'

const FILES: Record<Variant, Record<Tone, string>> = {
  horizontal: {
    light: 'horizontal-gradia-minds-colour-light.svg',
    dark: 'horizontal-gradia-minds-colour-dark.svg',
    ink: 'horizontal-gradia-minds-one-colour-ink.svg',
    white: 'horizontal-gradia-minds-one-colour-white.svg',
  },
  stacked: {
    light: 'stacked-gradia-minds-colour-light.svg',
    dark: 'stacked-gradia-minds-colour-dark.svg',
    ink: 'stacked-gradia-minds-one-colour-ink.svg',
    white: 'stacked-gradia-minds-one-colour-white.svg',
  },
  mark: {
    light: 'mark-colour.svg',
    dark: 'mark-colour-on-dark.svg',
    ink: 'mark-ink.svg',
    white: 'mark-white.svg',
  },
}

// App screens use the default icon. The lockup variants are only for documents and the marketing website.
export function Logo({ variant = 'mark', tone = 'light', className, alt = 'Gradia Minds' }: LogoProps) {
  return <img src={BASE + FILES[variant][tone]} alt={alt} className={className} />
}

export default Logo
