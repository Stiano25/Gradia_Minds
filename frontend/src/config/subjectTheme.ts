import {
  Calculator,
  Translate,
  Leaf,
  Flask,
  Palette,
  BookOpen,
  type Icon,
} from '@phosphor-icons/react'

/** One colour family per subject, used everywhere that subject shows up. */
export type SubjectTheme = {
  icon: Icon
  /** Solid colour: bars, chart slices. */
  solid: string
  /** Soft background for the icon tile and chips. */
  tint: string
  /** Deeper tone for icons and text on the tint. */
  deep: string
}

const families: Record<string, Omit<SubjectTheme, 'icon'>> = {
  purple: { solid: '#5B3FA8', tint: '#EFECF6', deep: '#5B3FA8' },
  sky: { solid: '#3D8BDB', tint: '#E3EFFB', deep: '#2B6CB0' },
  sun: { solid: '#F5A524', tint: '#FEF1D9', deep: '#8A5208' },
  mint: { solid: '#1FA79A', tint: '#DDF3F0', deep: '#0F6B5E' },
  berry: { solid: '#C23A7B', tint: '#F7E1EC', deep: '#A52C66' },
  coral: { solid: '#FF7A59', tint: '#FFE8E1', deep: '#C2441E' },
}

const rules: { match: RegExp; icon: Icon; family: keyof typeof families }[] = [
  { match: /math|numer|arith/i, icon: Calculator, family: 'purple' },
  { match: /english|literacy|reading|writing/i, icon: BookOpen, family: 'sky' },
  { match: /kiswahili|kiswa|language|translate/i, icon: Translate, family: 'sun' },
  { match: /environment|nature|agri|social/i, icon: Leaf, family: 'mint' },
  { match: /science|tech|chem|phys|bio/i, icon: Flask, family: 'berry' },
  { match: /art|craft|music|creative/i, icon: Palette, family: 'coral' },
]

const fallbackOrder = Object.keys(families)

export const subjectTheme = (name: string, index = 0): SubjectTheme => {
  const hit = rules.find((r) => r.match.test(name))
  if (hit) return { icon: hit.icon, ...families[hit.family] }
  return { icon: BookOpen, ...families[fallbackOrder[index % fallbackOrder.length]] }
}

export const gradeLabel = (g: string) => (g === 'K' ? 'Kindergarten' : `Grade ${g}`)

/** Hero gradients for the grade cards (the only gradients in the admin). They cycle if there are more grades. */
export const gradeHeroes = [
  { bg: 'linear-gradient(135deg,#5B3FA8 0%,#2F76C4 100%)', ink: '#FFFFFF', image: '/illustrations/fluent/graduation-cap.png' },
  { bg: 'linear-gradient(135deg,#A92F6A 0%,#E0507A 100%)', ink: '#FFFFFF', image: '/illustrations/fluent/books.png' },
  { bg: 'linear-gradient(135deg,#F5A524 0%,#FF7A59 100%)', ink: '#1E1B2E', image: '/illustrations/fluent/test-tube.png' },
  { bg: 'linear-gradient(135deg,#0F7F74 0%,#3D8BDB 100%)', ink: '#FFFFFF', image: '/illustrations/fluent/seedling.png' },
  { bg: 'linear-gradient(135deg,#1E1B2E 0%,#5B3FA8 100%)', ink: '#FFFFFF', image: '/illustrations/fluent/light-bulb.png' },
  { bg: 'linear-gradient(135deg,#E0507A 0%,#FF7A59 100%)', ink: '#FFFFFF', image: '/illustrations/fluent/abacus.png' },
]
