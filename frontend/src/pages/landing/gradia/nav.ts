export interface NavItem {
  key: string
  label: string
  /** Real route. Items without one are inert (href="#"). */
  to?: string
}

// Pricing was removed from the nav and the phone menu pending the owner's answer.
// It is a one-line re-add: { key: 'pricing', label: 'Pricing' } (the icon already exists in careers.ts).
export const NAV_ITEMS: NavItem[] = [
  { key: 'home', label: 'Home' },
  { key: 'about', label: 'About' },
  { key: 'blog', label: 'Blog' },
  { key: 'contacts', label: 'Contacts' },
  { key: 'privacy', label: 'Privacy', to: '/privacy' },
]
